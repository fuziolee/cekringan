-- v230 Durasi tampil pesan diatur streamer 10-60 detik;
-- bila TTS lebih lama, pesan tetap sampai TTS selesai +2.
-- v147 Pengaturan suara pesan Overlay Pesan.
-- v150 Nama panggilan TTS ikut disimpan di kolom yang sama.
-- v157 Dua kolom suara yang berbeda:
--   tts_voice_gender = Pilihan suara Wanita/Pria,
--     bawaan wanita.
--   tts_voice = Pilihan bahasa suara seperti sebelumnya,
--     berisi voiceURI/nama suara asli browser pilihan
--     streamer; kosong berarti Otomatis bahasa Indonesia.
-- Jalankan sekali di Supabase SQL Editor. Sampai file ini
-- dijalankan, Simpan Pesan di live gagal jujur karena kolom
-- suara pesan belum ada di database server.
alter table public.streamer_settings
  add column if not exists tts_voice text not null default '',
  add column if not exists tts_voice_gender text not null default 'wanita',
  add column if not exists tts_rate numeric not null default 1
    check (tts_rate >= 0.7 and tts_rate <= 1.3),
  add column if not exists tts_volume integer not null default 100
    check (tts_volume >= 0 and tts_volume <= 100),
  add column if not exists tts_nickname text
    check (tts_nickname is null or char_length(tts_nickname) <= 30),
  add column if not exists text_duration_seconds integer
    not null default 10
    check (text_duration_seconds between 10 and 60);

-- Bila v155 sempat dijalankan, Wanita/Pria sempat tersimpan
-- di tts_voice dan bahasa suara ada di tts_language.
-- Lepaskan batas lama khusus tts_voice saja, pindahkan
-- Wanita/Pria ke kolom jenisnya, lalu kosongkan tts_voice
-- menjadi Otomatis bahasa Indonesia.
do $$
declare batas record;
begin
  for batas in
    select conname from pg_constraint
    where conrelid = 'public.streamer_settings'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ~ '\mtts_voice\M'
  loop
    execute format(
      'alter table public.streamer_settings drop constraint %I',
      batas.conname);
  end loop;
end $$;
update public.streamer_settings
  set tts_voice_gender = tts_voice
  where tts_voice in ('wanita', 'pria');
update public.streamer_settings
  set tts_voice = '' where tts_voice in ('wanita', 'pria');
update public.streamer_settings
  set tts_voice_gender = 'wanita'
  where tts_voice_gender is null
     or tts_voice_gender not in ('wanita', 'pria');
alter table public.streamer_settings
  alter column tts_voice set default '',
  alter column tts_voice_gender set default 'wanita',
  alter column tts_voice_gender set not null,
  drop column if exists tts_language;
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.streamer_settings'::regclass
      and conname = 'streamer_settings_tts_voice_gender_check'
  ) then
    alter table public.streamer_settings
      add constraint streamer_settings_tts_voice_gender_check
      check (tts_voice_gender in ('wanita', 'pria'));
  end if;
end $$;
