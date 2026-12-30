import { writeClipboardText } from "./clipboard"
import { readCreateDesign, type CreateDesign } from "./create-design"

function parseInput(text: string) {
  const value = text.trim().replace(/^--preset\s+/i, "")
  if (!/^https?:\/\//i.test(value)) return readCreateDesign(new URLSearchParams({ preset: value }))
  try {
    return readCreateDesign(new URL(value).searchParams)
  } catch {
    return null
  }
}

export function wireDesignActions(panel: HTMLElement, update: (value: CreateDesign) => void) {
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
    update(next)
  })
  document.addEventListener("keydown", event => {
    const target = event.target
    if (event.defaultPrevented || event.isComposing || event.repeat || event.altKey ||
        dialog.open || target instanceof HTMLElement && (target.isContentEditable || target.closest("input, select, textarea"))) return
    if (event.key === "o" && !event.shiftKey && !event.metaKey && !event.ctrlKey) {
      event.preventDefault()
      open()
    }
  })
}
