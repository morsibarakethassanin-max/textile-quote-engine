-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================================
-- FACTORIES
-- ============================================================
create table public.factories (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  location text,
  country text,
  specialization text,
  workshop_scale text check (workshop_scale in ('small', 'medium', 'large')),
  currency text default 'USD',
  setup_mode text check (setup_mode in ('manual', 'hybrid', 'ai')) default 'hybrid',
  cost_per_minute numeric(10,4),
  overhead_factor numeric(5,2) default 20,
  target_margin numeric(5,2) default 30,
  default_lead_time integer default 21,
  minimum_order_quantity integer default 50,
  consultation_fee numeric(10,2) default 75,
  is_onboarded boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- RLS
alter table public.factories enable row level security;
create policy "factory_owner_select" on public.factories for select using (auth.uid() = user_id);
create policy "factory_owner_insert" on public.factories for insert with check (auth.uid() = user_id);
create policy "factory_owner_update" on public.factories for update using (auth.uid() = user_id);
create policy "widget_public_select" on public.factories for select using (true);

-- ============================================================
-- GARMENTS
-- ============================================================
create table public.garments (
  id uuid primary key default uuid_generate_v4(),
  factory_id uuid references public.factories(id) on delete cascade not null,
  name text not null,
  category text,
  complexity text check (complexity in ('simple', 'mid', 'complex')) not null,
  sam_min numeric(6,1) not null,
  sam_max numeric(6,1) not null,
  complexity_multiplier numeric(4,2) default 1.0,
  notes text,
  is_ai_deduced boolean default false,
  ai_confidence numeric(4,2),
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.garments enable row level security;
create policy "garments_factory_owner" on public.garments for all using (
  factory_id in (select id from public.factories where user_id = auth.uid())
);
create policy "garments_public_read" on public.garments for select using (true);

-- ============================================================
-- MATERIALS
-- ============================================================
create table public.materials (
  id uuid primary key default uuid_generate_v4(),
  factory_id uuid references public.factories(id) on delete cascade not null,
  name text not null,
  material_type text,
  unit text check (unit in ('per_meter', 'per_kg', 'per_unit')) default 'per_meter',
  price_low numeric(10,4) not null,
  price_high numeric(10,4) not null,
  supplier_notes text,
  is_ai_deduced boolean default false,
  last_price_update timestamptz default now(),
  created_at timestamptz default now()
);

alter table public.materials enable row level security;
create policy "materials_factory_owner" on public.materials for all using (
  factory_id in (select id from public.factories where user_id = auth.uid())
);
create policy "materials_public_read" on public.materials for select using (true);

-- ============================================================
-- QUOTES (customer-generated)
-- ============================================================
create table public.quotes (
  id uuid primary key default uuid_generate_v4(),
  factory_id uuid references public.factories(id) on delete cascade not null,
  session_id text,
  customer_email text,
  garment_type text not null,
  quantity integer not null,
  fabric_quality text check (fabric_quality in ('economy', 'standard', 'premium')) default 'standard',
  timeline text,
  has_print boolean default false,
  has_custom_labels boolean default false,
  has_special_materials boolean default false,
  special_materials_notes text,
  additional_notes text,
  unit_cost_low numeric(10,4),
  unit_cost_high numeric(10,4),
  total_cost_low numeric(10,4),
  total_cost_high numeric(10,4),
  lead_time_days_min integer,
  lead_time_days_max integer,
  ai_confidence numeric(4,2),
  breakdown jsonb,
  status text check (status in ('generated', 'accepted', 'rejected', 'booked', 'abandoned')) default 'generated',
  customer_decision text,
  customer_feedback text,
  verified_badge_code text,
  consultation_paid boolean default false,
  stripe_payment_intent text,
  created_at timestamptz default now()
);

alter table public.quotes enable row level security;
create policy "quotes_factory_owner" on public.quotes for all using (
  factory_id in (select id from public.factories where user_id = auth.uid())
);
create policy "quotes_public_insert" on public.quotes for insert with check (true);
create policy "quotes_public_update_own" on public.quotes for update using (session_id = current_setting('app.session_id', true));

-- ============================================================
-- BETA TRAINING CORRECTIONS
-- ============================================================
create table public.training_corrections (
  id uuid primary key default uuid_generate_v4(),
  factory_id uuid references public.factories(id) on delete cascade not null,
  image_url text,
  image_storage_path text,
  ai_garment_type text,
  ai_complexity text,
  ai_sam_min numeric(6,1),
  ai_sam_max numeric(6,1),
  ai_detected_features jsonb,
  ai_confidence numeric(4,2),
  corrected_garment_type text,
  corrected_complexity text,
  corrected_sam_min numeric(6,1),
  corrected_sam_max numeric(6,1),
  correction_note text,
  correction_category text[],
  corrector_confidence integer check (corrector_confidence between 1 and 5),
  sam_delta_min numeric(6,1),
  sam_delta_max numeric(6,1),
  status text check (status in ('pending', 'validated', 'applied', 'rejected')) default 'pending',
  validated_at timestamptz,
  applied_at timestamptz,
  created_at timestamptz default now()
);

alter table public.training_corrections enable row level security;
create policy "corrections_factory_owner" on public.training_corrections for all using (
  factory_id in (select id from public.factories where user_id = auth.uid())
);

-- ============================================================
-- GLOBAL PRICE SIGNALS (for AI real-time updates)
-- ============================================================
create table public.price_signals (
  id uuid primary key default uuid_generate_v4(),
  signal_type text not null,
  material_category text,
  region text,
  index_value numeric(12,4),
  change_pct numeric(6,2),
  source text,
  recorded_at timestamptz default now()
);

-- Public read for all (needed for AI engine)
alter table public.price_signals enable row level security;
create policy "price_signals_public_read" on public.price_signals for select using (true);
create policy "price_signals_service_insert" on public.price_signals for insert with check (true);

-- ============================================================
-- VERIFIED BUYER BADGES
-- ============================================================
create table public.verified_badges (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  code text unique not null,
  plan_tier text check (plan_tier in ('starter', 'pro', 'founding')) default 'starter',
  is_active boolean default true,
  factories_unlocked integer default 0,
  total_quotes_used integer default 0,
  created_at timestamptz default now(),
  expires_at timestamptz
);

alter table public.verified_badges enable row level security;
create policy "badges_owner" on public.verified_badges for all using (auth.uid() = user_id);
create policy "badges_public_validate" on public.verified_badges for select using (true);

-- ============================================================
-- INDEXES
-- ============================================================
create index on public.quotes (factory_id, created_at desc);
create index on public.training_corrections (factory_id, status);
create index on public.training_corrections (status) where status = 'pending';
create index on public.garments (factory_id, is_active);
create index on public.materials (factory_id);

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger factories_updated_at before update on public.factories
  for each row execute function update_updated_at();

create trigger garments_updated_at before update on public.garments
  for each row execute function update_updated_at();
