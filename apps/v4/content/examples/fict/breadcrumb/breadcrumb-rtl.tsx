import { $state } from 'fict'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ChevronDownIcon, DotIcon } from '@/lib/example-icons'

const translations = {
  ar: { home: 'الرئيسية', components: 'المكونات', documentation: 'التوثيق', themes: 'السمات', github: 'جيت هاب', breadcrumb: 'مسار التنقل' },
  he: { home: 'בית', components: 'רכיבים', documentation: 'תיעוד', themes: 'ערכות נושא', github: 'גיטהאב', breadcrumb: 'פירורי לחם' },
  en: { home: 'Home', components: 'Components', documentation: 'Documentation', themes: 'Themes', github: 'GitHub', breadcrumb: 'Breadcrumb' },
} as const

export default function BreadcrumbRtlExample() {
  let language = $state<keyof typeof translations>('ar')
  const direction = () => language === 'en' ? 'ltr' : 'rtl'
  const text = () => translations[language]

  return (
    <div class="grid gap-4"><select aria-label="Preview language" value={language} onChange={event => { language = event.currentTarget.value as keyof typeof translations }}><option value="ar">Arabic (العربية)</option><option value="he">Hebrew (עברית)</option><option value="en">English</option></select>
      <Breadcrumb dir={direction()}><BreadcrumbList><BreadcrumbItem><BreadcrumbLink href="/">{text().home}</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator><DotIcon /></BreadcrumbSeparator><BreadcrumbItem><DropdownMenu dir={direction()}><DropdownMenuTrigger asChild><button type="button" class="flex items-center gap-1">{text().components}<ChevronDownIcon /></button></DropdownMenuTrigger><DropdownMenuContent dir={direction()} lang={language}><DropdownMenuItem>{text().documentation}</DropdownMenuItem><DropdownMenuItem>{text().themes}</DropdownMenuItem><DropdownMenuItem>{text().github}</DropdownMenuItem></DropdownMenuContent></DropdownMenu></BreadcrumbItem><BreadcrumbSeparator><DotIcon /></BreadcrumbSeparator><BreadcrumbItem><BreadcrumbPage>{text().breadcrumb}</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>
    </div>
  )
}
