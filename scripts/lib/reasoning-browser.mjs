import { expect } from '@playwright/test'

export async function checkReasoning(page, mount) {
  await mount('reasoning-demo')
  const replay = page.getByRole('button', { name: 'Replay', exact: true })
  await replay.click()
  await expect(page.getByText('Reading timings')).toBeVisible()
  await expect(replay).toBeEnabled({ timeout: 8000 })
  await expect(page.getByText("The upload was the slowest stage.", { exact: true })).toBeVisible()
  await expect(page.getByText(/assets took 92 seconds/)).toBeVisible()
  await page.getByRole('button', { name: /Timing summary/ }).click()
  await expect(page.getByText(/assets took 92 seconds/)).toBeHidden()
}
