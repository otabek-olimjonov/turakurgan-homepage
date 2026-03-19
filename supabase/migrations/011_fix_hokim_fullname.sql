-- Fix hokim full name with patronymic
update public.officials
set
  full_name_uz = 'Qosimov Sherali Abduqahhorovich',
  full_name_ru = 'Косимов Шерали Абдуқаҳҳорович',
  full_name_en = 'Sherali Abduqahhorovich Qosimov'
where sort_order = 0;
