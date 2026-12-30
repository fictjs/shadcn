import { $state } from 'fict'
import { DatePicker } from '@/components/ui/date-picker'

const translations = {
  ar: { dir: 'rtl', pick: 'اختر تاريخًا' },
  he: { dir: 'rtl', pick: 'בחר תאריך' },
  en: { dir: 'ltr', pick: 'Pick a date' },
} as const

export default function DatePickerRtlExample() {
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
      <DatePicker class="w-[212px]" dir={text().dir} locale={language} placeholder={text().pick} />
    </div>
  )
}
