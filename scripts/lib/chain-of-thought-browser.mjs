import { expect } from '@playwright/test'

export async function checkChainOfThought(page, mount) {
  await mount('chain-of-thought-demo')
  const replay = page.getByRole('button', { name: 'Replay', exact: true })
  await replay.click()
  await expect(page.getByText('Checking the build')).toBeVisible()
  await expect(replay).toBeEnabled({ timeout: 8000 })
  await expect(page.getByText("Review the shared imports in src/main.tsx.", { exact: true })).toBeVisible()
  await expect(page.getByText('3 tools')).toBeVisible()
  await expect(page.getByRole('link')).toHaveCount(2)
  await expect(page.getByRole('link', { name: /Vite performance/ })).toHaveAttribute('href', 'https://vite.dev/guide/performance')
  await page.getByRole('button', { name: /Inspect bundle/ }).click()
  await expect(page.getByText(/Largest asset/)).toBeVisible()
}
