import { expect, test } from '@playwright/test'

import { listRegistryStories } from './registry-stories'

const UNEXPECTED_UI_ERRORS = [
  'The component failed to render properly',
  'Failed to render',
  'Missing generated runtime module',
  'Could not locate an exported',
]

const IGNORED_CONSOLE_ERRORS = [/favicon\.ico/i]

const stories = listRegistryStories()

test.describe.configure({ mode: 'parallel' })

for (const story of stories) {
  test(`${story.kind}/${story.name} renders in Storybook`, async ({ page }) => {
    test.setTimeout(60_000)

    const consoleErrors: string[] = []
    const pageErrors: string[] = []

    const onConsoleError = (message: { type(): string; text(): string }) => {
      if (message.type() === 'error') {
        consoleErrors.push(message.text())
      }
    }
    const onPageError = (error: Error) => {
      pageErrors.push(error.message)
    }

    page.on('console', onConsoleError)
    page.on('pageerror', onPageError)

    try {
      await page.route(url => ['http:', 'https:'].includes(url.protocol) && url.hostname !== '127.0.0.1', route =>
        route.request().resourceType() === 'image'
          ? route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>' })
          : route.abort(),
      )
      await page.goto(`/iframe.html?id=${story.id}&viewMode=story`, { waitUntil: 'domcontentloaded' })

      const storyRoot = page.locator('#storybook-root')
      await expect(storyRoot).toBeVisible({ timeout: 10_000 })
      await expect(storyRoot.getByRole('heading', { name: story.name, exact: true, level: 1 })).toBeVisible({ timeout: 10_000 })
      await expect(storyRoot.locator('[data-live-heading]')).toHaveText('live preview')
      await expect(storyRoot.locator('[data-live-preview] > *').first()).toBeAttached()

      if (story.kind === 'font') {
        const sample = storyRoot.locator('[data-font-specimen]')
        await expect(sample).toBeVisible()
        if (story.name.startsWith('font-heading-')) {
          await expect(sample).toHaveAttribute('data-font-specimen', '--font-heading')
        }
        expect(await sample.evaluate(async element => {
          const family = getComputedStyle(element).fontFamily.split(',')[0]
          const faces = await document.fonts.load('24px ' + family, 'A print studio')
          return faces.some(face => face.status === 'loaded')
        })).toBe(true)
      }

      for (const errorText of UNEXPECTED_UI_ERRORS) {
        await expect(storyRoot.getByText(errorText).first()).not.toBeVisible()
      }

      const unexpectedErrors = [...consoleErrors, ...pageErrors].filter(message =>
        IGNORED_CONSOLE_ERRORS.every(pattern => !pattern.test(message)),
      )
      expect(unexpectedErrors).toEqual([])
    } finally {
      page.off('console', onConsoleError)
      page.off('pageerror', onPageError)
    }
  })
}

test('the compiled Combobox story filters options and commits a selection', async ({ page }) => {
  const story = stories.find(entry => entry.kind === 'component' && entry.name === 'combobox')!
  await page.goto(`/iframe.html?id=${story.id}&viewMode=story`)
  const root = page.locator('#storybook-root')
  const input = root.getByRole('combobox')
  const options = page.getByRole('option')
  await input.click()
  await expect(options).toHaveCount(5)
  await input.fill('svel')
  await expect(options).toHaveCount(1)
  await options.click()
  await expect(input).toHaveValue('SvelteKit')
  await expect(options).toHaveCount(0)
})
