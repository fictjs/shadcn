import { expect } from '@playwright/test'

export async function checkMessageParts(page, mount) {
  await mount('message-parts-demo')
  const parts = page.locator('section [aria-live=polite]')
  const sort = page.getByRole('button', { name: 'Use original order' })
  await expect(parts).toHaveText(/^Checked the delivery estimate\./)
  await expect(parts.getByText('Tracking ID 0472')).toBeVisible()
  await sort.press('Enter')
  await expect(parts).toHaveText(/^Your shipment will arrive on Friday\./)
  await page.getByRole('button', { name: 'Use display order' }).click()
  await expect(parts).toHaveText(/^Checked the delivery estimate\./)
  await mount('message-example')
  const demo = page.locator('[data-slot=example]').filter({ hasText: 'Message Parts' })
  await expect(demo.getByText('checkout-error.jpg')).toBeVisible()
  await expect(demo.getByText('iad1 · healthy · 186 ms')).toBeVisible()
  await expect(demo.getByText('Checked deployment health')).toBeVisible()
  await expect(demo.getByRole('link', { name: 'Deployment health checks' })).toHaveAttribute('href', 'https://vercel.com/docs/deployments')
}
