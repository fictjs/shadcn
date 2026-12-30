import { expect } from '@playwright/test'

export async function checkNavigationViewport(page, mount) {
  for (const [locale, trigger, labels] of [
    [null, 'With Icon', ['Backlog', 'To Do', 'Done']],
    ['ar', 'مع أيقونة', ['قائمة الانتظار', 'المهام', 'منجز']],
    ['he', 'עם אייקון', ['רשימת המתנה', 'לעשות', 'הושלם']],
    ['en', 'With Icon', ['Backlog', 'To Do', 'Done']],
  ]) {
    if (!locale || locale === 'ar') await mount(locale ? 'navigation-menu-rtl' : 'navigation-menu-demo')
    if (locale) await page.getByLabel('Preview language').selectOption(locale)
    const button = page.getByRole('button', { name: trigger })
    await button.press('Enter')
    const links = page.locator('[data-slot=navigation-menu-content]').getByRole('link')
    await expect(links).toHaveText(labels)
    await expect(links.locator('svg')).toHaveCount(3)
    await page.keyboard.press('Escape')
    await expect(button).toBeFocused()
  }
  await mount('navigation-menu-example')
  const basic = page.locator('[data-slot=navigation-menu][aria-label="Quick start"]')
  await basic.getByRole('button', { name: 'With Icon' }).press('Enter')
  await expect(basic.getByRole('link', { name: 'Backlog' })).toBeVisible()
  await page.keyboard.press('Escape')
  const menu = page.locator('[data-slot=example]').filter({ hasText: 'With Viewport' }).locator('[data-slot=navigation-menu][data-viewport=true]')
  const trigger = menu.getByRole('button', { name: 'Getting started' })
  await trigger.press('Enter')
  const panel = menu.locator('[data-slot=navigation-menu-viewport]')
  await expect(panel.getByText('Introduction')).toBeVisible()
  await expect(panel.getByRole('link').first()).toHaveAttribute('href', '/docs')
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  const inline = page.locator('[data-slot=navigation-menu][data-viewport=false]')
  await inline.getByRole('button', { name: 'List', exact: true }).press('Enter')
  await expect(inline.getByText('Browse all components in the library.')).toBeVisible()
  await expect(inline.locator('[data-slot=navigation-menu-positioner]')).toHaveCount(0)
}
