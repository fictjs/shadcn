import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { chdir, cwd, execPath, stdout } from 'node:process'
import { pathToFileURL } from 'node:url'
import { chromium, expect } from '@playwright/test'
import fict from '@fictjs/vite-plugin'
import { build, preview } from 'vite'

import {
  componentStyles, DEFAULT_CONFIG, listBuiltinComponentNames, renderComponentFiles, runDiff,
} from '../dist/index.js'

const repo = path.resolve(import.meta.dirname, '..')
const original = cwd()
const root = mkdtempSync(path.join(repo, 'fictcn-styles-'))
const write = (file, content) => {
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, content)
}
const cli = (...args) => execFileSync(execPath, [path.join(repo, 'dist/bin/fictcn.js'), ...args], { stdio: 'pipe' })
const iconLibraries = ['hugeicons', 'phosphor', 'remixicon', 'tabler', 'lucide']
const heights = { vega: 36, nova: 32, maia: 36, lyra: 32, mira: 28, luma: 36, sera: 40, rhea: 32 }

function generate() {
  write('package.json', JSON.stringify({ type: 'module', name: 'styles-consumer', private: true }))
  cli('init', '--style', 'mira', '--skip-install')
  cli('add', '--all', '--skip-install')
  cli('apply', '--rtl', '--skip-install')
  const imports = [`import { DirectionProvider, useDirection } from '@/components/ui/direction'`]
  const demos = []
  const inline = {
    ...DEFAULT_CONFIG, style: 'mira', componentsDir: 'src/components/inline', cssVariables: false,
    design: { baseColor: 'olive', theme: 'blue' },
  }
  for (const file of renderComponentFiles('button', inline)) write(file.relativePath, file.content)
  imports.push("import { Button as InlineButton } from '@/components/inline/button'")
  demos.push('<section id="inline"><InlineButton>Inline colors</InlineButton></section>')
  for (const library of iconLibraries) {
    cli('apply', '--icon-library', library, '--skip-install')
    const file = 'src/lib/component-icons.ts'
    write('src/lib/icons-' + library + '.ts', readFileSync(file, 'utf8'))
    const localName = library[0].toUpperCase() + library.slice(1)
    imports.push(`import { SelectorIcon as ${localName} } from '@/lib/icons-${library}'`)
    demos.push(`<${localName} class="size-4" title="${library}" />`)
  }
  for (const { name } of componentStyles) {
    // Use the CLI-installed files for Mira. Install the others side by side
    // in their own component directories with the same scaffold and aliases.
    const folder = name === 'mira' ? 'ui' : name
    const config = { ...DEFAULT_CONFIG, componentsDir: 'src/components/' + folder, style: name }
    if (folder !== 'ui') {
      for (const id of listBuiltinComponentNames()) {
        for (const file of renderComponentFiles(id, config)) {
          if (file.relativePath.startsWith(config.componentsDir + '/')) write(file.relativePath, file.content)
        }
      }
    }
    const title = name[0].toUpperCase() + name.slice(1)
    for (const part of ['Button', 'Input', 'Card', 'Switch']) {
      imports.push(`import { ${part} as ${title}${part} } from '@/components/${folder}/${part.toLowerCase()}'`)
    }
    imports.push(`import { Alert as ${title}Alert, AlertTitle as ${title}Title } from '@/components/${folder}/alert'`)
    imports.push(`import { Avatar as ${title}Avatar, AvatarGroup as ${title}Avatars, AvatarGroupCount as ${title}Count } from '@/components/${folder}/avatar'`)
    imports.push(`import { RadioGroup as ${title}Radios, RadioGroupItem as ${title}Radio } from '@/components/${folder}/radio-group'`)
    const combo = ['Combobox', 'ComboboxInput', 'ComboboxContent', 'ComboboxEmpty', 'ComboboxList', 'ComboboxItem']
    imports.push(`import { ${combo.map(part => part + ' as ' + title + part).join(', ')} } from '@/components/${folder}/combobox'`)
    imports.push(`import { NativeSelect as ${title}Native } from '@/components/${folder}/native-select'`)
    imports.push(`import { InputGroup as ${title}Group, InputGroupInput as ${title}Control, InputGroupAddon as ${title}Addon } from '@/components/${folder}/input-group'`)
    imports.push(`import { Progress as ${title}Progress, ProgressLabel as ${title}Label, ProgressTrack as ${title}Track } from '@/components/${folder}/progress'`)
    demos.push(`<section id="${name}">
      <${title}Card>
        <${title}Alert><svg width="16" height="16" /><${title}Title>Alert</${title}Title></${title}Alert>
        <${title}Avatars>
          <${title}Avatar size="lg" />
          <${title}Count>+5</${title}Count>
        </${title}Avatars>
        <${title}Button>Send</${title}Button>
        <${title}Button size="icon" aria-label="Plus">+</${title}Button>
        <${title}Button asChild class="h-12"><a href="#${name}">Help</a></${title}Button>
        <${title}Input aria-label="Message" />
        <${title}Group>
          <${title}Control aria-label="Search" />
          <${title}Addon>Find</${title}Addon>
        </${title}Group>
        <${title}Combobox items={['Paris', 'Roma']}>
          <${title}ComboboxInput aria-label="City" />
          <${title}ComboboxContent>
            <${title}ComboboxEmpty>No matches</${title}ComboboxEmpty>
            <${title}ComboboxList<string>>{city => <${title}ComboboxItem value={city}>{city}</${title}ComboboxItem>}</${title}ComboboxList>
          </${title}ComboboxContent>
        </${title}Combobox>
        <${title}Native aria-label="Language"><option>Português</option></${title}Native>
        <${title}Radios aria-label="Format" defaultValue="text">
          <${title}Radio value="text" aria-label="Text" />
          <${title}Radio value="audio" aria-label="Audio" />
        </${title}Radios>
        <${title}Switch aria-label="Volume" />
        <${title}Switch aria-label="Mute" size="sm" />
        <${title}Progress value={40}>
          <${title}Label>Upload</${title}Label>
          <${title}Track />
        </${title}Progress>
      </${title}Card>
    </section>`)
  }
  write('DirectionControls.tsx', readFileSync(path.join(repo, 'scripts/fixtures/style-direction.tsx'), 'utf8'))
  imports.push("import { DirectionControls } from './DirectionControls'")
  write('Demo.tsx', imports.join('\n') + `
    function DirectionProbe() {
      const dir = useDirection()
      return <output>{dir()}</output>
    }
    export function Demo() {
      return <main dir="ltr">
        <DirectionProvider>
          <DirectionProbe />
          <DirectionProvider dir="ltr"><DirectionProbe /></DirectionProvider>
        </DirectionProvider>
        <DirectionControls />
        ${demos.join('\n')}
      </main>
    }
  `)
  write('server.tsx', `import { renderToString } from '@fictjs/ssr'
    import { Demo } from './Demo'
    export const html = renderToString(() => <Demo />)`)
  write('index.html', '<!doctype html><div id="app"></div><script type="module" src="/client.tsx"></script>')
  write('client.tsx', `import { render } from 'fict'
    import './src/styles/globals.css'
    import { Demo } from './Demo'
    render(() => <Demo />, document.getElementById('app')!)`)
}

function config() {
  return {
    root, configFile: false, plugins: [fict()], logLevel: 'error',
    resolve: { alias: { '@': path.join(root, 'src') } },
  }
}

async function checkDirection(page) {
  for (const [id, dir, next] of [['project', 'rtl', 'ArrowLeft'], ['provider', 'ltr', 'ArrowRight']]) {
    const root = page.locator('#' + id + '-direction')
    for (const slot of ['accordion', 'menubar', 'radio-group', 'tabs', 'toggle-group', 'navigation-menu', 'input-otp', 'scroll-area', 'slider']) {
      await expect(root.locator('[data-slot=' + slot + ']')).toHaveAttribute('dir', dir)
    }
    for (const slot of ['accordion-trigger', 'menubar-trigger', 'radio-group-item', 'tabs-trigger', 'toggle-group-item', 'navigation-menu-link']) {
      const items = root.locator('[data-slot=' + slot + ']')
      await items.first().press(next)
      await expect(items.nth(1)).toBeFocused()
    }
    await expect(root.getByRole('radiogroup', { name: 'Delivery' }).getByRole('radio', { name: 'Two' })).toBeChecked()
    const select = root.getByRole('combobox', { name: 'Actions' })
    await expect(select).toHaveCSS('direction', dir)
    await select.click()
    const list = page.getByRole('listbox')
    await expect(list).toHaveAttribute('data-side', dir === 'rtl' ? 'right' : 'left')
    await expect(list).toHaveCSS('direction', dir)
    await page.keyboard.press('Escape')
    await expect(select).toBeFocused()
    const slider = root.getByRole('slider')
    await slider.press(next)
    await expect(slider).toHaveAttribute('aria-valuenow', '51')
  }
  const button = name => page.getByRole('button', { name, exact: true })
  const panel = async (slot, side) => {
    const content = page.locator('[data-slot=' + slot + '-content]')
    await expect(content).toHaveAttribute('data-side', side)
    await expect(content).toHaveCSS('direction', 'rtl')
    await page.keyboard.press('Escape')
    await page.mouse.move(0, 0)
    await expect(content).toBeHidden()
  }
  await button('Tools').click()
  await panel('popover', 'right')
  await button('Hint').focus()
  await panel('tooltip', 'right')
  await button('Profile').hover()
  await panel('hover-card', 'left')
  await expect(page.locator('#explicit-direction')).toHaveAttribute('dir', 'rtl')
  const dynamic = page.locator('#dynamic-direction')
  await expect(dynamic).toHaveAttribute('dir', 'ltr')
  await page.getByRole('button', { name: 'Inherit project direction' }).click()
  await expect(dynamic).toHaveAttribute('dir', 'rtl')
}

async function check(url) {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error))
    await page.goto(url)
    await expect(page.locator('html')).toHaveCSS('direction', 'rtl')
    await expect(page.locator('main > output')).toHaveText(['rtl', 'ltr'])
    await checkDirection(page)
    for (const name of iconLibraries) {
      const svg = page.getByRole('img', { name, exact: true })
      await expect(svg).toHaveAttribute('data-icon-library', name)
      await expect(svg).toHaveCSS('width', '16px')
      await expect(svg.locator('path').first()).toBeVisible()
    }
    await page.addStyleTag({ content: '* { transition: none !important }' })
    // Minification can turn OKLCH literals into sRGB. Compare painted
    // channels with one unit of rounding tolerance, independent of syntax.
    const inline = page.locator('#inline button')
    for (const [dark, expected] of [[false, [20, 71, 230]], [true, [25, 60, 184]]]) {
      const rgb = await inline.evaluate((node, dark) => {
        node.parentElement.classList.toggle('dark', dark)
        node.style.setProperty('--fictcn-primary', 'red')
        const canvas = globalThis.document.createElement('canvas').getContext('2d')
        canvas.fillStyle = globalThis.getComputedStyle(node).backgroundColor
        canvas.fillRect(0, 0, 1, 1)
        return Array.from(canvas.getImageData(0, 0, 1, 1).data)
      }, dark)
      expect(rgb[3]).toBe(255)
      expect(expected.every((channel, index) => Math.abs(channel - rgb[index]) <= 1)).toBe(true)
    }
    for (const { name } of componentStyles) {
      const section = page.locator('#' + name)
      const height = heights[name] + 'px'
      const card = section.locator('[data-slot=card]')
      await expect(card).toHaveCSS('display', 'flex')
      await expect(card).toHaveCSS('flex-direction', 'column')
      await expect(section.locator('[data-slot=alert-title]')).toHaveCSS('grid-column-start', '2')
      await expect(section.locator('[data-slot=avatar-group-count]')).toHaveCSS('width', '40px')
      await expect(section.getByRole('button', { name: 'Send' })).toHaveCSS('height', height)
      await expect(section.getByRole('button', { name: 'Plus' })).toHaveCSS('width', height)
      await expect(section.getByRole('link')).toHaveCSS('height', '48px')
      const radio = label => section.getByRole('radio', { name: label, exact: true })
      const marker = label => radio(label).locator('[data-slot=radio-group-indicator]')
      await expect(marker('Text')).toBeVisible()
      await expect(marker('Audio')).toBeHidden()
      await radio('Audio').click()
      await expect(marker('Text')).toBeHidden()
      await expect(marker('Audio')).toBeVisible()
      const group = section.locator('[data-slot=input-group]')
      await expect(group).toHaveCSS('height', height)
      const addon = group.locator('[data-slot=input-group-addon]')
      const control = group.getByRole('textbox')
      expect((await addon.boundingBox()).x).toBeLessThan((await control.boundingBox()).x)
      await addon.click()
      await expect(control).toBeFocused()
      const input = section.getByRole('textbox', { name: 'Message' })
      await expect(input).toHaveCSS('height', height)
      const city = section.getByRole('combobox', { name: 'City' })
      await city.fill('xyz')
      await expect(section.getByText('No matches'), name + ' empty search').toBeVisible()
      await city.fill('Par')
      await expect(section.getByText('No matches')).toHaveCount(0)
      await expect(section.getByRole('option', { name: 'Paris' })).toBeVisible()
      await city.press('Escape')
      const progress = section.getByRole('progressbar')
      const track = section.locator('[data-slot=progress-track]')
      await expect(track).toBeVisible()
      expect((await progress.boundingBox()).height).toBeGreaterThan((await track.boundingBox()).height)
      const switches = section.getByRole('switch')
      await expect(switches).toHaveCount(2)
      for (const dir of ['ltr', 'rtl']) {
        await section.evaluate((node, direction) => node.setAttribute('dir', direction), dir)
        const select = section.getByRole('combobox', { name: 'Language' })
        const selectBox = await select.boundingBox()
        const icon = await section.locator('[data-slot=native-select-icon]').boundingBox()
        const iconAtStart = icon.x + icon.width / 2 < selectBox.x + selectBox.width / 2
        expect(iconAtStart, name + ' ' + dir + ' select icon').toBe(dir === 'rtl')
        const clearance = await select.evaluate(node => {
          const css = globalThis.getComputedStyle(node)
          return parseFloat(css.paddingInlineEnd) - parseFloat(css.paddingInlineStart)
        })
        expect(clearance, name + ' ' + dir + ' select padding').toBeGreaterThan(0)
        for (const button of await switches.all()) {
          const thumb = () => button.evaluate(track => {
            const rail = track.getBoundingClientRect()
            const knob = track.querySelector('[data-slot=switch-thumb]').getBoundingClientRect()
            return Math.sign(knob.left + knob.right - rail.left - rail.right)
          })
          const start = dir === 'rtl' ? 1 : -1
          expect(await thumb(), name + ' ' + dir + ' off').toBe(start)
          await button.press('Space')
          expect(await thumb(), name + ' ' + dir + ' on').toBe(-start)
          await button.press('Space')
        }
      }
      await input.fill(name)
      await expect(input).toHaveValue(name)
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}

try {
  chdir(root)
  generate()
  assert.deepEqual((await runDiff({ cwd: root })).changed, [])
  await build({ ...config(), build: { ssr: path.join(root, 'server.tsx'), outDir: 'dist-ssr' } })
  const { html } = await import(pathToFileURL(path.join(root, 'dist-ssr/server.js')).href)
  for (const dir of ['ltr', 'rtl']) {
    for (const slot of ['accordion', 'menubar']) {
      assert.match(html, new RegExp(`<div(?=[^>]*data-slot="${slot}")(?=[^>]* dir="${dir}")[^>]*>`))
    }
  }
  for (const { name } of componentStyles) assert.ok(html.includes(`id="${name}"`))
  for (const library of iconLibraries) assert.ok(html.includes(`data-icon-library="${library}"`))
  await build(config())
  const server = await preview({ root, configFile: false, preview: { host: '127.0.0.1', port: 0 } })
  try {
    await check(server.resolvedUrls.local[0])
    stdout.write(`Verified ${componentStyles.length} installed component styles in SSR and Chromium.\n`)
  } finally {
    await server.close()
  }
} finally {
  chdir(original)
  rmSync(root, { recursive: true, force: true })
}
