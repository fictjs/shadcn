import { rewriteClassLiterals, splitUtility } from './classes'

export type InlineColors = Record<'light' | 'dark', Record<string, string>>

const utility = /^(!?(?:bg|text|ring-offset|ring|outline|border(?:-[xysetrlb])?|divide|decoration|shadow|inset-ring|fill|stroke|caret|accent|placeholder|from|via|to)-)([\w-]+)((?:\/[^!]+)?!?)$/

function colorClass(color: string) {
  if (/^[\w-]+$/.test(color)) return color
  // New base palettes contain literal CSS colors, older ones use utility names.
  if (/^(?:#[\da-f]+|(?:oklch|hsl|rgb)a?\([\d.% /,-]+\))$/i.test(color)) return '[' + color.replaceAll(' ', '_') + ']'
}

export function applyColorMapping(value: string, colors: InlineColors) {
  return value.replace(/\S+/g, token => {
    const [variants, name] = splitUtility(token)
    const match = utility.exec(name)
    if (!match) return token
    const [, prefix, key, modifier] = match
    if (!Object.hasOwn(colors.light, key) || !Object.hasOwn(colors.dark, key)) return token
    const light = colorClass(colors.light[key])
    const dark = colorClass(colors.dark[key])
    if (!light || !dark) return token
    if (/(?:^|:)dark:/.test(variants)) return variants + prefix + dark + modifier
    const normal = variants + prefix + light + modifier
    return light === dark ? normal : normal + ' dark:' + variants + prefix + dark + modifier
  })
}

export function transformCssVars(source: string, colors: InlineColors, file = 'source.tsx') {
  return rewriteClassLiterals(source, file, classes => applyColorMapping(classes, colors))
}
