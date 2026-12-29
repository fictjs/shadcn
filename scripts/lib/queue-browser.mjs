import { expect } from '@playwright/test'

export async function checkQueue(page, mount) {
  await mount('queue-demo')
  const replay = page.getByRole('button', { name: 'Replay', exact: true })
  await replay.click()
  await expect(page.getByText('4 to do')).toBeVisible()
  await expect(replay).toBeEnabled({ timeout: 8000 })
  await expect(page.getByText("All four items are complete.", { exact: true })).toBeVisible()
  await expect(page.getByText('4 completed')).toBeVisible()
  await expect(page.getByText('Nothing left to do')).toBeVisible()
  await page.getByRole('button', { name: '4 completed' }).click()
  await expect(page.getByText('Add keyboard tests')).toBeHidden()
}
