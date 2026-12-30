import { $state } from 'fict'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'

const copy = {
  ar: {
    label: 'الأقسام',
    tags: ['تصميم', 'هندسة', 'تسويق', 'منتج', 'أبحاث', 'مبيعات', 'دعم', 'عمليات', 'مالية', 'قانوني'],
  },
  he: {
    label: 'מחלקות',
    tags: ['עיצוב', 'הנדסה', 'שיווק', 'מוצר', 'מחקר', 'מכירות', 'תמיכה', 'תפעול', 'כספים', 'משפטי'],
  },
  en: {
    label: 'Departments',
    tags: [
      'Design',
      'Engineering',
      'Marketing',
      'Product',
      'Research',
      'Sales',
      'Support',
      'Operations',
      'Finance',
      'Legal',
    ],
  },
}

export default function ScrollFadeRtl() {
  let language = $state<keyof typeof copy>('ar')
  const dir = () => (language === 'en' ? 'ltr' : 'rtl')
  const labels = () => copy[language]
  function changeLanguage(event: Event) {
    const value = (event.currentTarget as HTMLSelectElement).value
    if (value === 'ar' || value === 'en' || value === 'he') language = value
  }
  return (
    <div class="grid w-full min-w-0 max-w-md gap-3" dir={dir()} lang={language}>
      <NativeSelect value={language} aria-label="Preview language" onChange={changeLanguage}>
        <NativeSelectOption value="ar">العربية</NativeSelectOption>
        <NativeSelectOption value="he">עברית</NativeSelectOption>
        <NativeSelectOption value="en">English</NativeSelectOption>
      </NativeSelect>
      <div
        class="scroll-fade-x no-scrollbar overflow-x-auto rounded-lg border"
        tabIndex={0}
        role="region"
        aria-label={labels().label}
      >
        <ul class="flex w-max gap-1 p-2">
          {labels().tags.map(tag => (
            <li key={tag} class="shrink-0 rounded-md bg-muted px-4 py-3 text-sm">
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/*
Adapted from shadcn/ui, https://github.com/shadcn-ui/ui
MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
