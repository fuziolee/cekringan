-- v232 Maksimal durasi video & lagu dihitung dalam detik
-- seperti durasi pesan: 1 detik sampai 15 menit (900 detik).
-- Lagu mengikuti Video.
-- Cekringan: pengaturan Overlay Video tersimpan di server:
-- sumber YouTube/TikTok dan volume video, plus batas aman
-- harga/minimal/durasi/katalog yang sama dengan validasi
-- aplikasi (validateVideoSettings).
-- Jalankan sekali di SQL Editor Supabase sebelum upload
-- versi yang mengirim kolom ini, supaya Simpan Video tidak
-- gagal di live. File ini idempotent: aman dijalankan ulang.
-- Grant dan policy streamer_settings yang sudah ada berlaku
-- untuk kolom baru ini, tidak perlu grant/policy tambahan.

-- video_enabled sama seperti sql/04, ditulis lagi di sini
-- supaya file ini tetap aman bila sql/04 terlewat.
alter table public.streamer_settings
  add column if not exists video_enabled boolean not null default false,
  add column if not exists video_youtube_enabled boolean not null default true,
  add column if not exists video_tiktok_enabled boolean not null default true,
  add column if not exists video_volume integer not null default 70;

-- Bila kolom di atas sempat dibuat manual tanpa bawaan/not
-- null, rapikan isinya seperti aplikasi merapikan data lama
-- (volume dibulatkan ke kelipatan 5 terdekat, 0 sampai 100),
-- lalu kunci bawaan dan not null-nya.
update public.streamer_settings
set video_enabled = coalesce(video_enabled, false),
    video_youtube_enabled = coalesce(video_youtube_enabled, true),
    video_tiktok_enabled = coalesce(video_tiktok_enabled, true),
    video_volume = least(100, greatest(0,
      round(coalesce(video_volume, 70)::numeric / 5) * 5))::integer
where video_enabled is null
   or video_youtube_enabled is null
   or video_tiktok_enabled is null
   or video_volume is null
   or video_volume < 0
   or video_volume > 100
   or video_volume % 5 <> 0;
alter table public.streamer_settings
  alter column video_enabled set default false,
  alter column video_enabled set not null,
  alter column video_youtube_enabled set default true,
  alter column video_youtube_enabled set not null,
  alter column video_tiktok_enabled set default true,
  alter column video_tiktok_enabled set not null,
  alter column video_volume set default 70,
  alter column video_volume set not null;

-- Batas aman, sama dengan validateVideoSettings:
--   sumber   Video aktif wajib minimal satu sumber menyala
--   volume   0 sampai 100, kelipatan 5
--   harga    Rp100 sampai Rp10.000/detik, kelipatan Rp50
--   minimal  Rp2.000 sampai Rp10.000.000, kelipatan Rp500
--   durasi   1 sampai 900 detik (1 detik sampai 15 menit),
--            diisi dalam detik seperti durasi pesan
--   katalog  1 sampai 8 nominal, tiap nominal tidak di bawah
--            nominal minimal, tidak di atas Rp10.000.000, dan
--            kelipatan Rp500 (pola teks array: tiap nominal
--            berakhir 000 atau 500). Dobel dan urutan katalog
--            tidak dikunci di sini, tetap dirapikan aplikasi.
--
-- Constraint ditambah NOT VALID dulu, lalu divalidasi hanya
-- bila data lama bersih. Bila ada data lama yang melanggar
-- (misalnya harga lama bukan kelipatan Rp50), file ini
-- tetap selesai tanpa mengubah data lama diam-diam,
-- constraint tetap menjaga tulisan baru, dan nama constraint
-- yang belum tervalidasi muncul sebagai NOTICE. Perbaiki
-- data itu lewat Simpan Video, lalu jalankan file ini lagi
-- untuk memvalidasinya. Constraint yang namanya sudah ada
-- dianggap constraint yang sama dari jalan sebelumnya dan
-- tidak dibuat dobel.
-- v196 Kelipatan harga berubah Rp100 menjadi Rp50. Bila
-- versi lama file ini sempat dijalankan, constraint harga
-- lama (% 100) dilepas dulu supaya loop di bawah membuat
-- ulang constraint yang sama dengan aturan % 50; tanpa ini
-- harga sah seperti Rp150 ditolak server.

-- v231 Check lama sql/01 membatasi 600 detik. Lepas check
-- lama itu (nama otomatis maupun buatan manual yang masih
-- menyebut 600) sebelum constraint 1-900 di bawah dibuat,
-- supaya Simpan Video 11-15 menit tidak ditolak server.
-- v232 Constraint durasi lama yang mengunci menit bulat
-- (60-900 kelipatan 60) juga dilepas di bawah sebelum
-- constraint detik dibuat ulang, supaya durasi seperti
-- 30 detik tidak ditolak server. Durasi gift sampai 900.
do $$
declare
  batas record;
begin
  for batas in
    select conrelid::regclass as tabel, conname
    from pg_constraint
    where contype = 'c'
      and conrelid in ('public.streamer_settings'::regclass,
        'public.gifts'::regclass)
      and pg_get_constraintdef(oid) like '%600%'
      and (pg_get_constraintdef(oid) like '%max_duration_seconds%'
        or pg_get_constraintdef(oid) like '%duration_seconds%')
  loop
    execute format('alter table %s drop constraint %I',
      batas.tabel, batas.conname);
  end loop;
end $$;
alter table public.gifts
  drop constraint if exists gifts_duration_seconds_bounds_check;
alter table public.gifts
  add constraint gifts_duration_seconds_bounds_check
  check (duration_seconds is null
    or duration_seconds between 0 and 900) not valid;

alter table public.streamer_settings
  drop constraint if exists
    streamer_settings_price_per_second_bounds_check;
alter table public.streamer_settings
  drop constraint if exists
    streamer_settings_max_duration_seconds_bounds_check;

do $$
declare
  batas record;
  ada_pelanggaran boolean;
begin
  for batas in
    select * from (values
      ('streamer_settings_video_source_check',
       'not video_enabled or video_youtube_enabled or video_tiktok_enabled'),
      ('streamer_settings_video_volume_check',
       'video_volume between 0 and 100 and video_volume % 5 = 0'),
      ('streamer_settings_price_per_second_bounds_check',
       'price_per_second between 100 and 10000 and price_per_second % 50 = 0'),
      ('streamer_settings_min_media_amount_bounds_check',
       'min_media_amount between 2000 and 10000000 and min_media_amount % 500 = 0'),
      ('streamer_settings_max_duration_seconds_bounds_check',
       'max_duration_seconds between 1 and 900'),
      ('streamer_settings_catalog_amounts_bounds_check',
       'cardinality(catalog_amounts) between 1 and 8'
       || ' and min_media_amount <= all (catalog_amounts)'
       || ' and 10000000 >= all (catalog_amounts)'
       || ' and catalog_amounts::text ~ '
       || '''^[{]([1-9][0-9]*000|[1-9][0-9]*500|500)'
       || '(,([1-9][0-9]*000|[1-9][0-9]*500|500)){0,7}[}]$''')
    ) as t(nama, aturan)
  loop
    if not exists (
      select 1 from pg_constraint
      where conrelid = 'public.streamer_settings'::regclass
        and conname = batas.nama
    ) then
      execute format(
        'alter table public.streamer_settings'
        || ' add constraint %I check (%s) not valid',
        batas.nama, batas.aturan);
    end if;
    if exists (
      select 1 from pg_constraint
      where conrelid = 'public.streamer_settings'::regclass
        and conname = batas.nama
        and not convalidated
    ) then
      execute format(
        'select exists (select 1 from public.streamer_settings'
        || ' where not (%s))',
        batas.aturan)
      into ada_pelanggaran;
      if ada_pelanggaran then
        raise notice
          'Constraint % belum divalidasi: data lama masih '
          'melanggar aturan (%). Perbaiki lewat Simpan Video, '
          'lalu jalankan file ini lagi.',
          batas.nama, batas.aturan;
      else
        execute format(
          'alter table public.streamer_settings'
          || ' validate constraint %I',
          batas.nama);
      end if;
    end if;
  end loop;
end $$;
