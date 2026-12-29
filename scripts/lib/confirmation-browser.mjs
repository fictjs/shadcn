import { expect } from '@playwright/test'

export async function checkConfirmation(page, mount) {
  await mount('confirmation-demo')
  const button = name => page.getByRole('button', { name, exact: true })
  for (const approve of [false, true]) {
    await button('Start').click()
    await expect(button('Approve')).toBeEnabled()
    await button(approve ? 'Approve' : 'Decline').click()
    await expect(page.getByText(approve ? 'The preview is ready.' : 'No preview was generated.')).toBeVisible()
    await expect(button('Approve')).toHaveCount(0)
    await button('Reset').click()
    await expect(button('Start')).toBeEnabled()
  }
}
