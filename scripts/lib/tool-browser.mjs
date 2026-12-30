import { expect } from '@playwright/test'

export async function checkTool(page, mount) {
  await mount('tool-demo')
  const replay = page.getByRole('button', { name: 'Replay', exact: true })
  await replay.click()
  await expect(replay).toBeEnabled({ timeout: 8000 })
  await expect(page.getByText("Start the preview to continue.", { exact: true })).toBeVisible()
  await page.getByRole('button', { name: /Check preview/ }).click()
  await expect(page.getByText('Preview server offline')).toBeVisible()
  await mount('tool-sheet')
  await replay.click()
  await expect(replay).toBeEnabled()
  await expect(page.getByText('The package is called coast.')).toBeVisible()
  await page.getByRole('button', { name: /Read package/ }).click()
  await expect(page.getByRole('dialog').getByText(/coast/)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await mount('tool-approval')
  const button = name => page.getByRole('button', { name, exact: true })
  for (const approve of [false, true]) {
    await button('Start').click()
    await expect(button('Approve')).toBeEnabled()
    await expect(page.getByText(/Ask for approval before rendering/)).toBeVisible()
    await button('Thought').press('Enter')
    await expect(page.getByText(/Ask for approval before rendering/)).toBeHidden()
    await button(approve ? 'Approve' : 'Decline').click()
    await expect(page.getByText(approve ? 'The preview is ready.' : 'No preview was generated.')).toBeVisible()
    await expect(button('Approve')).toHaveCount(0)
    await expect(page.getByText(approve ? '3 pages' : 'Declined', { exact: true })).toBeVisible()
    await button('Reset').click()
    await expect(button('Start')).toBeEnabled()
  }
}
