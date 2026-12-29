# @fictjs/shadcn-themes

Use a single Fict provider for the document. It adds `light` or `dark` to the
root, preserves unrelated classes and sets the native CSS color scheme. Nested
providers reuse the outer preference.

```tsx
import { ThemeProvider, useTheme } from '@fictjs/shadcn-themes'

function Toggle() {
  const mode = useTheme()
  return (
    <button onClick={() => mode.setTheme(mode.resolvedTheme() === 'dark' ? 'light' : 'dark')}>
      Switch theme
    </button>
  )
}

export default function App() {
  return <ThemeProvider defaultTheme="system"><Toggle /></ThemeProvider>
}
```

`theme()` returns the selected preference. `systemTheme()` follows the media
query. `resolvedTheme()` returns the active light or dark mode. Browser-only
values are undefined until mount. Call `setTheme('system')` to resume OS updates.

Options are read when the outer provider starts. The default storage key is
`fict-ui-theme`. Set `storageKey={null}` for an ephemeral preview or
`enableColorScheme={false}` to manage CSS color scheme separately. Storage
failures fall back to in-memory changes. Removing the provider restores the
root classes and color scheme it found on mount.

With server-rendered HTML, optionally include the string from
`getThemeScript(options)` in an inline script in the head before loading CSS.
Use the same options on the provider. If the page has a Content Security
Policy, supply its nonce on the script tag. The script never reads storage on
the server.
