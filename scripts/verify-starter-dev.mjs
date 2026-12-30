import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { chdir, cwd, execPath, stdout } from 'node:process'
import { pathToFileURL } from 'node:url'

import { chromium, expect } from '@playwright/test'

// Use each starter's own compiler, Vite and dependency cache. The first
// request can pass even when Vite loses Hooks metadata on the next launch.
const root = cwd()
const bin = path.resolve(import.meta.dirname, '../dist/bin/fictcn.js')
const browser = await chromium.launch()
const scratch = mkdtempSync(path.join(tmpdir(), 'fictcn-dev-'))
try {
  for (const template of ['vite', 'kit', 'start']) {
    const js = template === 'kit'
    const vite = template === 'vite'
    execFileSync(execPath, [bin, 'create', '--name', template, '--template', template,
      ...(js ? ['--javascript'] : []), '--skip-install', 'input-group-button'], { cwd: scratch, stdio: 'inherit' })
    const app = path.join(scratch, template)
    chdir(app)
    execFileSync('pnpm', ['install', '--ignore-workspace', '--no-frozen-lockfile', '--ignore-scripts', '--prefer-offline'],
      { stdio: 'inherit' })
    const local = createRequire(path.join(app, 'package.json'))
    assert.equal(local('./package.json').scripts.dev, 'vite')
    const { createServer } = await import(pathToFileURL(local.resolve('vite')).href)
    const entry = vite ? 'src/App' : 'src/routes/index'
    writeFileSync(entry + (js ? '.jsx' : '.tsx'), `import { useCounter } from '@fictjs/hooks'
import { Button } from '${vite ? '@' : '~'}/components/ui/button'

export default function Counter() {
  const counter = useCounter()
  const twice = counter.count() * 2
  return <main><Button onClick={() => counter.inc()}>Count {counter.count()}</Button><p>Double {twice}</p></main>
}
`)
    for (const mode of ['cold', 'warm']) {
      const server = await createServer({ root: app, server: { host: '127.0.0.1', port: 0 }, logLevel: 'warn' })
      const page = await browser.newPage()
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      try {
        await server.listen()
        const response = await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })
        expect(response.ok(), `${response.status()} ${response.url()}`).toBe(true)
        if (!vite) expect(await response.text()).toContain('Double')
        const button = page.getByRole('button', { name: 'Count 0' })
        await expect(button).toBeVisible()
        await button.click()
        await expect(page.getByRole('button')).toHaveText('Count 1')
        await expect(page.locator('main p')).toHaveText('Double 2')
        assert.deepEqual(errors, [])
        stdout.write(`Verified ${template} dev server (${mode})\n`)
      } finally {
        await page.close()
        await server.close()
      }
    }
  }
} finally {
  chdir(root)
  await browser.close()
  rmSync(scratch, { recursive: true, force: true })
}
