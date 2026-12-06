-- The Panther Classic Plus dolly joins the grip stock and covers the Grip tile on the home page.
-- Day rate is a starting figure; the owner changes it from the inventory.
insert into public.equipment (barcode, name, category, status, day_rate_sar, description, public_description, specs)
values (
  'GRP-0040',
  'Panther Classic Plus Dolly',
  'grip',
  'available',
  1500,
  'Panther Classic Plus camera dolly with High-Low turnstile, crab and steer.',
  'دوللي Panther Classic Plus، حركة كاميرا ناعمة على التراك أو الأرض، ويشيل لين 250 كجم.',
  '[{"label":"الحمولة","value":"250 kg"},{"label":"رفع العمود","value":"68 cm"},{"label":"التوجيه","value":"Crab / Steer"}]'::jsonb
)
on conflict (barcode) do nothing;
