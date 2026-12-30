import { expect } from '@playwright/test'

// Send a real menu navigation key as soon as the opening focus has landed.
// Waiting for a locator before pressing the key can hide a second focus timer.
async function navigateImmediately(page, open, expected) {
  await page.evaluate(() => {
    const first = event => {
      const node = event.target
      if (!node.hasAttribute?.('data-menu-item')) return
      globalThis.document.removeEventListener('focusin', first)
      globalThis.queueMicrotask(() => node.dispatchEvent(new globalThis.KeyboardEvent('keydown', {
        key: 'ArrowDown', bubbles: true, cancelable: true,
      })))
    }
    globalThis.document.addEventListener('focusin', first)
  })
  await open()
  await page.evaluate(() => new Promise(resolve =>
    globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(resolve))))
  await expect(page.getByRole('menuitem', { name: expected })).toBeFocused()
}

export async function checkMenuFocus(page, mount) {
  for (const menu of ['context-menu', 'dropdown-menu']) {
    await mount(menu + '-rtl')
    const trigger = page.locator('[data-slot=' + menu + '-trigger]')
    for (const [lang, dir] of [['ar', 'rtl'], ['en', 'ltr'], ['he', 'rtl']]) {
      await page.getByLabel('Preview language').selectOption(lang)
      await expect(trigger).toHaveCSS('direction', dir)
      await trigger.click({ button: menu === 'context-menu' ? 'right' : 'left' })
      await expect(page.getByRole('menu')).toHaveCSS('direction', dir)
      await page.keyboard.press('Escape')
      await expect(page.getByRole('menu')).toBeHidden()
    }
  }
  for (const [menu, label, next] of [
    ['dropdown-menu', 'DropdownMenu', 'Billing'],
    ['context-menu', 'ContextMenu', 'Reload'],
    ['menubar', 'Menubar', 'New Window'],
  ]) {
    await mount(menu + '-example')
    const trigger = page.locator('[data-slot=' + menu + '-trigger]').first()
    const context = menu === 'context-menu'
    await navigateImmediately(page, () => context ? trigger.click({ button: 'right' }) : trigger.press('Enter'), next)
    await page.keyboard.press('Escape')

    await mount('registry-menu-branches')
    await page.getByText(label, { exact: true }).click({ button: context ? 'right' : 'left' })
    const branch = page.getByRole('menuitem', { name: 'Branch' })
    const nested = page.getByRole('menuitem', { name: 'Nested' })
    await branch.press('ArrowRight')
    await expect(nested).toBeFocused()
    await navigateImmediately(page, () => nested.press('ArrowRight'), 'Stay')
    await page.keyboard.press('ArrowLeft')
    await expect(nested).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(branch).toBeFocused()
    await branch.hover()
    await expect(nested).toBeVisible()
    await expect(branch).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(nested).toBeFocused()
    await nested.hover()
    const first = page.getByRole('menuitem', { name: 'Cancel' })
    await expect(first).toBeVisible()
    await expect(nested).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(first).toBeFocused()
    for (let depth = 0; depth < 3; depth++) await page.keyboard.press('Escape')
  }
}
