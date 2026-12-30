import { docAliases } from "./doc-aliases"
import { docMarkdown, docsOrigin } from "./doc-markdown"
import { resolveRoute } from "./server-data"

export function getMarkdownFiles() {
  const files = new Map<string, string>()
  const index = [
    "# Fict shadcn",
    "",
    "> Source-owned Fict components, examples and application blocks. Use Fict JSX and fictcn in Fict projects.",
    "",
    "## Reference",
    "",
    "- [Complete Markdown reference](" + docsOrigin + "/llms-full.txt)",
    "- [Fict registry index](" + docsOrigin + "/r/fict/index.json)",
    "- [Project designer](" + docsOrigin + "/create)",
    "- [Typography designer](" + docsOrigin + "/typeset)",
  ]
  const summaries = resolveRoute("/").docs
  const order = new Map(["", "installation", "cli", "fictcn-json", "registry"].map((slug, i) => [slug, i]))
  const grouped = [
    { title: "Guides", pages: summaries.filter(doc => !doc.slug.startsWith("components/"))
      .sort((a, b) => (order.get(a.slug) ?? 99) - (order.get(b.slug) ?? 99)) },
    { title: "Components and examples", pages: summaries.filter(doc => doc.slug.startsWith("components/")) },
  ]
  for (const { title, pages } of grouped) {
    index.push("", "## " + title, "")
    for (const { slug } of pages) {
      const path = slug ? "/docs/" + slug : "/docs"
      const doc = resolveRoute(path).doc
      if (!doc || !/^\/docs(?:\/[\w-]+)*$/.test(path)) throw new Error("Unresolved Fict guide " + path)
      const name = path + ".md"
      files.set(name, docMarkdown(doc))
      const description = doc.description ? " — " + doc.description : ""
      index.push("- [" + doc.title + "](" + docsOrigin + name + ")" + description)
    }
  }
  const reference = Array.from(files.values()).join("\n---\n\n")
  files.set("/llms-full.txt", reference)
  files.set("/llms.txt", index.join("\n") + "\n")
  // Add aliases only after building the indexes. Each guide should appear once.
  for (const [alias, target] of docAliases) {
    const text = files.get(target + ".md")
    if (!text || files.has(alias + ".md")) throw new Error("Invalid documentation alias " + alias)
    files.set(alias + ".md", text)
  }
  return files
}
