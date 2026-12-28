-- v147 Pengaturan suara pesan Overlay Pesan.
-- v150 Nama panggilan TTS ikut disimpan di kolom yang sama.
-- v155 Pilihan suara Wanita/Pria bawaan Wanita, bahasa
-- suara bisa dipilih, bawaan Bahasa Indonesia.
-- Jalankan sekali di Supabase SQL Editor. Sampai file ini
-- dijalankan, Simpan Pesan di live gagal jujur karena kolom
-- suara pesan belum ada di database server.
alter table public.streamer_settings
  add column if not exists tts_voice text not null default 'wanita'
    check (tts_voice in ('wanita','pria')),
  add column if not exists tts_language text not null default 'id-ID'
    check (tts_language in
      ('id-ID','en-US','ms-MY','ar-SA','ja-JP','ko-KR','zh-CN')),
  add column if not exists tts_rate numeric not null default 1
    check (tts_rate >= 0.7 and tts_rate <= 1.3),
  add column if not exists tts_volume integer not null default 100
    check (tts_volume >= 0 and tts_volume <= 100),
  add column if not exists tts_nickname text
    check (tts_nickname is null or char_length(tts_nickname) <= 30);
