import { expect } from '@playwright/test'

export async function checkGallerySelect(page, mount) {
  await mount('select-example')
  const plan = page.locator('[data-slot=example]').filter({ hasText: 'Subscription Plan' }).getByRole('combobox')
  await expect(page.getByRole('combobox', { name: '', exact: true })).toHaveCount(0)
  await expect(plan).toHaveAccessibleName('Subscription plan')
  await expect(plan).toContainText('Starter')
  await plan.click()
  await page.getByRole('option', { name: /Professional/ }).click()
  await expect(plan).toContainText('Ideal for growing teams')
  await expect(plan).toHaveAccessibleName('Subscription plan')
  await expect(plan).not.toContainText('[object Object]')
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

  await mount('select-rtl')
  const trigger = page.locator('[data-slot=select-trigger]')
  const panel = page.locator('[data-slot=select-content]')
  for (const [locale, dir, label] of [['ar', 'rtl', 'موز'], ['he', 'rtl', 'בננה'], ['en', 'ltr', 'Banana']]) {
    await page.getByLabel('Preview language').selectOption(locale)
    await expect(trigger).toHaveAccessibleName({ ar: 'اختر فاكهة', he: 'בחר פרי', en: 'Select a fruit' }[locale])
    await expect(trigger).toHaveCSS('direction', dir)
    await trigger.click()
    await expect(panel).toHaveCSS('direction', dir)
    await expect(panel.locator('..')).toHaveCSS('direction', dir)
    const option = panel.getByRole('option', { name: label })
    if (locale === 'ar') await option.click()
    else {
      await expect(option).toHaveAttribute('aria-selected', 'true')
      await page.keyboard.press('Escape')
    }
    await expect(trigger).toHaveText(label)
  }

  await mount('field-rtl')
  await expect(trigger).toHaveCount(2)
  for (const [lang, dir, month] of [['ar', 'rtl', '١'], ['en', 'ltr', '01'], ['he', 'rtl', '01']]) {
    await page.getByLabel('Preview language').selectOption(lang)
    for (const [index, value] of [month, '2024'].entries()) {
      const current = trigger.nth(index)
      await expect(current).toHaveCSS('direction', dir)
      await current.click()
      await expect(panel).toHaveCSS('direction', dir)
      const choice = panel.getByRole('option').first()
      await expect(choice).toHaveText(value)
      if (lang === 'ar') await choice.click()
      else {
        await expect(choice).toHaveAttribute('aria-selected', 'true')
        await page.keyboard.press('Escape')
      }
      await expect(current).toHaveText(value)
    }
  }
}
