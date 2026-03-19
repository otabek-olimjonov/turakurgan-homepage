-- ============================================================
-- MIGRATION 010: Fix working hours (Mon–Sat per gov.uz) and
--                update about_content to say 64 mahallas
-- ============================================================

-- Fix working hours: gov.uz shows Dushanba-Shanba (Mon-Sat)
update public.site_settings
set value = jsonb_set(value, '{workingHours}', '"Dushanba–Shanba: 09:00–18:00"'),
    updated_at = now()
where key = 'contact_info';

-- Fix about_content: replace "14 dan ortiq qishloqlarni" with 64 mahallas
update public.site_settings
set value = jsonb_set(
  jsonb_set(
    jsonb_set(
      value,
      '{uz}',
      to_jsonb(replace(
        value->>'uz',
        'Tuman Naymancha, Kujron, Mozorko''hna, Qo''shqayrag''och, Bordimko''l, Kumidon, Kuymozor, Langarbobo, Buramatut, Yortepa, Qadag''onsaroy, Xolmatov, Xo''jand va Shahand kabi 14 dan ortiq qishloqlarni o''z ichiga oladi.',
        'Tumanda 64 ta mahalla faoliyat ko''rsatadi. Asosiy qishloqlar: Naymancha, Kujron, Mozorko''hna, Qo''shqayrag''och, Bordimko''l, Kumidon, Kuymozor, Langarbobo, Buramatut, Yortepa, Yangiobod, Chust Ko''prik, Uzumzor, Sohibobod va boshqalar.'
      ))
    ),
    '{ru}',
    to_jsonb(replace(
      value->>'ru',
      'Населённые пункты: Найманча, Кужрон, Мозоркухна, Кушкайрагоч, Бординкуль, Кумидон, Куймозор, Лангарбобо, Бурамачут, Ертепа, Катагонсарой, Холматов, Ходжанд, Шаханд.',
      'В районе функционируют 64 махалли. Основные населённые пункты: Найманча, Кужрон, Мозоркухна, Кушкайрагоч, Бординкуль, Куймозор, Лангарбобо, Ертепа, Янгиобод, Чуст Куприк, Узумзор, Сохиобод и другие.'
    ))
  ),
  '{en}',
  to_jsonb(replace(
    value->>'en',
    'Key settlements include: Naymancha, Kujron, Mozorko''hna, Qo''shqayrag''och, Bordimko''l, Kumidon, Kuymozor, Langarbobo, Buramatut, Yortepa, Qadag''onsaroy, Xolmatov, Xo''jand, and Shahand.',
    'The district is organized into 64 mahallas (local community units). Key settlements include: Naymancha, Kujron, Yortepa, Yangiobod, Chust Ko''prik, Uzumzor, Sohibobod, Langarbobo, Kuymozor, and others.'
  ))
),
updated_at = now()
where key = 'about_content';
