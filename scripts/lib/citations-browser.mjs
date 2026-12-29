import { expect } from '@playwright/test'

export async function checkCitations(page, mount) {
  await mount('sources-demo')
  const replay = page.getByRole('button', { name: 'Replay', exact: true })
  await replay.click()
  await expect(replay).toBeEnabled({ timeout: 8000 })
  await expect(page.getByText("Start with the Fict docs and the shadcn registry.", { exact: true })).toBeVisible()
  await expect(page.getByText('Used 2 sources')).toBeVisible()
  await expect(page.getByRole('link')).toHaveCount(2)
  await mount('inline-citation-demo')
  const link = page.getByRole('link', { name: /github.com/ })
  await expect(link).toHaveAttribute('href', 'https://github.com/fictjs/shadcn')
  await link.hover()
  await expect(page.getByText('Fict shadcn', { exact: true })).toBeVisible()
}
