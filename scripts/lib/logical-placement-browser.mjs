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
  const input = page.getByRole('combobox', { name: 'Destination' })
  const root = page.locator('[data-slot="combobox"]')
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
}
