import { expect } from '@playwright/test'

export async function checkTraceChat(page, mount) {
  const button = name => page.getByRole('button', { name })
  await mount('trace-thinking')
  await button('Send message').click()
  await expect(page.getByText('Yes. The documentation checks passed.')).toBeVisible()
  await button('Review summary').click()
  await expect(page.getByText(/all 42 internal links/)).toBeVisible()
  await button('Reset').click()
  await expect(button('Review summary')).toHaveCount(0)
  await mount('trace-tool-calls')
  await button('Send message').click()
  await expect(page.getByText(/Start the preview server/)).toBeVisible()
  await button(/build/).click()
  await expect(page.locator('pre')).toHaveText('Built 12 pages')
  await expect(page.locator('[data-status=error]')).toContainText('capture')
  await button(/capture/).click()
  await expect(page.locator('pre').last()).toHaveText('Preview server offline')
}
