import { writeClipboardText } from "./clipboard"
import { changesFromControl, readCreateDesign, type CreateDesign } from "./create-design"

function parseInput(text: string) {
  const value = text.trim().replace(/^--preset\s+/i, "")
  if (!/^https?:\/\//i.test(value)) return readCreateDesign(new URLSearchParams({ preset: value }))
  try {
    return readCreateDesign(new URL(value).searchParams)
  } catch {
    return null
  }
}

export function wireDesignActions(panel: HTMLElement, get: () => CreateDesign, update: (value: CreateDesign) => void) {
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
    past.length = 0
    future.length = 0
    reflect()
  })
  reflect()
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
  document.addEventListener("keydown", event => {
    const target = event.target
    if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey ||
        dialog.open || target instanceof HTMLElement && (target.isContentEditable || target.closest("input, select, textarea"))) return
    const key = event.key.toLowerCase()
    if ((event.metaKey || event.ctrlKey) && (key === "z" || key === "y" && event.ctrlKey)) {
      event.preventDefault()
      if (key === "y" || event.shiftKey) travel(future, past)
      else travel(past, future)
      return
    }
    if (event.key === "o" && !event.shiftKey && !event.metaKey && !event.ctrlKey) {
      event.preventDefault()
      open()
    }
  })
}
