import { expect } from '@playwright/test'

export async function checkSelectCollections(page, mount, example) {
  await mount(example)
  const cities = page.getByRole('combobox', { name: 'Cities' })
  const destination = page.getByRole('combobox', { name: 'Destination' })
  const option = name => page.getByRole('option', { name })
  await expect(cities).toHaveText('Japan')
  await expect(destination).toHaveText('London')
  await cities.press('Enter')
  await expect(option('Oaxaca')).toBeDisabled()
  await option('London').click()
  await expect(option('London')).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('Escape')
  await expect(cities).toHaveText('Tokyo, London')
  await expect(page.locator('output')).toHaveText('0,1')
  expect(await page.locator('form').evaluate(node => new FormData(node).getAll('cities'))).toEqual(['jp', 'gb'])
  await destination.click()
  await option('Tokyo').click()
  await expect(destination).toHaveText('Tokyo')
  await page.getByRole('button', { name: 'Clear' }).click()
  await expect(cities).toHaveText('Choose cities')
  await expect(page.locator('[items]')).toHaveCount(0)
}
