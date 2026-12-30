import { $state } from 'fict'
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination'

const translations = {
  ar: { dir: 'rtl', previous: 'السابق', next: 'التالي', pages: ['١', '٢', '٣'] },
  he: { dir: 'rtl', previous: 'הקודם', next: 'הבא', pages: ['1', '2', '3'] },
  en: { dir: 'ltr', previous: 'Previous', next: 'Next', pages: ['1', '2', '3'] },
} as const

export default function PaginationRtlExample() {
  let language = $state<keyof typeof translations>('ar')
  const text = () => translations[language]
  return <div class="grid gap-4"><select aria-label="Preview language" value={language} onChange={event => { language = event.currentTarget.value as keyof typeof translations }}><option value="ar">Arabic (العربية)</option><option value="he">Hebrew (עברית)</option><option value="en">English</option></select><Pagination dir={text().dir}><PaginationContent><PaginationItem><PaginationPrevious href="#" text={text().previous} /></PaginationItem>{text().pages.map((page, index) => <PaginationItem key={page}><PaginationLink href="#" isActive={index === 1}>{page}</PaginationLink></PaginationItem>)}<PaginationItem><PaginationEllipsis /></PaginationItem><PaginationItem><PaginationNext href="#" text={text().next} /></PaginationItem></PaginationContent></Pagination></div>
}
