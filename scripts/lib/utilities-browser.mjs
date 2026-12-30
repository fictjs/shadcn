import { expect } from '@playwright/test'

async function withinRtlPage(page, run) {
  const root = page.locator('html')
  const previous = await root.getAttribute('dir')
  await root.evaluate(node => node.setAttribute('dir', 'rtl'))
  try {
    await run()
  } finally {
    await root.evaluate((node, dir) => {
      if (dir === null) node.removeAttribute('dir')
      else node.setAttribute('dir', dir)
    }, previous)
  }
}

export async function checkUtilities(page, mount) {
  await mount('shimmer-demo')
  const shimmer = page.getByRole('status')
  await expect(shimmer).toHaveCSS('animation-name', 'tw-shimmer')
  await withinRtlPage(page, async () => {
    await expect(shimmer).toHaveCSS('animation-direction', 'reverse')
    await shimmer.evaluate(node => node.setAttribute('dir', 'ltr'))
    await expect(shimmer).toHaveCSS('animation-direction', 'normal')
  })
  try {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(shimmer).toHaveCSS('animation-name', 'none')
    await expect(shimmer).toHaveCSS('background-image', 'none')
  } finally {
    await page.emulateMedia({ reducedMotion: null })
  }
  await mount('shimmer-rtl')
  await withinRtlPage(page, async () => {
    await expect(page.locator('.shimmer[lang=en]')).toHaveCSS('animation-direction', 'normal')
    await expect(page.locator('.shimmer[lang=ar]')).toHaveCSS('animation-direction', 'reverse')
  })
  await mount('scroll-fade-demo')
  const list = page.getByRole('region')
  await expect(list).not.toHaveCSS('mask-image', 'none')
  await list.focus()
  await list.press('End')
  await expect.poll(() => list.evaluate(node => node.scrollTop)).toBeGreaterThan(0)
  await mount('scroll-fade-rtl')
  await expect(list).toHaveCSS('direction', 'rtl')
  expect(await list.evaluate(node => node.scrollWidth > node.clientWidth)).toBe(true)
  const language = page.getByLabel('Preview language')
  await language.selectOption('he')
  await expect(list).toContainText('הנדסה')
  await expect(list).toHaveCSS('mask-image', /gradient\(to left/)
  await withinRtlPage(page, async () => {
    await language.selectOption('en')
    await expect(list).toHaveCSS('direction', 'ltr')
    await expect(list).toHaveCSS('mask-image', /gradient\(to right/)
    await expect(list).toContainText('Engineering')
  })
  await mount('code-block-rtl')
  await expect(page.locator('[data-slot=code-block-header]')).toHaveCSS('direction', 'rtl')
  await expect(page.locator('pre')).toHaveCSS('direction', 'ltr')
  await language.selectOption('he')
  await expect(page.locator('[data-slot=code-block-title]')).toHaveText('מסוף')
  await language.selectOption('en')
  await expect(page.locator('[data-slot=code-block-title]')).toHaveText('Terminal')
  await expect(page.locator('[data-slot=code-block-header]')).toHaveCSS('direction', 'ltr')
}
