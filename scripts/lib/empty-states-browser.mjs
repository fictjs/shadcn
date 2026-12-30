import { expect } from '@playwright/test'

export async function checkEmptyStates(page, mount, example) {
  await mount(example)
  for (const [name, label, item] of [
    ['Actions', 'No actions', 'Save'],
    ['Fruit', 'No fruit', 'Pear'],
    ['Search countries', 'No countries', 'Chile'],
  ]) {
    if (name === 'Search countries') await page.getByRole('combobox', { name: 'Country' }).click()
    const input = page.getByLabel(name, { exact: true })
    const empty = page.getByRole('status').filter({ hasText: label })
    const option = page.getByRole('option', { name: item })
    await input.click()
    await expect(option).toBeVisible()
    await expect(empty).toHaveCount(0)
    await input.fill('missing')
    await expect(empty).toBeVisible()
    await expect(option).toBeHidden()
    await expect(input).toBeFocused()
    await expect(page.locator('[renderemptystate]')).toHaveCount(0)
    await input.fill(item)
    await expect(option).toBeVisible()
    await expect(page.getByText(label)).toHaveCount(0)
    await input.press('Escape')
  }
}
