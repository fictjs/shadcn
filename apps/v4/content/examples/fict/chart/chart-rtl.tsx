import { $state } from 'fict'
import { BarSparkline, ChartContainer, ChartLegend } from '@/components/ui/chart'

const translations = {
  ar: {
    dir: 'rtl', title: 'الزيارات الشهرية',
    months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'],
    desktop: 'سطح المكتب', mobile: 'الجوال',
  },
  he: {
    dir: 'rtl', title: 'ביקורים חודשיים',
    months: ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני'],
    desktop: 'מחשב', mobile: 'נייד',
  },
  en: {
    dir: 'ltr', title: 'Monthly visits',
    months: ['January', 'February', 'March', 'April', 'May', 'June'],
    desktop: 'Desktop', mobile: 'Mobile',
  },
} as const
const monthTick = (month: string) => month.slice(0, 3)
const values = [[186, 80], [305, 200], [237, 120], [73, 190], [209, 130], [214, 140]]

export default function ChartRtlExample() {
  let language = $state<keyof typeof translations>('ar')
  const text = () => translations[language]
  const data = () => values.map(([value, secondaryValue], index) => ({
    label: text().months[index], value, secondaryValue,
  }))
  const config = () => ({
    value: { label: text().desktop, color: 'var(--chart-2)' },
    secondaryValue: { label: text().mobile, color: 'var(--chart-1)' },
  })

  return (
    <div class="grid w-full max-w-xl gap-4">
      <select aria-label="Preview language" value={language} onChange={event => {
        language = event.currentTarget.value as keyof typeof translations
      }}>
        <option value="ar">Arabic (العربية)</option>
        <option value="he">Hebrew (עברית)</option>
        <option value="en">English</option>
      </select>
      <ChartContainer dir={text().dir} lang={language} config={config()}>
        <BarSparkline
          data={data} dir={text().dir} showGrid showAxis="x" showTooltip
          label={text().title} tickFormatter={monthTick}
          primaryLabel={text().desktop} secondaryLabel={text().mobile}
        />
        <ChartLegend />
      </ChartContainer>
    </div>
  )
}
