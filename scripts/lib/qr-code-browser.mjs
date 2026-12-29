import jsQR from 'jsqr'
import { expect } from '@playwright/test'

export async function checkQrCode(page, mount, example) {
  await mount(example)
  const qr = page.getByRole('img', { name: 'Connect device' })
  const decode = async () => {
    const pixels = await qr.evaluate(async node => {
      const svg = new globalThis.XMLSerializer().serializeToString(node)
      const image = new globalThis.Image()
      image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
      await image.decode()
      const canvas = globalThis.document.createElement('canvas')
      canvas.width = canvas.height = 192
      const context = canvas.getContext('2d')
      context.drawImage(image, 0, 0, 192, 192)
      return Array.from(context.getImageData(0, 0, 192, 192).data)
    })
    return jsQR(new Uint8ClampedArray(pixels), 192, 192)?.data
  }
  await expect(qr).toHaveAttribute('width', '192')
  expect(await decode()).toBe('https://fictjs.org/')
  await page.getByRole('button', { name: 'Change' }).click()
  expect(await decode()).toBe('Fict 示例 42')
}
