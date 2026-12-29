import { expect } from '@playwright/test'

export async function checkTraceSamples(page, mount) {
  const button = name => page.getByRole('button', { name })
  await mount('trace-open')
  await button('Show output').click()
  await expect(page.locator('pre')).toContainText('38 tests')
  await button('Ran pnpm test').click()
  await expect(button('Show output')).toHaveAttribute('aria-expanded', 'false')
  await mount('trace-status')
  await expect(page.locator('[aria-busy=true][data-slot=trace-line]')).toContainText('Checking types')
  await mount('trace-dialog')
  await button('Looked up project documentation').click()
  await expect(page.getByRole('dialog').getByRole('link')).toHaveCount(2)
  await page.keyboard.press('Escape')
  await mount('trace-commit')
  await button('Updated timeout').click()
  await expect(page.getByRole('dialog').locator('[data-variant=added]')).toContainText('1500')
  await page.keyboard.press('Escape')
  await mount('trace-turn')
  await button('Changed timeout').click()
  await expect(page.locator('pre')).toContainText('1500')
}
