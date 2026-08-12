-- Demo content: categories, producers, products, sample customers & orders
-- Run AFTER 0001_init.sql. Safe to re-run (upserts on fixed UUIDs).
-- Demo catalog is a security-camera store: IP cameras, dome & bullet, NVRs.

insert into public.categories (id, name, slug) values
  ('00000000-0000-0000-0000-000000000101', 'IP Cameras', 'ip-cameras'),
  ('00000000-0000-0000-0000-000000000102', 'Dome & Bullet', 'dome-bullet'),
  ('00000000-0000-0000-0000-000000000103', 'NVR & Accessories', 'nvr-accessories')
on conflict (id) do update set name = excluded.name, slug = excluded.slug;

insert into public.producers (id, name) values
  ('00000000-0000-0000-0000-000000000201', 'Hikvision'),
  ('00000000-0000-0000-0000-000000000202', 'Dahua'),
  ('00000000-0000-0000-0000-000000000203', 'Axis Communications'),
  ('00000000-0000-0000-0000-000000000204', 'Reolink'),
  ('00000000-0000-0000-0000-000000000205', 'Bosch Security'),
  ('00000000-0000-0000-0000-000000000206', 'TP-Link VIGI')
on conflict (id) do update set name = excluded.name;

insert into public.products
  (id, name, description, price_cents, image_url, category_id, producer_id, stock, active)
values
  ('00000000-0000-0000-0000-000000000301', 'Hikvision 4MP ColorVu IP Dome — DS-2CD2347G2-LU',
   E'4MP ColorVu dome with built-in mic and IR. Full-color image at night without
extra lighting. 2.8mm fixed lens, IP67, PoE. Ideal for entrances and hallways.',
   12999, null, '00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000201', 8, true),
  ('00000000-0000-0000-0000-000000000302', 'Hikvision 8MP DeepinView Bullet — DS-2CD2686G2-IZS',
   E'8MP bullet with 2.8–12mm motorized varifocal lens and AcuSense AI. ColorVu
full-color night vision, 120dB WDR, PoE. Great for perimeters and parking lots.',
   17999, null, '00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000201', 5, true),
  ('00000000-0000-0000-0000-000000000303', 'Dahua 8MP WizMind IP Camera — IPC-HFW2849T',
   E'8MP WizMind IP camera with AI perimeter protection (tripwire, intrusion).
Starlight low-light performance, 4× optical zoom, IP67, PoE. ONVIF compatible.',
   19999, null, '00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000202', 6, true),
  ('00000000-0000-0000-0000-000000000304', 'Axis M3068-V 4MP Compact Dome',
   E'4MP indoor dome with 135° wide field of view and built-in microphone.
Zipstream reduces bandwidth by up to 50%. PoE powered, IK10 casing.',
   27999, null, '00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000203', 4, true),
  ('00000000-0000-0000-0000-000000000305', 'Reolink RLC-810A 8MP PoE Bullet',
   E'8MP bullet with person/vehicle detection, 80m night vision IR and a
siren + strobe light deterrent. 2.8mm lens, IP66 weatherproof, PoE. 256GB SD slot.',
   8999, null, '00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000204', 12, true),
  ('00000000-0000-0000-0000-000000000306', 'TP-Link VIGI C440W 4MP Wi-Fi Camera',
   E'4MP Wi-Fi camera with color night vision and 2-way audio. Smart person
detection, motion alerts to the phone. Works with VIGI NVRs, PoE optional.',
   6999, null, '00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000206', 15, true),
  ('00000000-0000-0000-0000-000000000307', 'Bosch AUTODOME IP 5000i PTZ',
   E'Professional PTZ dome: 1080p, 30× zoom, 360° endless pan and Intelligent
Tracking. Preposition tours, IK10/IP66, PoE+. For retail and campus sites.',
   149900, null, '00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000205', 2, true),
  ('00000000-0000-0000-0000-000000000308', 'Hikvision DS-7608NI-I2 8-Channel NVR',
   E'8-channel PoE NVR: plug cameras straight into the built-in switch. H.265+,
4K recording, 1 HDD bay, HDMI out, free Hik-Connect app access from anywhere.',
   22999, null, '00000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000201', 5, true),
  ('00000000-0000-0000-0000-000000000309', 'Dahua NVR5216-16P-I 16-Channel NVR',
   E'16-channel PoE NVR with AI analytics (face/vehicle detection). 2 HDD bays,
8MP recording, HDMI/VGA out. Scales with growing camera counts.',
   54999, null, '00000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000202', 3, true),
  ('00000000-0000-0000-0000-000000000310', 'WD Purple 8TB Surveillance HDD',
   E'Surveillance-grade 8TB drive built for 24/7 recording in NVRs. Supports up
to 64 cameras, AllFrame technology reduces frame drops. 3-year warranty.',
   18999, null, '00000000-0000-0000-0000-000000000103', null, 10, true),
  ('00000000-0000-0000-0000-000000000311', 'TP-Link TL-SG1008P 8-Port PoE+ Switch',
   E'8-port Gigabit switch with PoE+ (total 62W) to power cameras up to 250m
away. Plug-and-play metal casing, fanless design. Rack or wall mount.',
   6499, null, '00000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000206', 14, true),
  ('00000000-0000-0000-0000-000000000312', 'Cat6 Outdoor Shielded Cable — 305m Reel',
   E'Outdoor-grade Cat6 shielded cable for camera runs up to 100m per drop.
UV-resistant jacket, solid copper conductors, 305m box. Rated for direct burial.',
   8999, null, '00000000-0000-0000-0000-000000000103', null, 20, true)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  price_cents = excluded.price_cents,
  image_url = excluded.image_url,
  category_id = excluded.category_id,
  producer_id = excluded.producer_id,
  stock = excluded.stock,
  active = excluded.active;

-- Sample walk-in customers at different loyalty levels (tier assigned by spend)
insert into public.customers (id, user_id, full_name, phone, lifetime_spend, tier_id)
values
  ('00000000-0000-0000-0000-000000000401', null, 'Alice Johnson', '+1 555-0101', 40000,  null),
  ('00000000-0000-0000-0000-000000000402', null, 'Bob Miller',   '+1 555-0102', 175000, null),
  ('00000000-0000-0000-0000-000000000403', null, 'Carol Davis',  '+1 555-0103', 640000, null),
  ('00000000-0000-0000-0000-000000000404', null, 'David Wilson', '+1 555-0104', 1250000, null)
on conflict (id) do nothing;

-- Assign tiers from the seeded tier table (Bronze 0$, Silver $1k, Gold $5k, Platinum $10k)
update public.customers c
set tier_id = t.id
from public.tiers t
where t.min_spend = (
  select max(t2.min_spend) from public.tiers t2
  where t2.min_spend <= c.lifetime_spend
);