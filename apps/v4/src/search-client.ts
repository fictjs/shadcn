import { searchSite, type SiteSearchEntry } from "./site-search"
import { withSiteBasePath } from "./site-path"

function resultLink(entry: SiteSearchEntry) {
  const link = document.createElement("a")
  link.href = withSiteBasePath(entry.href)
  link.className = "site-search-result"
  const add = (parent: HTMLElement, tag: string, className: string, text = "") => {
    const node = document.createElement(tag)
    node.className = className
    node.textContent = text
    parent.append(node)
    return node
  }
  const copy = add(link, "div", "site-search-result-copy")
  const head = add(copy, "div", "site-search-result-topline")
  add(head, "span", "site-search-kind", entry.kind)
  add(head, "span", "site-search-path", entry.href)
  add(copy, "strong", "", entry.title)
  add(copy, "p", "", entry.description)
  return link
}

export function wireSearch() {
  const trigger = document.querySelector<HTMLButtonElement>(".header-search-button")
  const dialog = document.querySelector<HTMLDialogElement>("#site-search-dialog")
  if (!dialog || !trigger) return
  const input = dialog.querySelector<HTMLInputElement>("#site-search-input")!
  const retry = dialog.querySelector<HTMLButtonElement>(".site-search-retry")!
  const close = dialog.querySelector<HTMLButtonElement>(".site-search-close")!
  const results = dialog.querySelector<HTMLElement>("#site-search-results")!
  const status = dialog.querySelector<HTMLElement>('[role="status"]')!
  let entries: SiteSearchEntry[] | undefined
  let loading = false

  const render = () => {
    if (!entries) return
    const visible = searchSite(entries, input.value)
    results.replaceChildren(...visible.map(resultLink))
    results.scrollTop = 0
    status.textContent = !input.value.trim() ? "Quick links" : !visible.length ? "No results found."
      : visible.length === 1 ? "1 result" : visible.length + " results"
  }
  const load = async () => {
    if (entries) return render()
    if (loading) return
    loading = true
    status.textContent = "Loading search results…"
    retry.hidden = true
    try {
      const response = await fetch(withSiteBasePath("/api/search.json"))
      if (!response.ok) throw new Error()
      const data = await response.json()
      if (!Array.isArray(data) || !data.every(item =>
        ["href", "title", "kind", "description", "keywords"].every(key => typeof item?.[key] === "string") &&
        /^\/[a-z0-9/#_-]*$/i.test(item.href) && !item.href.startsWith("//"))) throw new Error()
      entries = data
      if (dialog.open) render()
    } catch {
      status.textContent = "Search is unavailable."
      retry.hidden = false
    } finally {
      loading = false
    }
  }
  const siblings = dialog.parentElement!.querySelectorAll<HTMLElement>(":scope > header, :scope > main, :scope > footer")
  const open = () => {
    if (!dialog.open) {
      document.querySelector<HTMLElement>(".mobile-nav-overlay")?.click()
      trigger.setAttribute("aria-expanded", "true")
      input.value = ""
      dialog.showModal()
      siblings.forEach(node => node.setAttribute("aria-hidden", "true"))
      void load()
    }
    input.focus()
    input.select()
  }
  trigger.addEventListener("click", open)
  input.addEventListener("input", render)
  retry.addEventListener("click", () => {
    input.focus()
    void load()
  })
  close.addEventListener("click", () => dialog.close())
  dialog.addEventListener("close", () => {
    if (dialog.open) return
    siblings.forEach(node => {
      if (!node.inert) node.removeAttribute("aria-hidden")
    })
    trigger.setAttribute("aria-expanded", "false")
    results.replaceChildren()
    trigger.focus({ preventScroll: true })
  })
  dialog.addEventListener("click", event => {
    if (event.target instanceof Element && event.target.closest("a")) dialog.close()
    if (event.target !== dialog) return
    const bounds = dialog.getBoundingClientRect()
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close()
  })
  document.addEventListener("keydown", event => {
    if (event.isComposing) return
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault()
      open()
      return
    }
    if (!dialog.open || event.altKey || event.metaKey || event.ctrlKey) return
    const links = Array.from(results.querySelectorAll("a"))
    if (event.key === "Escape") {
      event.preventDefault()
      dialog.close()
    } else if (event.key === "Enter" && event.target === input) {
      event.preventDefault()
      links[0]?.click()
    } else if (links.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault()
      const order = [input, ...links]
      const current = Math.max(0, order.findIndex(node => node === event.target))
      const next = (current + (event.key === "ArrowDown" ? 1 : -1) + order.length) % order.length
      order[next].focus()
    }
  })
}
