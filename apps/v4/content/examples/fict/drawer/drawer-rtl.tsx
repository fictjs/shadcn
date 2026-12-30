import { $state } from 'fict'
import { Button } from '@/components/ui/button'
import { ChartPlot } from '@/components/ui/chart'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer'
import { MinusIcon, PlusIcon } from '@/lib/example-icons'

const activity = [400, 300, 200, 300, 200, 278, 189, 239, 300, 200, 278, 189, 349]

const translations = {
  ar: { dir: 'rtl', locale: 'ar-EG', activity: 'النشاط الأخير', trigger: 'فتح الدرج', title: 'نقل الهدف', description: 'حدد هدف نشاطك اليومي.', calories: 'سعرات حرارية/يوم', decrease: 'تقليل', increase: 'زيادة', submit: 'إرسال', cancel: 'إلغاء' },
  he: { dir: 'rtl', locale: 'he-IL', activity: 'פעילות אחרונה', trigger: 'פתח מגירה', title: 'הזז מטרה', description: 'הגדר את יעד הפעילות היומי שלך.', calories: 'קלוריות/יום', decrease: 'הקטן', increase: 'הגדל', submit: 'שלח', cancel: 'בטל' },
  en: { dir: 'ltr', locale: 'en-US', activity: 'Recent activity', trigger: 'Open Drawer', title: 'Move Goal', description: 'Set your daily activity goal.', calories: 'Calories/day', decrease: 'Decrease', increase: 'Increase', submit: 'Submit', cancel: 'Cancel' },
} as const

export default function DrawerRtlExample() {
  let language = $state<keyof typeof translations>('ar')
  let goal = $state(350)
  const text = () => translations[language]
  const data = () => activity.map(value => ({ value, label: value.toLocaleString(text().locale) }))
  const adjust = (amount: number) => { goal = Math.max(200, Math.min(400, goal + amount)) }

  return (
    <div class="grid gap-4">
      <select aria-label="Preview language" value={language} onChange={event => { language = event.currentTarget.value as keyof typeof translations }}><option value="ar">Arabic (العربية)</option><option value="he">Hebrew (עברית)</option><option value="en">English</option></select>
      <Drawer>
        <DrawerTrigger asChild><Button variant="outline" dir={text().dir} lang={language}>{text().trigger}</Button></DrawerTrigger>
        <DrawerContent dir={text().dir} lang={language} data-lang={text().dir === 'rtl' ? language : undefined}>
          <div class="mx-auto w-full max-w-sm">
            <DrawerHeader><DrawerTitle>{text().title}</DrawerTitle><DrawerDescription>{text().description}</DrawerDescription></DrawerHeader>
            <div class="p-4 pb-0">
              <div class="flex items-center justify-center gap-2">
                <Button variant="outline" size="icon" class="size-8 shrink-0 rounded-full"
                  onClick={() => adjust(-10)} disabled={goal <= 200} aria-label={text().decrease}>
                  <MinusIcon />
                </Button>
                <div class="min-w-0 flex-1 text-center">
                  <strong class="text-6xl tracking-tighter sm:text-7xl">{goal.toLocaleString(text().locale)}</strong>
                  <div class="text-xs uppercase text-muted-foreground">{text().calories}</div>
                </div>
                <Button variant="outline" size="icon" class="size-8 shrink-0 rounded-full"
                  onClick={() => adjust(10)} disabled={goal >= 400} aria-label={text().increase}>
                  <PlusIcon />
                </Button>
              </div>
              <ChartPlot type="bar" class="mt-3" label={text().activity} width={352} height={120} padding={4}
                data={data} series={[{ key: 'value', label: text().calories, color: 'var(--chart-2)' }]}
                axes="x" grid={false} reversed={text().dir === 'rtl'} />
            </div>
            <DrawerFooter><Button>{text().submit}</Button><DrawerClose asChild><Button variant="outline">{text().cancel}</Button></DrawerClose></DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
