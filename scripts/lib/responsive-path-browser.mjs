import { expect } from '@playwright/test'

export async function checkResponsivePath(page, mount) {
  const viewport = page.viewportSize()
  try {
    await page.setViewportSize({ width: 1080, height: 760 })
    await mount('breadcrumb-responsive')
    const trigger = page.getByRole('button', { name: 'Show path' })
    await trigger.click()
    const menu = page.getByRole('menu')
    await expect(menu.getByRole('menuitem')).toHaveCount(3)
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await page.setViewportSize({ width: 375, height: 760 })
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    await trigger.click()
    const sheet = page.getByRole('dialog')
    await expect(sheet).toHaveAccessibleName('Navigate to')
    await expect(sheet.getByRole('link', { name: 'Components' })).toHaveAttribute('href', '#components')
    await page.keyboard.press('Escape')
    await expect(sheet).toBeHidden()
  } finally {
    await page.setViewportSize(viewport)
  }
}
