import { expect } from '@playwright/test'

export async function checkTaskApp(page, mount, example) {
  await mount(example)
  const key = 'fict:app-01:tasks:v1'
  const input = page.getByRole('textbox', { name: 'New task' })
  const add = async name => {
    await input.fill(name)
    await input.press('Enter')
    await expect(input).toHaveValue('')
  }
  const first = page.getByRole('checkbox', { name: 'Schedule review' })
  await input.fill('   ')
  await expect(page.getByRole('button', { name: 'Add task' })).toBeDisabled()
  await add('  Schedule review  ')
  await add('Ship')
  await first.click()
  await expect(page.locator('output')).toHaveText('1 remaining')
  await mount(example)
  await expect(first).toBeChecked()
  await page.getByRole('button', { name: 'Clear completed' }).click()
  await expect(first).toHaveCount(0)
  await page.getByRole('button', { name: 'Delete Ship' }).click()
  await expect(page.getByText('No tasks yet')).toBeVisible()
  await page.evaluate(key => {
    globalThis.localStorage.setItem(key, JSON.stringify([{ id: 1, name: 'From another tab', done: false }]))
    globalThis.dispatchEvent(new globalThis.StorageEvent('storage', { key }))
  }, key)
  await expect(page.getByText('From another tab')).toBeVisible()
  await page.evaluate(key => globalThis.localStorage.setItem(key, '{'), key)
  await mount(example)
  await expect(page.getByText(/Saved tasks are unavailable/)).toBeVisible()
  await add('Do not overwrite')
  expect(await page.evaluate(key => globalThis.localStorage.getItem(key), key)).toBe('{')
  await page.evaluate(key => globalThis.localStorage.removeItem(key), key)
}
