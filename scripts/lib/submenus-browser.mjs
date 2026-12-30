import { expect } from '@playwright/test'

export async function checkSubmenus(page, mount) {
  for (const [id, parent, branch, child] of [
    ['dropdown-menu-demo', 'Open', 'Invite users', 'Email'],
    ['context-menu-demo', 'Right click here', 'More Tools', 'Developer Tools'],
    ['menubar-demo', 'File', 'Share', 'Email link'],
  ]) {
    await mount(id)
    const root = page.locator('#app')
    const before = await root.getAttribute('style')
    await root.evaluate(el => {
      el.style.transform = 'translateZ(0)'
      el.style.overflow = 'hidden'
    })
    const reachable = el => {
      const { x, y, width, height } = el.getBoundingClientRect()
      return el.contains(el.ownerDocument.elementFromPoint(x + width / 2, y + height / 2))
    }
    await page.getByText(parent, { exact: true }).click({ button: id === 'context-menu-demo' ? 'right' : 'left' })
    const trigger = page.getByRole('menuitem', { name: branch })
    const option = page.getByRole('menuitem', { name: child, exact: true })
    await expect(trigger).toHaveAttribute('data-slot', id.slice(0, -5) + '-sub-trigger')
    await expect(trigger.locator('svg[aria-hidden="true"]').last()).toBeVisible()
    await expect.poll(() => trigger.evaluate(reachable)).toBe(true)
    await trigger.hover()
    await expect(option).toBeVisible()
    await expect.poll(() => option.evaluate(reachable)).toBe(true)
    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(option).toBeVisible()
    await option.press('ArrowLeft')
    await expect(trigger).toBeFocused()
    await expect(option).toBeHidden()
    await trigger.press('ArrowRight')
    await expect(option).toBeVisible()
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await root.evaluate((el, style) => {
      if (style === null) el.removeAttribute('style')
      else el.setAttribute('style', style)
    }, before)
  }
  await mount('menubar-demo')
  await page.getByRole('menuitem', { name: 'File', exact: true }).click()
  await page.getByRole('menuitem', { name: 'Share' }).hover()
  await expect(page.getByRole('menuitem', { name: 'Email link' })).toBeVisible()
  const { width, height } = page.viewportSize()
  await page.mouse.click(width - 10, height - 10)
  await expect(page.getByRole('menu')).toHaveCount(0)
}
