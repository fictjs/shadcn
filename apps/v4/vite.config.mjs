import { readFileSync } from "node:fs"
import { defineConfig } from "vite"
import fict from "@fictjs/vite-plugin"

export default defineConfig({
  base: process.env.SITE_BASE_PATH || "/",
  plugins: [
    {
      name: "typeset-stylesheet",
      configureServer(server) {
        server.middlewares.use("/typeset.css", (_req, res) => {
          res.setHeader("content-type", "text/css; charset=utf-8")
          res.end(readFileSync(new URL("../../packages/typeset/typeset.css", import.meta.url)))
        })
      },
      generateBundle() {
        this.emitFile({
          type: "asset", fileName: "typeset.css",
          source: readFileSync(new URL("../../packages/typeset/typeset.css", import.meta.url)),
        })
      },
    },
    fict({
      resumable: true,
      autoExtractHandlers: false,
    }),
  ],
  build: {
    minify: false,
  },
  server: {
    port: 4000,
  },
})
