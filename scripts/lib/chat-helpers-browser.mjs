import { expect } from '@playwright/test'

export async function checkChatHelpers(page, mount) {
  const button = name => page.getByRole('button', { name, exact: true })
  for (const id of ['ai-sdk-helper-demo', 'tanstack-ai-helper-demo']) {
    await mount(id)
    const question = page.getByLabel('Suggested question')
    await button('Add files').click()
    await page.getByRole('menuitem', { name: 'Web Search' }).click()
    await expect(button('Clear context')).toBeVisible()
    await expect(question).toHaveValue(/follow new messages/)
    await button('Send').click()
    await expect(button('Stop')).toBeVisible()
    await expect(page.locator('[data-slot=message]').first()).toContainText('Web Search')
    await expect(button('Clear context')).toHaveCount(0)
    await expect(question).toHaveValue(/return to the latest reply/)
    await expect(page.getByText(/back through history/)).toBeVisible()
    await button('Send').click()
    await expect(question).toHaveValue('Conversation finished')
    await expect(button('Send')).toBeDisabled()
    await expect(page.locator('[data-slot=message]')).toHaveCount(4)
    await button('Reset').click()
    await expect(page.locator('[data-slot=message]')).toHaveCount(0)
    await button('Send').click()
    await button('Stop').click()
    await expect(button('Reset')).toBeEnabled()
    await button('Reset').click()
    await expect(question).toHaveValue(/follow new messages/)
  }
}
