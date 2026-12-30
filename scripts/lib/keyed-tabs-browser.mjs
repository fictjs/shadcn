import { expect } from '@playwright/test'

export async function checkKeyedTabs(page, mount, example) {
  await mount(example)
  const tab = name => page.getByRole('tab', { name, exact: true })
  await expect(tab('Home')).toHaveAttribute('aria-selected', 'true')
  await expect(tab('Blocked')).toBeDisabled()
  await expect(page.getByText('Beta')).toBeVisible()
  await tab('Home').press('ArrowRight')
  await expect(tab('Tasks')).toBeFocused()
  await expect(page.locator('output')).toHaveText('tasks')
  const tasks = page.getByRole('tabpanel', { name: 'Tasks' })
  await expect(tasks).toHaveText('Check list')
  await expect(tab('Tasks')).toHaveAttribute('aria-controls', await tasks.getAttribute('id'))
  await expect(tasks).toHaveAttribute('aria-labelledby', await tab('Tasks').getAttribute('id'))
  await page.getByRole('button', { name: 'Reset' }).click()
  await expect(page.getByText('Welcome')).toBeVisible()
  await tab('First').click()
  await expect(page.getByText('Alpha')).toBeVisible()
  await expect(page.locator('[selectedkey], [defaultselectedkey], [isdisabled]')).toHaveCount(0)
}
