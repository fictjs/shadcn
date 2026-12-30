import { expect } from '@playwright/test'

export async function checkDialogBranches(page, mount, example) {
  await mount(example)
  const button = name => page.getByRole('button', { name, exact: true })
  const choose = async () => {
    const size = page.getByRole('combobox', { name: 'Size' })
    await size.click()
    // A focused option in a host hidden by its modal is absent from the accessibility tree.
    const option = page.getByRole('option', { name: 'Large' })
    await expect(option).toBeFocused()
    await option.click()
    await expect(size).toHaveText('Large')
  }
  await button('Draft').click()
  await choose()
  await page.keyboard.press('Escape')
  await expect(button('Draft')).toBeFocused()
  await button('Panels').click()
  for (const name of ['Sidebar', 'Details', 'Confirm']) {
    await button(name).click()
    if (name === 'Confirm') {
      await button('Cancel').click()
    } else {
      await expect(page.getByRole('combobox', { name: 'Size' })).toBeFocused()
      await choose()
      await page.keyboard.press('Escape')
    }
    await expect(button(name)).toBeFocused()
  }
  await button('Profile').hover()
  await button('Follow').click()
  await expect(button('Profile')).toBeVisible()
  await expect(page.locator('output')).toHaveText('0')
  await page.mouse.move(0, 0)
  await expect(button('Follow')).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(button('Panels')).toBeFocused()
}
