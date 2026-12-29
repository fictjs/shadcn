import { expect } from '@playwright/test'

export async function checkAutocomplete(page, mount) {
  await mount('select-autocomplete')
  const country = page.locator('[data-slot=select-trigger]')
  await country.click()
  const search = page.getByPlaceholder('Find a country')
  await search.fill('missing')
  await expect(page.getByText('No countries found.')).toBeVisible()
  await expect(page.getByText('Africa')).toBeHidden()
  await search.fill('COTE')
  await expect(page.getByText('Africa')).toBeVisible()
  await expect(page.getByText('Asia')).toBeHidden()
  await expect(page.getByRole('option')).toHaveCount(1)
  await search.press('Enter')
  await expect(country).toHaveText('Côte d’Ivoire')
}
