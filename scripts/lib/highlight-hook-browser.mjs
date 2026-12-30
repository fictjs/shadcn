import { expect } from '@playwright/test'

export async function checkHighlightHook(page, mount) {
  await mount('use-highlighted-code-demo')
  const code = page.locator('pre code')
  await expect(code.locator('span span').first()).toBeVisible()
  await page.getByLabel('TypeScript input').fill('const n = 5\nconsole.log(n)')
  await expect(code.locator(':scope > span')).toHaveText(['const n = 5', 'console.log(n)'])
  await expect(code.locator('span span').first()).toBeVisible()
}
