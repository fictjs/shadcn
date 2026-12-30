import { expect } from '@playwright/test'

export async function checkStackTrace(page, mount) {
  await mount('stack-trace-demo')
  const replay = page.getByRole('button', { name: 'Replay', exact: true })
  await replay.click()
  await expect(replay).toBeEnabled({ timeout: 8000 })
  await expect(page.getByText("The invalid date reaches formatDate in src/dates.ts.", { exact: true })).toBeVisible()
  await expect(page.getByText('3 frames')).toBeVisible()
  await expect(page.getByText(/table.tsx:21:9/)).toBeVisible()
  const internal = page.getByRole('button', { name: '1 framework frame' })
  await expect(page.getByText(/Date.toISOString/)).toBeHidden()
  await internal.press('Enter')
  await expect(page.getByText(/Date.toISOString/)).toBeVisible()
  await page.getByRole('button', { name: /RangeError/ }).click()
  await expect(page.getByText(/table.tsx:21:9/)).toBeHidden()
  await mount('stack-trace-frames')
  await internal.click()
  await expect(page.getByText('Date.toISOString (native)')).toBeVisible()
}
