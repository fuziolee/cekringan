-- v147 Pengaturan suara pesan Overlay Pesan.
-- Jalankan sekali di Supabase SQL Editor. Sampai file ini
-- dijalankan, Simpan Pesan di live gagal jujur karena kolom
-- suara pesan belum ada di database server.
alter table public.streamer_settings
  add column if not exists tts_voice text,
  add column if not exists tts_rate numeric not null default 1
    check (tts_rate >= 0.7 and tts_rate <= 1.3),
  add column if not exists tts_volume integer not null default 100
    check (tts_volume >= 0 and tts_volume <= 100),
  add column if not exists tts_read_name boolean not null default false;
