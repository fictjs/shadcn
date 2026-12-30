import { $state } from 'fict'
import { Badge } from '@/components/ui/badge'
import { BadgeCheckIcon, BookmarkIcon } from '@/lib/example-icons'

const translations = {
  ar: ['شارة', 'ثانوي', 'مدمر', 'مخطط', 'متحقق', 'إشارة مرجعية'],
  he: ['תג', 'משני', 'הרסני', 'קווי מתאר', 'מאומת', 'סימנייה'],
  en: ['Badge', 'Secondary', 'Destructive', 'Outline', 'Verified', 'Bookmark'],
} as const

export default function BadgeRtlExample() {
  let language = $state<keyof typeof translations>('ar')
  const text = () => translations[language]
  const direction = () => language === 'en' ? 'ltr' : 'rtl'

  return (
    <div class="grid gap-4">
      <select aria-label="Preview language" value={language} onChange={event => { language = event.currentTarget.value as keyof typeof translations }}>
        <option value="ar">Arabic (العربية)</option>
        <option value="he">Hebrew (עברית)</option>
        <option value="en">English</option>
      </select>
      <div class="flex flex-wrap justify-center gap-2" dir={direction()}>
        <Badge>{text()[0]}</Badge>
        <Badge variant="secondary">{text()[1]}</Badge>
        <Badge variant="destructive">{text()[2]}</Badge>
        <Badge variant="outline">{text()[3]}</Badge>
        <Badge variant="secondary"><BadgeCheckIcon data-icon="inline-start" />{text()[4]}</Badge>
        <Badge variant="outline">{text()[5]}<BookmarkIcon data-icon="inline-end" /></Badge>
      </div>
    </div>
  )
}
