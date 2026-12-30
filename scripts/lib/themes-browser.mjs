import { expect } from '@playwright/test'

export async function checkThemes(page, mount) {
  const root = page.locator('html')
  const key = 'shadcn-mode-preview'
  const mode = () => root.evaluate(el => el.style.colorScheme)
  await page.emulateMedia({ colorScheme: 'light' })
  await page.evaluate(k => globalThis.localStorage.removeItem(k), key)
  await mount('mode-toggle')
  const toggle = page.getByRole('button', { name: 'Toggle theme' })
  await expect(toggle.locator('svg')).toHaveCount(2)
  await expect.poll(mode).toBe('light')
  const choose = async name => {
    await toggle.click()
    await page.getByRole('menuitemradio', { name }).click()
  }
  await choose('Dark')
  await expect(root).toHaveClass(/\bdark\b/)
  await expect.poll(mode).toBe('dark')
  await expect.poll(() => page.evaluate(k => globalThis.localStorage.getItem(k), key)).toBe('dark')
  await mount('mode-toggle')
  await expect.poll(mode).toBe('dark')
  await choose('System')
  await expect.poll(mode).toBe('light')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect.poll(mode).toBe('dark')
  const remote = async choice => page.evaluate(({ key, choice }) => {
    globalThis.dispatchEvent(new globalThis.StorageEvent('storage', { key, newValue: choice }))
  }, { key, choice })
  await remote('light')
  await expect.poll(mode).toBe('light')
  await remote(null)
  await expect.poll(mode).toBe('dark')
  await mount('theme-provider-demo')
  await page.getByRole('button', { name: /Switch theme/ }).click()
  await expect.poll(mode).toBe('light')
  await page.evaluate(k => globalThis.localStorage.removeItem(k), key)
  await page.emulateMedia({ colorScheme: 'light' })
}
