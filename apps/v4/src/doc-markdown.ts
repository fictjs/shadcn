import type { DocContentBlock, DocInlineNode, DocPage } from "./types"

export const docsOrigin = "https://fictjs.github.io/shadcn"

function link(href: string) {
  return /^\/(?!\/)/.test(href) ? docsOrigin + href : href
}

function inline(nodes?: DocInlineNode[], fallback = "") {
  return nodes?.map(node => {
    if (node.kind === "link") return "[" + node.text + "](" + link(node.href || "") + ")"
    const delimiter = { code: "`", strong: "**", em: "*", text: "" }[node.kind]
    return delimiter + node.text + delimiter
  }).join("") || fallback
}

function codeBlock(source: string, language = "") {
  const width = Math.max(2, ...Array.from(source.matchAll(/`+/g), match => match[0].length)) + 1
  const fence = "`".repeat(width)
  return fence + language + "\n" + source.trimEnd() + "\n" + fence
}

function format(block: DocContentBlock): string {
  const text = inline(block.inline, block.text)
  switch (block.kind) {
    case "paragraph": return text
    case "heading": return "#".repeat(block.level || 2) + " " + text
    case "hr": return "---"
    case "blockquote": return "> " + text
    case "image": return "![" + (block.alt || text) + "](" + link(block.src || "") + ")"
    case "list": return (block.items || []).map((item, i) =>
      (block.ordered ? (i + 1) + ". " : "- ") + inline(block.itemsInline?.[i], item),
    ).join("\n")
    case "callout": return [block.title, ...(block.children || []).map(format)].filter(Boolean).join("\n\n").replace(/^/gm, "> ")
    case "step": return "**" + text + "**"
    case "steps": return blocks(block.children)
    case "tabs": return (block.panels || []).map(panel => "### " + panel.label + "\n\n" + blocks(panel.blocks)).join("\n\n")
    case "component-list": return (block.links || []).map(item => "- [" + item.title + "](" + link(item.href) + ")").join("\n")
    case "code": return codeBlock(block.text, block.language)
    case "component-preview":
    case "component-source": {
      const name = block.name || text
      const heading = block.kind === "component-preview" ? "Example" : "Source"
      const label = heading + " `" + (block.filePath || name) + "`"
      return label + "\n\n" + (block.code ? codeBlock(block.code, block.language)
        : "[Registry entry](" + docsOrigin + "/r/fict/" + name + ".json)")
    }
  }
}

function blocks(items: DocContentBlock[] = []): string {
  return items.map(format).filter(Boolean).join("\n\n")
}

/** Use the same source and examples for the clipboard, Markdown URLs and complete reference. */
export function docMarkdown(doc: DocPage) {
  const body = blocks(doc.blocks)
  if (body.startsWith("# ")) return body + "\n"
  return ["# " + doc.title, doc.description, body].filter(Boolean).join("\n\n") + "\n"
}
