import {
  createTypeset, defaultTypeset, parseTypeset, shuffleTypeset, typesetOptions, typesetQuery,
  type DesignKey, type Typeset, type TypesetKey,
} from "../../../packages/typeset/src"
import sheet from "../../../packages/typeset/typeset.css?raw"

export function wireTypeset(page: HTMLElement) {
  const get = (key: string) => page.querySelector<HTMLButtonElement>(`[data-rhythm-${key}]`)!
  const undo = get("undo")
  const redo = get("redo")
  const frame = page.querySelector("iframe")!
  const dialog = page.querySelector("dialog")!
  const selects = Array.from(page.querySelectorAll<HTMLSelectElement>("select[data-rhythm-field]"))
  const locked = new Set<DesignKey>()
  const past: Typeset[] = []
  const future: Typeset[] = []
  let current = parseTypeset(location.search)

  function update() {
    const query = typesetQuery(current)
    const url = new URL(location.href)
    for (const key of Object.keys(typesetOptions)) url.searchParams.delete(key)
    for (const [key, value] of new URLSearchParams(query)) url.searchParams.set(key, value)
    if (url.href !== location.href) history.replaceState(history.state, "", url.href)
    frame.setAttribute("data-typeset", query)
    for (const select of selects) select.value = current[select.dataset.rhythmField as TypesetKey]
    undo.disabled = !past.length
    redo.disabled = !future.length
    page.dataset.typeset = query
  }

  function change(next: Typeset) {
    if (typesetQuery(next) === typesetQuery(current)) return
    past.push(current)
    if (past.length > 100) past.shift()
    future.length = 0
    current = next
    update()
  }

  function restore(source: Typeset[], target: Typeset[]) {
    const previous = source.pop()
    if (!previous) return
    target.push(current)
    current = previous
    update()
  }

  for (const select of selects) {
    select.addEventListener("change", () => {
      const params = new URLSearchParams(typesetQuery(current))
      params.set(select.dataset.rhythmField!, select.value)
      change(parseTypeset(params))
    })
  }
  for (const button of page.querySelectorAll<HTMLButtonElement>("[data-rhythm-lock]")) {
    const field = button.dataset.rhythmLock as DesignKey
    button.addEventListener("click", () => {
      if (locked.has(field)) locked.delete(field)
      else locked.add(field)
      button.setAttribute("aria-pressed", String(locked.has(field)))
    })
  }
  undo.addEventListener("click", () => restore(past, future))
  redo.addEventListener("click", () => restore(future, past))
  get("reset").addEventListener("click", () => change(defaultTypeset))
  get("shuffle").addEventListener("click", () => change(shuffleTypeset(current, locked)))
  const toggle = get("toggle")
  toggle.addEventListener("click", () => {
    const open = page.toggleAttribute("data-settings")
    toggle.setAttribute("aria-expanded", String(open))
    toggle.textContent = open ? "Done" : "Customize"
  })

  const status = page.querySelector<HTMLElement>("[data-rhythm-status]")!
  async function copy(text: string, button: HTMLButtonElement) {
    try {
      await navigator.clipboard.writeText(text)
      status.textContent = "Copied to clipboard"
      button.dataset.copied = "true"
      window.setTimeout(() => { delete button.dataset.copied }, 1800)
    } catch {
      status.textContent = "Clipboard unavailable. Select and copy the text manually."
      status.classList.remove("sr-only")
    }
  }
  get("share").addEventListener("click", () => void copy(location.href, get("share")))
  get("open").addEventListener("click", () => {
    const preset = createTypeset(current)
    const code = {
      install: "pnpm add " + preset.dependencies.join(" "),
      css: ['@import "./typeset.css";', ...preset.dependencies.map(name => `@import "${name}";`), "", preset.css].join("\n"),
      tsx: `<article class="${preset.className}">\n  {children}\n</article>`,
      markdown: `import { Markdown } from '@/components/ui/markdown'\n\nexport function Article(props: { text: string }) {\n  return <Markdown typeset class="${preset.name}" value={props.text} />\n}`,
    }
    for (const block of dialog.querySelectorAll<HTMLElement>("[data-rhythm-code]")) {
      block.textContent = code[block.dataset.rhythmCode as keyof typeof code]
    }
    dialog.showModal()
  })
  for (const button of dialog.querySelectorAll<HTMLButtonElement>("[data-rhythm-copy]")) {
    const key = button.dataset.rhythmCopy
    button.addEventListener("click", () => {
      const value = key === "base" ? sheet : dialog.querySelector(`[data-rhythm-code="${key}"]`)?.textContent
      if (value) void copy(value, button)
    })
  }
  document.addEventListener("keydown", event => {
    if (event.altKey || event.defaultPrevented || event.isComposing || dialog.open || document.querySelector(".site-search-overlay")) return
    if (event.target instanceof Element && event.target.closest("input,select,textarea,[contenteditable]")) return
    const key = event.key.toLowerCase()
    const modified = event.metaKey || event.ctrlKey
    if (modified && (key === "y" || key === "z")) {
      event.preventDefault()
      if (key === "y" || event.shiftKey) redo.click()
      else undo.click()
    } else if (!modified && key === "r") {
      event.preventDefault()
      get("shuffle").click()
    }
  })
  window.addEventListener("popstate", () => {
    past.length = future.length = 0
    current = parseTypeset(location.search)
    update()
  })
  update()
}
