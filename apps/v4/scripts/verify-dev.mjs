import { spawn } from "node:child_process"
import { once } from "node:events"
import { chromium, expect } from "@playwright/test"

// Exercise the real middleware server with the generated preview tree present.
// A production build does not run Vite's development dependency discovery.
const server = spawn(process.execPath, ["server.js"], {
  cwd: new URL("..", import.meta.url),
  env: { ...process.env, NODE_ENV: "development", PORT: "0" },
  stdio: ["ignore", "pipe", "pipe"],
})
const exit = once(server, "exit")
let log = ""
for (const stream of [server.stdout, server.stderr]) {
  stream.on("data", chunk => { log += chunk })
}

let browser
try {
  await expect.poll(() => log, { timeout: 30000 }).toContain("SSR server listening")
  const baseURL = log.match(/SSR server listening on (http:\/\/localhost:\d+)/)[1]
  browser = await chromium.launch()
  const page = await browser.newPage({ baseURL })
  const errors = []
  page.on("pageerror", error => errors.push(error.message))
  await page.goto("/docs/javascript")
  await expect(page.locator("html")).toHaveAttribute("data-client-ready", "true", { timeout: 30000 })
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("JavaScript")
  await page.goto("/create?item=button-group-example")
  const preview = page.frameLocator(".create-preview-stage iframe")
  await expect(preview.locator("#preview")).toHaveAttribute("data-ready", "button-group-example", { timeout: 30000 })
  await expect(preview.getByRole("button", { name: "Voice mode" })).toBeAttached()
  expect(errors).toEqual([])
  expect(log).not.toMatch(/Failed to run dependency scan|Skipping dependency pre-bundling|Pre-transform error/)
  console.log("Verified Vite development mode with an isolated component preview")
} catch (error) {
  console.error(log.slice(0, 2500))
  throw error
} finally {
  server.kill()
  await exit
  await browser?.close()
}
