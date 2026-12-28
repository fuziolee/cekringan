-- Cekringan v190: toggle Link khusus tersimpan di server,
-- sendiri-sendiri untuk gift Pesan, Video, dan Lagu.
-- Bawaan menyala supaya perilaku lama tidak berubah.
-- Jalankan sekali di SQL Editor Supabase sebelum upload
-- versi yang mengirim kolom ini, supaya Simpan Pesan/Video/
-- Lagu tidak gagal di live. File ini idempotent: aman
-- dijalankan ulang. Grant dan policy streamer_settings
-- yang sudah ada berlaku untuk kolom baru ini.

alter table public.streamer_settings
  add column if not exists text_manual_link_enabled
    boolean not null default true,
  add column if not exists video_manual_link_enabled
    boolean not null default true,
  add column if not exists song_manual_link_enabled
    boolean not null default true;

-- Bila kolom sempat dibuat manual tanpa bawaan/not null,
-- rapikan isinya lalu kunci bawaan dan not null-nya.
update public.streamer_settings
set text_manual_link_enabled =
      coalesce(text_manual_link_enabled, true),
    video_manual_link_enabled =
      coalesce(video_manual_link_enabled, true),
    song_manual_link_enabled =
      coalesce(song_manual_link_enabled, true)
where text_manual_link_enabled is null
   or video_manual_link_enabled is null
   or song_manual_link_enabled is null;

alter table public.streamer_settings
  alter column text_manual_link_enabled set default true,
  alter column text_manual_link_enabled set not null,
  alter column video_manual_link_enabled set default true,
  alter column video_manual_link_enabled set not null,
  alter column song_manual_link_enabled set default true,
  alter column song_manual_link_enabled set not null;
