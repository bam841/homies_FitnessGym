insert into public.membership_plans (code, name, duration_days, price, available_from, kind)
values
  ('daily-student', 'Daily Pass (Student)', 1, 200, null, 'daily'),
  ('daily-regular', 'Daily Pass (Regular)', 1, 250, null, 'daily'),
  ('monthly-student', 'Monthly Pass (Student)', 30, 1399, null, 'monthly'),
  ('monthly-regular', 'Monthly Pass (Regular)', 30, 1699, null, 'monthly'),
  ('yearly', '1 Year Membership', 365, 1000, '2027-01-01', 'annual')
on conflict (code) do nothing;

insert into public.coaches (slug, full_name, specialty, bio, is_available)
values
  ('marcus-reyes', 'Coach Marcus Reyes', 'Strength & Powerlifting', 'Marcus coaches competitive powerlifters and first-time lifters across Metro Manila and Batangas.', true),
  ('elena-cruz', 'Coach Elena Cruz', 'Hypertrophy & Physique', 'Elena helps students and professionals build lean muscle with sustainable routines.', true),
  ('diego-navarro', 'Coach Diego Navarro', 'Athletic Conditioning & HIIT', 'Diego brings collegiate basketball and track conditioning experience to turf, kettlebell, and assault-bike sessions.', true),
  ('kyla-mendoza', 'Coach Kyla Mendoza', 'Mobility, Posture & Recovery', 'Kyla teaches mobility, core stability, and active recovery.', false)
on conflict (slug) do nothing;
