import { expect } from '@playwright/test'

export async function checkSubmenus(page, mount) {
  for (const [id, parent, branch, child] of [
    ['dropdown-menu-demo', 'Open', 'Invite users', 'Email'],
    ['context-menu-demo', 'Right click here', 'More Tools', 'Developer Tools'],
    ['menubar-demo', 'File', 'Share', 'Email link'],
  ]) {
    await mount(id)
    await page.getByText(parent, { exact: true }).click({ button: id === 'context-menu-demo' ? 'right' : 'left' })
    const trigger = page.getByRole('menuitem', { name: branch })
    const option = page.getByRole('menuitem', { name: child, exact: true })
    await expect(trigger).toHaveAttribute('data-slot', id.slice(0, -5) + '-sub-trigger')
    await expect(trigger.locator('svg[aria-hidden="true"]').last()).toBeVisible()
    await trigger.hover()
    await expect(option).toBeVisible()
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
  }
}
