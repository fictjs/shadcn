import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent,
  DropdownMenuSubTrigger, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  ArchiveIcon, ArrowLeftIcon, CalendarPlusIcon, ClockIcon, ListFilterIcon, MailCheckIcon,
  MoreHorizontalIcon, TagIcon, Trash2Icon,
} from '@/lib/example-icons'

const translations = {
  ar: {
    dir: 'rtl', archive: 'أرشفة', report: 'تقرير', snooze: 'تأجيل', read: 'وضع علامة كمقروء',
    calendar: 'إضافة إلى التقويم', list: 'إضافة إلى القائمة', label: 'تصنيف كـ...',
    personal: 'شخصي', work: 'عمل', other: 'آخر', trash: 'سلة المهملات',
    back: 'رجوع', more: 'المزيد من الخيارات',
  },
  he: {
    dir: 'rtl', archive: 'ארכיון', report: 'דוח', snooze: 'דחה', read: 'סמן כנקרא',
    calendar: 'הוסף ליומן', list: 'הוסף לרשימה', label: 'תייג כ...',
    personal: 'אישי', work: 'עבודה', other: 'אחר', trash: 'פח',
    back: 'חזרה', more: 'אפשרויות נוספות',
  },
  en: {
    dir: 'ltr', archive: 'Archive', report: 'Report', snooze: 'Snooze', read: 'Mark as Read',
    calendar: 'Add to Calendar', list: 'Add to List', label: 'Label As...',
    personal: 'Personal', work: 'Work', other: 'Other', trash: 'Trash',
    back: 'Go Back', more: 'More Options',
  },
} as const

export default function ButtonGroupRtlExample() {
  let language = $state<keyof typeof translations>('ar')
  let label = $state('personal')
  const t = translations[language]
  return (
    <div class="grid gap-4">
      <select aria-label="Preview language" value={language} onChange={event => { language = event.currentTarget.value as keyof typeof translations }}>
        <option value="ar">Arabic (العربية)</option>
        <option value="he">Hebrew (עברית)</option>
        <option value="en">English</option>
      </select>
      <div class="flex flex-wrap gap-3" dir={t.dir} lang={language}>
        <ButtonGroup class="hidden sm:flex">
          <Button variant="outline" size="icon" aria-label={t.back}><ArrowLeftIcon class="rtl:rotate-180" /></Button>
        </ButtonGroup>
        <ButtonGroup>
          <Button variant="outline">{t.archive}</Button>
          <Button variant="outline">{t.report}</Button>
        </ButtonGroup>
        <ButtonGroup>
          <Button variant="outline">{t.snooze}</Button>
          <DropdownMenu dir={t.dir}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" aria-label={t.more}><MoreHorizontalIcon /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" lang={language}>
              <DropdownMenuGroup>
                <DropdownMenuItem><MailCheckIcon />{t.read}</DropdownMenuItem>
                <DropdownMenuItem><ArchiveIcon />{t.archive}</DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem><ClockIcon />{t.snooze}</DropdownMenuItem>
                <DropdownMenuItem><CalendarPlusIcon />{t.calendar}</DropdownMenuItem>
                <DropdownMenuItem><ListFilterIcon />{t.list}</DropdownMenuItem>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger><TagIcon />{t.label}</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent lang={language}>
                    <DropdownMenuRadioGroup value={label} onValueChange={value => { label = value }}>
                      <DropdownMenuRadioItem value="personal">{t.personal}</DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="work">{t.work}</DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="other">{t.other}</DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive"><Trash2Icon />{t.trash}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
      </div>
    </div>
  )
}
