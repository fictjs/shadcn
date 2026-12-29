import { expect } from '@playwright/test'

export async function checkTerminal(page, mount) {
  await mount('terminal-demo')
  const replay = page.getByRole('button', { name: 'Replay', exact: true })
  await replay.click()
  await expect(page.getByText('Running').first()).toBeVisible()
  await expect(replay).toBeEnabled({ timeout: 8000 })
  await expect(page.getByText("Both commands finished successfully.", { exact: true })).toBeVisible()
  await expect(page.getByText(/No warnings/)).toBeVisible()
  await expect(page.getByText(/Finished in 2.4s/)).toBeVisible()
  await expect(page.getByText('Exit 0')).toHaveCount(2)
  await mount('terminal-error')
  await expect(page.locator('[data-status=error]')).toHaveText(/Exit 1/)
}
