import { expect } from '@playwright/test'

export async function checkFileTree(page, mount) {
  await mount('file-tree-demo')
  const button = name => page.getByRole('button', { name, exact: true })
  await expect(button('button.tsx')).toHaveAttribute('aria-current', 'true')
  await button('card.tsx').click()
  await expect(page.getByRole('status')).toHaveText('components/ui/card.tsx')
  await button('components').click()
  await expect(button('card.tsx')).toBeHidden()
  await button('components').click()
  await expect(button('card.tsx')).toHaveAttribute('aria-current', 'true')
  await expect(page.locator('[aria-current=true]')).toHaveCount(1)
}
