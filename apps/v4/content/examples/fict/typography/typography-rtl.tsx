import { $state } from 'fict'
const translations = {
  ar: { dir: 'rtl', title: 'فرض الضرائب على الضحك: سجلات ضريبة النكتة', lead: 'في قديم الزمان، في أرض بعيدة، كان هناك ملك كسول جداً يقضي يومه كله مستلقياً على عرشه.', plan: 'خطة الملك', jokeTax: 'ضريبة النكتة', revolt: 'ثورة المازح', people: 'ثورة الشعب', quote: '"في النهاية، الجميع يستمتع بنكتة جيدة، لذا من العدل أن يدفعوا مقابل هذا الامتياز."', levels: ['المستوى الأول من التورية: 5 قطع ذهبية', 'المستوى الثاني من النكات: 10 قطع ذهبية', 'المستوى الثالث من النكات القصيرة: 20 قطعة ذهبية'], treasury: ['خزينة الملك', 'فارغة', 'متواضعة', 'ممتلئة'], happiness: ['سعادة الشعب', 'فائضة', 'راضٍ', 'منتشٍ'] },
  he: { dir: 'rtl', title: 'מיסוי הצחוק: כרוניקות מס הבדיחה', lead: 'היה היה פעם, בארץ רחוקה, מלך עצלן מאוד שבילה את כל היום בהתרווחות על כס מלכותו.', plan: 'התוכנית של המלך', jokeTax: 'מס הבדיחה', revolt: 'המרד של הבדחן', people: 'המרד של העם', quote: '"אחרי הכל, כולם נהנים מבדיחה טובה, אז זה רק הוגן שישלמו על הזכות הזו."', levels: ['רמה ראשונה של משחקי מילים: 5 מטבעות זהב', 'רמה שנייה של בדיחות: 10 מטבעות זהב', 'רמה שלישית של חידודים: 20 מטבעות זהב'], treasury: ['אוצר המלך', 'ריק', 'צנוע', 'מלא'], happiness: ['אושר העם', 'גדוש', 'מרוצה', 'אקסטטי'] },
  en: { dir: 'ltr', title: 'Taxing Laughter: The Joke Tax Chronicles', lead: 'Once upon a time, in a far-off land, there was a very lazy king who spent all day lounging on his throne.', plan: "The King's Plan", jokeTax: 'The Joke Tax', revolt: "Jokester's Revolt", people: "The People's Rebellion", quote: '"After all, everyone enjoys a good joke, so it is only fair that they should pay for the privilege."', levels: ['1st level of puns: 5 gold coins', '2nd level of jokes: 10 gold coins', '3rd level of one-liners: 20 gold coins'], treasury: ["King's Treasury", 'Empty', 'Modest', 'Full'], happiness: ["People's happiness", 'Overflowing', 'Satisfied', 'Ecstatic'] },
} as const

export default function TypographyRtlExample() {
  let language = $state<keyof typeof translations>('ar')
  const t = translations[language]
  return (
    <div>
      <select aria-label="Preview language" value={language} onChange={event => language = event.currentTarget.value as keyof typeof translations}>
        <option value="ar">Arabic (العربية)</option><option value="he">Hebrew (עברית)</option><option value="en">English</option>
      </select>
      <article dir={t.dir}>
        <h1 class="scroll-m-20 text-4xl font-extrabold tracking-tight text-balance">{t.title}</h1>
        <p class="text-xl leading-7 text-muted-foreground [&:not(:first-child)]:mt-6">{t.lead}</p>
        <h2 class="mt-10 scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight">{t.plan}</h2>
        <blockquote class="mt-6 border-s-2 ps-6 italic">{t.quote}</blockquote>
        <h3 class="mt-8 scroll-m-20 text-2xl font-semibold tracking-tight">{t.jokeTax}</h3>
        <ul class="my-6 ms-6 list-disc [&>li]:mt-2">{t.levels.map(level => <li key={level}>{level}</li>)}</ul>
        <h3 class="mt-8 scroll-m-20 text-2xl font-semibold tracking-tight">{t.revolt}</h3>
        <p class="leading-7 [&:not(:first-child)]:mt-6">{t.lead}</p>
        <h3 class="mt-8 scroll-m-20 text-2xl font-semibold tracking-tight">{t.people}</h3>
        <div class="my-6 w-full overflow-y-auto"><table class="w-full"><thead><tr><th class="border px-4 py-2 text-start font-bold">{t.treasury[0]}</th><th class="border px-4 py-2 text-start font-bold">{t.happiness[0]}</th></tr></thead><tbody>{[1, 2, 3].map(index => <tr key={index}><td class="border px-4 py-2 text-start">{t.treasury[index]}</td><td class="border px-4 py-2 text-start">{t.happiness[index]}</td></tr>)}</tbody></table></div>
      </article>
    </div>
  )
}
