import { expect } from '@playwright/test'

export async function checkQuestionnaireReset(page, mount, example) {
  await mount(example)
  const saved = page.getByRole('checkbox', { name: 'Saved' })
  const added = page.getByRole('checkbox', { name: 'New' })
  const note = page.getByLabel('Note')
  const reset = page.getByRole('button', { name: 'Restore' })
  const cancel = page.getByRole('button', { name: 'Toggle cancellation' })
  const data = () => page.locator('form').evaluate(form => new globalThis.FormData(form).getAll('draft'))
  await saved.uncheck()
  await added.check()
  await note.fill('Edited')
  await cancel.click()
  await reset.click()
  expect(await data()).toEqual(['New', 'Edited'])
  await cancel.click()
  await reset.click()
  await expect(saved).toBeChecked()
  await expect(added).not.toBeChecked()
  await expect(note).toHaveValue('Original')
  expect(await data()).toEqual(['Saved', 'Original'])
  await saved.uncheck()
  await note.fill('Again')
  expect(await page.locator('form').evaluate(form => {
    form.reset()
    return new globalThis.FormData(form).getAll('draft')
  })).toEqual(['Saved', 'Original'])
}
