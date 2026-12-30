import { expect } from '@playwright/test'

export async function checkPaginationLabels(page, mount) {
  await mount('pagination-rtl')
  const nav = page.getByRole('navigation')
  await expect(nav).toHaveAttribute('dir', 'rtl')
  await expect(nav.getByRole('link', { name: 'السابق' })).toHaveAttribute('data-size', 'default')
  await expect(nav.getByRole('link', { name: 'التالي' }).locator('svg')).toHaveAttribute('data-icon', 'inline-end')
  await expect(nav.locator('[aria-current=page]')).toHaveText('٢')
  await page.getByRole('combobox').selectOption('en')
  await expect(nav).toHaveAttribute('dir', 'ltr')
  await expect(nav.getByRole('link', { name: 'Previous' })).toBeVisible()
  await expect(nav.getByRole('link', { name: 'Next' })).toBeVisible()
  await expect(nav.locator('[data-active=true]')).toHaveText('2')
  await mount('pagination-example')
  const select = page.locator('#select-rows-per-page')
  await select.click()
  await page.getByRole('option', { name: '50' }).click()
  await expect(select).toHaveText('50')
}
