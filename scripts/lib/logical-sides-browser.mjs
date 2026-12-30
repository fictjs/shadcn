import { expect } from '@playwright/test'

export async function checkLogicalSides(page, mount, example) {
  await mount(example)
  for (const [name, slot, side] of [
    ['Details', 'popover', 'left'],
    ['Actions', 'dropdown-menu', 'right'],
    ['Override', 'dropdown-menu', 'left'],
    ['Override', 'dropdown-menu', 'right'],
    ['Format', 'select', 'left'],
    ['City', 'combobox', 'right'],
  ]) {
    if (name === 'Override' && side === 'right') {
      await page.getByRole('button', { name: 'Change direction' }).click()
    }
    const button = page.getByRole(['Format', 'City'].includes(name) ? 'combobox' : 'button', { name })
    const a = await button.boundingBox()
    await button.click()
    const content = page.locator('[data-slot="' + slot + '-content"]')
    await expect(content).toHaveAttribute('data-side', side)
    await expect.poll(async () => {
      const b = await content.boundingBox()
      return side === 'left' ? a.x - b.x - b.width : b.x - a.x - a.width
    }).toBeGreaterThanOrEqual(-1)
    if (name === 'Actions') {
      const more = page.getByRole('menuitem', { name: 'More' })
      await more.focus()
      await page.keyboard.press('ArrowLeft')
      const nested = page.locator('[data-slot="dropdown-menu-sub-content"]')
      await expect(nested).toHaveAttribute('data-side', 'left')
      const trigger = await more.boundingBox()
      await expect.poll(async () => {
        const box = await nested.boundingBox()
        return box.x + box.width
      }).toBeLessThanOrEqual(trigger.x + 1)
      await page.keyboard.press('Escape')
      await expect(nested).toHaveCount(0)
    }
    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
  }
}
