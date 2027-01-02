import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { chdir, cwd, execPath, stdout } from 'node:process'
import { pathToFileURL, URL } from 'node:url'

import { chromium, expect } from '@playwright/test'

const hooks = '@fictjs/hooks'

// A second cold build can hide the regression. Track both Vite's index and
// the pre-bundled file the browser actually requests across server restarts.
function hooksCache(cacheDir) {
  const dir = path.join(cacheDir, 'deps')
  const metadata = path.join(dir, '_metadata.json')
  const entry = JSON.parse(readFileSync(metadata, 'utf8')).optimized[hooks]
  assert.ok(entry?.src && entry.file, 'Vite must pre-bundle @fictjs/hooks')
  const stamp = file => {
    const { ino, mtimeMs, size } = statSync(file)
    return { ino, mtimeMs, size }
  }
  return { file: entry.file, index: stamp(metadata), bundle: stamp(path.join(dir, entry.file)) }
}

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
    const { createServer, version } = await import(pathToFileURL(local.resolve('vite')).href)
    const entry = vite ? 'src/App' : 'src/routes/index'
    writeFileSync(entry + (js ? '.jsx' : '.tsx'), `import { useCounter } from '@fictjs/hooks'
import { Button } from '${vite ? '@' : '~'}/components/ui/button'

export default function Counter() {
  const counter = useCounter()
  const twice = counter.count() * 2
  return <main><Button onClick={() => counter.inc()}>Count {counter.count()}</Button><p>Double {twice}</p></main>
}
`)
    let coldCache
    for (const mode of ['cold', 'warm']) {
      const server = await createServer({ root: app, server: { host: '127.0.0.1', port: 0 }, logLevel: 'warn' })
      const page = await browser.newPage()
      const errors = []
      const responses = new Set()
      page.on('pageerror', error => errors.push(error.message))
      page.on('response', response => {
        if (response.ok()) responses.add(new URL(response.url()).pathname)
      })
      try {
        await server.listen()
        assert.ok(!server.environments.client.config.optimizeDeps.exclude?.includes(hooks), 'Hooks must not be excluded')
        if (mode === 'warm') assert.deepEqual(hooksCache(server.config.cacheDir), coldCache)
        // Read the initial SSR response before Vite can reload the page after dependency discovery.
        const response = await page.goto(server.resolvedUrls.local[0], { waitUntil: 'commit' })
        expect(response.ok(), `${response.status()} ${response.url()}`).toBe(true)
        if (!vite) expect(await response.text()).toContain('Double')
        await page.waitForLoadState('networkidle')
        const button = page.getByRole('button')
        await expect(button).toBeVisible()
        await expect(button).toHaveText('Count 0')
        for (const count of [1, 2]) {
          await button.click()
          await expect(button).toHaveText(`Count ${count}`)
          await expect(page.locator('main p')).toHaveText(`Double ${count * 2}`)
        }
        assert.deepEqual(errors, [])
        const cache = hooksCache(server.config.cacheDir)
        assert.ok([...responses].some(url => url.endsWith('/deps/' + cache.file)), 'Browser must load optimized Hooks')
        if (mode === 'cold') coldCache = cache
        else assert.deepEqual(cache, coldCache, 'Warm start must reuse the cold optimizer cache')
        stdout.write(`Verified ${template} dev server (${mode}, Vite ${version}, ${cache.file})\n`)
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
