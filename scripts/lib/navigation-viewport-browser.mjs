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
    const triggers = page.locator('[data-slot=navigation-menu-trigger]')
    for (const [index, paths] of [
      [0, ['/docs', '/docs/installation', '/docs/components/fict/typography']],
      [1, ['alert-dialog', 'hover-card', 'progress', 'scroll-area', 'tabs', 'tooltip'].map(slug => '/docs/components/fict/' + slug)],
    ]) {
      await triggers.nth(index).press('Enter')
      await expect(links).toHaveCount(paths.length)
      await expect(links.first()).toBeInViewport({ ratio: 0.98 })
      await expect(links.last()).toBeInViewport({ ratio: 0.98 })
      expect(await links.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')))).toEqual(paths)
      await page.keyboard.press('Escape')
    }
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
  await expect(inline.getByRole('link', { name: /Changelog/ })).toHaveAttribute('href', '/docs/changelog')
  await expect(inline.locator('[data-slot=navigation-menu-positioner]')).toHaveCount(0)

  await mount('registry-navigation-position')
  for (const [name, side, align, gap, offset] of [
    ['End', 'bottom', 'end', 12, 8],
    ['RTL', 'bottom', 'end', 9, 6],
    ['Above', 'top', 'center', 11, 0],
    ['Side', 'right', 'center', 10, 2],
  ]) {
    const root = page.getByRole('navigation', { name, exact: true })
    const trigger = root.getByRole('button')
    await trigger.press('Enter')
    const positioner = root.locator('[data-slot=navigation-menu-positioner]')
    await expect(positioner).toHaveAttribute('data-side', side)
    await expect(positioner).toHaveAttribute('data-align', align)
    await expect(root.getByRole('link')).toBeInViewport({ ratio: 0.97 })
    await expect.poll(() => root.evaluate(element => {
      const menu = element.getBoundingClientRect()
      const popup = element.querySelector('[data-slot=navigation-menu-viewport]').getBoundingClientRect()
      const { side, align } = element.querySelector('[data-slot=navigation-menu-positioner]').dataset
      const vertical = side === 'right'
      const distance = vertical ? popup.left - menu.right
        : side === 'top' ? menu.top - popup.bottom : popup.top - menu.bottom
      const delta = vertical ? (popup.top + popup.bottom - menu.top - menu.bottom) / 2
        : align === 'center' ? (popup.left + popup.right - menu.left - menu.right) / 2
          : element.dir === 'rtl' ? popup.left - menu.left : menu.right - popup.right
      return [Math.round(distance), Math.round(delta)]
    })).toEqual([gap, offset])
    if (name === 'Side') await expect(positioner).toHaveCSS('z-index', '51')
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
  }
}
