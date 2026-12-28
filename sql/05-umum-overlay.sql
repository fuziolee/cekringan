-- Cekringan v145: batas antrean utama/lagu terpisah,
-- tutup gift sementara, dan warna aksen sendiri.
-- Jalankan sekali di SQL Editor Supabase sebelum upload v145,
-- supaya Simpan Gift besar dan antrean tidak gagal di live.

alter table public.streamer_settings
  add column if not exists gift_closed boolean not null default false,
  add column if not exists main_queue_mode text not null default 'unlimited'
    check (main_queue_mode in ('unlimited','max_count','max_wait_seconds')),
  add column if not exists main_queue_limit integer
    check (main_queue_limit is null or main_queue_limit > 0),
  add column if not exists song_queue_mode text not null default 'unlimited'
    check (song_queue_mode in ('unlimited','max_count','max_wait_seconds')),
  add column if not exists song_queue_limit integer
    check (song_queue_limit is null or song_queue_limit > 0);

-- Data lama satu batas bersama disalin ke utama dan lagu.
update public.streamer_settings
set main_queue_mode = queue_mode,
    main_queue_limit = queue_limit,
    song_queue_mode = queue_mode,
    song_queue_limit = queue_limit
where main_queue_mode = 'unlimited'
  and main_queue_limit is null
  and song_queue_mode = 'unlimited'
  and song_queue_limit is null;

-- Warna aksen sendiri: lima warna bawaan tetap boleh,
-- warna hex lain juga boleh.
alter table public.streamer_settings
  drop constraint if exists streamer_settings_alert_accent_check;
alter table public.streamer_settings
  add constraint streamer_settings_alert_accent_check
  check (alert_accent ~ '^#[0-9a-fA-F]{6}$');
