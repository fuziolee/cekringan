-- Cekringan: grant baca slug untuk cek "Nama halaman tersedia".
-- Penyebab centang tetap abu di live: policy streamers_public_read sudah ada,
-- tetapi role anon tidak punya grant SELECT, sehingga REST menjawab
-- 401 / 42501 "permission denied for table streamers".
-- Policy saja tidak cukup; grant tabel/kolom tetap wajib.
-- Jalankan sekali di Supabase SQL Editor project cekringan.

-- Anon (pengunjung belum masuk) hanya boleh membaca kolom publik ini.
-- RLS streamers_public_read tetap berlaku di atas grant ini.
grant select (id, slug, display_name) on public.streamers to anon;
grant select on public.streamer_settings to anon;

-- Streamer yang sudah masuk membaca/menulis baris miliknya (dibatasi RLS
-- streamers_own_write dan settings_own_write).
grant select, insert, update on public.streamers to authenticated;
grant select, insert, update on public.streamer_settings to authenticated;
