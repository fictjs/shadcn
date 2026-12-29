import { expect } from '@playwright/test'

export async function checkTask(page, mount) {
  await mount('task-demo')
  const replay = page.getByRole('button', { name: 'Replay', exact: true })
  await replay.click()
  await expect(page.getByText('Finding the route')).toBeVisible()
  await expect(replay).toBeEnabled({ timeout: 8000 })
  await expect(page.getByText("The settings route lives in src/routes.ts.", { exact: true })).toBeVisible()
  await expect(page.getByText('Checked the route table')).toBeVisible()
}
