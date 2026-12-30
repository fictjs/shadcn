import { expect } from '@playwright/test'

export async function checkGalleryLayout(page, mount) {
  await mount('aspect-ratio-demo')
  await expect(page.locator('[data-slot="aspect-ratio"] img')).toHaveCount(1)
  await mount('table-demo')
  await expect(page.locator('[data-slot="table-container"] table[data-slot="table"]')).toHaveCount(1)
  for (const [part, count] of Object.entries({ header: 1, body: 1, footer: 1, caption: 1, head: 4, row: 9, cell: 30 })) {
    await expect(page.locator('[data-slot="table-' + part + '"]')).toHaveCount(count)
  }
  await mount('collapsible-demo')
  const details = page.getByRole('button', { name: 'Toggle details' })
  await expect(page.locator('[data-slot="collapsible"] button')).toHaveCount(1)
  await details.press('Space')
  await expect(page.locator('[data-slot="collapsible-content"]')).toContainText('100 Market St')
  await details.press('Enter')
  await expect(details).toHaveAttribute('aria-expanded', 'false')
  await mount('accordion-example')
  const trigger = page.getByRole('button', { name: 'Is it accessible?' }).first()
  await expect(trigger).toHaveAttribute('data-slot', 'accordion-trigger')
  await expect(trigger.locator('svg[data-slot="accordion-trigger-icon"]')).toHaveAttribute('aria-hidden', 'true')
  await expect(page.getByRole('heading', { name: 'Is it accessible?' }).first()).toBeVisible()
  await trigger.press('Space')
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByText(/Yes. It adheres to the WAI-ARIA/).first()).toBeVisible()
  await expect(page.locator('[data-slot="accordion-content-inner"]').first()).toBeVisible()
  await trigger.press('ArrowDown')
  await expect(page.getByRole('button', { name: 'Is it styled?' }).first()).toBeFocused()
  await trigger.press('Enter')
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
}
