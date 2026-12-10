// این فایل دقیقاً همان محتوای data/mock-data.json است.
// مرورگرها اجازه خواندن فایل JSON محلی (با fetch) را هنگام باز کردن مستقیم صفحه نمی‌دهند؛
// برای همین همان داده‌ها اینجا به‌صورت یک متغیر جاوااسکریپت قرار گرفته‌اند.
// اگر mock-data.json را تغییر دادید، محتوای زیر را هم همانند آن تغییر دهید.
var MOCK_DATA = {
  "meta": {
    "schemaVersion": 1,
    "description": "داده‌های نمونه سامانه مدیریت، مطالعه و خلاصه‌نویسی مقالات دانشجویی (فاز دوم)"
  },
  "users": [
    {
      "id": "u1",
      "name": "مدیر سامانه",
      "email": "admin@example.com",
      "password": "Admin@123",
      "role": "admin",
      "status": "active",
      "createdAt": "2026-01-05"
    },
    {
      "id": "u2",
      "name": "علی رضایی",
      "email": "ali@example.com",
      "password": "User@1234",
      "role": "user",
      "status": "active",
      "createdAt": "2026-01-20"
    },
    {
      "id": "u3",
      "name": "مریم احمدی",
      "email": "maryam@example.com",
      "password": "User@1234",
      "role": "user",
      "status": "active",
      "createdAt": "2026-02-11"
    },
    {
      "id": "u4",
      "name": "سارا کریمی",
      "email": "sara@example.com",
      "password": "User@1234",
      "role": "user",
      "status": "active",
      "createdAt": "2026-02-25"
    },
    {
      "id": "u5",
      "name": "رضا محمدی",
      "email": "reza@example.com",
      "password": "User@1234",
      "role": "user",
      "status": "active",
      "createdAt": "2026-03-14"
    },
    {
      "id": "u6",
      "name": "نگار حسینی",
      "email": "negar@example.com",
      "password": "User@1234",
      "role": "user",
      "status": "active",
      "createdAt": "2026-05-02"
    },
    {
      "id": "u7",
      "name": "امیر صالحی",
      "email": "amir@example.com",
      "password": "User@1234",
      "role": "user",
      "status": "blocked",
      "createdAt": "2026-07-19"
    },
    {
      "id": "u8",
      "name": "زهرا نوری",
      "email": "zahra@example.com",
      "password": "User@1234",
      "role": "user",
      "status": "active",
      "createdAt": "2026-09-08"
    },
    {
      "id": "u9",
      "name": "حسین فرهادی",
      "email": "hossein@example.com",
      "password": "User@1234",
      "role": "user",
      "status": "active",
      "createdAt": "2026-11-03"
    }
  ],
  "categories": [
    {
      "id": "c1",
      "name": "هوش مصنوعی"
    },
    {
      "id": "c2",
      "name": "مهندسی نرم‌افزار"
    },
    {
      "id": "c3",
      "name": "شبکه‌های کامپیوتری"
    },
    {
      "id": "c4",
      "name": "پایگاه داده"
    },
    {
      "id": "c5",
      "name": "امنیت اطلاعات"
    },
    {
      "id": "c6",
      "name": "رایانش ابری"
    }
  ],
  "articles": [
    {
      "id": "a1",
      "ownerId": "u2",
      "title": "بررسی روش‌های یادگیری عمیق در تشخیص تصاویر پزشکی",
      "authors": "رضا کاظمی، مینا یوسفی",
      "year": 2023,
      "categoryId": "c1",
      "doi": "10.1234/mock.2023.101",
      "link": "https://example.com/papers/deep-learning-medical",
      "fileName": "deep-learning-medical.pdf",
      "createdAt": "2026-01-22"
    },
    {
      "id": "a2",
      "ownerId": "u2",
      "title": "مقایسه معماری میکروسرویس و معماری یکپارچه در پروژه‌های دانشجویی",
      "authors": "علی نجفی",
      "year": 2022,
      "categoryId": "c2",
      "doi": "",
      "link": "https://example.com/papers/microservices",
      "fileName": "",
      "createdAt": "2026-02-03"
    },
    {
      "id": "a3",
      "ownerId": "u2",
      "title": "مروری بر پروتکل‌های مسیریابی در شبکه‌های حسگر بی‌سیم",
      "authors": "سعید رحیمی، لیلا عباسی",
      "year": 2021,
      "categoryId": "c3",
      "doi": "10.1234/mock.2021.054",
      "link": "",
      "fileName": "wsn-routing.pdf",
      "createdAt": "2026-03-09"
    },
    {
      "id": "a4",
      "ownerId": "u3",
      "title": "طراحی پایگاه داده برای سامانه‌های آموزشی",
      "authors": "مریم احمدی",
      "year": 2020,
      "categoryId": "c4",
      "doi": "10.1234/mock.2020.017",
      "link": "https://example.com/papers/education-db",
      "fileName": "",
      "createdAt": "2026-02-15"
    },
    {
      "id": "a5",
      "ownerId": "u3",
      "title": "تحلیل آسیب‌پذیری‌های رایج در برنامه‌های وب",
      "authors": "فرهاد توکلی",
      "year": 2023,
      "categoryId": "c5",
      "doi": "10.1234/mock.2023.088",
      "link": "https://example.com/papers/web-vulnerabilities",
      "fileName": "web-vulnerabilities.pdf",
      "createdAt": "2026-04-01"
    },
    {
      "id": "a6",
      "ownerId": "u4",
      "title": "پردازش زبان طبیعی برای متن فارسی: چالش‌ها و راهکارها",
      "authors": "نازنین پارسا، کامران اسدی",
      "year": 2024,
      "categoryId": "c1",
      "doi": "10.1234/mock.2024.012",
      "link": "",
      "fileName": "persian-nlp.pdf",
      "createdAt": "2026-03-02"
    },
    {
      "id": "a7",
      "ownerId": "u4",
      "title": "اصول طراحی رابط کاربری واکنش‌گرا",
      "authors": "سارا کریمی",
      "year": 2022,
      "categoryId": "c2",
      "doi": "",
      "link": "https://example.com/papers/responsive-ui",
      "fileName": "",
      "createdAt": "2026-05-12"
    },
    {
      "id": "a8",
      "ownerId": "u5",
      "title": "بهینه‌سازی پرس‌وجو در پایگاه‌های داده رابطه‌ای",
      "authors": "رضا محمدی، آرش مهدوی",
      "year": 2019,
      "categoryId": "c4",
      "doi": "10.1234/mock.2019.203",
      "link": "",
      "fileName": "query-optimization.pdf",
      "createdAt": "2026-03-20"
    },
    {
      "id": "a9",
      "ownerId": "u5",
      "title": "امنیت رمزنگاری در ارتباطات اینترنت اشیا",
      "authors": "پگاه سلطانی",
      "year": 2023,
      "categoryId": "c5",
      "doi": "10.1234/mock.2023.131",
      "link": "https://example.com/papers/iot-crypto",
      "fileName": "",
      "createdAt": "2026-06-07"
    },
    {
      "id": "a10",
      "ownerId": "u6",
      "title": "کاربرد شبکه‌های عصبی در پیش‌بینی مصرف انرژی",
      "authors": "نگار حسینی",
      "year": 2024,
      "categoryId": "c1",
      "doi": "",
      "link": "https://example.com/papers/energy-forecast",
      "fileName": "energy-forecast.pdf",
      "createdAt": "2026-05-18"
    },
    {
      "id": "a11",
      "ownerId": "u8",
      "title": "آزمون نرم‌افزار خودکار: مروری بر ابزارها و روش‌ها",
      "authors": "زهرا نوری، بابک شریفی",
      "year": 2021,
      "categoryId": "c2",
      "doi": "10.1234/mock.2021.077",
      "link": "",
      "fileName": "",
      "createdAt": "2026-09-15"
    },
    {
      "id": "a12",
      "ownerId": "u7",
      "title": "مقدمه‌ای بر شبکه‌های نرم‌افزارمحور",
      "authors": "امیر صالحی",
      "year": 2022,
      "categoryId": "c3",
      "doi": "",
      "link": "https://example.com/papers/sdn-intro",
      "fileName": "",
      "createdAt": "2026-07-25"
    }
  ],
  "readingList": [
    {
      "id": "r1",
      "userId": "u2",
      "articleId": "a1",
      "status": "done"
    },
    {
      "id": "r2",
      "userId": "u2",
      "articleId": "a2",
      "status": "reading"
    },
    {
      "id": "r3",
      "userId": "u2",
      "articleId": "a3",
      "status": "queued"
    },
    {
      "id": "r4",
      "userId": "u3",
      "articleId": "a4",
      "status": "reading"
    },
    {
      "id": "r5",
      "userId": "u3",
      "articleId": "a5",
      "status": "queued"
    },
    {
      "id": "r6",
      "userId": "u4",
      "articleId": "a6",
      "status": "done"
    },
    {
      "id": "r7",
      "userId": "u4",
      "articleId": "a7",
      "status": "queued"
    },
    {
      "id": "r8",
      "userId": "u5",
      "articleId": "a8",
      "status": "reading"
    },
    {
      "id": "r9",
      "userId": "u5",
      "articleId": "a9",
      "status": "queued"
    },
    {
      "id": "r10",
      "userId": "u6",
      "articleId": "a10",
      "status": "queued"
    },
    {
      "id": "r11",
      "userId": "u8",
      "articleId": "a11",
      "status": "done"
    },
    {
      "id": "r12",
      "userId": "u7",
      "articleId": "a12",
      "status": "queued"
    },
    {
      "id": "r13",
      "userId": "u3",
      "articleId": "a1",
      "status": "reading"
    },
    {
      "id": "r14",
      "userId": "u4",
      "articleId": "a1",
      "status": "queued"
    },
    {
      "id": "r15",
      "userId": "u5",
      "articleId": "a3",
      "status": "queued"
    },
    {
      "id": "r16",
      "userId": "u2",
      "articleId": "a4",
      "status": "done"
    },
    {
      "id": "r17",
      "userId": "u2",
      "articleId": "a6",
      "status": "reading"
    },
    {
      "id": "r18",
      "userId": "u8",
      "articleId": "a9",
      "status": "queued"
    }
  ],
  "summaries": [
    {
      "id": "s1",
      "articleId": "a1",
      "text": "این مقاله چند مدل یادگیری عمیق را برای تشخیص تومور در تصاویر MRI مقایسه می‌کند. نتایج نشان می‌دهد شبکه‌های کانولوشنی با افزایش داده، دقت بالاتری دارند.",
      "attachmentName": "summary-a1.pdf",
      "updatedAt": "2026-01-30"
    },
    {
      "id": "s2",
      "articleId": "a3",
      "text": "مقاله پروتکل‌های مسیریابی خوشه‌ای را از نظر مصرف انرژی بررسی می‌کند و نتیجه می‌گیرد که روش‌های سلسله‌مراتبی عمر شبکه را بیشتر می‌کنند.",
      "attachmentName": "",
      "updatedAt": "2026-03-15"
    },
    {
      "id": "s3",
      "articleId": "a4",
      "text": "طراحی جدول‌ها و رابطه‌ها برای یک سامانه آموزشی شامل دانشجو، درس و نمره توضیح داده شده و نرمال‌سازی تا فرم سوم پیشنهاد می‌شود.",
      "attachmentName": "",
      "updatedAt": "2026-02-18"
    },
    {
      "id": "s4",
      "articleId": "a6",
      "text": "چالش‌های اصلی پردازش متن فارسی مانند نیم‌فاصله، ریشه‌یابی و کمبود داده بررسی شده و چند راهکار برای پاک‌سازی متن ارائه می‌شود.",
      "attachmentName": "",
      "updatedAt": "2026-03-08"
    },
    {
      "id": "s5",
      "articleId": "a9",
      "text": "روش‌های سبک رمزنگاری مناسب برای دستگاه‌های اینترنت اشیا با حافظه و توان محدود مقایسه شده‌اند.",
      "attachmentName": "",
      "updatedAt": "2026-06-12"
    }
  ],
  "notes": [
    {
      "id": "n1",
      "articleId": "a1",
      "userId": "u2",
      "text": "بخش روش‌شناسی را دوباره بخوانم و جدول مقایسه مدل‌ها را در گزارش بیاورم.",
      "updatedAt": "2026-02-05"
    },
    {
      "id": "n2",
      "articleId": "a1",
      "userId": "u3",
      "text": "به نظرم داده‌های آزمون کم است؛ در جلسه از استاد بپرسم.",
      "updatedAt": "2026-02-10"
    },
    {
      "id": "n3",
      "articleId": "a6",
      "userId": "u2",
      "text": "فصل سوم برای پروژه درس پردازش زبان مفید است.",
      "updatedAt": "2026-03-20"
    },
    {
      "id": "n4",
      "articleId": "a4",
      "userId": "u3",
      "text": "نمودار ER مقاله را مبنای پروژه پایگاه داده قرار دهم.",
      "updatedAt": "2026-02-22"
    },
    {
      "id": "n5",
      "articleId": "a9",
      "userId": "u5",
      "text": "منابع بخش پنجم را جست‌وجو کنم.",
      "updatedAt": "2026-06-15"
    }
  ],
  "shares": [
    {
      "id": "sh1",
      "articleId": "a1",
      "recipientId": "u3",
      "sharedAt": "2026-02-01"
    },
    {
      "id": "sh2",
      "articleId": "a1",
      "recipientId": "u4",
      "sharedAt": "2026-02-02"
    },
    {
      "id": "sh3",
      "articleId": "a3",
      "recipientId": "u5",
      "sharedAt": "2026-03-12"
    },
    {
      "id": "sh4",
      "articleId": "a4",
      "recipientId": "u2",
      "sharedAt": "2026-02-20"
    },
    {
      "id": "sh5",
      "articleId": "a6",
      "recipientId": "u2",
      "sharedAt": "2026-03-10"
    },
    {
      "id": "sh6",
      "articleId": "a9",
      "recipientId": "u8",
      "sharedAt": "2026-06-20"
    }
  ],
  "comments": [
    {
      "id": "cm1",
      "articleId": "a1",
      "userId": "u3",
      "text": "مقاله جالبی است؛ مخصوصاً بخش مقایسه مدل‌ها.",
      "createdAt": "2026-02-10",
      "updatedAt": "2026-02-10"
    },
    {
      "id": "cm2",
      "articleId": "a1",
      "userId": "u2",
      "text": "ممنون! بخش آزمایش‌ها هم ارزش خواندن دارد.",
      "createdAt": "2026-02-11",
      "updatedAt": "2026-02-11"
    },
    {
      "id": "cm3",
      "articleId": "a1",
      "userId": "u4",
      "text": "آیا مجموعه داده مقاله در دسترس است؟",
      "createdAt": "2026-02-14",
      "updatedAt": "2026-02-14"
    },
    {
      "id": "cm4",
      "articleId": "a4",
      "userId": "u2",
      "text": "طراحی جدول‌ها واضح و قابل استفاده است.",
      "createdAt": "2026-02-25",
      "updatedAt": "2026-02-25"
    },
    {
      "id": "cm5",
      "articleId": "a6",
      "userId": "u2",
      "text": "خلاصه خوبی نوشته‌اید، برای درس پردازش زبان کمک می‌کند.",
      "createdAt": "2026-03-12",
      "updatedAt": "2026-03-12"
    }
  ]
};
