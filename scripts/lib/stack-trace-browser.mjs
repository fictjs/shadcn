import { expect } from '@playwright/test'

export async function checkStackTrace(page, mount) {
  await mount('stack-trace-demo')
  const replay = page.getByRole('button', { name: 'Replay', exact: true })
  await replay.click()
  await expect(replay).toBeEnabled({ timeout: 8000 })
  await expect(page.getByText("The invalid date reaches formatDate in src/dates.ts.", { exact: true })).toBeVisible()
  await expect(page.getByText('3 frames')).toBeVisible()
  await expect(page.getByText(/table.tsx:21:9/)).toBeVisible()
  await page.getByRole('button', { name: /RangeError/ }).click()
  await expect(page.getByText(/table.tsx:21:9/)).toBeHidden()
}
