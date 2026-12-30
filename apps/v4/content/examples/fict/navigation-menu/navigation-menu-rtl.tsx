import { $state } from 'fict'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import { CircleAlertIcon, CircleCheckIcon, CircleDashedIcon } from '@/lib/example-icons'

const translations = {
  ar: {
    dir: 'rtl',
    started: 'البدء',
    components: 'المكونات',
    docs: 'الوثائق',
    withIcon: 'مع أيقونة',
    backlog: 'قائمة الانتظار',
    toDo: 'المهام',
    done: 'منجز',
    links: [
      ['مقدمة', 'مكونات قابلة لإعادة الاستخدام مبنية باستخدام Tailwind CSS.', '/docs'],
      ['التثبيت', 'كيفية تثبيت التبعيات وتنظيم تطبيقك.', '/docs/installation'],
      ['الطباعة', 'أنماط للعناوين والفقرات والقوائم...إلخ', '/docs/components/fict/typography'],
    ],
    componentLinks: [['حوار التنبيه', 'حوار نافذة يقطع المستخدم بمحتوى مهم ويتوقع استجابة.', '/docs/components/fict/alert-dialog'], ['بطاقة التحويم', 'للمستخدمين المبصرين لمعاينة المحتوى المتاح خلف الرابط.', '/docs/components/fict/hover-card'], ['التقدم', 'يعرض مؤشرًا يوضح تقدم إتمام المهمة، عادةً يتم عرضه كشريط تقدم.', '/docs/components/fict/progress'], ['منطقة التمرير', 'يفصل المحتوى بصريًا أو دلاليًا.', '/docs/components/fict/scroll-area'], ['التبويبات', 'مجموعة من أقسام المحتوى المتعددة الطبقات—المعروفة بألواح التبويب—التي يتم عرضها واحدة في كل مرة.', '/docs/components/fict/tabs'], ['تلميح', 'نافذة منبثقة تعرض معلومات متعلقة بعنصر عندما يتلقى العنصر التركيز على لوحة المفاتيح أو عند تحويم الماوس فوقه.', '/docs/components/fict/tooltip']],
  },
  he: {
    dir: 'rtl',
    started: 'התחלה',
    components: 'רכיבים',
    docs: 'תיעוד',
    withIcon: 'עם אייקון',
    backlog: 'רשימת המתנה',
    toDo: 'לעשות',
    done: 'הושלם',
    links: [
      ['הקדמה', 'רכיבים לשימוש חוזר שנבנו עם Tailwind CSS.', '/docs'],
      ['התקנה', 'כיצד להתקין תלויות ולבנות את האפליקציה שלך.', '/docs/installation'],
      ['טיפוגרפיה', "סגנונות לכותרות, פסקאות, רשימות...וכו'", '/docs/components/fict/typography'],
    ],
    componentLinks: [['דיאלוג התראה', 'דיאלוג מודאלי שמפריע למשתמש עם תוכן חשוב ומצפה לתגובה.', '/docs/components/fict/alert-dialog'], ['כרטיס ריחוף', 'למשתמשים רואים כדי להציג תצוגה מקדימה של תוכן זמין מאחורי קישור.', '/docs/components/fict/hover-card'], ['התקדמות', 'מציג אינדיקטור המציג את התקדמות ההשלמה של משימה, בדרך כלל מוצג כסרגל התקדמות.', '/docs/components/fict/progress'], ['אזור גלילה', 'מפריד תוכן חזותית או סמנטית.', '/docs/components/fict/scroll-area'], ['כרטיסיות', 'קבוצה של חלקי תוכן מרובדים—המכונים לוחות כרטיסיות—המוצגים אחד בכל פעם.', '/docs/components/fict/tabs'], ['טולטיפ', 'חלון קופץ המציג מידע הקשור לאלמנט כאשר האלמנט מקבל מיקוד מקלדת או כאשר העכבר מרחף מעליו.', '/docs/components/fict/tooltip']],
  },
  en: {
    dir: 'ltr',
    started: 'Getting started',
    components: 'Components',
    docs: 'Docs',
    withIcon: 'With Icon',
    backlog: 'Backlog',
    toDo: 'To Do',
    done: 'Done',
    links: [
      ['Introduction', 'Re-usable components built with Tailwind CSS.', '/docs'],
      ['Installation', 'How to install dependencies and structure your app.', '/docs/installation'],
      ['Typography', 'Styles for headings, paragraphs, lists...etc', '/docs/components/fict/typography'],
    ],
    componentLinks: [['Alert Dialog', 'A modal dialog that interrupts the user with important content and expects a response.', '/docs/components/fict/alert-dialog'], ['Hover Card', 'For sighted users to preview content available behind a link.', '/docs/components/fict/hover-card'], ['Progress', 'Displays an indicator showing the completion progress of a task, typically displayed as a progress bar.', '/docs/components/fict/progress'], ['Scroll-area', 'Visually or semantically separates content.', '/docs/components/fict/scroll-area'], ['Tabs', 'A set of layered sections of content—known as tab panels—that are displayed one at a time.', '/docs/components/fict/tabs'], ['Tooltip', 'A popup that displays information related to an element when the element receives keyboard focus or the mouse hovers over it.', '/docs/components/fict/tooltip']],
  },
} as const

export default function NavigationMenuRtlExample() {
  let language = $state<keyof typeof translations>('ar')
  const text = () => translations[language]
  return (
    <div class="grid w-full min-w-0 gap-4">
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
      <NavigationMenu class="max-w-full [&>div]:min-w-0" dir={text().dir}>
        <NavigationMenuList class="flex-wrap">
          <NavigationMenuItem>
            <NavigationMenuTrigger>{text().started}</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul class="grid gap-3 p-4">
                {text().links.map(([title, description, href]) => (
                  <li key={title}>
                    <NavigationMenuLink href={href}>
                      <strong class="block">{title}</strong>
                      <small>{description}</small>
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>{text().components}</NavigationMenuTrigger>
            <NavigationMenuContent><ul class="grid gap-3 p-4">{text().componentLinks.map(([title, description, href]) => <li key={title}><NavigationMenuLink href={href}><strong class="block">{title}</strong><small>{description}</small></NavigationMenuLink></li>)}</ul></NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>{text().withIcon}</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul class="grid w-48 gap-1">
                <li>
                  <NavigationMenuLink href="/docs/components/fict/alert" class="flex flex-row items-center gap-2 space-y-0">
                    <CircleAlertIcon class="size-4" />
                    {text().backlog}
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink href="/docs/components/fict/progress" class="flex flex-row items-center gap-2 space-y-0">
                    <CircleDashedIcon class="size-4" />
                    {text().toDo}
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink href="/docs/components/fict/checkbox" class="flex flex-row items-center gap-2 space-y-0">
                    <CircleCheckIcon class="size-4" />
                    {text().done}
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="/docs">{text().docs}</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  )
}
