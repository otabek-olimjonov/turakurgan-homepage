-- Add multilingual fields to hero_banner default slide
update public.site_settings
set value = '[{
  "imageUrl": "",
  "titleUz": "To''raqo''rg''on tumani hokimiyatiga xush kelibsiz",
  "titleRu": "Добро пожаловать на сайт хокимията Туракурганского района",
  "titleEn": "Welcome to the official website of To''raqo''rg''on District Hokimiyat",
  "subtitleUz": "Namangan viloyati — O''zbekiston Respublikasi",
  "subtitleRu": "Наманганская область — Республика Узбекистан",
  "subtitleEn": "Namangan Region — Republic of Uzbekistan",
  "linkUrl": "/haqida"
}]'::jsonb,
updated_at = now()
where key = 'hero_banner';
