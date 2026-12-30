import { expect } from '@playwright/test'

export async function checkCrossOffset(page, mount, example) {
  await mount(example)
  const popover = page.locator('[data-slot=popover-content]')
  const delta = async (name, panel, measure, shift) => {
    const button = page.getByRole('button', { name, exact: true })
    const anchor = await button.boundingBox()
    await button.click()
    await expect(panel).toBeVisible()
    await expect.poll(async () => Math.abs(measure(await panel.boundingBox(), anchor) - shift)).toBeLessThan(1)
    await page.keyboard.press('Escape')
    await expect(panel).toBeHidden()
    await expect(button).toBeFocused()
  }
  const right = (box, anchor) => box.x + box.width - anchor.x - anchor.width
  await delta('Center', popover, (box, anchor) => box.x - anchor.x + (box.width - anchor.width) / 2, -16)
  await delta('Side', popover, (box, anchor) => box.y - anchor.y + (box.height - anchor.height) / 2, 12)
  await delta('End', popover, right, -16)
  await delta('RTL', popover, right, -16)
  await delta('Options', page.getByRole('menu'), (box, anchor) => box.x - anchor.x, -4)
  const info = page.getByRole('button', { name: 'Info', exact: true })
  const center = async element => {
    const box = await element.boundingBox()
    return box ? box.x + box.width / 2 : NaN
  }
  await info.focus()
  const hint = page.locator('[data-slot=tooltip-content]')
  await expect(hint).toHaveAttribute('data-side', 'top')
  await expect.poll(async () => Math.abs(await center(hint) - await center(info) - 12)).toBeLessThan(1)
  const arrow = hint.locator('[data-slot=tooltip-arrow]')
  await expect(arrow).toBeVisible()
  await expect.poll(async () => Math.abs(await center(arrow) - await center(info))).toBeLessThan(1)
  await info.evaluate(element => { element.parentElement.style.marginTop = '4px' })
  await expect(hint).toHaveAttribute('data-side', 'bottom')
  await expect.poll(async () => Math.abs(await center(arrow) - await center(info))).toBeLessThan(1)
  await page.keyboard.press('Escape')
  const viewport = page.viewportSize()
  try {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.getByRole('button', { name: 'Center' }).click()
    await expect(popover).toHaveCSS('width', '140px')
    await expect.poll(async () => (await popover.boundingBox()).x).toBeGreaterThanOrEqual(4)
    await page.keyboard.press('Escape')
  } finally {
    await page.setViewportSize(viewport)
  }
}
