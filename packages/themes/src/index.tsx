import { createContext, onDestroy, onMount, untrack, useContext, type FictNode, type JSX } from 'fict'
import { createSignal } from 'fict/advanced'
import { isTheme, settings, systemQuery, type ColorMode, type Theme, type ThemeOptions } from './bootstrap'

export { getThemeScript, type ColorMode, type Theme, type ThemeOptions } from './bootstrap'

export interface ThemeState {
  theme: () => Theme
  resolvedTheme: () => ColorMode | undefined
  systemTheme: () => ColorMode | undefined
  setTheme: (next: Theme | ((previous: Theme) => Theme)) => void
}

const ThemeContext = createContext<ThemeState | null>(null)

function createTheme(options: ThemeOptions) {
  const { defaultTheme, storageKey, colorScheme } = settings(options)
  const selected = createSignal<Theme>(defaultTheme)
  const system = createSignal<ColorMode | undefined>(undefined)
  let host: Window | undefined
  let restore: (() => void) | undefined
  let pending = false
  let disposed = false

  function resolvedTheme() {
    const theme = selected()
    return theme === 'system' ? system() : theme
  }

  function apply() {
    const mode = resolvedTheme()
    if (!host || !mode) return
    const root = host.document.documentElement
    root.classList.toggle('dark', mode === 'dark')
    root.classList.toggle('light', mode === 'light')
    if (colorScheme) root.style.colorScheme = mode
  }

  function persist() {
    if (!host || storageKey === null) return
    try {
      host.localStorage.setItem(storageKey, selected())
    } catch {
      // Sandboxed frames and private sessions can deny storage.
    }
  }

  const value: ThemeState = {
    theme: () => selected(),
    resolvedTheme,
    systemTheme: () => system(),
    setTheme(next) {
      if (disposed) return
      const theme = typeof next === 'function' ? next(selected()) : next
      if (!isTheme(theme)) return
      selected(theme)
      pending = !host
      persist()
      apply()
    },
  }

  function mount() {
    if (disposed || host || typeof window === 'undefined') return
    host = window
    const root = window.document.documentElement
    const light = root.classList.contains('light')
    const dark = root.classList.contains('dark')
    const scheme = root.style.colorScheme
    const media = window.matchMedia?.(systemQuery)
    function syncSystem() {
      system(media?.matches ? 'dark' : 'light')
      apply()
    }
    function syncStorage(event: StorageEvent) {
      if (storageKey === null || (event.key !== null && event.key !== storageKey)) return
      try {
        if (event.storageArea && event.storageArea !== window.localStorage) return
      } catch {
        return
      }
      selected(isTheme(event.newValue) ? event.newValue : defaultTheme)
      apply()
    }
    if (pending) persist()
    else if (storageKey !== null) {
      try {
        const stored = host.localStorage.getItem(storageKey)
        if (isTheme(stored)) selected(stored)
      } catch {
        // Keep the default theme when storage is unavailable.
      }
    }
    syncSystem()
    media?.addEventListener('change', syncSystem)
    if (storageKey !== null) host.addEventListener('storage', syncStorage)
    restore = () => {
      media?.removeEventListener('change', syncSystem)
      host?.removeEventListener('storage', syncStorage)
      root.classList.toggle('light', light)
      root.classList.toggle('dark', dark)
      if (colorScheme) root.style.colorScheme = scheme
    }
  }

  function dispose() {
    disposed = true
    restore?.()
    restore = undefined
    host = undefined
  }
  return { value, mount, dispose }
}

export function ThemeProvider(props: ThemeOptions & { children?: FictNode }): JSX.Element {
  const parent = useContext(ThemeContext)
  const controller = untrack(() => parent ? null : createTheme(props))
  onMount(() => controller?.mount())
  onDestroy(() => controller?.dispose())
  return <ThemeContext.Provider value={parent ?? controller!.value}>{props.children}</ThemeContext.Provider>
}

export function useTheme(): ThemeState {
  const theme = useContext(ThemeContext)
  if (!theme) throw new Error('useTheme must be used inside a ThemeProvider')
  return theme
}
