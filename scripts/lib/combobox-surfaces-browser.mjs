import { expect } from '@playwright/test'

export async function checkComboboxSurfaces(page, mount) {
  const trigger = page.getByRole('button', { name: 'Set status' })
  const search = page.getByPlaceholder('Filter status')
  const viewport = page.viewportSize()
  try {
    for (const id of ['combobox-popover', 'combobox-responsive']) {
      await mount(id)
      await trigger.click()
      await search.fill('prog')
      await search.press('Enter')
      await expect(page.getByRole('button', { name: 'In progress' })).toBeVisible()
      await expect(search).toBeHidden()
    }
    await page.setViewportSize({ width: 380, height: 736 })
    const current = page.getByRole('button', { name: 'In progress' })
    await expect(current).toHaveAttribute('aria-haspopup', 'dialog')
    await current.click()
    await expect(page.getByText('Update status')).toBeVisible()
    await page.getByRole('option', { name: 'Done' }).click()
    await expect(page.getByRole('button', { name: 'Done' })).toBeVisible()
  } finally {
    await page.setViewportSize(viewport)
  }
  await mount('combobox-dropdown-menu')
  const actions = page.getByRole('button', { name: 'Task actions' })
  await expect(actions.locator('svg[data-icon-library]')).toBeVisible()
  await actions.click()
  const submenu = page.getByRole('menuitem', { name: 'Apply label' })
  await submenu.hover()
  await expect(submenu).toHaveAttribute('aria-expanded', 'true')
  await submenu.click()
  const query = page.getByPlaceholder('Filter labels')
  await query.click()
  await expect(query).toBeFocused()
  await expect(page.getByRole('menu')).toHaveCount(2)
  await query.pressSequentially('doc')
  await expect(query).toHaveValue('doc')
  await expect(page.getByRole('option')).toHaveCount(1)
  await query.press('Enter')
  await expect(page.locator('output')).toHaveText('Documentation')
  await expect(query).toBeHidden()
}
