import { expect, test, type APIRequestContext } from '@playwright/test'
import previews from '../apps/v4/content/docs/components/fict/preview-catalog.json' with { type: 'json' }

interface IndexedStory {
  title: string
  id: string
  exportName: string
}

async function exampleIndex(request: APIRequestContext) {
  const response = await request.get('/index.json')
  expect(response.ok()).toBe(true)
  const data: { entries: Record<string, IndexedStory> } = await response.json()
  return Object.values(data.entries).filter(entry => entry.title.startsWith('Fict Shadcn/Examples/'))
}

test('the Storybook index includes each installable example exactly once', async ({ request }) => {
  const stories = await exampleIndex(request)
  const names = new Set(Object.values(previews).flat())
  const expected = Array.from(names, name => 'Example' + name.split('-')
    .map(part => part[0].toUpperCase() + part.slice(1)).join(''))
  expect(stories.map(story => story.exportName).sort()).toEqual(expected.sort())
  expect(new Set(stories.map(story => story.id)).size).toBe(names.size)
})

test('the button group gallery renders its own tooltip provider and source', async ({ request, page }) => {
  const story = (await exampleIndex(request)).find(entry => entry.exportName === 'ExampleButtonGroupExample')!
  await page.goto('/iframe.html?id=' + story.id + '&viewMode=story')
  const root = page.locator('[data-live-preview="button-group-example"]')
  const input = root.getByRole('textbox', { name: 'Message draft' })
  await input.scrollIntoViewIfNeeded()
  // Scroll events dismiss the tooltip. Flush the positioning scroll before tabbing.
  await input.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())))
  await input.focus()
  await input.press('Tab')
  await expect(root.getByRole('button', { name: 'Voice mode' })).toBeFocused()
  await expect(page.getByRole('tooltip')).toHaveText('Voice Mode')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('tooltip')).toHaveCount(0)
  await expect(page.locator('#storybook-root pre code')).toContainText('<TooltipProvider')
})

test('the live dropdown preserves focus while keyboard navigation changes selection', async ({ request, page }) => {
  const story = (await exampleIndex(request)).find(entry => entry.exportName === 'ExampleSelectDemo')!
  await page.goto('/iframe.html?id=' + story.id + '&viewMode=story')
  const trigger = page.locator('[data-live-preview="select-demo"] [data-slot="select-trigger"]').first()
  await trigger.focus()
  await trigger.press('ArrowDown')
  await expect(page.getByRole('listbox')).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await expect(trigger).not.toContainText('Select a fruit')
})
