-- Cekringan v79: tampilan overlay tersimpan di server.
-- Jalankan sekali di SQL Editor Supabase sebelum upload v79,
-- supaya Simpan Tampilan overlay tidak gagal di live.

alter table public.streamer_settings
  add column if not exists alert_shape text not null default 'kartu'
    check (alert_shape in ('kartu','tulisan')),
  add column if not exists alert_accent text not null default '#f97316'
    check (alert_accent in ('#f97316','#0ea5e9','#22c55e','#a855f7','#ef4444')),
  add column if not exists alert_text_size text not null default 'sedang'
    check (alert_text_size in ('kecil','sedang','besar')),
  add column if not exists alert_position text not null default 'bawah'
    check (alert_position in ('atas','tengah','bawah')),
  add column if not exists alert_horizontal_position text not null default 'kanan'
    check (alert_horizontal_position in ('kiri','tengah','kanan')),
  add column if not exists alert_animation text not null default 'muncul'
    check (alert_animation in ('muncul','geser','pudar')),
  add column if not exists alert_sound_enabled boolean not null default true,
  add column if not exists alert_sound_volume integer not null default 70
    check (alert_sound_volume between 0 and 100);
