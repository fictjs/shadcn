import { ThemeProvider, useTheme } from '@/components/ui/theme-provider'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

function ModeToggle() {
  const mode = useTheme()
  function change(value: string) {
    if (value === 'dark' || value === 'light' || value === 'system') mode.setTheme(value)
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Toggle theme">
          <span aria-hidden="true" class="text-lg dark:hidden">☀</span>
          <span aria-hidden="true" class="hidden text-lg dark:inline">☾</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={mode.theme()} onValueChange={change}>
          <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system">System</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default function ModeToggleExample() {
  return (
    <ThemeProvider storageKey="shadcn-mode-preview">
      <ModeToggle />
    </ThemeProvider>
  )
}
