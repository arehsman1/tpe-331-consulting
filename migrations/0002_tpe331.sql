-- TPE 331 Consulting: services, enquiries, reviews, staff, and editable settings.
-- No sample reviews are inserted. Public reviews appear only after staff approval.

create table if not exists site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

create table if not exists service_categories (
  id serial primary key,
  title text not null,
  description text not null,
  image_key text not null default 'engine',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists service_items (
  id serial primary key,
  category_id integer not null references service_categories(id) on delete cascade,
  name text not null,
  sort_order integer not null default 0
);

create table if not exists enquiries (
  id serial primary key,
  full_name text not null,
  email text not null,
  phone text not null,
  company text,
  aircraft_type text not null,
  aircraft_location text not null,
  service_required text not null,
  consultation_method text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'contacted', 'in_progress', 'completed')),
  created_at timestamptz not null default now()
);

create index if not exists enquiries_email_created_idx on enquiries (email, created_at desc);

create table if not exists reviews (
  id serial primary key,
  customer_name text not null,
  email text not null,
  company_name text,
  aircraft_type text,
  service_received text not null,
  body text not null,
  rating integer not null check (rating between 1 and 5),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  featured boolean not null default false,
  review_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists reviews_status_idx on reviews (status, featured, review_date desc);

create table if not exists staff (
  user_id text primary key,
  email text not null,
  created_at timestamptz not null default now()
);

create table if not exists staff_allowlist (
  email text primary key
);

create table if not exists notification_log (
  id serial primary key,
  kind text not null,
  record_id integer not null,
  recipient text not null,
  status text not null,
  detail text not null,
  created_at timestamptz not null default now()
);

insert into staff_allowlist (email) values ('support@tpe331consulting.com')
on conflict (email) do nothing;

insert into service_categories (title, description, image_key, sort_order) values
(
  'Engine Troubleshooting & Diagnostics',
  'Experience-based consultation on TPE 331 faults, including starting problems and issues that appear on the ground or in flight. The aim is a clear technical picture the owner, operator, or maintenance provider can use within the rules that apply to the aircraft.',
  'inspection',
  1
),
(
  'Engine Performance & Adjustments',
  'Consultation on the adjustments that affect how a TPE 331 produces power and how the propeller is governed, including blade angle, torque indication, temperature compensation, fuel control, and propeller governor settings.',
  'engine',
  2
),
(
  'Engine & Aircraft Rigging',
  'Technical support for engine and airframe rigging on aircraft equipped with TPE 331 engines, together with diagnostic discussion when the aircraft is not performing as expected.',
  'hangar',
  3
),
(
  'Flight Operations & Performance Monitoring',
  'Guidance for crews and owners on temperature and torque limits, in-flight knob splits, and how the engine is performing in day-to-day operations.',
  'cockpit',
  4
),
(
  'Inspections & Pre-Purchase Consultation',
  'Engine inspections and pre-purchase technical consultation for people who own, operate, or are considering an aircraft with TPE 331 engines. A consultation is technical guidance. It is not, by itself, an approval for return to service.',
  'flight',
  5
);

insert into service_items (category_id, name, sort_order)
select c.id, item.name, item.sort_order
from service_categories c
join (
  values
    (1, 'In-Flight Engine Troubleshooting', 1),
    (1, 'Ground Engine Troubleshooting', 2),
    (1, 'Engine Starting Issues', 3),
    (2, 'Propeller Blade Angle Settings for Optimal Performance', 1),
    (2, 'Torque Transducer Adjustments', 2),
    (2, 'Temperature Compensator Adjustments', 3),
    (2, 'Fuel Control Adjustments', 4),
    (2, 'Propeller Governor Adjustments', 5),
    (3, 'Engine Rigging', 1),
    (3, 'Aircraft Rigging', 2),
    (3, 'Aircraft Diagnostics', 3),
    (4, 'Temperature and Torque Limits', 1),
    (4, 'In-Flight Knob Splits', 2),
    (4, 'Engine Performance Consultation', 3),
    (5, 'TPE 331 Engine Inspections', 1),
    (5, 'Pre-Purchase Technical Consultation', 2),
    (5, 'Technical Assessment for Prospective Aircraft Buyers', 3),
    (5, 'Engine Condition and Performance Evaluation', 4)
) as item(sort_order_key, name, sort_order) on item.sort_order_key = c.sort_order;
