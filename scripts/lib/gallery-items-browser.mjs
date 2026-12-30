import { expect } from '@playwright/test'

export async function checkGalleryItems(page, mount) {
  await mount('table-example')
  const row = page.getByRole('row').filter({ hasText: 'Wireless Mouse' }).filter({ has: page.getByRole('button', { name: 'Open menu' }) }).first()
  const button = row.getByRole('button', { name: 'Open menu' })
  await button.press('Enter')
  await expect(page.getByRole('menuitem', { name: 'Delete' })).toHaveAttribute('data-variant', 'destructive')
  await page.keyboard.press('Escape')
  await expect(button).toBeFocused()

  await mount('item-example')
  const links = page.getByRole('link', { name: /^With Actions/ })
  await expect(links).toHaveCount(3)
  for (const link of await links.all()) {
    await expect(link.getByRole('button')).toHaveCount(0)
    await link.press('Tab')
    await expect(page.getByRole('button', { name: 'Share', exact: true }).and(page.locator(':focus'))).toHaveCount(1)
  }
  const detail = page.getByRole('button', { name: /Explored 4 files/ })
  await detail.click()
  const drawer = page.getByRole('dialog', { name: 'Explored files' })
  await expect(drawer.getByText('components/message.tsx')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(drawer).toHaveCount(0)
  await expect(detail).toBeFocused()
  const archive = page.getByRole('link', { name: 'Archive', exact: true })
  await expect(archive).toHaveAttribute('data-variant', 'outline')
  await archive.press('Enter')
  await expect(page).toHaveURL(/#archive$/)
  await page.evaluate(() => globalThis.history.replaceState(null, '', globalThis.location.pathname))
}
