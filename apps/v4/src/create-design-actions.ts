import type { ExportDesign } from "./create-export"
import { writeClipboardText } from "./clipboard"
import { changesFromControl, readCreateDesign, shuffleDesign, type CreateDesign } from "./create-design"

function parseInput(text: string) {
  const value = text.trim().replace(/^--preset\s+/i, "")
  if (!/^https?:\/\//i.test(value)) return readCreateDesign(new URLSearchParams({ preset: value }))
  try {
    return readCreateDesign(new URL(value).searchParams)
  } catch {
    return null
  }
}

export function wireDesignActions(
  panel: HTMLElement, get: () => CreateDesign, update: (value: CreateDesign) => void,
  guideSettings: () => Pick<ExportDesign, "project" | "template" | "monorepo" | "tsx" | "cssVariables" | "item">,
) {
  const locks = new Set<string>()
  const buttons = panel.querySelectorAll<HTMLButtonElement>("[data-design-lock]")
  for (const button of Array.from(buttons)) {
    const key = button.dataset.designLock!
    button.addEventListener("click", () => {
      if (locks.has(key)) locks.delete(key)
      else locks.add(key)
      button.setAttribute("aria-pressed", String(locks.has(key)))
    })
  }
  const undo = panel.querySelector<HTMLButtonElement>("[data-design-undo]")
  const redo = panel.querySelector<HTMLButtonElement>("[data-design-redo]")
  const past: CreateDesign[] = []
  const future: CreateDesign[] = []
  const reflect = () => {
    if (undo) undo.disabled = !past.length
    if (redo) redo.disabled = !future.length
  }
  const change = (next: CreateDesign) => {
    const current = get()
    if (JSON.stringify(current) === JSON.stringify(next)) return
    past.push(current)
    future.length = 0
    update(next)
    reflect()
  }
  const shuffle = () => change(shuffleDesign(get(), locks))
  panel.querySelector("[data-design-shuffle]")?.addEventListener("click", shuffle)
  const travel = (from: CreateDesign[], to: CreateDesign[]) => {
    const saved = from.pop()
    if (!saved) return
    to.push(get())
    update(saved)
    reflect()
  }
  undo?.addEventListener("click", () => travel(past, future))
  redo?.addEventListener("click", () => travel(future, past))
  panel.addEventListener("change", event => {
    const next = changesFromControl(get(), event.target)
    if (next) change(next)
  })
  panel.querySelector("[data-create-reset]")?.addEventListener("click", () => {
    locks.clear()
    buttons.forEach(button => button.setAttribute("aria-pressed", "false"))
    past.length = 0
    future.length = 0
    reflect()
  })
  reflect()
  const scope = panel.querySelector<HTMLSelectElement>("[data-preset-scope]")
  const downloadError = panel.querySelector<HTMLElement>(".create-design-download [role=alert]")
  if (scope && downloadError) {
    panel.querySelector("[data-create-reset]")?.addEventListener("click", () => {
      scope.value = "all"
      downloadError.hidden = true
    })
    for (const button of Array.from(panel.querySelectorAll<HTMLButtonElement>("[data-download-preset]"))) {
      button.addEventListener("click", async () => {
        const { preset, rtl, pointer } = get()
        if (!preset) return
        const only = scope.value
        const json = button.dataset.downloadPreset === "json"
        const project = !json && only === "all" ? guideSettings() : undefined
        downloadError.hidden = true
        button.disabled = true
        try {
          const { downloadPreset } = await import("./create-export")
          downloadPreset({ preset, rtl, pointer, ...project }, only, json)
        } catch {
          downloadError.hidden = false
        } finally {
          button.disabled = false
        }
      })
    }
  }
  const copy = panel.querySelector<HTMLButtonElement>("[data-copy-preset]")
  copy?.addEventListener("click", () => {
    const code = panel.querySelector("[data-design-editor] output")?.textContent
    if (code) writeClipboardText(code, copy)
  })

  const dialog = panel.querySelector<HTMLDialogElement>(".create-open-preset")
  const form = dialog?.querySelector("form")
  const input = form?.querySelector("input")
  const error = form?.querySelector<HTMLElement>('[role="alert"]')
  if (!dialog || !form || !input || !error) return
  const clearError = () => {
    error.hidden = true
    input.removeAttribute("aria-invalid")
  }
  const open = () => {
    form.reset()
    clearError()
    dialog.showModal()
    input.focus()
  }
  input.addEventListener("input", clearError)
  panel.querySelector("[data-open-preset]")?.addEventListener("click", open)
  panel.querySelector("[data-cancel-preset]")?.addEventListener("click", () => dialog.close())
  form.addEventListener("submit", event => {
    event.preventDefault()
    const next = parseInput(input.value)
    if (!next?.preset) {
      error.hidden = false
      input.setAttribute("aria-invalid", "true")
      input.focus()
      return
    }
    dialog.close()
    change(next)
  })
  const handleKey = (event: KeyboardEvent) => {
    // Elements in a demo belong to a different window, so instanceof checks
    // against the outer document would miss focused controls.
    const target = event.target as HTMLElement | null
    if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey ||
        dialog.open || target?.isContentEditable || target?.closest?.("input, select, textarea, [role=textbox]")) return
    const key = event.key.toLowerCase()
    if ((event.metaKey || event.ctrlKey) && (key === "z" || key === "y" && event.ctrlKey)) {
      event.preventDefault()
      if (key === "y" || event.shiftKey) travel(future, past)
      else travel(past, future)
      return
    }
    if (key === "r" && !event.metaKey && !event.ctrlKey) {
      event.preventDefault()
      if (event.shiftKey) panel.querySelector<HTMLButtonElement>("[data-create-reset]")?.click()
      else shuffle()
      return
    }
    if (event.key === "o" && !event.shiftKey && !event.metaKey && !event.ctrlKey) {
      event.preventDefault()
      open()
    }
  }
  document.addEventListener("keydown", handleKey)
  const listen = (frame: HTMLIFrameElement) => frame.contentDocument?.addEventListener("keydown", handleKey)
  panel.querySelectorAll<HTMLIFrameElement>(".create-preview-stage iframe.registry-preview").forEach(listen)
  panel.addEventListener("load", event => {
    const frame = event.target
    if (frame instanceof HTMLIFrameElement && frame.matches(".create-preview-stage iframe.registry-preview")) listen(frame)
  }, true)
}
