import { expect } from '@playwright/test'

export async function checkConfirmation(page, mount) {
  await mount('confirmation-demo')
  const button = name => page.getByRole('button', { name, exact: true })
  for (const approve of [false, true]) {
    await button('Start').click()
    await expect(button('Approve')).toBeEnabled()
    await expect(page.getByText(/Ask for approval before rendering/)).toBeVisible()
    await button('Thought').press('Enter')
    await expect(page.getByText(/Ask for approval before rendering/)).toBeHidden()
    await button(approve ? 'Approve' : 'Decline').click()
    await expect(page.getByText(approve ? 'The preview is ready.' : 'No preview was generated.')).toBeVisible()
    await expect(button('Approve')).toHaveCount(0)
    await expect(page.getByText(approve ? '3 pages' : 'Declined', { exact: true })).toBeVisible()
    await button('Reset').click()
    await expect(button('Start')).toBeEnabled()
  }
}
