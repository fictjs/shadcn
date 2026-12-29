import { expect } from '@playwright/test'

export async function checkSubagent(page, mount) {
  await mount('subagent-demo')
  const replay = page.getByRole('button', { name: 'Replay', exact: true })
  await replay.click()
  await expect(page.getByText('Working')).toBeVisible()
  await expect(page.locator('[data-status=running]').first()).toBeVisible()
  await expect(replay).toBeEnabled({ timeout: 8000 })
  await expect(page.getByText("The peer range allows a newer patch version.", { exact: true })).toBeVisible()
  await expect(page.getByText('Complete')).toBeVisible()
  await expect(page.getByText('The lockfile includes a newer peer.')).toBeVisible()
}
