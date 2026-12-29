import { ThemeProvider, useTheme } from '@/components/ui/theme-provider'
import { Button } from '@/components/ui/button'

function ThemeButton() {
  const theme = useTheme()
  function toggle() {
    theme.setTheme(theme.resolvedTheme() === 'dark' ? 'light' : 'dark')
  }
  return (
    <Button variant="outline" onClick={toggle}>Switch theme · {theme.resolvedTheme() ?? 'system'}</Button>
  )
}

export default function ThemeProviderDemoExample() {
  return (
    <ThemeProvider storageKey={null}>
      <ThemeButton />
    </ThemeProvider>
  )
}
