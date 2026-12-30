import { expect } from '@playwright/test'

export async function checkGalleryCode(page, mount) {
  await mount('code-block-example')
  const example = title => page.locator('[data-slot=example]').filter({ has: page.getByText(title, { exact: true }) })
  const actions = example('Actions')
  await actions.getByRole('button', { name: 'Wrap lines' }).click()
  await expect(actions.locator('pre')).toHaveAttribute('data-wrap', 'true')
  const more = example('Show More').getByRole('button', { name: /Show more/i })
  await more.click()
  await expect(example('Show More').getByRole('button', { name: 'Show less' })).toHaveAttribute('aria-expanded', 'true')

  const streaming = example('Streaming')
  const replay = streaming.getByRole('button', { name: 'Replay' })
  await replay.click()
  await expect(replay).toBeDisabled()
  await expect(streaming.locator('[data-slot=code-block-copy-button]').first()).toBeDisabled()
  await expect(replay).toBeEnabled({ timeout: 12000 })
  await expect(streaming.locator('[data-variant=removed]')).toContainText('useSearch')
  const markdown = example('Markdown')
  const run = markdown.getByRole('button', { name: 'Replay' })
  await run.click()
  await expect(markdown.locator('[data-incomplete=true]')).toBeVisible()
  await expect(run).toBeEnabled({ timeout: 12000 })
  await expect(markdown.locator('[data-incomplete=true]')).toHaveCount(0)
  await expect(markdown.locator('pre')).toHaveCount(2)
  await expect(markdown.locator('pre').last()).toContainText('const search')
}
