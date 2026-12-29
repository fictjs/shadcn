import { expect } from '@playwright/test'

export async function checkForm(page, mount, example) {
  await mount(example)
  const email = page.getByRole('textbox', { name: 'Email' })
  const team = page.getByRole('textbox', { name: 'Team' })
  await expect(email).toHaveAccessibleDescription('Work email')
  await expect(team).toHaveAccessibleDescription('Public name Already taken')
  await expect(team).toHaveAttribute('name', 'team')
  await expect(team).toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('output').last()).toHaveText('team invalid')
  const id = await email.getAttribute('id')
  await expect(page.locator('output').first()).toHaveAttribute('data-id', id)
  expect(id).not.toBe(await team.getAttribute('id'))
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(email).toBeFocused()
  await expect(email).toHaveAccessibleDescription('Work email Enter an email')
  await expect(page.locator('output').first()).toHaveText('email invalid')
  await email.fill('hello@example.test')
  await email.blur()
  await expect(page.locator('output').first()).toHaveText('email valid')
  await expect(email).toHaveAccessibleDescription('Work email')
}
