import { expect } from '@playwright/test'

export async function checkGalleryDrawer(page, mount) {
  await mount('drawer-example')
  const section = label => page.locator('[data-slot=example]').filter({ has: page.getByText(label, { exact: true }) })
  const dialog = page.getByRole('dialog')
  await section('Custom Width and Height').getByRole('button', { name: 'Down' }).click()
  await expect(dialog).toHaveCSS('height', '256px')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await section('Snap Points').getByRole('button', { name: 'Open drawer' }).click()
  await dialog.getByRole('button', { name: 'Change drawer size' }).press('ArrowUp')
  await expect(dialog).toHaveAttribute('data-snap-point', '0.65')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await section('Demo').getByRole('button', { name: 'Open Drawer' }).click()
  await dialog.getByRole('button', { name: 'Increase' }).click()
  await expect(dialog.getByText('360')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
}
