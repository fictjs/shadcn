import { expect } from '@playwright/test'

export async function checkMenuPlacement(page, mount, example) {
  await mount(example)
  const button = name => page.getByRole('button', { name })
  const menu = page.getByRole('menu')
  const position = async (side, delta) => {
    await expect(menu).toHaveAttribute('data-side', side)
    await expect(menu).toHaveAttribute('data-align', 'start')
    await expect.poll(async () => {
      const [x, y] = delta(await menu.boundingBox())
      return Math.abs(x) + Math.abs(y)
    }).toBeLessThan(2)
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
  }
  const action = await button('Actions').boundingBox()
  await button('Actions').click()
  await expect(menu).toHaveClass(/\bpositioned\b/)
  await position('bottom', box => [box.x - action.x + 8, box.y - action.y - action.height - 10])
  const override = await button('Override').boundingBox()
  await button('Override').click()
  await position('top', box => [box.x - override.x - 4, override.y - box.y - box.height - 5])
  const canvas = await page.getByText('Canvas').boundingBox()
  const x = Math.floor(canvas.x + canvas.width / 2)
  const y = Math.floor(canvas.y + canvas.height / 2)
  await page.mouse.click(x, y, { button: 'right' })
  await position('right', box => [box.x - x - 12, box.y - y - 6])
  await expect(page.locator('[placement], [offset], [crossoffset]')).toHaveCount(0)
}
