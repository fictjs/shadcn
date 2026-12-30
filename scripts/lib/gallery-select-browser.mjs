import { expect } from '@playwright/test'

export async function checkGallerySelect(page, mount) {
  await mount('select-example')
  const fruit = page.getByRole('combobox', { name: 'Choose fruits' })
  const choice = name => page.getByRole('option', { name, exact: true })
  await fruit.click()
  await choice('Banana').click()
  await choice('Watermelon').press('Enter')
  await page.keyboard.press('Escape')
  await expect(fruit).toHaveText('2 fruits selected')
  await fruit.click()
  await choice('Banana').click()
  await page.keyboard.press('Escape')
  await expect(fruit).toHaveText('Watermelon')
  const country = page.getByRole('combobox', { name: 'Find a country' })
  await country.click()
  const input = page.getByPlaceholder('Search countries')
  await input.fill('turk')
  await input.press('Enter')
  await expect(country).toHaveText('Türkiye')
}
