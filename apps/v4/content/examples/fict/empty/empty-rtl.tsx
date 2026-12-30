import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { ArrowUpRightIcon, FolderCodeIcon } from '@/lib/example-icons'

const translations = {
  ar: [
    'لا توجد مشاريع بعد',
    'لم تقم بإنشاء أي مشاريع بعد. ابدأ بإنشاء مشروعك الأول.',
    'إنشاء مشروع',
    'استيراد مشروع',
    'تعرف على المزيد',
  ],
  he: [
    'אין פרויקטים עדיין',
    'עדיין לא יצרת פרויקטים. התחל על ידי יצירת הפרויקט הראשון שלך.',
    'צור פרויקט',
    'ייבא פרויקט',
    'למד עוד',
  ],
  en: [
    'No Projects Yet',
    "You haven't created any projects yet. Get started by creating your first project.",
    'Create Project',
    'Import Project',
    'Learn More',
  ],
} as const
export default function EmptyRtlExample() {
  let language = $state<keyof typeof translations>('ar')
  const direction = () => (language === 'en' ? 'ltr' : 'rtl')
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
      <Empty dir={direction()}>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FolderCodeIcon />
          </EmptyMedia>
          <EmptyTitle>{text()[0]}</EmptyTitle>
          <EmptyDescription>{text()[1]}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent class="flex-row flex-wrap justify-center">
          <Button>{text()[2]}</Button>
          <Button variant="outline">{text()[3]}</Button>
        </EmptyContent>
        <Button variant="link" size="sm" asChild class="text-muted-foreground">
          <a href="#learn">
            {text()[4]} <ArrowUpRightIcon class="rtl:rotate-270" data-icon="inline-end" />
          </a>
        </Button>
      </Empty>
    </div>
  )
}
