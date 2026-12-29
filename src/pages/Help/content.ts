/*
 * Yordam sahifalari matni (uz / ru / en; o'zbek kirill — uz'dan avtomatik).
 * Oferta va maxfiylik — LOYIHA: savdo boshlanishidan oldin huquqshunos ko'rib chiqishi kerak.
 * {phone} — qo'llab-quvvatlash raqami bilan almashtiriladi.
 */

export type HelpKey = "print" | "measure" | "fabric" | "faq" | "offer" | "privacy";
export const HELP_KEYS: HelpKey[] = ["print", "measure", "fabric", "faq", "offer", "privacy"];

export interface HelpBlock {
  h?: string;
  p?: string[];
  list?: string[];
  steps?: [string, string][];
  qa?: [string, string][];
}

export interface HelpDoc {
  nav: string;
  title: string;
  lead?: string;
  draft?: boolean;
  blocks: HelpBlock[];
}

type Lang3 = "uz" | "ru" | "en";

export const HELP: Record<Lang3, Record<HelpKey, HelpDoc>> = {
  uz: {
    print: {
      nav: "Lekaloni chop etish",
      title: "Lekaloni qanday chop etish va yig'ish",
      lead: "Lekalo PDF faylda keladi va oddiy A4 printerda chop etiladi. Quyidagi qadamlar bo'laklarni aniq o'lchamda tayyorlashga yordam beradi.",
      blocks: [
        {
          steps: [
            ["Faylni yuklab oling", "Profil → «Xaridlarim» bo'limidan lekalo faylini yuklab oling. Tekin lekalolar ham shu yerda saqlanadi."],
            ["Masshtabni 100% qiling", "Chop etish oynasida «Haqiqiy o'lcham» (100%) ni tanlang. «Sahifaga moslash» funksiyasini o'chiring — aks holda bo'laklar kichrayadi."],
            ["Nazorat kvadratini tekshiring", "Faylda nazorat kvadrati (masalan, 10×10 sm) bo'lsa, birinchi varaqni chop etib, uni chizg'ich bilan o'lchang. O'lcham to'g'ri bo'lsa, qolgan varaqlarni chop eting."],
            ["Varaqlarni yopishtiring", "Varaqlarni belgilar bo'yicha qatorma-qator joylashtiring, ortiqcha chetlarini qirqib, skotch bilan yopishtiring."],
            ["O'lchamni tanlang", "O'lchamlar jadvalidan o'zingizga mosini toping va shu o'lcham chizig'ini marker bilan belgilab, bo'laklarni qirqing."],
            ["Matoga ko'chiring", "Bo'laklarni ip yo'nalishi strelkasi bo'yicha joylashtiring, «buklam» belgisi bor bo'laklarni mato buklamiga qo'ying. Tikuv haqi haqida yo'riqnomaga qarang."],
          ],
        },
        {
          h: "Foydali maslahatlar",
          list: [
            "Katta formatli plotterda ham chop ettirish mumkin — masshtab 100% bo'lishi shart.",
            "Lekalo qog'ozini qalinroq qog'ozga ko'chirib olsangiz, uni ko'p marta ishlatasiz.",
            "Savol tug'ilsa, {phone} raqamiga qo'ng'iroq qiling.",
          ],
        },
      ],
    },
    measure: {
      nav: "O'lchov olish",
      title: "O'lchamni qanday to'g'ri olish kerak",
      lead: "To'g'ri o'lcham — chiroyli o'tirgan kiyimning asosi. Santimetr lentani tanaga zich, lekin tortmasdan tuting; yupqa kiyimda yoki ichki kiyimda o'lchang.",
      blocks: [
        {
          steps: [
            ["Ko'krak aylanasi", "Lentani ko'krakning eng bo'rtib chiqqan nuqtalari va kurak orqali gorizontal o'tkazing. Lekalo o'lchami odatda shu aylananing yarmiga teng: 96 sm → 48-o'lcham."],
            ["Bel aylanasi", "Belning eng ingichka joyidan, kindikdan biroz yuqorida o'lchang. Nafasni ushlamang."],
            ["Bo'ksa aylanasi", "Dumbaning eng bo'rtib chiqqan joyidan gorizontal o'lchang. Shim va yubka uchun shu o'lcham asosiy hisoblanadi."],
            ["Bo'y va uzunliklar", "Bo'yni devorga orqa bilan turib, oyoq yalang holda o'lchang. Yeng uzunligi — yelka uchidan bilakkacha, bukilgan qo'lda."],
            ["Bolalar uchun", "Bolalar lekalolari bo'y bo'yicha beriladi (masalan, 110, 116, 122 sm). Bo'y ikki o'lcham orasida bo'lsa, kattasini tanlang — bola tez o'sadi."],
          ],
        },
        {
          h: "Ikki o'lcham orasida bo'lsangiz",
          list: [
            "Ko'ylak va kofta — ko'krak aylanasi bo'yicha tanlang, belni keyin toraytirish oson.",
            "Shim va yubka — bo'ksa aylanasi bo'yicha tanlang.",
            "Palto va kurtka — ichiga issiq kiyim kiyilishini hisobga olib, bir o'lcham katta oling.",
            "Mahsulot sahifasidagi «O'lchamingizni toping» kalkulyatori taxminiy o'lchamni ko'rsatadi.",
          ],
        },
      ],
    },
    fabric: {
      nav: "Mato tanlash",
      title: "Lekalo uchun mato qanday tanlanadi",
      lead: "Bir xil lekalo turli matoda butunlay boshqacha ko'rinadi. Mato turini kiyim vazifasi va mavsumiga qarab tanlang.",
      blocks: [
        {
          h: "Kiyim turi bo'yicha",
          list: [
            "Ko'ylak va bluzka — shtapel, paxta, krep, shifon (yozga), viskoza.",
            "Futbolka va xudi — trikotaj: kulirka, futer, ribana. Cho'ziluvchan mato uchun maxsus igna ishlating.",
            "Shim va yubka — kostyumbop mato, gabardin, jinsi, zich zig'ir.",
            "Palto va kurtka — palto matosi, drap, kashemir aralashmasi; albatta astar bilan.",
            "Bolalar kiyimi — tabiiy, yumshoq va yuviladigan matolar: paxta, flanel, trikotaj.",
          ],
        },
        {
          h: "Bichishdan oldin",
          steps: [
            ["Matoni yuvib, dazmollang", "Paxta va zig'ir yuvilganda kirishadi. Bichishdan oldin yuvib quriting, so'ng dazmollang."],
            ["Ip yo'nalishini toping", "Mato chetiga (kromkaga) parallel yo'nalish — ip yo'nalishi. Lekalodagi strelkani shunga moslang."],
            ["Mato sarfini hisoblang", "Taxminan: ko'ylak uchun 2–3 m, shim uchun 1,2–1,5 m, palto uchun 2,5–3 m (eni 150 sm bo'lganda). Aniq sarf lekalo yo'riqnomasida keltiriladi."],
          ],
        },
      ],
    },
    faq: {
      nav: "Ko'p beriladigan savollar",
      title: "Ko'p beriladigan savollar",
      blocks: [
        {
          qa: [
            ["Lekalo qanday formatda keladi?", "PDF faylda. U oddiy A4 printerda chop etiladi, barcha o'lchamlar bitta faylda jamlangan. Ko'pchilik lekalolarga tikish yo'riqnomasi va bichish sxemasi ham qo'shilgan."],
            ["Qanday sotib olaman?", "Lekaloni savatga qo'shing, tizimga kiring va buyurtmani rasmiylashtiring. Hozir sayt sinov rejimida ishlamoqda — to'lovlar qabul qilinmaydi."],
            ["Fayllarni qayerdan yuklab olaman?", "Xariddan so'ng fayllar profilingizdagi «Xaridlarim» bo'limida ochiladi va doimiy saqlanadi — istalgan payt qayta yuklab olishingiz mumkin."],
            ["Tekin lekalolar bormi?", "Ha. «Tekin lekalolar» bo'limidagi andozalarni ro'yxatdan o'tib, bepul yuklab olasiz."],
            ["Qaysi o'lchamlar bor?", "Har bir lekalo sahifasida o'lchamlar ko'rsatilgan. Kattalar uchun — kiyim o'lchami (42, 44, …), bolalar uchun — bo'y (104, 110, …)."],
            ["Buyurtmani bekor qilsam bo'ladimi?", "To'lanmagan buyurtmani profil → «Buyurtmalarim» bo'limida bekor qilish mumkin."],
            ["Lekalodan boshqalar ham foydalansa bo'ladimi?", "Lekalo shaxsiy foydalanish uchun. Faylni qayta sotish yoki ommaga tarqatish taqiqlanadi (batafsil — ommaviy ofertada)."],
            ["Savollarim bo'lsa, kimga murojaat qilaman?", "{phone} raqamiga qo'ng'iroq qiling — har kuni 9:00 dan 21:00 gacha."],
          ],
        },
      ],
    },
    offer: {
      nav: "Ommaviy oferta",
      title: "Ommaviy oferta",
      draft: true,
      lead: "Hujjat loyihasi. Sayt sinov rejimida ishlamoqda: hozircha savdo amalga oshirilmaydi va ushbu shartlar savdo boshlangach kuchga kiradi.",
      blocks: [
        { h: "1. Umumiy qoidalar", p: ["Ushbu oferta D&S kiyim lekalolari do'koni (keyingi o'rinlarda — «Sotuvchi») va saytdan foydalanuvchi shaxs (keyingi o'rinlarda — «Xaridor») o'rtasidagi munosabatlarni tartibga soladi. Buyurtmani rasmiylashtirish ushbu shartlarni to'liq qabul qilishni anglatadi.", "Sotuvchining rekvizitlari savdo boshlanganda shu sahifada e'lon qilinadi."] },
        { h: "2. Shartnoma predmeti", p: ["Sotuvchi Xaridorga raqamli mahsulot — kiyim lekalolari va ularga ilova qilingan materiallar (PDF fayllar, yo'riqnomalar, sxemalar)dan foydalanish huquqini beradi."] },
        { h: "3. Narx va to'lov", p: ["Narxlar saytda so'mda ko'rsatiladi. To'lov sayt orqali ulangan to'lov tizimlari yordamida amalga oshiriladi. Tekin lekalolar uchun to'lov olinmaydi."] },
        { h: "4. Mahsulotni topshirish", p: ["To'lov tasdiqlangach, fayllar Xaridorning profilidagi «Xaridlarim» bo'limida ochiladi va qayta yuklab olish uchun saqlanadi."] },
        { h: "5. Foydalanish shartlari", list: ["Lekalo Xaridorning shaxsiy foydalanishi uchun beriladi.", "Fayllarni qayta sotish, nusxalab tarqatish yoki ommaga joylash taqiqlanadi.", "Lekalo asosida o'zi uchun va yaqinlari uchun kiyim tikish mumkin."] },
        { h: "6. Qaytarish", p: ["Raqamli mahsulot topshirilgandan keyin qaytarilmaydi. Fayl ochilmasa yoki shikastlangan bo'lsa, Sotuvchi uni almashtiradi yoki pulni qaytaradi."] },
        { h: "7. Javobgarlik", p: ["Sotuvchi lekalo fayllarining to'g'riligi uchun javob beradi. Matoni tanlash, chop etish masshtabi va tikish natijasi Xaridorning mas'uliyatida."] },
        { h: "8. Shaxsiy ma'lumotlar", p: ["Xaridorning ma'lumotlari Maxfiylik siyosatiga muvofiq qayta ishlanadi."] },
        { h: "9. Aloqa", p: ["Savollar bo'yicha: {phone}."] },
      ],
    },
    privacy: {
      nav: "Maxfiylik siyosati",
      title: "Maxfiylik siyosati",
      draft: true,
      lead: "Hujjat loyihasi. Ushbu siyosat sayt qanday ma'lumotlarni yig'ishi va ulardan qanday foydalanishini tushuntiradi.",
      blocks: [
        { h: "Qanday ma'lumotlarni yig'amiz", list: ["Ro'yxatdan o'tishda: ism-familiya va telefon raqam.", "Parol — faqat shifrlangan (xesh) ko'rinishda saqlanadi.", "Buyurtmalar, xaridlar, savatcha va sevimlilar ro'yxati."] },
        { h: "Nima uchun foydalanamiz", list: ["Hisobingizga kirish va xaridlaringizni saqlash uchun.", "Buyurtmalarni rasmiylashtirish va fayllarga kirishni berish uchun.", "Savollaringizga javob berish uchun."] },
        { h: "Cookie va brauzer xotirasi", p: ["Tizimda qolishingiz uchun xavfsiz (httpOnly) cookie ishlatiladi. Tanlangan til va tema brauzer xotirasida (localStorage) saqlanadi. Reklama va kuzatuv cookie'lari ishlatilmaydi."] },
        { h: "Ma'lumotlarni himoya qilish", p: ["Ma'lumotlar himoyalangan serverda saqlanadi, sayt bilan aloqa HTTPS orqali shifrlanadi. Ma'lumotlaringiz uchinchi shaxslarga sotilmaydi. To'lov ulanganda, to'lov ma'lumotlari faqat to'lov tizimi tomonidan qayta ishlanadi."] },
        { h: "Sizning huquqlaringiz", p: ["Ma'lumotlaringizni ko'rish va profil sozlamalarida o'zgartirish mumkin. Hisobni o'chirish uchun {phone} raqamiga murojaat qiling."] },
      ],
    },
  },

  ru: {
    print: {
      nav: "Как распечатать лекало",
      title: "Как распечатать и собрать лекало",
      lead: "Лекало приходит в PDF и печатается на обычном принтере A4. Эти шаги помогут получить детали в точном размере.",
      blocks: [
        {
          steps: [
            ["Скачайте файл", "Профиль → «Мои покупки». Бесплатные лекала тоже хранятся здесь."],
            ["Масштаб 100%", "В окне печати выберите «Фактический размер» (100%) и отключите «По размеру страницы» — иначе детали уменьшатся."],
            ["Проверьте контрольный квадрат", "Если в файле есть контрольный квадрат (например, 10×10 см), распечатайте первый лист и измерьте его линейкой. Если размер верный — печатайте остальные."],
            ["Склейте листы", "Разложите листы по меткам ряд за рядом, обрежьте лишние поля и склейте скотчем."],
            ["Выберите размер", "Найдите свой размер в таблице, обведите линию этого размера маркером и вырежьте детали."],
            ["Перенесите на ткань", "Раскладывайте детали по стрелке долевой нити, детали с меткой «сгиб» — на сгиб ткани. Про припуски — в инструкции."],
          ],
        },
        {
          h: "Полезные советы",
          list: ["Можно печатать и на широкоформатном плоттере — масштаб должен быть 100%.", "Переведите лекало на плотную бумагу — оно прослужит дольше.", "Если остались вопросы, звоните: {phone}."],
        },
      ],
    },
    measure: {
      nav: "Как снять мерки",
      title: "Как правильно снять мерки",
      lead: "Точные мерки — основа хорошо сидящей вещи. Держите сантиметровую ленту плотно, но не натягивайте; измеряйте в тонкой одежде или белье.",
      blocks: [
        {
          steps: [
            ["Обхват груди", "Проведите ленту горизонтально через самые выступающие точки груди и лопатки. Размер лекала обычно равен половине обхвата: 96 см → 48 размер."],
            ["Обхват талии", "Измерьте по самому узкому месту, чуть выше пупка. Не задерживайте дыхание."],
            ["Обхват бёдер", "Измерьте горизонтально по самым выступающим точкам ягодиц. Для брюк и юбок это основная мерка."],
            ["Рост и длины", "Рост измеряйте стоя спиной к стене, без обуви. Длина рукава — от конца плеча до запястья по согнутой руке."],
            ["Для детей", "Детские лекала даются по росту (например, 110, 116, 122 см). Если рост между размерами, берите больший — дети быстро растут."],
          ],
        },
        {
          h: "Если вы между размерами",
          list: [
            "Платья и блузки — выбирайте по обхвату груди, талию легко ушить.",
            "Брюки и юбки — по обхвату бёдер.",
            "Пальто и куртки — на размер больше, с учётом тёплой одежды под низ.",
            "Калькулятор «Подберите размер» на странице лекала покажет примерный размер.",
          ],
        },
      ],
    },
    fabric: {
      nav: "Выбор ткани",
      title: "Как выбрать ткань для лекала",
      lead: "Одно и то же лекало в разных тканях выглядит совсем по-разному. Выбирайте ткань по назначению вещи и сезону.",
      blocks: [
        {
          h: "По типу одежды",
          list: [
            "Платья и блузки — штапель, хлопок, креп, шифон (летом), вискоза.",
            "Футболки и худи — трикотаж: кулирка, футер, рибана. Для эластичных тканей используйте специальную иглу.",
            "Брюки и юбки — костюмная ткань, габардин, джинса, плотный лён.",
            "Пальто и куртки — пальтовая ткань, драп, смесь с кашемиром; обязательно с подкладкой.",
            "Детская одежда — натуральные, мягкие, хорошо стирающиеся ткани: хлопок, фланель, трикотаж.",
          ],
        },
        {
          h: "Перед раскроем",
          steps: [
            ["Постирайте и отутюжьте ткань", "Хлопок и лён садятся при стирке. Постирайте и высушите ткань до раскроя, затем отутюжьте."],
            ["Найдите долевую нить", "Направление, параллельное кромке, — долевая нить. Совместите с ней стрелку на лекале."],
            ["Рассчитайте расход", "Примерно: платье 2–3 м, брюки 1,2–1,5 м, пальто 2,5–3 м (при ширине 150 см). Точный расход указан в инструкции к лекалу."],
          ],
        },
      ],
    },
    faq: {
      nav: "Частые вопросы",
      title: "Частые вопросы",
      blocks: [
        {
          qa: [
            ["В каком формате лекало?", "В PDF. Печатается на обычном принтере A4, все размеры в одном файле. К большинству лекал приложены инструкция по пошиву и схема раскроя."],
            ["Как купить?", "Добавьте лекало в корзину, войдите и оформите заказ. Сейчас сайт работает в тестовом режиме — оплата не принимается."],
            ["Где скачать файлы?", "После покупки файлы открываются в профиле в разделе «Мои покупки» и хранятся бессрочно — скачивайте в любое время."],
            ["Есть бесплатные лекала?", "Да. Лекала из раздела «Бесплатные» можно скачать после регистрации."],
            ["Какие размеры доступны?", "Размеры указаны на странице каждого лекала: для взрослых — размер одежды (42, 44, …), для детей — рост (104, 110, …)."],
            ["Можно отменить заказ?", "Неоплаченный заказ можно отменить в профиле, раздел «Мои заказы»."],
            ["Можно делиться лекалом?", "Лекало предназначено для личного использования. Перепродажа и публичное распространение файлов запрещены (подробнее — в оферте)."],
            ["Куда обращаться с вопросами?", "Звоните {phone} — ежедневно с 9:00 до 21:00."],
          ],
        },
      ],
    },
    offer: {
      nav: "Публичная оферта",
      title: "Публичная оферта",
      draft: true,
      lead: "Проект документа. Сайт работает в тестовом режиме: продажи пока не осуществляются, условия вступят в силу с началом продаж.",
      blocks: [
        { h: "1. Общие положения", p: ["Оферта регулирует отношения между магазином лекал D&S («Продавец») и пользователем сайта («Покупатель»). Оформление заказа означает полное согласие с условиями.", "Реквизиты Продавца будут опубликованы на этой странице с началом продаж."] },
        { h: "2. Предмет договора", p: ["Продавец предоставляет Покупателю право использования цифрового товара — лекал одежды и приложенных материалов (PDF-файлы, инструкции, схемы)."] },
        { h: "3. Цена и оплата", p: ["Цены указаны в сумах. Оплата производится через подключённые на сайте платёжные системы. Бесплатные лекала оплаты не требуют."] },
        { h: "4. Передача товара", p: ["После подтверждения оплаты файлы открываются в профиле Покупателя в разделе «Мои покупки» и доступны для повторного скачивания."] },
        { h: "5. Условия использования", list: ["Лекало предоставляется для личного использования.", "Запрещены перепродажа, копирование для распространения и публикация файлов.", "По лекалу можно шить одежду для себя и близких."] },
        { h: "6. Возврат", p: ["Цифровой товар после передачи возврату не подлежит. Если файл не открывается или повреждён, Продавец заменит его или вернёт деньги."] },
        { h: "7. Ответственность", p: ["Продавец отвечает за корректность файлов лекал. Выбор ткани, масштаб печати и результат пошива — ответственность Покупателя."] },
        { h: "8. Персональные данные", p: ["Данные Покупателя обрабатываются согласно Политике конфиденциальности."] },
        { h: "9. Контакты", p: ["По вопросам: {phone}."] },
      ],
    },
    privacy: {
      nav: "Политика конфиденциальности",
      title: "Политика конфиденциальности",
      draft: true,
      lead: "Проект документа. Политика объясняет, какие данные собирает сайт и как они используются.",
      blocks: [
        { h: "Какие данные мы собираем", list: ["При регистрации: имя и номер телефона.", "Пароль хранится только в зашифрованном (хеш) виде.", "Заказы, покупки, корзина и избранное."] },
        { h: "Зачем мы их используем", list: ["Для входа в аккаунт и хранения покупок.", "Для оформления заказов и доступа к файлам.", "Чтобы отвечать на ваши вопросы."] },
        { h: "Cookie и память браузера", p: ["Для входа используется защищённый (httpOnly) cookie. Выбранные язык и тема хранятся в памяти браузера (localStorage). Рекламные и отслеживающие cookie не используются."] },
        { h: "Защита данных", p: ["Данные хранятся на защищённом сервере, соединение шифруется по HTTPS. Мы не продаём данные третьим лицам. После подключения оплаты платёжные данные обрабатывает только платёжная система."] },
        { h: "Ваши права", p: ["Вы можете просматривать и изменять данные в настройках профиля. Для удаления аккаунта обратитесь по номеру {phone}."] },
      ],
    },
  },

  en: {
    print: {
      nav: "Printing a pattern",
      title: "How to print and assemble a pattern",
      lead: "Patterns come as PDF files and print on a regular A4 printer. These steps help you get pieces at the exact size.",
      blocks: [
        {
          steps: [
            ["Download the file", "Profile → “My purchases”. Free patterns are stored there too."],
            ["Print at 100%", "Choose “Actual size” (100%) in the print dialog and turn off “Fit to page”, otherwise pieces shrink."],
            ["Check the test square", "If the file has a test square (e.g. 10×10 cm), print the first page and measure it with a ruler. If it's right, print the rest."],
            ["Tape the pages", "Lay the pages out row by row using the marks, trim the margins and tape them together."],
            ["Pick your size", "Find your size in the chart, trace that size line with a marker and cut out the pieces."],
            ["Transfer to fabric", "Place pieces along the grainline arrow; pieces marked “fold” go on the fabric fold. See the guide for seam allowances."],
          ],
        },
        {
          h: "Handy tips",
          list: ["You can also print on a large-format plotter — keep the scale at 100%.", "Trace the pattern onto thicker paper so it lasts longer.", "Questions? Call {phone}."],
        },
      ],
    },
    measure: {
      nav: "Taking measurements",
      title: "How to take your measurements",
      lead: "Accurate measurements are the key to a good fit. Hold the tape snug but not tight, and measure over thin clothing or underwear.",
      blocks: [
        {
          steps: [
            ["Bust", "Run the tape horizontally around the fullest part of the bust and across the shoulder blades. The pattern size is usually half of it: 96 cm → size 48."],
            ["Waist", "Measure at the narrowest point, slightly above the navel. Don't hold your breath."],
            ["Hips", "Measure horizontally around the fullest part of the seat. This is the key measurement for trousers and skirts."],
            ["Height and lengths", "Measure height barefoot with your back against a wall. Sleeve length runs from the shoulder tip to the wrist with the arm bent."],
            ["For kids", "Kids' patterns are sized by height (e.g. 110, 116, 122 cm). If the child is between sizes, choose the larger one — kids grow fast."],
          ],
        },
        {
          h: "If you are between sizes",
          list: [
            "Dresses and blouses — choose by bust; the waist is easy to take in.",
            "Trousers and skirts — choose by hips.",
            "Coats and jackets — go one size up to allow for warm layers.",
            "The «Find your size» calculator on the pattern page suggests an approximate size.",
          ],
        },
      ],
    },
    fabric: {
      nav: "Choosing fabric",
      title: "How to choose fabric for a pattern",
      lead: "The same pattern looks completely different in different fabrics. Choose by the garment's purpose and season.",
      blocks: [
        {
          h: "By garment type",
          list: [
            "Dresses and blouses — rayon challis, cotton, crepe, chiffon (summer), viscose.",
            "T-shirts and hoodies — knits: jersey, fleece-back, rib. Use a ballpoint/stretch needle.",
            "Trousers and skirts — suiting, gabardine, denim, heavy linen.",
            "Coats and jackets — coating, wool melton, cashmere blends; always lined.",
            "Kidswear — natural, soft, washable fabrics: cotton, flannel, jersey.",
          ],
        },
        {
          h: "Before cutting",
          steps: [
            ["Wash and press the fabric", "Cotton and linen shrink when washed. Pre-wash and dry the fabric before cutting, then press it."],
            ["Find the grainline", "The direction parallel to the selvedge is the grainline. Align the arrow on the pattern with it."],
            ["Estimate yardage", "Roughly: dress 2–3 m, trousers 1.2–1.5 m, coat 2.5–3 m (150 cm wide). The exact amount is in the pattern instructions."],
          ],
        },
      ],
    },
    faq: {
      nav: "FAQ",
      title: "Frequently asked questions",
      blocks: [
        {
          qa: [
            ["What format are the patterns?", "PDF. They print on a regular A4 printer with all sizes in one file. Most patterns include a sewing guide and a cutting layout."],
            ["How do I buy?", "Add a pattern to the cart, sign in and check out. The site is currently in test mode — payments are not accepted."],
            ["Where do I download files?", "After purchase the files unlock under “My purchases” in your profile and stay there — download them anytime."],
            ["Are there free patterns?", "Yes. Patterns in the “Free” section can be downloaded after signing up."],
            ["Which sizes are available?", "Sizes are listed on each pattern page: clothing sizes for adults (42, 44, …) and height for kids (104, 110, …)."],
            ["Can I cancel an order?", "An unpaid order can be cancelled in your profile under “My orders”."],
            ["Can I share a pattern?", "Patterns are for personal use. Reselling or publicly sharing the files is not allowed (see the public offer)."],
            ["Who do I contact with questions?", "Call {phone} — daily from 9:00 to 21:00."],
          ],
        },
      ],
    },
    offer: {
      nav: "Public offer",
      title: "Public offer",
      draft: true,
      lead: "Draft document. The site is in test mode: no sales are made yet, and these terms take effect once sales begin.",
      blocks: [
        { h: "1. General", p: ["This offer governs the relationship between the D&S pattern store (“Seller”) and the site user (“Buyer”). Placing an order means full acceptance of these terms.", "The Seller's company details will be published on this page when sales begin."] },
        { h: "2. Subject", p: ["The Seller grants the Buyer the right to use a digital product — sewing patterns and the attached materials (PDF files, guides, layouts)."] },
        { h: "3. Price and payment", p: ["Prices are shown in UZS. Payment is made through the payment systems connected to the site. Free patterns require no payment."] },
        { h: "4. Delivery", p: ["Once payment is confirmed, the files unlock under “My purchases” in the Buyer's profile and remain available for re-download."] },
        { h: "5. Terms of use", list: ["Patterns are licensed for the Buyer's personal use.", "Reselling, copying for distribution or publishing the files is prohibited.", "You may sew garments from the pattern for yourself and your family."] },
        { h: "6. Refunds", p: ["Digital goods are non-refundable once delivered. If a file doesn't open or is damaged, the Seller will replace it or refund the payment."] },
        { h: "7. Liability", p: ["The Seller is responsible for the correctness of the pattern files. Fabric choice, print scale and the sewing result are the Buyer's responsibility."] },
        { h: "8. Personal data", p: ["The Buyer's data is processed in accordance with the Privacy policy."] },
        { h: "9. Contact", p: ["Questions: {phone}."] },
      ],
    },
    privacy: {
      nav: "Privacy policy",
      title: "Privacy policy",
      draft: true,
      lead: "Draft document. This policy explains what data the site collects and how it is used.",
      blocks: [
        { h: "What we collect", list: ["At sign-up: your name and phone number.", "Your password is stored only as a secure hash.", "Orders, purchases, cart and favourites."] },
        { h: "Why we use it", list: ["To sign you in and keep your purchases.", "To process orders and give access to files.", "To answer your questions."] },
        { h: "Cookies and browser storage", p: ["A secure (httpOnly) cookie keeps you signed in. Your language and theme are stored in the browser (localStorage). No advertising or tracking cookies are used."] },
        { h: "Data protection", p: ["Data is stored on a protected server and the connection is encrypted with HTTPS. We never sell your data. Once payments are connected, payment details are processed only by the payment provider."] },
        { h: "Your rights", p: ["You can view and change your data in profile settings. To delete your account, call {phone}."] },
      ],
    },
  },
};
