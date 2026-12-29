import { expect } from '@playwright/test'

export async function checkLegacyForms(page, mount) {
  const submit = page.getByRole('button', { name: 'Submit' })
  const message = page.getByRole('alert')
  const output = page.locator('output')
  async function start(id) {
    await mount(id)
    await submit.click()
    await expect(message).toBeVisible()
  }
  async function save(value) {
    await submit.click()
    await expect(message).toHaveCount(0)
    await expect(output).toHaveText(value)
  }
  for (const id of ['calendar-form', 'date-picker-form']) {
    await start(id)
    if (id === 'date-picker-form') await page.getByRole('button', { name: 'Date of birth' }).click()
    await page.locator('[data-date]:not([data-outside-month]):enabled').first().click()
    await save(/\d{4}/)
  }
  await mount('checkbox-form-single')
  await save('Shared settings')
  await page.getByRole('checkbox').click()
  await save('Separate settings')
  await start('checkbox-form-multiple')
  await page.getByRole('checkbox', { name: 'Favorites' }).click()
  await page.getByRole('checkbox', { name: 'Downloads' }).click()
  await save('Favorites, Downloads')
  await start('combobox-form')
  const search = page.getByRole('combobox')
  await search.fill('English')
  await search.press('Escape')
  await submit.click()
  await expect(message).toBeVisible()
  await search.click()
  await page.getByRole('option', { name: 'English' }).click()
  await save('English')
  await start('radio-group-form')
  await page.getByRole('radio', { name: 'Nothing' }).click()
  await save('none')
  await start('select-form')
  await page.locator('[aria-haspopup=listbox]').click()
  await page.getByRole('option', { name: 'hello@example.com' }).click()
  await save('hello@example.com')
  await mount('switch-form')
  await save('Security only')
  await page.getByRole('switch', { name: 'Marketing emails' }).click()
  await save('Marketing and security')
  await start('textarea-form')
  await page.getByLabel('Bio').fill('Hello from Fict')
  await save('Hello from Fict')
}
