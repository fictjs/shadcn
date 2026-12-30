import { expect } from '@playwright/test'

export async function checkGalleryConversation(page, mount) {
  await mount('attachment-example')
  const actions = page.locator('[data-slot=example]').filter({ hasText: 'Triggers' })
  await actions.getByRole('button', { name: 'Remove attachment', exact: true }).press('Enter')
  await expect(actions.getByText('contract-review.pdf')).toHaveCount(0)
  await actions.getByRole('button', { name: 'Restore attachment' }).click()
  await expect(actions.getByText('contract-review.pdf')).toBeVisible()
  const preview = actions.getByRole('button', { name: 'Preview research-summary.pdf' })
  await preview.press('Enter')
  await expect(page.getByRole('dialog', { name: 'research-summary.pdf' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(preview).toBeFocused()
  await mount('bubble-example')
  await page.getByRole('button', { name: 'Show more' }).click()
  await expect(page.getByRole('button', { name: 'Show less' })).toBeVisible()
  await mount('marker-example')
  await page.getByRole('button', { name: 'Marker as a button' }).click()
  await expect(page.getByText('You clicked the button')).toBeVisible()
  await page.getByRole('button', { name: 'Explored 4 files' }).click()
  await expect(page.getByRole('dialog', { name: 'File Activity' })).toBeVisible()
  await page.keyboard.press('Escape')
}
