/*
 * Localized labels adapted from the shadcn/ui RTL gallery.
 *
 * MIT License
 *
 * Copyright (c) 2023 shadcn
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
export const rtlLabels = {
  ar: {
    appearance: {
      computeEnvironment: "بيئة الحوسبة",
      computeDescription: "اختر بيئة الحوسبة لمجموعتك.",
      kubernetes: "كوبرنيتس",
      kubernetesDescription: "تشغيل أحمال عمل GPU على مجموعة مُهيأة بـ K8s. هذا هو الافتراضي.",
      virtualMachine: "جهاز افتراضي",
      vmDescription: "الوصول إلى مجموعة VM مُهيأة لتشغيل أحمال العمل. (قريبًا)",
      numberOfGpus: "عدد وحدات GPU",
      gpuDescription: "يمكنك إضافة المزيد لاحقًا.",
      decrement: "إنقاص",
      increment: "زيادة",
      wallpaperTinting: "تلوين الخلفية",
      wallpaperDescription: "السماح بتلوين الخلفية."
    },
    actions: {
      goBack: "رجوع",
      archive: "أرشفة",
      report: "إبلاغ",
      snooze: "تأجيل",
      moreOptions: "خيارات أخرى",
      markAsRead: "تحديد كمقروء",
      addToCalendar: "إضافة إلى التقويم",
      addToList: "إضافة إلى القائمة",
      labelAs: "تصنيف كـ...",
      personal: "شخصي",
      work: "عمل",
      other: "أخرى",
      trash: "حذف"
    },
    voice: {
      add: "إضافة",
      voicePlaceholder: "سجل وأرسل صوتًا...",
      messagePlaceholder: "أرسل رسالة...",
      voiceMode: "الوضع الصوتي"
    },
    navigation: {
      locale: "ar-SA",
      previous: "السابق",
      next: "التالي"
    },
    copilot: {
      copilot: "المساعد",
      openPopover: "فتح القائمة",
      agentTasks: "مهام الوكيل",
      placeholder: "صف مهمتك بلغة طبيعية.",
      startTask: "ابدأ مهمة جديدة مع المساعد",
      description: "صف مهمتك بلغة طبيعية. سيعمل المساعد في الخلفية ويفتح طلب سحب لمراجعتك."
    },
    group: {
      title: "لا يوجد أعضاء في الفريق",
      description: "قم بدعوة فريقك للتعاون في هذا المشروع.",
      invite: "دعوة أعضاء"
    },
    consent: {
      terms: "أوافق على الشروط والأحكام"
    },
    payment: {
      locale: "ar-SA",
      paymentMethod: "طريقة الدفع",
      nameOnCard: "الاسم على البطاقة",
      namePlaceholder: "أحمد محمد",
      cardNumber: "رقم البطاقة",
      cardDescription: "أدخل رقمك المكون من 16 رقمًا.",
      cvv: "رمز الأمان",
      month: "الشهر",
      year: "السنة",
      billingAddress: "عنوان الفواتير",
      billingDescription: "عنوان الفواتير المرتبط بطريقة الدفع الخاصة بك",
      sameAsShipping: "نفس عنوان الشحن",
      comments: "تعليقات",
      commentsPlaceholder: "أضف أي تعليقات إضافية",
      submit: "إرسال",
      cancel: "إلغاء"
    },
    referral: {
      legend: "كيف سمعت عنا؟",
      description: "اختر الخيار الذي يصف أفضل طريقة سمعت عنا من خلالها.",
      socialMedia: "التواصل الاجتماعي",
      searchEngine: "البحث",
      referral: "إحالة",
      other: "أخرى"
    },
    budget: {
      locale: "ar-SA",
      title: "نطاق السعر",
      description: "حدد نطاق ميزانيتك",
      ariaLabel: "نطاق السعر",
      currency: "﷼"
    },
    price: {
      inputLabel: "السعر",
      info: "معلومات",
      priceInfo: "أدخل السعر بالريال السعودي.",
      priceDescription: "سيتم تحويل السعر تلقائياً.",
      favorite: "مفضل",
      currency: "ر.س"
    },
    search: {
      search: "بحث...",
      results: "12 نتيجة",
      example: "example.com",
      tooltipContent: "هذا محتوى في تلميح.",
      askSearchChat: "اسأل، ابحث أو تحدث...",
      add: "إضافة",
      auto: "تلقائي",
      agent: "وكيل",
      manual: "يدوي",
      used: "52% مستخدم",
      send: "إرسال"
    },
    account: {
      twoFactor: "المصادقة الثنائية",
      twoFactorDescription: "التحقق عبر البريد الإلكتروني أو رقم الهاتف.",
      enable: "تفعيل",
      verified: "تم التحقق من ملفك الشخصي."
    },
    prompt: {
      prompt: "الأمر",
      placeholder: "اسأل، ابحث، أو أنشئ أي شيء...",
      addContext: "أضف سياق",
      mentionTooltip: "اذكر شخصًا أو صفحة أو تاريخًا",
      searchPages: "البحث في الصفحات...",
      noPagesFound: "لم يتم العثور على صفحات",
      pages: "الصفحات",
      users: "المستخدمون",
      attachFile: "إرفاق ملف",
      selectModel: "اختر نموذج الذكاء الاصطناعي",
      selectAgentMode: "اختر وضع الوكيل",
      webSearch: "البحث على الويب",
      appsIntegrations: "التطبيقات والتكاملات",
      allSourcesAccess: "جميع المصادر التي يمكنني الوصول إليها",
      findKnowledge: "ابحث أو استخدم المعرفة في...",
      noKnowledgeFound: "لم يتم العثور على معرفة",
      searchSourcesNote: "سنبحث فقط في المصادر المحددة هنا.",
      send: "إرسال",
      allSources: "جميع المصادر",
      auto: "تلقائي",
      agentMode: "وضع الوكيل",
      planMode: "وضع التخطيط",
      beta: "تجريبي",
      workspace: "مساحة العمل",
      meetingNotes: "ملاحظات الاجتماع",
      projectDashboard: "لوحة المشروع",
      ideasBrainstorming: "أفكار وعصف ذهني",
      calendarEvents: "التقويم والأحداث",
      documentation: "التوثيق",
      goalsObjectives: "الأهداف والغايات",
      budgetPlanning: "تخطيط الميزانية",
      teamDirectory: "دليل الفريق",
      technicalSpecs: "المواصفات التقنية",
      analyticsReport: "تقرير التحليلات"
    },
    badges: {
      syncing: "جارٍ المزامنة",
      updating: "جارٍ التحديث",
      loading: "جارٍ التحميل"
    },
    progress: {
      title: "جارٍ معالجة طلبك",
      description: "يرجى الانتظار بينما نعالج طلبك. لا تقم بتحديث الصفحة.",
      cancel: "إلغاء"
    },
    sample: "بيانات تجريبية فقط. لا تدخل معلومات حقيقية.",
    appearanceTitle: "إعدادات المظهر",
    ready: "جاهز"
  },
  he: {
    appearance: {
      computeEnvironment: "סביבת מחשוב",
      computeDescription: "בחר את סביבת המחשוב לאשכול שלך.",
      kubernetes: "קוברנטיס",
      kubernetesDescription: "הפעל עומסי עבודה של GPU באשכול מוגדר K8s. זו ברירת המחדל.",
      virtualMachine: "מכונה וירטואלית",
      vmDescription: "גש לאשכול VM מוגדר להפעלת עומסי עבודה. (בקרוב)",
      numberOfGpus: "מספר GPUs",
      gpuDescription: "תוכל להוסיף עוד מאוחר יותר.",
      decrement: "הפחת",
      increment: "הגדל",
      wallpaperTinting: "צביעת טפט",
      wallpaperDescription: "אפשר לטפט להיצבע."
    },
    actions: {
      goBack: "חזור",
      archive: "ארכיון",
      report: "דווח",
      snooze: "נודניק",
      moreOptions: "אפשרויות נוספות",
      markAsRead: "סמן כנקרא",
      addToCalendar: "הוסף ליומן",
      addToList: "הוסף לרשימה",
      labelAs: "תייג כ...",
      personal: "אישי",
      work: "עבודה",
      other: "אחר",
      trash: "מחק"
    },
    voice: {
      add: "הוסף",
      voicePlaceholder: "הקלט ושלח אודיו...",
      messagePlaceholder: "שלח הודעה...",
      voiceMode: "מצב קולי"
    },
    navigation: {
      locale: "he-IL",
      previous: "הקודם",
      next: "הבא"
    },
    copilot: {
      copilot: "עוזר",
      openPopover: "פתח תפריט",
      agentTasks: "משימות סוכן",
      placeholder: "תאר את המשימה שלך בשפה טבעית.",
      startTask: "התחל משימה חדשה עם העוזר",
      description: "תאר את המשימה שלך בשפה טבעית. העוזר יעבוד ברקע ויפתח בקשת משיכה לבדיקתך."
    },
    group: {
      title: "אין חברי צוות",
      description: "הזמן את הצוות שלך לשתף פעולה בפרויקט זה.",
      invite: "הזמן חברים"
    },
    consent: {
      terms: "אני מסכים לתנאים וההגבלות"
    },
    payment: {
      locale: "he-IL",
      paymentMethod: "אמצעי תשלום",
      nameOnCard: "שם על הכרטיס",
      namePlaceholder: "ישראל ישראלי",
      cardNumber: "מספר כרטיס",
      cardDescription: "הזן את המספר בן 16 הספרות שלך.",
      cvv: "קוד אבטחה",
      month: "חודש",
      year: "שנה",
      billingAddress: "כתובת לחיוב",
      billingDescription: "כתובת החיוב המשויכת לאמצעי התשלום שלך",
      sameAsShipping: "זהה לכתובת המשלוח",
      comments: "הערות",
      commentsPlaceholder: "הוסף הערות נוספות",
      submit: "שלח",
      cancel: "ביטול"
    },
    referral: {
      legend: "איך שמעת עלינו?",
      description: "בחר את האפשרות שמתארת בצורה הטובה ביותר כיצד שמעת עלינו.",
      socialMedia: "חברתיות",
      searchEngine: "חיפוש",
      referral: "הפניה",
      other: "אחר"
    },
    budget: {
      locale: "he-IL",
      title: "טווח מחירים",
      description: "הגדר את טווח התקציב שלך",
      ariaLabel: "טווח מחירים",
      currency: "₪"
    },
    price: {
      inputLabel: "מחיר",
      info: "מידע",
      priceInfo: "הזן את המחיר בשקלים.",
      priceDescription: "המחיר יומר אוטומטית.",
      favorite: "מועדף",
      currency: "₪"
    },
    search: {
      search: "חיפוש...",
      results: "12 תוצאות",
      example: "example.com",
      tooltipContent: "זה תוכן בטולטיפ.",
      askSearchChat: "שאל, חפש או שוחח...",
      add: "הוסף",
      auto: "אוטומטי",
      agent: "סוכן",
      manual: "ידני",
      used: "52% בשימוש",
      send: "שלח"
    },
    account: {
      twoFactor: "אימות דו-שלבי",
      twoFactorDescription: "אמת באמצעות אימייל או מספר טלפון.",
      enable: "הפעל",
      verified: "הפרופיל שלך אומת."
    },
    prompt: {
      prompt: "פקודה",
      placeholder: "שאל, חפש, או צור משהו...",
      addContext: "הוסף הקשר",
      mentionTooltip: "הזכר אדם, עמוד או תאריך",
      searchPages: "חפש עמודים...",
      noPagesFound: "לא נמצאו עמודים",
      pages: "עמודים",
      users: "משתמשים",
      attachFile: "צרף קובץ",
      selectModel: "בחר מודל AI",
      selectAgentMode: "בחר מצב סוכן",
      webSearch: "חיפוש באינטרנט",
      appsIntegrations: "אפליקציות ואינטגרציות",
      allSourcesAccess: "כל המקורות שיש לי גישה אליהם",
      findKnowledge: "מצא או השתמש בידע ב...",
      noKnowledgeFound: "לא נמצא ידע",
      searchSourcesNote: "נחפש רק במקורות שנבחרו כאן.",
      send: "שלח",
      allSources: "כל המקורות",
      auto: "אוטומטי",
      agentMode: "מצב סוכן",
      planMode: "מצב תכנון",
      beta: "בטא",
      workspace: "סביבת עבודה",
      meetingNotes: "הערות פגישה",
      projectDashboard: "לוח מחוונים לפרויקט",
      ideasBrainstorming: "רעיונות וסיעור מוחות",
      calendarEvents: "יומן ואירועים",
      documentation: "תיעוד",
      goalsObjectives: "מטרות ויעדים",
      budgetPlanning: "תכנון תקציב",
      teamDirectory: "ספריית צוות",
      technicalSpecs: "מפרט טכני",
      analyticsReport: "דוח אנליטיקה"
    },
    badges: {
      syncing: "מסנכרן",
      updating: "מעדכן",
      loading: "טוען"
    },
    progress: {
      title: "מעבד את הבקשה שלך",
      description: "אנא המתן בזמן שאנו מעבדים את בקשתך. אל תרענן את הדף.",
      cancel: "ביטול"
    },
    sample: "נתוני דוגמה בלבד. אין להזין פרטים אמיתיים.",
    appearanceTitle: "הגדרות מראה",
    ready: "מוכן"
  }
} as const
