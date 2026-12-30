import { $state } from 'fict'
import { Toggle } from '@/components/ui/toggle'
import { BookmarkIcon } from '@/lib/example-icons'

const translations = {
  ar: { dir: 'rtl', bookmark: 'إشارة مرجعية' },
  he: { dir: 'rtl', bookmark: 'סימנייה' },
  en: { dir: 'ltr', bookmark: 'Bookmark' },
} as const

export default function ToggleRtlExample() {
  let language = $state<keyof typeof translations>('ar')
  const text = () => translations[language]

  return (
    <div class="grid gap-4">
      <select
        aria-label="Preview language"
        value={language}
        onChange={event => {
          language = event.currentTarget.value as keyof typeof translations
        }}
      >
        <option value="ar">Arabic (العربية)</option>
        <option value="he">Hebrew (עברית)</option>
        <option value="en">English</option>
      </select>
      <Toggle dir={text().dir} variant="outline" class="group/toggle gap-2" size="sm" aria-label="Toggle bookmark">
        <BookmarkIcon class="group-aria-pressed/toggle:fill-foreground" />
        {text().bookmark}
      </Toggle>
    </div>
  )
}
