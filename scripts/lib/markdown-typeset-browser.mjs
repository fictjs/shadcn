import { expect } from '@playwright/test'

export async function checkMarkdownTypeset(page, mount, name) {
  await mount(name)
  const article = page.locator('.typeset.typeset-article')
  await expect(article).toHaveCount(1)
  await expect(page.locator('[data-slot=markdown]').last()).not.toHaveClass(/typeset/)
  const header = article.locator('h1')
  await expect(header).toHaveText('Notes')
  expect(await header.evaluate(el => parseFloat(globalThis.getComputedStyle(el).fontSize) /
    parseFloat(globalThis.getComputedStyle(el.parentElement).fontSize))).toBeCloseTo(1.75)
  const table = article.locator('.typeset-scroll')
  await expect(table).toHaveCSS('overflow-x', 'auto')
  expect(await table.evaluate(node => node.scrollWidth > node.clientWidth)).toBe(true)
  const first = article.locator('p').first()
  const before = await first.boundingBox()
  await page.getByRole('button', { name: 'Append' }).click()
  await expect(article.locator('p').last()).toHaveText('A second block.')
  expect(await first.boundingBox()).toEqual(before)
}
