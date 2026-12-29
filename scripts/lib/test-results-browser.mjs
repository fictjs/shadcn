import { expect } from '@playwright/test'

export async function checkTestResults(page, mount) {
  await mount('test-results-demo')
  const replay = page.getByRole('button', { name: 'Replay', exact: true })
  await replay.click()
  await expect(page.getByText('Running tests')).toBeVisible()
  await expect(replay).toBeEnabled({ timeout: 8000 })
  await expect(page.getByText("One focus test failed and one touch test was skipped.", { exact: true })).toBeVisible()
  await expect(page.getByText(/Expected focus on the trigger/)).toBeVisible()
  await expect(page.getByText('skipped', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: /theme.test.ts/ }).click()
  await expect(page.getByText('persists a selection')).toBeVisible()
}
