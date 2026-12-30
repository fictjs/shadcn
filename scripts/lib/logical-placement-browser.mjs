import { expect } from '@playwright/test'

export async function checkLogicalPlacement(page, mount, example) {
  await mount(example)
  await expect(page.locator('output')).toHaveText('end/start')
  const trigger = page.getByRole('combobox', { name: 'Position' })
  const select = page.locator('[data-slot="select-content"]')
  const anchor = await trigger.boundingBox()
  await trigger.click()
  await expect(select).toHaveAttribute('data-side', 'right')
  await expect(select).toHaveAttribute('data-align', 'start')
  await expect.poll(async () => {
    const box = await select.boundingBox()
    return Math.abs(box.x - anchor.x - anchor.width - 11) + Math.abs(box.y - anchor.y)
  }).toBeLessThan(2)
  await page.keyboard.press('Escape')
  for (const [name, align, offset] of [['Edge', 'end', -14], ['Centered', 'center', 12]]) {
    const button = page.getByRole('combobox', { name })
    const host = await button.boundingBox()
    await button.click()
    await expect(select).toHaveAttribute('data-align', align)
    await expect(select).toHaveAttribute('data-align-trigger', 'false')
    await expect.poll(async () => {
      const panel = await select.boundingBox()
      const x = panel.x - host.x + (align === 'center' ? (panel.width - host.width) / 2 : 0)
      return Math.abs(x - offset)
    }).toBeLessThan(1)
    await page.keyboard.press('Escape')
    await expect(button).toBeFocused()
  }
  const direction = page.getByRole('combobox', { name: 'Direction' })
  const attached = page.locator('#panel-ref')
  await expect(direction).toHaveCSS('direction', 'ltr')
  await direction.click()
  await expect(select).toHaveAttribute('data-side', 'left')
  await expect(select).toHaveCSS('direction', 'ltr')
  await expect(attached).toHaveText('attached')
  const almond = select.getByRole('option', { name: 'Almond' })
  await expect(almond).toBeFocused()
  await almond.press('F2')
  await expect(select).toHaveAttribute('data-side', 'right')
  await expect(select).toHaveCSS('direction', 'rtl')
  await expect(select.locator('..')).toHaveCSS('direction', 'rtl')
  await expect(almond).toBeFocused()
  await expect(almond).toHaveAttribute('aria-selected', 'true')
  await almond.press('Escape')
  await expect(attached).toHaveText('detached')
  await expect(direction).toHaveCSS('direction', 'rtl')
  await expect(direction).toBeFocused()
  const input = page.getByRole('combobox', { name: 'Destination' })
  const container = input => page.locator('[data-slot="combobox"]').filter({ has: input })
  const root = container(input)
  const content = page.locator('[data-slot="combobox-content"]')
  await input.click()
  await expect(content).toHaveAttribute('data-side', 'left')
  await expect(content).toHaveAttribute('data-align', 'end')
  await expect.poll(async () => {
    const box = await content.boundingBox()
    const host = await root.boundingBox()
    return Math.abs(host.x - box.x - box.width - 9) + Math.abs(box.y + box.height - host.y - host.height)
  }).toBeLessThan(2)
  await input.press('Escape')
  for (const [name, align, dir, offset] of [['Timezone', 'center', 'rtl', -28], ['Region', 'end', 'ltr', -10]]) {
    const field = page.getByRole('combobox', { name })
    await field.click()
    await expect(content).toHaveAttribute('data-align', align)
    await expect(content).toHaveCSS('direction', dir)
    const shift = async () => {
      const panel = await content.boundingBox()
      const host = await container(field).boundingBox()
      const edge = align === 'center' ? 0.5 : 1
      return Math.round(panel.x - host.x + (panel.width - host.width) * edge)
    }
    await expect.poll(shift).toBe(offset)
    if (name === 'Timezone') {
      // Finish the initial ResizeObserver and autoUpdate callbacks first.
      await page.evaluate(() => new Promise(done => {
        globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(() => done(null)))
      }))
      await field.press('F2')
      await expect.poll(shift).toBe(16)
      await expect(field).toBeFocused()
    }
    await field.press('Escape')
  }
}
