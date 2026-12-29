import { expect } from '@playwright/test'

export async function checkBubbleSamples(page, mount) {
  const button = name => page.getByRole('button', { name })
  await mount('bubble-link-button')
  await expect(page.getByRole('link')).toHaveAttribute('data-slot', 'bubble-content')
  await button('Save for later').click()
  await expect(button('Saved')).toHaveAttribute('aria-pressed', 'true')
  await mount('bubble-collapsible')
  await button('Toggle details').click()
  await expect(page.getByText(/Type checks/)).toBeVisible()
  await mount('bubble-popover')
  await button('Details').click()
  await expect(page.getByText('Missing dependency')).toBeVisible()
  await page.keyboard.press('Escape')
  await mount('bubble-tooltip')
  await button('Read receipt').focus()
  await expect(page.getByRole('tooltip')).toContainText('Read today')
  await mount('bubble-reactions')
  await button('Celebrate').click()
  await expect(button('Celebrate')).toHaveText('🎉 4')
}
