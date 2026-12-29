import { runInNewContext } from 'node:vm'
import { describe, expect, it, vi } from 'vitest'
import { getThemeScript, type ThemeOptions } from '../packages/themes/src/bootstrap'

function boot(options: ThemeOptions, stored: string | Error | null, dark = false) {
  const classes = new Set(['light', 'app'])
  const getItem = vi.fn(() => {
    if (stored instanceof Error) throw stored
    return stored
  })
  const style = { colorScheme: 'normal' }
  runInNewContext(getThemeScript(options), {
    localStorage: { getItem },
    window: { matchMedia: () => ({ matches: dark }) },
    document: {
      documentElement: {
        classList: {
          toggle(token: string, add: boolean) {
            if (add) classes.add(token)
            else classes.delete(token)
          },
        },
        style,
      },
    },
  })
  return { classes, getItem, scheme: style.colorScheme }
}

describe('pre-paint theme bootstrap', () => {
  it('uses the same system fallback and root class contract as the mounted provider', () => {
    expect(boot({}, 'system', true).classes).toEqual(new Set(['dark', 'app']))
    expect(boot({ defaultTheme: 'dark' }, 'light', true).scheme).toBe('light')
    expect(boot({}, 'dark').scheme).toBe('dark')
    expect(boot({}, null).scheme).toBe('light')
  })

  it('handles corrupt settings and blocked local storage', () => {
    expect(boot({ defaultTheme: 'dark' }, 'invalid').scheme).toBe('dark')
    expect(boot({}, new Error('Storage unavailable'), true).scheme).toBe('dark')
    const result = boot({ storageKey: null, enableColorScheme: false }, 'dark')
    expect(result.getItem).not.toHaveBeenCalled()
    expect(result.classes).toContain('light')
    expect(result.scheme).toBe('normal')
  })

  it('escapes the storage key for use in an inline script tag', () => {
    const storageKey = '</script><script>"&\\\n'
    expect(getThemeScript({ storageKey })).not.toContain('<')
    expect(boot({ storageKey }, 'dark').getItem).toHaveBeenCalledWith(storageKey)
  })
})
