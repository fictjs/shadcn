import { expect } from '@playwright/test'

export async function checkSortable(page, mount, example) {
  await mount(example)
  const rows = page.locator('li')
  const button = name => page.getByRole('button', { name, exact: true })
  const first = button('Write')
  await first.press('Space')
  await first.press('End')
  await first.press('Escape')
  await expect(rows).toHaveText(['Write', 'Review', 'Ship'])
  await first.press('Enter')
  await first.press('ArrowDown')
  await first.press('Enter')
  await expect(rows).toHaveText(['Review', 'Write', 'Ship'])
  await expect(page.locator('output')).toContainText('2 of 3')
  const point = async name => {
    const rect = await button(name).boundingBox()
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
  }
  const start = await point('Ship')
  const end = await point('Review')
  await page.mouse.move(start.x, start.y)
  await page.mouse.down()
  await page.mouse.move(end.x, end.y, { steps: 5 })
  await page.mouse.up()
  await expect(rows).toHaveText(['Ship', 'Review', 'Write'])
  const cdp = await page.context().newCDPSession(page)
  try {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [end] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [start] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect(rows).toHaveText(['Review', 'Write', 'Ship'])
  } finally {
    await cdp.detach()
  }
}
