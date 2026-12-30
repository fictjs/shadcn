import { expect } from '@playwright/test'

export async function checkGalleryChat(page, mount) {
  await mount('message-scroller-example')
  const draft = page.getByRole('textbox', { name: 'Next message' })
  const send = page.getByRole('button', { name: 'Send', exact: true })
  const stop = page.getByRole('button', { name: 'Stop', exact: true })
  await expect(draft).toHaveValue('Hello there!')
  await send.click()
  await expect(page.getByText('Hello there!', { exact: true })).toBeVisible()
  await expect(stop).toBeVisible()
  await expect(page.getByText("Hey, how's it going?", { exact: true })).toBeVisible({ timeout: 9000 })
  await expect(draft).toHaveValue(/^I'm prototyping an AI chat/)
  await send.click()
  await stop.click()
  await expect(page.getByText('Status: ready')).toBeVisible()
  await expect(send).toBeEnabled()
  await expect(page.getByText('Recommended layout')).toHaveCount(0)
  await mount('message-scroller-example')
  await expect(draft).toHaveValue('Hello there!')
}
