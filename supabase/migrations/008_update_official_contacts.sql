-- ============================================================
-- MIGRATION 008: Update with authoritative data from gov.uz
-- Source: https://gov.uz/oz/turakurgan/contacts
-- Updated: 2026-03-19
-- ============================================================

-- 1. Fix contact_info with real phone, email, address from gov.uz
--    Main phone: +99869 442-28-66
--    Hotline (ishonch telefoni): +99869 442-11-87
--    Address: 160700, To'raqo'rg'on shahri, To'raqo'rg'on ko'chasi, 16 uy
--    Email: info@turakurgan.uz
update public.site_settings
set value = '{
  "address": "To''raqo''rg''on shahri, To''raqo''rg''on ko''chasi, 16-uy, 160700",
  "phone": "+998 69 442-28-66",
  "hotline": "+998 69 442-11-87",
  "email": "info@turakurgan.uz",
  "workingHours": "Dushanba–Juma: 09:00–18:00"
}'::jsonb,
updated_at = now()
where key = 'contact_info';

-- 2. Update social_links with real verified accounts from gov.uz
update public.site_settings
set value = '{
  "telegram": "https://t.me/turakurganaxborotxizmati",
  "facebook": "https://www.facebook.com/turaqorgonaxborotxizmati/",
  "instagram": "",
  "youtube": "https://www.youtube.com/@turakurgan_uz"
}'::jsonb,
updated_at = now()
where key = 'social_links';

-- 3. Update about_content — fix phone code reference (69, not 44)
--    Also update address with the real street address
update public.site_settings
set value = jsonb_build_object(
  'uz', '<h2>To''raqo''rg''on tumani haqida</h2>
<p>To''raqo''rg''on tumani — Namangan viloyatining g''arbiy qismida joylashgan ma''muriy birlik. Tuman markazi — To''raqo''rg''on shahri bo''lib, u Namangan shahridan 20 km g''arbda joylashgan. Hokimiyat manzili: To''raqo''rg''on ko''chasi, 16-uy.</p>

<h2>Tarixi</h2>
<p>Tuman 1936-yil 17-fevralda tashkil etilgan. Namangan viloyatining qadimiy va boy tarixga ega hududlaridan biri hisoblanadi. Qo''yibnazarqozi madrasasi (1892-yil qurilgan), Axsikat xarobalari kabi tarixiy yodgorliklar tumanning boy merosidan dalolat beradi.</p>

<h2>Geografiyasi</h2>
<p>Tuman maydoni 309 km² ni tashkil etadi. Janubda Sirdaryo, shimolda Kosonsoy, g''arbda Sumsarsoy daryolari oqib o''tadi. Shimoliy Farg''ona, Mosh va Katta Namangan kanallari tuman qishloq xo''jaligini sug''oradi. Iqlimi keskin kontinental: yanvarda o''rtacha harorat −2/−3°C (eng past −29°C gacha), iyulda o''rtacha 26.3°C (eng yuqori 42°C gacha); yillik yog''in 188 mm.</p>

<h2>Aholisi</h2>
<p>2022-yil ma''lumotiga ko''ra tumanda 223 330 nafar aholi istiqomat qiladi. 1 km² ga 723 kishi to''g''ri keladi. Tuman Naymancha, Kujron, Mozorko''hna, Qo''shqayrag''och, Bordimko''l, Kumidon, Kuymozor, Langarbobo, Buramatut, Yortepa, Qadag''onsaroy, Xolmatov, Xo''jand va Shahand kabi 14 dan ortiq qishloqlarni o''z ichiga oladi.</p>

<h2>Ta''lim</h2>
<p>Tumanda 67 ta umumiy ta''lim maktabi faoliyat ko''rsatadi va ularda 43 ming nafar o''quvchi ta''lim oladi.</p>

<h2>Sog''liqni saqlash</h2>
<p>28 ta tibbiyot muassasasida 281 nafar shifokor va 1 281 nafar o''rta tibbiyot xodimi faoliyat yuritadi.</p>

<h2>Sport</h2>
<p>Tumanda 2 ta stadion, 30 ta sport zali va 69 ta futbol maydoni mavjud. Kurash bo''yicha kuchli an''analarga ega.</p>',

  'ru', '<h2>О Туракурганском районе</h2>
<p>Туракурганский район — административная единица в западной части Наманганской области Узбекистана. Административный центр — город Туракурган, расположенный в 20 км к западу от Намангана. Адрес хокимията: ул. Туракурган, дом 16.</p>

<h2>История</h2>
<p>Район образован 17 февраля 1936 года. На территории района расположены исторические памятники: медресе Куйибназаркози (построено в 1892 году), руины Ахсиката — древней столицы Ферганской долины.</p>

<h2>География</h2>
<p>Площадь района составляет 309 км². По территории района протекают реки Сырдарья (на юге), Косонсой (на севере), Сумсарсой (на западе). Климат резко континентальный: средняя температура в январе −2/−3°C (минимум до −29°C), в июле +26,3°C (максимум до +42°C); осадки 188 мм/год.</p>

<h2>Население</h2>
<p>По данным 2022 года, население района составляет 223 330 человек. Плотность населения — 723 чел./км². Населённые пункты: Найманча, Кужрон, Мозоркухна, Кушкайрагоч, Бординкуль, Кумидон, Куймозор, Лангарбобо, Бурамачут, Ертепа, Катагонсарой, Холматов, Ходжанд, Шаханд.</p>

<h2>Образование</h2>
<p>В районе функционируют 67 общеобразовательных школ, где обучаются около 43 000 учеников.</p>

<h2>Здравоохранение</h2>
<p>В 28 медицинских учреждениях работают 281 врач и 1 281 средний медицинский персонал.</p>',

  'en', '<h2>About To''raqo''rg''on District</h2>
<p>To''raqo''rg''on District (Uzbek: To''raqo''rg''on tumani; Russian: Туракурганский район) is an administrative division in the western part of Namangan Region, Uzbekistan. The district center is the city of To''raqo''rg''on, located 20 km west of Namangan city. The hokimiyat office is at 16 To''raqo''rg''on Street.</p>

<h2>History</h2>
<p>The district was established on February 17, 1936. The territory is home to significant historical monuments including the Qo''yibnazarqozi Madrasa (built 1892) and the ruins of Akhsikat — the ancient capital of the Ferghana Valley.</p>

<h2>Geography</h2>
<p>The district covers an area of 309 km². It is bordered by the Syr Darya river to the south, the Kosonsoy river to the north, and the Sumsarsoy river to the west. The climate is sharply continental: average January temperature −2/−3°C (minimum −29°C); average July temperature +26.3°C (maximum +42°C); annual precipitation 188 mm.</p>

<h2>Population</h2>
<p>According to 2022 data, the district has a population of 223,330 people with a density of 723 per km². Key settlements include: Naymancha, Kujron, Mozorko''hna, Qo''shqayrag''och, Bordimko''l, Kumidon, Kuymozor, Langarbobo, Buramatut, Yortepa, Qadag''onsaroy, Xolmatov, Xo''jand, and Shahand.</p>

<h2>Education</h2>
<p>The district has 67 general education schools with approximately 43,000 students enrolled.</p>

<h2>Healthcare</h2>
<p>28 medical institutions serve the district with 281 doctors and 1,281 mid-level medical staff.</p>'
),
updated_at = now()
where key = 'about_content';
