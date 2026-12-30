import { expect } from '@playwright/test'

export async function checkControlSlots(page, mount, example) {
  await mount(example)
  const slot = name => page.locator('[data-slot="' + name + '"]')
  for (const name of ['label', 'input', 'input-group-control', 'textarea', 'separator', 'checkbox', 'checkbox-indicator',
    'radio-group', 'radio-group-item', 'radio-group-indicator', 'slider', 'slider-track', 'slider-range',
    'toggle', 'spinner']) {
    await expect(slot(name), name).toHaveCount(1)
  }
  await expect(slot('spinner')).toHaveAccessibleName('Loading')
  await expect(slot('spinner').locator('svg[data-icon-name="Loader2Icon"]')).toHaveAttribute('aria-hidden', 'true')
  await expect(slot('slider-thumb')).toHaveCount(2)
  await expect(slot('button')).toHaveCount(2)
  for (const button of [page.getByRole('button', { name: 'Send' }), page.getByRole('link', { name: 'Help' })]) {
    await expect(button).toHaveAttribute('data-variant', 'default')
    await expect(button).toHaveAttribute('data-size', 'default')
  }
  const send = page.getByRole('button', { name: 'Send' })
  const help = page.getByRole('link', { name: 'Help' })
  await send.click()
  await expect(send).toBeDisabled()
  await expect(send).toHaveAttribute('data-variant', 'outline')
  await expect(send).toHaveAttribute('data-size', 'sm')
  await expect(send).toHaveClass(/border-input/)
  await expect(help).toHaveAttribute('data-variant', 'link')
  await expect(help).toHaveAttribute('href', '#help')
  for (const button of [send, help]) {
    await expect(button).not.toHaveAttribute('asChild')
  }
  await slot('label').click()
  await expect(slot('input')).toBeFocused()
  await slot('checkbox').press('Space')
  await expect(slot('checkbox')).toHaveAttribute('aria-checked', 'false')
  await slot('toggle').click()
  await expect(slot('toggle')).toHaveAttribute('aria-pressed', 'true')
  await expect(slot('switch-thumb')).toHaveCount(2)
  for (const root of await slot('switch').all()) {
    const position = () => root.evaluate(button => {
      const track = button.getBoundingClientRect()
      const thumb = button.querySelector('[data-slot="switch-thumb"]').getBoundingClientRect()
      return Math.sign((thumb.left + thumb.right) - (track.left + track.right))
    })
    for (const direction of ['ltr', 'rtl']) {
      await root.evaluate((button, dir) => button.setAttribute('dir', dir), direction)
      const start = direction === 'ltr' ? -1 : 1
      await expect.poll(position).toBe(start)
      await root.press('Space')
      await expect.poll(position).toBe(-start)
      await root.press('Space')
      await expect.poll(position).toBe(start)
    }
  }
}
