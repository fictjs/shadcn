import { fileURLToPath } from "node:url"
import { createCanvas, GlobalFonts } from "@napi-rs/canvas"

// Use the same local Geist files in CI, the development server and the
// production endpoint. Only the server and the site exporter load Canvas.
for (const [name, family] of [["geist", "CardSans"], ["geist-mono", "CardMono"]]) {
  const url = import.meta.resolve(`@fontsource-variable/${name}/files/${name}-latin-wght-normal.woff2`)
  if (!GlobalFonts.registerFromPath(fileURLToPath(url), family)) throw new Error("Cannot load " + name)
}

function wrap(context, value, limit) {
  const lines = []
  let line = ""
  const fits = text => context.measureText(text).width <= 984
  for (const word of value.trim().split(/\s+/)) {
    const next = line ? line + " " + word : word
    if (fits(next)) {
      line = next
      continue
    }
    if (line) lines.push(line)
    line = ""
    if (lines.length === limit) break
    for (const letter of word) {
      if (!fits(line + letter)) {
        lines.push(line)
        line = ""
        if (lines.length === limit) break
      }
      line += letter
    }
    if (lines.length === limit) break
  }
  if (lines.length < limit) {
    if (line) lines.push(line)
  } else {
    const last = Array.from(lines.pop())
    while (last.length && !fits(last.join("") + "…")) last.pop()
    lines.push(last.join("") + "…")
  }
  return lines
}

export async function shareImage({ title, description }) {
  const canvas = createCanvas(1200, 628)
  const context = canvas.getContext("2d")
  context.fillStyle = "#09090b"
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.strokeStyle = "#37373b"
  context.lineWidth = 1
  context.beginPath()
  for (const y of [64.5, 563.5]) {
    context.moveTo(0, y)
    context.lineTo(canvas.width, y)
  }
  context.stroke()
  context.setLineDash([5, 5])
  context.beginPath()
  for (const x of [64.5, 1135.5]) {
    context.moveTo(x, 0)
    context.lineTo(x, canvas.height)
  }
  context.stroke()

  context.textBaseline = "top"
  context.fillStyle = "#fafafa"
  context.font = "600 74px CardSans"
  const headings = wrap(context, title, 2)
  context.font = "400 36px CardSans"
  const details = wrap(context, description, 3)
  let y = 268 - (headings.length * 82 + (details.length ? 24 : 0) + details.length * 47) / 2
  context.font = "600 74px CardSans"
  for (const line of headings) {
    context.fillText(line, 108, y)
    y += 82
  }
  y += 24
  context.fillStyle = "#b4b4bd"
  context.font = "400 36px CardSans"
  for (const line of details) {
    context.fillText(line, 108, y)
    y += 47
  }
  context.fillStyle = "#fafafa"
  context.font = "400 25px CardMono"
  context.fillText("Fict shadcn", 108, 490)
  context.setLineDash([])
  context.lineCap = "round"
  context.strokeStyle = "#fafafa"
  context.lineWidth = 6
  context.beginPath()
  context.moveTo(1052, 516)
  context.lineTo(1084, 484)
  context.moveTo(1070, 520)
  context.lineTo(1088, 502)
  context.stroke()
  return canvas.encode("png")
}
