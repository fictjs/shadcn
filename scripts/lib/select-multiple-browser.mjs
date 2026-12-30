import { expect } from '@playwright/test'

export async function checkSelectMultiple(page, mount, example) {
  await mount(example)
  const form = page.getByRole('form')
  const values = key => form.evaluate((node, name) => new globalThis.FormData(node).getAll(name), key)
  const colors = page.getByRole('combobox', { name: 'Colors' })
  const fruit = page.getByRole('combobox', { name: 'Fruit' })
  const list = page.getByRole('listbox')
  const option = name => page.getByRole('option', { name })
  await expect.poll(() => values('colors')).toEqual(['red'])
  await expect.poll(() => values('ignored')).toEqual([])
  await expect(colors).toHaveText('Scarlet')
  await colors.press('Enter')
  await expect(list).toHaveAttribute('aria-multiselectable', 'true')
  await expect(option('Scarlet')).toHaveAttribute('aria-selected', 'true')
  await expect(option('Indigo')).toHaveClass(/\bcn-select-item\b/)
  await expect(option('Indigo')).toHaveClass(/\bcolor-option\b/)
  await option('Scarlet').press('ArrowDown')
  await expect(option('Indigo')).toBeFocused()
  await page.keyboard.press('Space')
  await expect(option('Indigo')).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('[data-slot=select-item-indicator]')).toHaveCount(2)
  await expect(option('Scarlet')).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('Escape')
  await expect(colors).toBeFocused()
  await expect(colors).toHaveText('Scarlet, Indigo')
  await expect.poll(() => values('colors')).toEqual(['red', 'blue'])
  await expect(page.locator('output')).toHaveText('1')
  await colors.click()
  await option('Scarlet').click()
  await option('Indigo').click()
  await page.keyboard.press('Escape')
  await expect(colors).toHaveText('None')
  await expect.poll(() => form.evaluate(node => node.checkValidity())).toBe(false)
  await expect(colors).toBeFocused()
  await fruit.click()
  await option('Berry').press('Enter')
  await page.keyboard.press('Escape')
  await expect(fruit).toHaveText('2 fruits')
  await form.evaluate(node => {
    node.addEventListener('reset', event => event.preventDefault(), { once: true })
    node.reset()
  })
  await expect.poll(() => values('colors')).toEqual([])
  await page.getByRole('button', { name: 'Reset' }).click()
  await expect.poll(() => values('colors')).toEqual(['red'])
  await expect.poll(() => values('fruits')).toEqual(['pear', 'berry'])
  await expect.poll(() => form.evaluate(node => node.checkValidity())).toBe(true)
  await page.getByRole('button', { name: 'Clear' }).click()
  await expect(fruit).toHaveText('0 fruits')
  await expect.poll(() => values('fruits')).toEqual([])

  // Navigate in the first microtask after initial focus. A second auto-focus
  // on a timer used to send Space to the wrong option on a fast keyboard.
  await mount(example)
  await colors.focus()
  await colors.evaluate(node => {
    node.ownerDocument.addEventListener('focusin', event => {
      const initial = event.target
      globalThis.queueMicrotask(() => initial.dispatchEvent(new globalThis.KeyboardEvent('keydown', {
        key: 'ArrowDown', bubbles: true, cancelable: true,
      })))
    }, { once: true })
  })
  await page.keyboard.press('Enter')
  await page.evaluate(() => new Promise(resolve =>
    globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(resolve))))
  await expect(option('Indigo')).toBeFocused()
  await page.keyboard.press('Space')
  await page.keyboard.press('Escape')
  await expect.poll(() => values('colors')).toEqual(['red', 'blue'])
}
