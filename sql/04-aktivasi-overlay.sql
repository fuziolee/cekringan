-- Cekringan v84: aktivasi Video, Song Share, dan Milestone
-- tersimpan di server. Hanya Pesan yang otomatis aktif;
-- fitur lain tampil sesudah diaktifkan streamer di Overlay.
-- Jalankan sekali di SQL Editor Supabase sebelum upload v84,
-- supaya Simpan aktivasi tidak gagal di live.

alter table public.streamer_settings
  add column if not exists video_enabled boolean not null default false,
  add column if not exists song_share_enabled boolean not null default false,
  add column if not exists milestone_enabled boolean not null default false;
