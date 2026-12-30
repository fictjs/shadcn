import { expect } from '@playwright/test'

export async function checkGalleryQuestionnaire(page, mount) {
  await mount('questionnaire-example')
  const dialog = page.getByRole('dialog')
  await page.getByRole('button', { name: 'Open questionnaire' }).click()
  const progress = dialog.getByRole('progressbar')
  const next = dialog.getByRole('button', { name: 'Next', exact: true })
  await expect(progress).toHaveText('Question 1 of 3')
  await dialog.getByText('Both together').click()
  await next.click()
  await expect(progress).toHaveText('Question 2 of 3')
  await dialog.getByText('Decisions', { exact: true }).click()
  await dialog.getByText('Risks', { exact: true }).click()
  await next.click()
  await expect(progress).toHaveText('Question 3 of 3')
  await dialog.getByText('This week').click()
  await dialog.getByRole('button', { name: 'Save answers' }).click()
  await expect(page.getByText('Direction: both · Progress signals: decisions, risks · Timing: week')).toBeVisible()
}
