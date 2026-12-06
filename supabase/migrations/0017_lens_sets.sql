-- Lens names, the six ARRI Signature primes as single pieces, and sets.
-- A set is a fixed group of real pieces with its own day rate. Booking a set books each of its pieces,
-- so a set and its single lenses can never be double-booked (the 0007 overlap constraint still decides).

-- 1. Real names for the lenses that were listed by family only, and SmallHD.
update public.equipment as e
set name = v.name,
    public_description = v.ar,
    specs = v.specs
from (values
  ('CAM-0010', 'Sony FE 14mm F1.8 GM', 'عدسة سوني G Master واسعة جدًا، خفيفة وحادة للمناظر والأماكن الضيقة.', '[{"label":"الماونت","value":"Sony E"},{"label":"فتحة العدسة","value":"f/1.8"},{"label":"المقاس","value":"14mm"}]'::jsonb),
  ('CAM-0011', 'Sony FE 24mm F1.4 GM', 'عدسة سوني G Master واسعة، ممتازة للقطات البيئة والإضاءة الضعيفة.', '[{"label":"الماونت","value":"Sony E"},{"label":"فتحة العدسة","value":"f/1.4"},{"label":"المقاس","value":"24mm"}]'::jsonb),
  ('CAM-0012', 'Sony FE 35mm F1.4 GM', 'عدسة سوني G Master بمقاس 35، العدسة اليومية للقصص والوثائقي.', '[{"label":"الماونت","value":"Sony E"},{"label":"فتحة العدسة","value":"f/1.4"},{"label":"المقاس","value":"35mm"}]'::jsonb),
  ('CAM-0013', 'Sony FE 50mm F1.2 GM', 'عدسة سوني G Master بمقاس 50، عزل خلفية ناعم وحدة عالية.', '[{"label":"الماونت","value":"Sony E"},{"label":"فتحة العدسة","value":"f/1.2"},{"label":"المقاس","value":"50mm"}]'::jsonb),
  ('CAM-0014', 'Sony FE 85mm F1.4 GM II', 'عدسة سوني G Master II للبورتريه، خلفية ناعمة على الوجيه.', '[{"label":"الماونت","value":"Sony E"},{"label":"فتحة العدسة","value":"f/1.4"},{"label":"المقاس","value":"85mm"}]'::jsonb),
  ('CAM-0015', 'Sony FE 135mm F1.8 GM', 'عدسة سوني G Master طويلة، لقطات قريبة من بعيد بعزل قوي.', '[{"label":"الماونت","value":"Sony E"},{"label":"فتحة العدسة","value":"f/1.8"},{"label":"المقاس","value":"135mm"}]'::jsonb),
  ('CAM-0018', 'DZOFilm Arles 25mm T1.4', 'عدسة سينما DZOFilm Arles للفل فريم، ألوان دافية وتركيز ناعم.', '[{"label":"الماونت","value":"PL / EF"},{"label":"فتحة العدسة","value":"T1.4"},{"label":"المقاس","value":"25mm"}]'::jsonb),
  ('CAM-0019', 'DZOFilm Arles 35mm T1.4', 'عدسة سينما DZOFilm Arles للفل فريم، ألوان دافية وتركيز ناعم.', '[{"label":"الماونت","value":"PL / EF"},{"label":"فتحة العدسة","value":"T1.4"},{"label":"المقاس","value":"35mm"}]'::jsonb),
  ('CAM-0020', 'DZOFilm Arles 50mm T1.4', 'عدسة سينما DZOFilm Arles للفل فريم، ألوان دافية وتركيز ناعم.', '[{"label":"الماونت","value":"PL / EF"},{"label":"فتحة العدسة","value":"T1.4"},{"label":"المقاس","value":"50mm"}]'::jsonb),
  ('CAM-0021', 'DZOFilm Arles 75mm T1.4', 'عدسة سينما DZOFilm Arles للفل فريم، ألوان دافية وتركيز ناعم.', '[{"label":"الماونت","value":"PL / EF"},{"label":"فتحة العدسة","value":"T1.4"},{"label":"المقاس","value":"75mm"}]'::jsonb),
  ('CAM-0022', 'DZOFilm Arles 100mm T1.4', 'عدسة سينما DZOFilm Arles للفل فريم، ألوان دافية وتركيز ناعم.', '[{"label":"الماونت","value":"PL / EF"},{"label":"فتحة العدسة","value":"T1.4"},{"label":"المقاس","value":"100mm"}]'::jsonb),
  ('CAM-0026', 'SmallHD Cine 7', 'شاشة SmallHD Cine 7 فوق الكاميرا، ساطعة وواضحة حتى تحت الشمس.', '[{"label":"الشاشة","value":"7\""},{"label":"السطوع","value":"1800 nits"}]'::jsonb),
  ('CAM-0006', 'ARRI Signature Prime 15mm T1.8', 'عدسة ARRI Signature، ناعمة على الوجيه ومصممة للحساس الكبير.', '[{"label":"الماونت","value":"LPL"},{"label":"فتحة العدسة","value":"T1.8"},{"label":"المقاس","value":"15mm"}]'::jsonb)
) as v(barcode, name, ar, specs)
where e.barcode = v.barcode;

-- 2. The other five Signature primes, at the same starting rate as the 15mm.
insert into public.equipment (barcode, name, category, status, day_rate_sar, public_description, specs)
select v.barcode, v.name, 'camera', 'available', e.day_rate_sar,
       'عدسة ARRI Signature، ناعمة على الوجيه ومصممة للحساس الكبير.',
       jsonb_build_array(
         jsonb_build_object('label', 'الماونت', 'value', 'LPL'),
         jsonb_build_object('label', 'فتحة العدسة', 'value', 'T1.8'),
         jsonb_build_object('label', 'المقاس', 'value', v.mm))
from (values
  ('CAM-0031', 'ARRI Signature Prime 25mm T1.8', '25mm'),
  ('CAM-0032', 'ARRI Signature Prime 35mm T1.8', '35mm'),
  ('CAM-0033', 'ARRI Signature Prime 47mm T1.8', '47mm'),
  ('CAM-0034', 'ARRI Signature Prime 75mm T1.8', '75mm'),
  ('CAM-0035', 'ARRI Signature Prime 125mm T1.8', '125mm')
) as v(barcode, name, mm)
cross join (select day_rate_sar from public.equipment where barcode = 'CAM-0006') as e
on conflict (barcode) do nothing;

-- 3. Sets.
create table public.gear_sets (
  id serial primary key,
  slug text not null unique,
  name text not null,
  category public.equipment_category not null,
  -- Null means the single day rates added up.
  day_rate_sar numeric(10, 2),
  public_description text,
  sort_order integer not null default 0,
  constraint gear_sets_rate_nonnegative check (day_rate_sar is null or day_rate_sar >= 0)
);

create table public.gear_set_members (
  set_id integer not null references public.gear_sets (id) on delete cascade,
  equipment_id bigint not null references public.equipment (id) on delete cascade,
  primary key (set_id, equipment_id)
);

alter table public.gear_sets enable row level security;
alter table public.gear_set_members enable row level security;

create policy "Staff can read sets" on public.gear_sets for select to authenticated using ( true );
create policy "Staff can read set members" on public.gear_set_members for select to authenticated using ( true );
create policy "Owner can update sets"
on public.gear_sets for update
to authenticated
using ( (select public.is_owner()) )
with check ( (select public.is_owner()) );

-- Public site reads sets through the service role (same as delivery_zones).

insert into public.gear_sets (slug, name, category, public_description, sort_order) values
  ('arri-signature-primes', 'ARRI Signature Prime Set (6 lenses)', 'camera', 'طقم ARRI Signature كامل: 15 و25 و35 و47 و75 و125 مم، كلها T1.8 بماونت LPL.', 10),
  ('dzofilm-arles-primes', 'DZOFilm Arles Prime Set (5 lenses)', 'camera', 'طقم DZOFilm Arles كامل: 25 و35 و50 و75 و100 مم، كلها T1.4.', 20);

insert into public.gear_set_members (set_id, equipment_id)
select s.id, e.id
from public.gear_sets s
join public.equipment e on e.barcode = any (
  case s.slug
    when 'arri-signature-primes' then array['CAM-0006', 'CAM-0031', 'CAM-0032', 'CAM-0033', 'CAM-0034', 'CAM-0035']
    when 'dzofilm-arles-primes' then array['CAM-0018', 'CAM-0019', 'CAM-0020', 'CAM-0021', 'CAM-0022']
  end
);
