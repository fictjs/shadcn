import { expect } from '@playwright/test'

export async function checkScroller(page, mount, example) {
  await mount(example)
  const box = page.getByRole('region', { name: 'Messages' })
  const log = page.getByRole('log')
  const end = page.locator('[data-direction="end"]')
  const start = page.locator('[data-direction="start"]')
  const top = () => box.evaluate(node => Math.round(node.scrollTop))
  const row = id => page.locator('[data-message-id="' + id + '"]')
  const add = (id, options = {}) => log.evaluate((node, { id, prepend, anchor }) => {
    const item = node.ownerDocument.createElement('div')
    item.dataset.messageId = id
    item.dataset.scrollAnchor = String(Boolean(anchor))
    item.style.height = '60px'
    item.textContent = id
    node.insertBefore(item, prepend ? node.firstChild : node.querySelector('[data-message-scroller-spacer]'))
  }, { id, ...options })

  await expect(log).toHaveAttribute('aria-relevant', 'additions')
  await expect.poll(top).toBe(400)
  await expect(page.locator('[data-pending-scroll]')).toHaveCount(0)
  await expect(end).toHaveAttribute('data-active', 'false')
  await expect(start).toHaveAttribute('data-active', 'true')
  await expect(start).toHaveClass(/base replacement/)
  await expect(start).toHaveText('Scroll to start')
  await expect(end).toHaveAttribute('data-target', 'end')
  await expect(end).toHaveAttribute('data-available', 'false')
  await add('reply')
  await expect.poll(top).toBe(460)
  await page.getByText('Middle', { exact: true }).click()
  await expect.poll(top).toBe(170)
  await expect(page.locator('output')).toHaveText('m3|m3,m4,m5,m6')
  const before = await row('m4').boundingBox()
  await add('older', { prepend: true })
  await expect.poll(top).toBe(230)
  expect((await row('m4').boundingBox()).y).toBeCloseTo(before.y)
  await add('while-reading')
  await expect(end).toHaveAttribute('data-active', 'true')
  await expect(end).toHaveAttribute('data-available', 'true')
  await end.click()
  await expect.poll(top).toBe(580)
  await row('while-reading').evaluate(node => { node.style.height = '120px' })
  await expect.poll(top).toBe(640)

  await add('next-turn', { anchor: true })
  await expect.poll(top).toBe(820)
  await expect(end).toHaveAttribute('data-active', 'false')
  await expect(page.locator('output')).toHaveText('next-turn|next-turn')
  await add('partial')
  await expect(page.locator('output')).toHaveText('next-turn|next-turn,partial')
  await expect.poll(top).toBe(820)
  await box.dispatchEvent('wheel', { deltaY: -80 })
  await box.evaluate(node => { node.scrollTop = 360 })
  await expect.poll(top).toBe(360)
  await add('more')
  await expect(end).toHaveAttribute('data-active', 'true')
  await expect.poll(top).toBe(360)
  await start.click()
  await expect.poll(top).toBe(0)
  const restore = page.getByText('Restore', { exact: true })
  await restore.click()
  await expect(restore).toHaveAttribute('data-handled', 'false')
  await add('future')
  await expect.poll(top).toBe(0)

  // Refreshes from a history query can recreate every row, even when the
  // messages themselves have stable IDs. Preserve the current reading line.
  await page.getByText('Middle', { exact: true }).click()
  await expect.poll(top).toBe(230)
  const reading = await row('m4').boundingBox()
  await log.evaluate(node => {
    const rows = [...node.querySelectorAll('[data-message-id]')]
    for (const item of rows) item.replaceWith(item.cloneNode(true))
    const first = node.ownerDocument.createElement('div')
    first.dataset.messageId = 'oldest'
    first.dataset.scrollAnchor = 'true'
    first.style.height = '80px'
    node.prepend(first)
  })
  await expect.poll(top).toBe(310)
  expect((await row('m4').boundingBox()).y).toBeCloseTo(reading.y)

  // A restore issued before the first message arrives is queued instead.
  await log.evaluate(node => node.querySelectorAll('[data-message-id]').forEach(item => item.remove()))
  await expect(page.locator('output')).toHaveText('null|')
  await restore.click()
  await expect(restore).toHaveAttribute('data-handled', 'true')
  await log.evaluate(node => {
    for (const id of ['one', 'future', 'three', 'four', 'five', 'six']) {
      const item = node.ownerDocument.createElement('div')
      item.dataset.messageId = id
      item.style.height = '60px'
      node.insertBefore(item, node.querySelector('[data-message-scroller-spacer]'))
    }
  })
  await expect.poll(top).toBe(60)

  await log.evaluate(node => Object.assign(node.style, {
    display: 'flex', flexDirection: 'column', padding: '16px 0 12px', rowGap: '8px',
  }))
  const align = position => page.getByText('Align ' + position, { exact: true }).click()
  await align('start')
  await expect.poll(top).toBe(132)
  await align('center')
  await expect.poll(top).toBe(76)
  await align('end')
  await expect.poll(top).toBe(28)
  await align('nearest')
  await expect.poll(top).toBe(28)
  await align('last')
  await expect.poll(top).toBe(336)
  await expect(end).toHaveAttribute('data-active', 'false')
  await start.click()
  await expect.poll(top).toBe(0)
  await expect(log.locator('[data-message-scroller-spacer]')).toBeHidden()
}
