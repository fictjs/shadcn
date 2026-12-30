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
  const projects = page.locator('#projects')
  await button(projects, 'Add project').click()
  await expect(button(projects, 'Project 3')).toBeVisible()
  await expect(projects.locator('h1')).toHaveText('Project 3')
  const pin = button(page.locator('#pin'), 'Pin project')
  const star = pin.locator('svg[data-icon-library]')
  await expect(star).not.toHaveClass(/fill-current/)
  await pin.click()
  await expect(star).toHaveClass(/fill-current/)
  await expect(pin).toHaveAttribute('aria-pressed', 'true')
  const controlled = page.locator('#controlled')
  await button(controlled, 'Hide navigation').click()
  await expect(controlled.locator('[data-slot=sidebar]')).toHaveAttribute('data-state', 'collapsed')
  await controlled.locator('[data-slot=sidebar-trigger]').click()
  await expect(button(controlled, 'Hide navigation')).toBeVisible()
}
