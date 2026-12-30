import { expect } from '@playwright/test'

export async function checkMenuBranches(page, mount, example) {
  await mount(example)
  const menus = page.getByRole('menu')
  const outcome = page.locator('#outcomes')
  const search = page.getByRole('textbox', { name: 'Search' })
  const { width, height } = page.viewportSize()
  for (const name of ['DropdownMenu', 'ContextMenu', 'Menubar']) {
    const open = async () => {
      await page.getByText(name, { exact: true }).click({ button: name === 'ContextMenu' ? 'right' : 'left' })
      await page.getByRole('menuitem', { name: 'Branch' }).hover()
      await page.getByRole('menuitem', { name: 'Nested' }).hover()
      await expect(menus).toHaveCount(3)
    }
    await open()
    await search.click()
    await expect(search).toBeFocused()
    await expect(outcome).toBeEmpty()
    await expect(menus).toHaveCount(3)
    await page.mouse.click(width - 6, height - 6)
    await expect(menus).toHaveCount(0)
    await expect(outcome).toContainText('outside')
    await mount(example)
    await open()
    await page.getByRole('menuitem', { name: 'Cancel' }).click()
    await expect(menus).toHaveCount(3)
    await page.getByRole('menuitem', { name: 'Stay' }).press('Enter')
    await expect(menus).toHaveCount(3)
    await page.getByRole('menuitem', { name: 'Choose' }).press('Enter')
    await expect(outcome).toHaveText('selected')
    if (name === 'DropdownMenu') await expect(page.locator('#changes')).toHaveText('2')
    await expect(menus).toHaveCount(0)
    await mount(example)
  }
}
