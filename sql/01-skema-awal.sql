-- Cekringan ronde 1: skema awal Supabase.
-- Belum dijalankan ke project live. auth.users disediakan Supabase Auth.

create extension if not exists pgcrypto;

create table public.streamers (
  id uuid primary key references auth.users(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  display_name text not null check (char_length(display_name) between 1 and 30),
  email_verified_at timestamptz,
  qris_payload text,
  qris_recipient_name text,
  qris_city text,
  qris_provider text,
  qris_merchant_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.streamer_settings (
  streamer_id uuid primary key references public.streamers(id) on delete cascade,
  price_per_second integer not null default 100 check (price_per_second between 100 and 10000),
  min_text_amount integer not null default 1000 check (min_text_amount >= 1000),
  min_media_amount integer not null default 2000 check (min_media_amount >= 2000),
  min_tts_amount integer not null default 2000 check (min_tts_amount >= 2000),
  max_duration_seconds integer not null default 300 check (max_duration_seconds between 1 and 900),
  autoplay_limit integer not null default 100000 check (autoplay_limit >= 0),
  queue_mode text not null default 'unlimited' check (queue_mode in ('unlimited','max_count','max_wait_seconds')),
  queue_limit integer check (queue_limit is null or queue_limit > 0),
  tts_enabled boolean not null default true,
  tts_timing text not null default 'before' check (tts_timing in ('before','after')),
  catalog_amounts integer[] not null default array[2000,5000,10000,20000,30000],
  text_catalog_amounts integer[] not null default array[1000,2000,5000,10000],
  banned_words text[] not null default array[]::text[],
  song_share_stay_enabled boolean not null default true,
  song_queue_list_enabled boolean not null default true,
  song_queue_list_max integer not null default 4 check (song_queue_list_max between 1 and 10),
  subathon_enabled boolean not null default false,
  subathon_start_seconds integer not null default 3600 check (subathon_start_seconds >= 0),
  subathon_amount integer not null default 10000 check (subathon_amount > 0),
  subathon_added_seconds integer not null default 300 check (subathon_added_seconds > 0),
  updated_at timestamptz not null default now()
);

create table public.gifts (
  id uuid primary key default gen_random_uuid(),
  streamer_id uuid not null references public.streamers(id) on delete cascade,
  kind text not null check (kind in ('text','video','song')),
  amount integer not null check (amount >= 1000 and amount % 500 = 0),
  unique_suffix integer check (unique_suffix between 1 and 999),
  total_amount integer check (total_amount is null or total_amount = amount + unique_suffix),
  duration_seconds integer check (duration_seconds is null or duration_seconds between 0 and 900),
  sender_name text not null check (char_length(sender_name) between 1 and 30),
  is_anonymous boolean not null default false,
  sender_email text not null,
  hide_email_from_streamer boolean not null default false,
  message text not null check (char_length(message) between 1 and 150),
  media_url text,
  status text not null default 'draft' check (status in ('draft','awaiting_payment','proof_submitted','verified','queued','held_for_approval','played','rejected','reported_fake','expired')),
  link_token_hash text unique,
  link_expires_at timestamptz,
  media_code_hash text unique,
  media_code_expires_at timestamptz,
  payment_reference text unique,
  proof_result jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.queue_items (
  id uuid primary key default gen_random_uuid(),
  streamer_id uuid not null references public.streamers(id) on delete cascade,
  gift_id uuid not null unique references public.gifts(id) on delete cascade,
  queue_kind text not null check (queue_kind in ('main','song')),
  position bigint not null,
  status text not null default 'waiting' check (status in ('waiting','playing','paused','done','skipped','held')),
  created_at timestamptz not null default now(),
  unique (streamer_id, queue_kind, position)
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  streamer_id uuid not null references public.streamers(id) on delete cascade,
  status text not null default 'trial' check (status in ('trial','active','promo','free_forever','expired','revoked')),
  price_amount integer not null default 29000 check (price_amount >= 0),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  promo_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index gifts_streamer_status_idx on public.gifts (streamer_id, status, created_at);
create index queue_items_streamer_queue_idx on public.queue_items (streamer_id, queue_kind, status, position);
create index subscriptions_streamer_idx on public.subscriptions (streamer_id, status, ends_at);

alter table public.streamers enable row level security;
alter table public.streamer_settings enable row level security;
alter table public.gifts enable row level security;
alter table public.queue_items enable row level security;
alter table public.subscriptions enable row level security;

-- Profil dan pengaturan publik boleh dibaca untuk halaman streamer.
create policy streamers_public_read on public.streamers for select using (true);
create policy settings_public_read on public.streamer_settings for select using (true);

-- Streamer hanya mengubah data miliknya.
create policy streamers_own_write on public.streamers
  for all using (auth.uid() = id) with check (auth.uid() = id);
create policy settings_own_write on public.streamer_settings
  for all using (auth.uid() = streamer_id) with check (auth.uid() = streamer_id);

-- Gift dan antrean: streamer membaca miliknya. Penulisan penonton dan
-- perubahan status pembayaran dilakukan fungsi server pada ronde pembayaran,
-- bukan langsung dari browser penonton.
create policy gifts_streamer_read on public.gifts
  for select using (auth.uid() = streamer_id);
create policy queue_streamer_read on public.queue_items
  for select using (auth.uid() = streamer_id);
create policy queue_streamer_update on public.queue_items
  for update using (auth.uid() = streamer_id) with check (auth.uid() = streamer_id);

-- Langganan dibaca streamer pemiliknya; perubahan oleh admin/server.
create policy subscriptions_streamer_read on public.subscriptions
  for select using (auth.uid() = streamer_id);
