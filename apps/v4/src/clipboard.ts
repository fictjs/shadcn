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

// The document's Fict scope can be very large. Read the same static Markdown
// as the public endpoint without resuming or serializing that scope again.
export function wireMarkdownCopy() {
  const button = document.querySelector<HTMLButtonElement>("button[data-copy-markdown]")
  const href = button?.dataset.copyMarkdown
  if (!button || !href) return
  button.addEventListener("click", async () => {
    if (button.disabled) return
    button.disabled = true
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable")
      const text = fetch(href).then(response => {
        if (!response.ok || response.headers.get("content-type")?.includes("text/html")) {
          throw new Error("Markdown unavailable")
        }
        return response.text()
      })
      if (typeof navigator.clipboard.write === "function" && typeof ClipboardItem !== "undefined") {
        // Start the write during the user activation, including in WebKit.
        const data = text.then(value => new Blob([value], { type: "text/plain" }))
        await Promise.all([data, navigator.clipboard.write([new ClipboardItem({ "text/plain": data })])])
      } else {
        await navigator.clipboard.writeText(await text)
      }
      button.dataset.copied = "true"
      window.setTimeout(() => { delete button.dataset.copied }, 2000)
    } catch {
      const fallback = document.createElement("a")
      fallback.className = button.className
      fallback.href = href
      fallback.textContent = "Open Markdown"
      button.replaceWith(fallback)
      fallback.focus()
    } finally {
      button.disabled = false
    }
  })
}
