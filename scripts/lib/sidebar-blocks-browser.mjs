import { expect } from '@playwright/test'

export async function checkSidebarBlocks(page, mount, example) {
  await mount(example)
  const sections = page.locator('#sections')
  const submenus = page.locator('#submenus')
  const dropdowns = page.locator('#dropdowns')
  const button = (parent, name) => parent.getByRole('button', { name, exact: true })
  await expect(page.locator('button button')).toHaveCount(0)
  for (const panel of [sections, submenus]) {
    await expect(button(panel, 'Launch')).toBeVisible()
    await button(panel, 'Projects').click()
    await expect(button(panel, 'Launch')).toHaveCount(0)
    await button(panel, 'Projects').press('Space')
    await button(panel, 'Launch').click()
    await expect(panel.locator('h1')).toHaveText('Launch')
  }
  await button(dropdowns, 'Projects').click()
  await page.getByRole('menuitem', { name: 'Roadmap' }).click()
  await expect(dropdowns.locator('h1')).toHaveText('Roadmap')
  const screen = page.viewportSize()
  try {
    await page.setViewportSize({ width: 390, height: 800 })
    await sections.locator('[data-slot=sidebar-trigger]').click()
    await button(page.getByRole('dialog'), 'Inbox').click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(sections.locator('h1')).toHaveText('Inbox')
  } finally {
    if (screen) await page.setViewportSize(screen)
  }
}
