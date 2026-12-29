export function writeClipboardText(value: string, source?: EventTarget | null): void {
  if (typeof navigator === "undefined" || !navigator.clipboard) {
    return
  }

  const button = source instanceof HTMLElement ? source : null

  navigator.clipboard.writeText(value).then(
    () => {
      if (!button) {
        return
      }

      button.dataset.copied = "true"
      window.setTimeout(() => {
        button.dataset.copied = "false"
      }, 2000)
    },
    () => {
      // Clipboard access can be denied; keep the interaction silent.
    },
  )
}
