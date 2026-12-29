import { expect } from '@playwright/test'

export async function checkPlan(page, mount) {
  await mount('plan-demo')
  const replay = page.getByRole('button', { name: 'Replay', exact: true })
  await replay.click()
  await expect(page.locator('[data-status=running]').first()).toBeVisible()
  await expect(replay).toBeEnabled({ timeout: 8000 })
  await expect(page.getByText("The new palette is ready to preview.", { exact: true })).toBeVisible()
  await expect(page.getByText('4 of 4')).toBeVisible()
  await page.getByRole('button', { name: /Update theme/ }).click()
  await expect(page.getByText('Verify contrast')).toBeHidden()
}
