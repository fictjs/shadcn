import { $state } from 'fict'
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '@/components/ui/menubar'

const translations = {
  ar: {
    dir: 'rtl',
    file: 'ملف',
    edit: 'تعديل',
    view: 'عرض',
    profiles: 'الملفات الشخصية',
    newTab: 'علامة تبويب جديدة',
    newWindow: 'نافذة جديدة',
    incognito: 'نافذة التصفح المتخفي الجديدة',
    share: 'مشاركة',
    email: 'رابط البريد الإلكتروني',
    messages: 'الرسائل',
    notes: 'الملاحظات',
    print: 'طباعة...',
    undo: 'تراجع',
    redo: 'إعادة',
    find: 'بحث',
    searchWeb: 'البحث على الويب',
    findItem: 'بحث...',
    findNext: 'البحث التالي',
    findPrevious: 'البحث السابق',
    cut: 'قص',
    copy: 'نسخ',
    paste: 'لصق',
    bookmarks: 'شريط الإشارات المرجعية',
    urls: 'عناوين URL الكاملة',
    reload: 'إعادة تحميل',
    forceReload: 'إعادة تحميل قسري',
    fullscreen: 'تبديل وضع ملء الشاشة',
    sidebar: 'إخفاء الشريط الجانبي',
    editProfile: 'تعديل...',
    addProfile: 'إضافة ملف شخصي...',
  },
  he: {
    dir: 'rtl',
    file: 'קובץ',
    edit: 'ערוך',
    view: 'תצוגה',
    profiles: 'פרופילים',
    newTab: 'כרטיסייה חדשה',
    newWindow: 'חלון חדש',
    incognito: 'חלון גלישה בסתר חדש',
    share: 'שתף',
    email: 'קישור אימייל',
    messages: 'הודעות',
    notes: 'הערות',
    print: 'הדפס...',
    undo: 'בטל',
    redo: 'בצע שוב',
    find: 'מצא',
    searchWeb: 'חפש באינטרנט',
    findItem: 'מצא...',
    findNext: 'מצא הבא',
    findPrevious: 'מצא הקודם',
    cut: 'גזור',
    copy: 'העתק',
    paste: 'הדבק',
    bookmarks: 'סרגל סימניות',
    urls: 'כתובות URL מלאות',
    reload: 'רענן',
    forceReload: 'רענן בכוח',
    fullscreen: 'החלף מסך מלא',
    sidebar: 'הסתר סרגל צד',
    editProfile: 'ערוך...',
    addProfile: 'הוסף פרופיל...',
  },
  en: {
    dir: 'ltr',
    file: 'File',
    edit: 'Edit',
    view: 'View',
    profiles: 'Profiles',
    newTab: 'New Tab',
    newWindow: 'New Window',
    incognito: 'New Incognito Window',
    share: 'Share',
    email: 'Email link',
    messages: 'Messages',
    notes: 'Notes',
    print: 'Print...',
    undo: 'Undo',
    redo: 'Redo',
    find: 'Find',
    searchWeb: 'Search the web',
    findItem: 'Find...',
    findNext: 'Find Next',
    findPrevious: 'Find Previous',
    cut: 'Cut',
    copy: 'Copy',
    paste: 'Paste',
    bookmarks: 'Bookmarks Bar',
    urls: 'Full URLs',
    reload: 'Reload',
    forceReload: 'Force Reload',
    fullscreen: 'Toggle Fullscreen',
    sidebar: 'Hide Sidebar',
    editProfile: 'Edit...',
    addProfile: 'Add Profile...',
  },
} as const

export default function MenubarRtlExample() {
  let bookmarks = $state(false)
  let urls = $state(true)
  let person = $state('benoit')
  let language = $state<keyof typeof translations>('ar')
  const t = translations[language]
  return (
    <div>
      <select
        aria-label="Preview language"
        value={language}
        onChange={event => (language = event.currentTarget.value as keyof typeof translations)}
      >
        <option value="ar">Arabic (العربية)</option>
        <option value="he">Hebrew (עברית)</option>
        <option value="en">English</option>
      </select>
      <Menubar class="w-72" dir={t.dir}>
        <MenubarMenu>
          <MenubarTrigger>{t.file}</MenubarTrigger>
          <MenubarContent dir={t.dir}>
            <MenubarItem>
              {t.newTab} <MenubarShortcut>⌘T</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              {t.newWindow} <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem disabled>{t.incognito}</MenubarItem>
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>{t.share}</MenubarSubTrigger>
              <MenubarSubContent dir={t.dir}>
                <MenubarItem>{t.email}</MenubarItem>
                <MenubarItem>{t.messages}</MenubarItem>
                <MenubarItem>{t.notes}</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem>
              {t.print} <MenubarShortcut>⌘P</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>{t.edit}</MenubarTrigger>
          <MenubarContent dir={t.dir}>
            <MenubarItem>
              {t.undo} <MenubarShortcut>⌘Z</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              {t.redo} <MenubarShortcut>⇧⌘Z</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>{t.find}</MenubarSubTrigger>
              <MenubarSubContent dir={t.dir}>
                <MenubarItem>{t.searchWeb}</MenubarItem>
                <MenubarSeparator />
                <MenubarItem>{t.findItem}</MenubarItem>
                <MenubarItem>{t.findNext}</MenubarItem>
                <MenubarItem>{t.findPrevious}</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem>{t.cut}</MenubarItem>
            <MenubarItem>{t.copy}</MenubarItem>
            <MenubarItem>{t.paste}</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>{t.view}</MenubarTrigger>
          <MenubarContent class="w-44" dir={t.dir}>
            <MenubarCheckboxItem
              checked={bookmarks}
              onCheckedChange={value => {
                bookmarks = value === true
              }}
            >
              {t.bookmarks}
            </MenubarCheckboxItem>
            <MenubarCheckboxItem
              checked={urls}
              onCheckedChange={value => {
                urls = value === true
              }}
            >
              {t.urls}
            </MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarItem inset>
              {t.reload} <MenubarShortcut>⌘R</MenubarShortcut>
            </MenubarItem>
            <MenubarItem disabled inset>
              {t.forceReload} <MenubarShortcut>⇧⌘R</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem inset>{t.fullscreen}</MenubarItem>
            <MenubarSeparator />
            <MenubarItem inset>{t.sidebar}</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>{t.profiles}</MenubarTrigger>
          <MenubarContent dir={t.dir}>
            <MenubarRadioGroup
              value={person}
              onValueChange={value => {
                person = value
              }}
            >
              <MenubarRadioItem value="andy">Andy</MenubarRadioItem>
              <MenubarRadioItem value="benoit">Benoit</MenubarRadioItem>
              <MenubarRadioItem value="luis">Luis</MenubarRadioItem>
            </MenubarRadioGroup>
            <MenubarSeparator />
            <MenubarItem inset>{t.editProfile}</MenubarItem>
            <MenubarSeparator />
            <MenubarItem inset>{t.addProfile}</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>
  )
}
