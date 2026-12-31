import fs from "node:fs"
import { createServer as createHttpServer } from "node:http"
import path from "node:path"
import { fileURLToPath } from "node:url"

import express from "express"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const isProduction = process.env.NODE_ENV === "production"
const port = Number(process.env.PORT || 3000)

if (isProduction) {
  const manifestPath = path.resolve(__dirname, "dist/client/fict.manifest.json")
  if (fs.existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"))
      globalThis.__FICT_MANIFEST__ = manifest
    } catch {
      void 0
    }
  }
}

globalThis.__FICT_SSR_BASE__ = __dirname

async function createServer() {
  const app = express()
  const server = createHttpServer(app)

  let vite
  let template
  let render
  let serverAssets

  const previewRoot = path.resolve(__dirname, "dist/client/preview")
  const loadPreviews = () => ({
    registry: fs.readFileSync(path.join(previewRoot, "index.html"), "utf8"),
    typeset: fs.readFileSync(path.join(previewRoot, "typeset.html"), "utf8"),
  })
  const previews = isProduction ? loadPreviews() : null
  app.get(/^\/(?:view\/fict(?:-[\w-]+)?|preview\/(?:fict|typeset)|examples\/fict)\//, async (req, res, next) => {
    const source = serverAssets ?? await vite.ssrLoadModule("/src/preview-routes.ts")
    const html = source.previewDocument(req.path, previews ?? loadPreviews())
    if (!html) return next()
    res.type("html").send(html)
  })

  app.get(["/init", "/init/md"], async (req, res) => {
    const source = serverAssets ?? await vite.ssrLoadModule("/src/create-export.ts")
    const markdown = /^\/init\/md\/?$/.test(req.path)
    let design
    try {
      design = source.parseExportQuery(new URL(req.originalUrl, "http://localhost").searchParams)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Invalid preset"
      if (markdown) return res.status(400).type("text/plain").send(message)
      return res.status(400).json({ error: message })
    }
    if (markdown) return res.type("text/markdown").send(source.initMarkdown(design))
    res.json(source.registryBase(design))
  })

  if (!isProduction) {
    app.get("/r/presets/:file", async (req, res, next) => {
      const source = await vite.ssrLoadModule("/src/create-export.ts")
      const content = source.namedPresetFiles().get(req.params.file)
      if (!content) return next()
      res.type(req.params.file.endsWith(".md") ? "text/markdown" : "application/json").send(content)
    })
  }

  app.get(["/api/search", "/api/search.json"], async (req, res) => {
    const source = serverAssets ?? await vite.ssrLoadModule("/src/search-assets.ts")
    if (req.path.endsWith(".json")) return res.json(source.getSearchIndex())
    const query = req.query.query ?? req.query.q ?? ""
    if (typeof query !== "string" || query.length > 256) return res.status(400).json({ error: "Invalid search query" })
    res.json(source.searchPages(query))
  })

  app.get("/og", async (req, res) => {
    const { title = "Fict shadcn", description = "" } = req.query
    if (typeof title !== "string" || typeof description !== "string" || !title.trim() ||
        title.length > 160 || description.length > 420 || (title + description).includes("\0")) {
      return res.status(400).type("text/plain").send("Invalid title or description")
    }
    const { shareImage } = await import("./scripts/share-image.mjs")
    res.set("Cache-Control", "public, max-age=3600").type("png").send(await shareImage({ title, description }))
  })

  if (!isProduction) {
    app.get(/^\/og\/.+\.png$/, async (req, res, next) => {
      const { shareCards } = await vite.ssrLoadModule("/src/feeds.ts")
      const card = shareCards().get(req.path)
      if (!card) return next()
      const { shareImage } = await import("./scripts/share-image.mjs")
      res.type("png").send(await shareImage(card))
    })
  }

  app.get(["/rss.xml", "/sitemap.xml", "/robots.txt"], async (req, res) => {
    const source = serverAssets ?? await vite.ssrLoadModule("/src/feeds.ts")
    if (req.path === "/robots.txt") return res.type("text/plain").send(source.robots())
    if (req.path === "/sitemap.xml") return res.type("application/xml").send(source.sitemap())
    res.type("application/rss+xml").send(source.changelogRss())
  })

  // Both deployment modes serve canonical .md documents. Also accept
  // the extensionless /llm route when running the Node server.
  app.use(async (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next()
    const alias = /^\/llm((?:\/[\w-]+)*)\/?$/.exec(req.path)
    if (alias) req.url = "/docs" + alias[1] + ".md"
    if (isProduction || !/^\/(?:docs(?:\/[\w-]+)*\.md|llms(?:-full)?\.txt)$/.test(req.path)) return next()
    const source = await vite.ssrLoadModule("/src/markdown-assets.ts")
    const content = source.getMarkdownFiles().get(req.path)
    if (!content) return next()
    res.type(req.path.endsWith(".md") ? "text/markdown" : "text/plain").send(content)
  })

  if (isProduction) {
    app.use(express.static(path.resolve(__dirname, "dist/client"), { index: false, redirect: false }))
    template = fs.readFileSync(path.resolve(__dirname, "dist/client/index.html"), "utf8")
    const serverEntry = await import("./dist/server/entry-server.js")
    render = serverEntry.render
    serverAssets = serverEntry
  } else {
    app.use("/preview", express.static(path.resolve(__dirname, "dist/client/preview")))
    const { createServer: createViteServer } = await import("vite")
    vite = await createViteServer({
      // Share this instance's port even when a test requests an ephemeral port.
      server: { middlewareMode: true, hmr: { server } },
      appType: "custom",
    })
    app.use(vite.middlewares)
  }

  app.use(async (req, res) => {
    const url = req.originalUrl

    try {
      let html

      if (isProduction) {
        html = template
      } else {
        const rawTemplate = fs.readFileSync(path.resolve(__dirname, "index.html"), "utf8")
        html = await vite.transformIndexHtml(url, rawTemplate)
        const serverEntry = await vite.ssrLoadModule("/src/entry-server.tsx")
        render = serverEntry.render
      }

      const result = render(url)

      html = html
        .replace("__APP_HEAD__", () => result.head)
        .replace("__APP_HTML__", () => result.html)

      res.status(result.status).set({ "Content-Type": "text/html" }).end(html)
    } catch (error) {
      if (!isProduction && vite) {
        vite.ssrFixStacktrace(error)
      }
      const message = error instanceof Error ? error.message : "Unknown SSR error"
      console.error(error)
      res.status(500).set({ "Content-Type": "text/plain" }).end(message)
    }
  })

  server.listen(port, () => {
    console.log(`[v4] SSR server listening on http://localhost:${server.address().port}`)
    console.log(`[v4] mode=${isProduction ? "production" : "development"}`)
  })
}

createServer()
