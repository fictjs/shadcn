import { expect } from '@playwright/test'

export async function checkGalleryLayout(page, mount) {
  await mount('accordion-example')
  const trigger = page.getByRole('button', { name: 'Is it accessible?' }).first()
  await trigger.press('Space')
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByText(/Yes. It adheres to the WAI-ARIA/).first()).toBeVisible()
  await trigger.press('ArrowDown')
  await expect(page.getByRole('button', { name: 'Is it styled?' }).first()).toBeFocused()
  await trigger.press('Enter')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
}
