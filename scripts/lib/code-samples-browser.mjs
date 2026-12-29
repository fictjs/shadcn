import { expect } from '@playwright/test'

export async function checkCodeSamples(page, mount) {
  await mount('code-block-actions')
  const pre = page.locator('pre')
  const button = name => page.getByRole('button', { name })
  await button('Wrap').click()
  await expect(pre).toHaveAttribute('data-wrap', 'true')
  const [download] = await Promise.all([page.waitForEvent('download'), button('Download').click()])
  expect(download.suggestedFilename()).toBe('build.log')
  await download.delete()
  for (const id of ['code-block-show-more', 'code-block-show-more-scroll']) {
    await mount(id)
    await button('Show more').click()
    await expect(pre).not.toHaveClass(/overflow-y-hidden/)
    await button('Show less').click()
    await expect(pre).toHaveClass(/overflow-y-hidden/)
  }
  await mount('code-block-ansi')
  await expect(pre.locator('[style*="--shiki-light"]').first()).toBeVisible()
  await expect(pre).not.toContainText('\u001b')
  await mount('code-block-highlighted-lines')
  await expect(page.locator('[data-variant=highlighted]')).toContainText('items.reduce')
  await mount('code-block-tabs')
  await page.getByRole('tab', { name: 'theme.css' }).click()
  await expect(page.getByRole('tabpanel')).toContainText('color-scheme')
  await mount('code-block-streaming')
  await button('Replay').click()
  await expect(button('Copy')).toBeDisabled()
  await expect(button('Copy')).toBeEnabled()
  await expect(pre.locator('[data-slot=code-block-line]')).toHaveCount(3)
  await expect(pre).toContainText('items.reduce')
}
