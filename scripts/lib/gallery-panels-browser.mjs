import { expect } from '@playwright/test'

export async function checkGalleryPanels(page, mount) {
  await mount('resizable-example')
  const panel = page.locator('[data-slot=example]').filter({ hasText: 'Controlled' })
  const handle = panel.getByRole('separator')
  await handle.press('Shift+ArrowRight')
  await expect(panel.getByText('40%')).toBeVisible()
  await expect(panel.getByText('60%')).toBeVisible()
  await handle.press('Home')
  await expect(panel.getByText('20%')).toBeVisible()
  await mount('tabs-example')
  const firstTabs = page.getByRole('tablist').first()
  const home = firstTabs.getByRole('tab', { name: 'Home' })
  await home.press('ArrowRight')
  await expect(firstTabs.getByRole('tab', { name: 'Settings' })).toHaveAttribute('aria-selected', 'true')
  await expect(home).toHaveAttribute('aria-selected', 'false')
}
