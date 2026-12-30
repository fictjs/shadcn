import { expect } from '@playwright/test'

export async function checkGallerySides(page, mount) {
  for (const [name, item] of [['dropdown-menu', 'Profile'], ['menubar', 'New Tab'], ['popover', 'Popover on inline end'], ['select', 'Apple'], ['combobox', 'SvelteKit']]) {
    await mount(name + '-example')
    const row = page.locator('[data-slot=example]').filter({ has: page.getByText('Sides', { exact: true }) })
    const trigger = name === 'combobox' ? row.getByPlaceholder('inline end') : row.getByText('inline end', { exact: true })
    await trigger.click()
    const content = page.locator('[data-slot="' + name + '-content"]')
    await expect(content.getByText(item, { exact: true })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(content).toHaveCount(0)
  }
}
