import { render } from "fict"
import { createTypeset, parseTypeset, typesetQuery } from "../../../packages/typeset/src"
import { previews } from "./specimens"
import "./typeset-preview.css"

const fonts = import.meta.glob("./generated/src/design/fonts/*.ts")
const root = document.getElementById("specimen")!
const frame = window.frameElement
const host = frame?.ownerDocument
const preferred = matchMedia("(prefers-color-scheme: dark)")
let current = ""
let dispose: (() => void) | undefined
let revision = 0

function syncTheme() {
  document.documentElement.classList.toggle("dark", host ? host.documentElement.classList.contains("dark") : preferred.matches)
}

async function update() {
  const version = ++revision
  const query = new URLSearchParams(frame?.getAttribute("data-typeset") ?? location.search)
  if (root.dataset.previewItem) query.set("item", root.dataset.previewItem)
  const params = parseTypeset(query)
  const preset = createTypeset(params)
  const selected = new Set([params.body, params.heading, params.mono])
  root.setAttribute("aria-busy", "true")
  await Promise.all([...selected].filter(name => name !== "inherit").map(name =>
    fonts["./generated/src/design/fonts/" + name + ".ts"]()
  ))
  if (version !== revision) return
  root.className = preset.className
  root.style.maxInlineSize = preset.width
  for (const [name, value] of Object.entries(preset.variables)) root.style.setProperty(name, value)
  if (params.item !== current) {
    dispose?.()
    current = params.item
    const Specimen = previews[params.item]
    dispose = render(() => <Specimen />, root)
    window.scrollTo(0, 0)
  }
  root.dataset.typeset = typesetQuery(params)
  root.setAttribute("aria-busy", "false")
}

function refresh() {
  update().catch(error => {
    console.error(error)
    root.setAttribute("aria-busy", "false")
    root.setAttribute("role", "alert")
    root.textContent = "The preview could not load. Reload the page to try again."
  })
}

syncTheme()
refresh()
if (frame && host) {
  new MutationObserver(syncTheme).observe(host.documentElement, { attributes: true, attributeFilter: ["class"] })
  new MutationObserver(refresh).observe(frame, { attributes: true, attributeFilter: ["data-typeset"] })
  // Keep keyboard actions available after the user focuses the document.
  document.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.altKey || event.isComposing) return
    const key = event.key.toLowerCase()
    const supported = event.ctrlKey || event.metaKey ? ["z", "y"] : ["d", "r"]
    if (!supported.includes(key)) return
    const forwarded = new KeyboardEvent("keydown", {
      key, ctrlKey: event.ctrlKey, metaKey: event.metaKey, shiftKey: event.shiftKey, cancelable: true,
    })
    if (!host.dispatchEvent(forwarded)) event.preventDefault()
  })
} else {
  preferred.addEventListener("change", syncTheme)
}
