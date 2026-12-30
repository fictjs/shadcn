import { expect } from '@playwright/test'

export async function checkTableDrag(page, mount, example) {
  await mount(example)
  const button = name => page.getByRole('button', { name: 'Move ' + name })
  const stages = page.getByRole('rowheader')
  const write = button('Write')
  await write.press('Space')
  await expect(page.locator('[data-dragging] th')).toHaveText('Write')
  await write.press('End')
  await expect(page.locator('[data-drop-target] th')).toHaveText('Ship')
  await write.press('Space')
  await expect(stages).toHaveText(['Review', 'Ship', 'Write'])
  await expect(page.getByRole('status')).toContainText('Write dropped')
  const point = async target => {
    const box = await target.boundingBox()
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  }
  const start = await point(write)
  const end = await point(button('Review'))
  await page.mouse.move(start.x, start.y)
  await page.mouse.down()
  await page.mouse.move(end.x, end.y, { steps: 5 })
  await page.mouse.up()
  await expect(stages).toHaveText(['Write', 'Review', 'Ship'])
  await expect(page.locator('[aria-selected=true] th')).toHaveText('Review')
  await expect(page.locator('[draganddrophooks], [data-dragging], [data-drop-target]')).toHaveCount(0)
}
