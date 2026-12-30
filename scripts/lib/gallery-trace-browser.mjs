import { expect } from '@playwright/test'

export async function checkGalleryTrace(page, mount) {
  await mount('trace-example')
  const box = page.locator('[data-slot=example]').filter({ has: page.getByText('Chat', { exact: true }) })
  const send = box.getByRole('button', { name: 'Send message', exact: true })
  const completed = async text => {
    await expect(box.getByText(text)).toBeVisible({ timeout: 14000 })
    await expect(send).toBeEnabled({ timeout: 14000 })
  }
  await send.click()
  await completed(/Lisbon is 18°C/)
  const weather = box.getByRole('button', { name: /Got weather for Tokyo/ })
  await weather.click()
  await expect(box.getByText(/26°C, Clear sky/)).toBeVisible()
  await send.click()
  await completed(/NASA launched both Voyager/)
  await box.getByRole('button', { name: 'Used 2 sources' }).click()
  await expect(box.getByRole('link', { name: 'Voyager program' })).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/Voyager_program')
  await send.click()
  const confirm = box.getByRole('button', { name: 'Approve' })
  await expect(confirm).toBeVisible({ timeout: 14000 })
  await confirm.click()
  await expect(box.getByText(/The project runs on Node v24.18.0/)).toBeVisible({ timeout: 14000 })
  await box.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(box.getByText(/The project runs on Node/)).toHaveCount(0)
  await expect(send).toBeEnabled()
}
