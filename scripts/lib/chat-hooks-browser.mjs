import { expect } from '@playwright/test'

export async function checkChatHooks(page, mount) {
  await mount('create-tanstack-chat-demo')
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await page.getByText('Show answer').click()
  await expect(page.getByRole('listitem').last()).toContainText('Review the draft.')
  for (const name of ['use-chat-demo', 'use-tanstack-chat-demo']) {
    await mount(name)
    await page.getByText('Ask for a summary').click()
    await expect(page.getByRole('log')).toContainText('improved contrast.')
    await page.getByText('Clear chat').click()
    await expect(page.getByRole('log')).toBeEmpty()
  }
}
