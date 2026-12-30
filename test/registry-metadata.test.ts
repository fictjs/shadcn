import { readFile } from 'node:fs/promises'
import { expect, it } from 'vitest'
import {
  getRegistryBaseColors, getRegistryBaseColor, getShadcnRegistryIndex,
  getRegistryStyles, getRegistryIcons, getPresets, getPreset,
} from '../src'
import { RegistryItemNotFoundError } from '../src/registry-api'
import { presetValues } from '../packages/styles/src/preset'

async function published(file: string) {
  return JSON.parse(await readFile('apps/v4/public/r/' + file + '.json', 'utf8'))
}

it('returns the public registry, styles and icon sets without a network dependency', async () => {
  expect(await getShadcnRegistryIndex()).toStrictEqual(await published('index'))
  expect(await getRegistryStyles()).toEqual(await published('styles/index'))
  expect(await getRegistryIcons()).toEqual(await published('icons/index'))
})

it('offers the same seven bases as Create and resolves older gray and slate files', async () => {
  const colors = await getRegistryBaseColors()
  expect(colors.map(item => item.name).sort()).toEqual(presetValues.baseColor.filter(name => name !== 'gray').sort())
  for (const name of [...colors.map(item => item.name), 'gray', 'slate']) {
    expect(await getRegistryBaseColor(name)).toEqual(await published('colors/' + name))
  }
  for (const name of ['index', '../config', 'unknown', 'constructor']) {
    await expect(getRegistryBaseColor(name)).rejects.toBeInstanceOf(RegistryItemNotFoundError)
  }
})

it('does not leak caller mutations through cached presets or style labels', async () => {
  const { presets } = await published('config')
  const result = await getPresets()
  expect(result).toEqual(presets)
  result[0].title = 'Changed'
  expect(await getPreset(presets[0].name.toUpperCase())).toEqual(presets[0])
  expect(await getPreset('unknown')).toBeNull()
  expect(await getPresets({ useCache: false })).toEqual(presets)
  const styles = await getRegistryStyles()
  styles.length = 0
  expect(await getRegistryStyles()).toHaveLength(8)
})
