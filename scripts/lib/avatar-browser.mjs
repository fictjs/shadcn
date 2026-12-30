import { expect } from '@playwright/test'

export async function checkAvatar(page, mount) {
  await mount('registry-avatar')
  const profile = page.locator('#profile')
  const image = profile.getByRole('img', { name: 'Profile' })
  const fallback = profile.locator('[data-slot=avatar-fallback]')
  const checkLoaded = async () => {
    await expect(image).toBeVisible()
    await expect(fallback).toHaveCount(0)
    await expect(profile.locator('[data-slot=avatar-badge]')).toBeVisible()
    await expect(page.locator('#neighbor')).toHaveText('AB')
    await expect(page.locator('#status')).toHaveText('loaded')
  }
  await checkLoaded()
  const link = page.getByRole('link', { name: 'Link' })
  await expect(link).toHaveAttribute('data-slot', 'avatar')
  await expect(link).toHaveAttribute('data-size', 'lg')
  await expect(link.locator('[data-slot=avatar-fallback]')).toHaveCount(0)
  await page.getByRole('button', { name: 'Broken' }).click()
  await expect(image).toHaveCount(0)
  await expect(fallback).toHaveText('JD')
  await expect(page.locator('#status')).toHaveText('error')
  await expect(page.locator('#errors')).toHaveText('1')
  await page.getByRole('button', { name: 'Retry' }).click()
  await checkLoaded()
  await page.getByRole('button', { name: 'Toggle photo' }).click()
  await expect(image).toHaveCount(0)
  await expect(fallback).toHaveText('JD')
  await page.getByRole('button', { name: 'Toggle photo' }).click()
  await checkLoaded()

  await mount('avatar-demo')
  await expect(page.locator('[data-slot=avatar-image]')).toHaveCount(5)
  await expect(page.locator('[data-slot=avatar-fallback]')).toHaveCount(0)
}
