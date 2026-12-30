import { render, type FictNode } from "fict"
import { hasPreset, prepareDesign, syncDesign } from "./design"
import "./preview.css"

const items = import.meta.glob<{ default: () => FictNode }>("./generated/src/entries/**/*.ts")
const palettes = import.meta.glob("./generated/src/styles/themes/theme-*.css", { eager: true })
const root = document.getElementById("preview")!
const search = new URLSearchParams(location.search)
const name = root.dataset.previewItem || search.get("item") || ""
const frame = window.frameElement
const host = frame?.ownerDocument
const preferred = window.matchMedia("(prefers-color-scheme: dark)")

let activePalette = ""

function syncAppearance() {
  const dark = host ? host.documentElement.classList.contains("dark")
    : (localStorage.getItem("shadcn-v4-color-mode") || (preferred.matches ? "dark" : "light")) === "dark"
  document.documentElement.classList.toggle("dark", dark)
  const override = frame?.getAttribute("data-theme") ?? search.get("theme")
  if (activePalette) document.documentElement.classList.remove(activePalette)
  void syncDesign()
  if (hasPreset()) {
    delete document.documentElement.dataset.theme
    activePalette = ""
    return
  }
  if (override && palettes["./generated/src/styles/themes/" + override + ".css"]) {
    delete document.documentElement.dataset.theme
    activePalette = override
    document.documentElement.classList.add(override)
    return
  }
  activePalette = ""
  const theme = host?.body.dataset.activeTheme || localStorage.getItem("shadcn-v4-active-theme") || "neutral"
  if (palettes["./generated/src/styles/themes/theme-v4-" + theme + ".css"]) {
    document.documentElement.dataset.theme = theme
  } else {
    delete document.documentElement.dataset.theme
  }
}

// A copied recipe keeps root-relative links. Resolve them for the site only
// on interaction, including links inserted later by a dropdown or portal.
const site = import.meta.env.BASE_URL.replace(/\/preview\/$/, "")
function prepareSiteLink(event: Event) {
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null
  const href = link?.getAttribute("href")
  if (!link || link.hasAttribute("download") || !href || !/^\/(?:$|(?:docs|components|blocks|examples)(?:[/?#]|$))/.test(href)) return
  if (site && href !== site && !href.startsWith(site + "/")) link.setAttribute("href", site + href)
  if (host && !link.hasAttribute("target")) link.target = "_parent"
}

async function start() {
  const load = items["./generated/src/entries/" + name + ".ts"]
  if (!load) throw new Error("Unknown Fict example")
  document.title = name + " · Fict shadcn"
  const layout = root.dataset.layout || search.get("layout")
  root.dataset.layout = layout === "chart" || layout === "block" ? layout : "demo"
  await prepareDesign()
  const { default: Demo } = await load()
  syncAppearance()
  const observer = new MutationObserver(syncAppearance)
  if (host && frame) {
    observer.observe(frame, { attributes: true, attributeFilter: ["data-theme", "data-preset", "data-font", "data-pointer"] })
    observer.observe(host.documentElement, { attributes: true, attributeFilter: ["class"] })
    observer.observe(host.body, { attributes: true, attributeFilter: ["data-active-theme"] })
  }
  preferred.addEventListener("change", syncAppearance)
  const dispose = render(() => <Demo />, root)
  const linkEvents = ["focusin", "pointerover", "contextmenu", "click", "auxclick"]
  if (site || host) for (const type of linkEvents) document.addEventListener(type, prepareSiteLink, true)
  let resize: ResizeObserver | undefined
  if (frame && frame.getAttribute("data-registry-item") === name &&
      (layout === "chart" || frame.getAttribute("data-fit-content") === "true")) {
    resize = new ResizeObserver(() => {
      const height = Math.ceil(root.getBoundingClientRect().height)
      if (height > 0) frame.setAttribute("style", `height: ${height}px`)
    })
    resize.observe(root)
  }
  root.dataset.ready = name
  root.removeAttribute("aria-busy")
  window.addEventListener("pagehide", event => {
    if (event.persisted) return
    observer.disconnect()
    resize?.disconnect()
    preferred.removeEventListener("change", syncAppearance)
    for (const type of linkEvents) document.removeEventListener(type, prepareSiteLink, true)
    dispose()
  })
}

void start().catch(error => {
  root.removeAttribute("aria-busy")
  root.setAttribute("role", "alert")
  root.textContent = "This preview could not load."
  console.error(error)
})
