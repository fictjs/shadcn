import { expect } from '@playwright/test'

export async function checkLogicalSides(page, mount, example) {
  await mount(example)
  for (const [name, slot, side] of [
    ['Details', 'popover', 'left'],
    ['Actions', 'dropdown-menu', 'right'],
    ['Format', 'select', 'left'],
    ['City', 'combobox', 'right'],
  ]) {
    const button = page.getByRole(['Format', 'City'].includes(name) ? 'combobox' : 'button', { name })
    const a = await button.boundingBox()
    await button.click()
    const content = page.locator('[data-slot="' + slot + '-content"]')
    await expect(content).toHaveAttribute('data-side', side)
    await expect.poll(async () => {
      const b = await content.boundingBox()
      return side === 'left' ? a.x - b.x - b.width : b.x - a.x - a.width
    }).toBeGreaterThanOrEqual(-1)
    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
  }
}
