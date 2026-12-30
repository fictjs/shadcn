import { $state } from 'fict'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command'
import { CalculatorIcon, CalendarIcon, CreditCardIcon, SettingsIcon, SmileIcon, UserIcon } from '@/lib/example-icons'

const translations = {
  ar: {
    commands: 'الأوامر',
    dir: 'rtl',
    placeholder: 'اكتب أمرًا أو ابحث...',
    empty: 'لم يتم العثور على نتائج.',
    suggestions: 'اقتراحات',
    settings: 'الإعدادات',
    items: ['التقويم', 'البحث عن الرموز التعبيرية', 'الآلة الحاسبة', 'الملف الشخصي', 'الفوترة', 'الإعدادات'],
  },
  he: {
    commands: 'פקודות',
    dir: 'rtl',
    placeholder: 'הקלד פקודה או חפש...',
    empty: 'לא נמצאו תוצאות.',
    suggestions: 'הצעות',
    settings: 'הגדרות',
    items: ['לוח שנה', "חפש אמוג'י", 'מחשבון', 'פרופיל', 'חיוב', 'הגדרות'],
  },
  en: {
    commands: 'Commands',
    dir: 'ltr',
    placeholder: 'Type a command or search...',
    empty: 'No results found.',
    suggestions: 'Suggestions',
    settings: 'Settings',
    items: ['Calendar', 'Search Emoji', 'Calculator', 'Profile', 'Billing', 'Settings'],
  },
} as const

export default function CommandRtlExample() {
  let language = $state<keyof typeof translations>('ar')
  const t = translations[language]
  return (
    <div class="w-full max-w-sm">
      <select
        aria-label="Preview language"
        value={language}
        onChange={event => (language = event.currentTarget.value as keyof typeof translations)}
      >
        <option value="ar">Arabic (العربية)</option>
        <option value="he">Hebrew (עברית)</option>
        <option value="en">English</option>
      </select>
      <Command label={t.commands} dir={t.dir} class="w-full max-w-sm rounded-lg border">
        <CommandInput dir={t.dir} placeholder={t.placeholder} />
        <CommandList>
          <CommandEmpty>{t.empty}</CommandEmpty>
          <CommandGroup heading={t.suggestions}>
            <CommandItem value="calendar" textValue={t.items[0]}>
              <CalendarIcon />
              <span>{t.items[0]}</span>
            </CommandItem>
            <CommandItem value="emoji" textValue={t.items[1]}>
              <SmileIcon />
              <span>{t.items[1]}</span>
            </CommandItem>
            <CommandItem value="calculator" disabled textValue={t.items[2]}>
              <CalculatorIcon />
              <span>{t.items[2]}</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading={t.settings}>
            <CommandItem value="profile" textValue={t.items[3]}>
              <UserIcon />
              <span>{t.items[3]}</span>
              <CommandShortcut>⌘P</CommandShortcut>
            </CommandItem>
            <CommandItem value="billing" textValue={t.items[4]}>
              <CreditCardIcon />
              <span>{t.items[4]}</span>
              <CommandShortcut>⌘B</CommandShortcut>
            </CommandItem>
            <CommandItem value="settings" textValue={t.items[5]}>
              <SettingsIcon />
              <span>{t.items[5]}</span>
              <CommandShortcut>⌘S</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  )
}
