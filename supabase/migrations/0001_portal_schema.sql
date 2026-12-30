-- ============================================================
-- Japan Trading — Client Portal schema, RLS & private storage
-- Run this in the Supabase SQL editor (once) for your project.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Enums ----------
do $$ begin
  create type portal_role as enum ('admin','buyer');
exception when duplicate_object then null; end $$;
do $$ begin
  create type shipment_status as enum ('before_departure','in_transit','arrived');
exception when duplicate_object then null; end $$;
do $$ begin
  create type doc_status as enum ('available','pending','na');
exception when duplicate_object then null; end $$;

-- ---------- Tables ----------
create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  country text,
  contact_person text,
  created_at timestamptz default now()
);

create table if not exists client_emails (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  email text not null
);

-- Links a Supabase auth user to a role (and, for buyers, to a client).
-- login_id is the AUTO-ISSUED id the buyer uses to sign in (not their email).
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role portal_role not null default 'buyer',
  client_id uuid references clients(id) on delete set null,
  login_id text unique,
  password_set boolean not null default false,  -- true once buyer sets a password on first sign-in
  created_at timestamptz default now()
);

create table if not exists shipments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  po_no text,
  jt_no text not null,          -- identifies each shipment (splits of one PO share a PO No. but differ here)
  bl_no text,
  product text,
  origin text,
  destination text,
  eta date,
  status shipment_status not null default 'before_departure',
  last_notified_eta date,       -- used to de-duplicate ETA-change emails
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists shipments_client_idx on shipments(client_id);

create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references shipments(id) on delete cascade,
  doc_key text not null,        -- 'purchase_order' ... 'certificate_of_analysis' | 'other_1'..'other_3'
  name text not null,           -- display name (custom text for "other" docs)
  storage_path text,            -- object path in the private 'documents' bucket
  original_filename text,
  status doc_status not null default 'pending',
  uploaded_at timestamptz,
  unique (shipment_id, doc_key)
);
create index if not exists documents_shipment_idx on documents(shipment_id);

create table if not exists dropdown_options (
  id uuid primary key default gen_random_uuid(),
  category text not null,       -- 'origin' | 'product' | 'destination'
  value text not null,
  sort int default 0
);

-- ---------- Authorization helpers (SECURITY DEFINER so RLS can call them) ----------
create or replace function is_admin() returns boolean
  language sql security definer stable set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function my_client_id() returns uuid
  language sql security definer stable set search_path = public as $$
  select client_id from profiles where id = auth.uid();
$$;

-- keep updated_at fresh
create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists shipments_touch on shipments;
create trigger shipments_touch before update on shipments
  for each row execute function touch_updated_at();

-- ---------- Row Level Security ----------
alter table clients          enable row level security;
alter table client_emails    enable row level security;
alter table profiles         enable row level security;
alter table shipments        enable row level security;
alter table documents        enable row level security;
alter table dropdown_options enable row level security;

-- profiles: a user can read their own row; admins read/write all
drop policy if exists profiles_self_read on profiles;
create policy profiles_self_read on profiles for select using (id = auth.uid() or is_admin());
drop policy if exists profiles_admin_all on profiles;
create policy profiles_admin_all on profiles for all using (is_admin()) with check (is_admin());

-- clients
drop policy if exists clients_admin_all on clients;
create policy clients_admin_all on clients for all using (is_admin()) with check (is_admin());
drop policy if exists clients_buyer_read on clients;
create policy clients_buyer_read on clients for select using (id = my_client_id());

-- client_emails
drop policy if exists cemails_admin_all on client_emails;
create policy cemails_admin_all on client_emails for all using (is_admin()) with check (is_admin());
drop policy if exists cemails_buyer_read on client_emails;
create policy cemails_buyer_read on client_emails for select using (client_id = my_client_id());

-- shipments: admins all; buyers read only their own company's
drop policy if exists shipments_admin_all on shipments;
create policy shipments_admin_all on shipments for all using (is_admin()) with check (is_admin());
drop policy if exists shipments_buyer_read on shipments;
create policy shipments_buyer_read on shipments for select using (client_id = my_client_id());

-- documents: admins all; buyers read docs of their own shipments
drop policy if exists documents_admin_all on documents;
create policy documents_admin_all on documents for all using (is_admin()) with check (is_admin());
drop policy if exists documents_buyer_read on documents;
create policy documents_buyer_read on documents for select using (
  exists (select 1 from shipments s where s.id = documents.shipment_id and s.client_id = my_client_id())
);

-- dropdown options: any authenticated user can read; only admins write
drop policy if exists dropdown_read on dropdown_options;
create policy dropdown_read on dropdown_options for select using (auth.role() = 'authenticated');
drop policy if exists dropdown_admin_write on dropdown_options;
create policy dropdown_admin_write on dropdown_options for all using (is_admin()) with check (is_admin());

-- ---------- Private storage bucket ----------
-- Documents are NEVER public. All access is mediated by the server (service role),
-- which checks authorization and then issues short-lived signed URLs.
insert into storage.buckets (id, name, public) values ('documents','documents', false)
  on conflict (id) do nothing;

-- ---------- Seed dropdown options ----------
insert into dropdown_options (category, value, sort) values
 ('origin','Chile',1),('origin','Peru',2),('origin','Argentina',3),('origin','Brazil',4),
 ('origin','Ecuador',5),('origin','Colombia',6),('origin','Mexico',7),
 ('product','IQF Raspberry',1),('product','IQF Strawberry',2),('product','IQF Blackberry',3),
 ('product','IQF Blueberry',4),('product','IQF Dark Cherry',5),
 ('destination','Bangkok, Thailand',1),('destination','Keelung, Taiwan',2),
 ('destination','Kaohsiung, Taiwan',3),('destination','Tokyo, Japan',4),('destination','Osaka, Japan',5)
on conflict do nothing;

-- ---------- Promote your first admin (after you create the user in Supabase Auth) ----------
-- 1) Supabase Dashboard → Authentication → Add user (email + password) for the admin.
-- 2) Then run (replace the email):
--    insert into profiles (id, role, login_id, password_set)
--    select id, 'admin', 'ADMIN', true from auth.users where email = 'you@japantrading.co'
--    on conflict (id) do update set role = 'admin';
