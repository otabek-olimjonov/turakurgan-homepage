-- ============================================================
-- MIGRATION 005: Default Site Settings
-- Run this to populate required site_settings keys
-- ============================================================

insert into public.site_settings (key, value) values

  ('district_name', '{
    "uz": "To''raqo''rg''on tumani",
    "ru": "Туракурганский район",
    "en": "To''raqo''rg''on District"
  }'),

  ('contact_info', '{
    "address": "To''raqo''rg''on tumani, Namangan viloyati, O''zbekiston",
    "phone": "+998 69 XXX-XX-XX",
    "email": "hokimiyat@toraqorgon.uz",
    "workingHours": "Dushanba–Juma: 09:00–18:00"
  }'),

  ('social_links', '{
    "telegram": "https://t.me/toraqorgon_hokimiyat",
    "facebook": "https://facebook.com/toraqorgon",
    "instagram": "https://instagram.com/toraqorgon_hokimiyat",
    "youtube": ""
  }'),

  ('district_stats', '{
    "population": "200 000+",
    "area": "1 100 km²",
    "founded": "1926",
    "villages": "12 mahalla"
  }'),

  ('seo_defaults', '{
    "titleUz": "To''raqo''rg''on tumani hokimiyati — Namangan viloyati",
    "descriptionUz": "To''raqo''rg''on tumani hokimiyatining rasmiy veb-sayti. Yangiliklar, e''lonlar, turizm va tadbirlar haqida ma''lumotlar.",
    "ogImage": ""
  }'),

  ('google_maps_embed', '{
    "embedUrl": "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d48372.!2d71.5!3d41.0!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDHCsDAwJzAwLjAiTiA3McKwMzAnMDAuMCJF!5e0!3m2!1suz!2suz!4v1600000000000"
  }'),

  ('about_content', '{
    "uz": "<h2>To''raqo''rg''on tumani haqida</h2><p>To''raqo''rg''on tumani — Namangan viloyatining shimoliy-g''arbiy qismida joylashgan ma''muriy birlik. Tuman markazi — To''raqo''rg''on shahri.</p><h2>Tarixi</h2><p>Tuman 1926-yilda tashkil etilgan. Namangan viloyatining qadimiy va boy tarixga ega hududlaridan biri hisoblanadi.</p><h2>Geografiyasi</h2><p>Tuman Namangan shahri yonida joylashgan bo''lib, uning maydoni taxminan 1 100 km² ni tashkil etadi. Aholisi 200 000 nafardan ziyod.</p>",
    "ru": "<h2>О Туракурганском районе</h2><p>Туракурганский район — административная единица в северо-западной части Наманганской области Узбекистана.</p>",
    "en": "<h2>About To''raqo''rg''on District</h2><p>To''raqo''rg''on District is an administrative division in the Namangan Region of Uzbekistan.</p>"
  }'),

  ('hero_banner', '[
    {
      "imageUrl": "",
      "titleUz": "To''raqo''rg''on tumani hokimiyatiga xush kelibsiz",
      "linkUrl": "/haqida"
    }
  ]')

on conflict (key) do nothing;


-- ============================================================
-- MIGRATION 005b: Sample Officials (dev seed)
-- ============================================================

insert into public.officials (full_name_uz, full_name_ru, position_uz, position_ru, sort_order, is_visible) values
  ('Abdullayev Bobur Akbarovich',       'Абдуллаев Бобур Акбарович',       'Tuman hokimi',                      'Хоким района',                           0, true),
  ('Xolmatov Jasur Hamidovich',         'Холматов Жасур Хамидович',        'Hokim o''rinbosari (iqtisodiyot)',   'Заместитель хокима (экономика)',          1, true),
  ('Mirzayeva Dilnoza Saidovna',        'Мирзаева Дилноза Саидовна',       'Hokim o''rinbosari (ijtimoiy soha)', 'Заместитель хокима (социальная сфера)',   2, true),
  ('Toshmatov Eldor Nuriddinovich',     'Тошматов Элдор Нуриддинович',     'Tuman kengashi raisi',               'Председатель районного совета',           3, true)
on conflict do nothing;
