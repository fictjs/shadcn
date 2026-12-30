import { ThemeProvider, useTheme } from '@/components/ui/theme-provider'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { MoonIcon, SunIcon } from '@/lib/example-icons'

function ModeToggle() {
  const mode = useTheme()
  function change(value: string) {
    if (value === 'dark' || value === 'light' || value === 'system') mode.setTheme(value)
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" class="relative" aria-label="Toggle theme">
          <SunIcon class="size-4 rotate-0 scale-100 motion-safe:transition-transform dark:-rotate-90 dark:scale-0" />
          <MoonIcon class="absolute size-4 rotate-90 scale-0 motion-safe:transition-transform dark:rotate-0 dark:scale-100" />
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
