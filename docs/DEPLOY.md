# Panduan deploy — SIJA Nine

Catatan: backend ada di Supabase (project development dipakai saat pengembangan).
Frontend adalah aplikasi Vite statis. Tidak ada server Express.

## 1. Yang harus sudah ada

- Project Supabase produksi (boleh project yang sama untuk uji coba terbatas).
- Semua migration di `supabase/migrations/` sudah diterapkan ke project itu
  (`supabase db push` atau lewat SQL editor / MCP).
- Edge Function `register-with-invitation` sudah dideploy.
- Bucket Storage: `avatars`, `project-images`, `achievement-proofs`,
  `experience-attachments` (dibuat migration `storage_buckets`).
- Admin pertama sudah dibuat (role `admin`) lewat Authentication > Users + SQL
  `update public.profiles set role = 'admin' where id = ...`.

## 2. Konfigurasi Auth Supabase (wajib)

Dashboard project -> Authentication:

1. **Matikan signup publik**: `Sign In / Providers` -> Email -> matikan
   `Allow new users to sign up`. Pendaftaran hanya lewat Edge Function undangan.
2. **URL Configuration**:
   - `Site URL`: URL produksi, misalnya `https://nama-app.vercel.app`
   - `Redirect URLs`: tambahkan
     - `https://nama-app.vercel.app/**`
     - `http://localhost:5173/**` (untuk dev lokal)
3. **SMTP custom (Resend)**: `Authentication` -> `Email` (bagian Notifications)
   -> `SMTP Settings`. Default SMTP Supabase hanya mengirim ke email anggota tim
   project dan dibatasi 2 email/jam. Isi dengan kredensial Resend:
   - Host: `smtp.resend.com`
   - Port: `465`
   - Username: `resend`
   - Password: API key Resend (buat di Resend -> API Keys, permission
     `Sending access`)
   - Sender email: alamat di domain yang sudah diverifikasi di Resend,
     misal `no-reply@domainmu.com`
   - Sender name: `SIJA Nine`
   - `Save`.

   Sebelum itu, verifikasi domain di Resend -> `Domains` -> `Add Domain`,
   lalu tambahkan record DNS (SPF/DKIM) yang diberikan Resend di pengelola
   domain. Sender email wajib memakai domain itu. Kredensial SMTP/API key
   hanya diisi di dashboard Supabase, jangan di repo/chat/frontend.

   Setelah custom SMTP aktif, cek `Authentication` -> `Rate Limits` bila perlu
   menaikkan batas kirim email auth.

## 3. Environment frontend

Buat file `.env.local` di root repo:

```
VITE_SUPABASE_URL=https://PROJECT-REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

- Hanya dua variabel itu. Jangan pakai anon key lama, jangan pernah menaruh
  service role key di frontend.
- Di Vercel/Netlify, daftarkan dua variabel yang sama di Environment Variables
  atau Environment Settings.
- `.env.local` sudah di-ignore Git (`*.local`). `.env.example` ikut repo.

## 4. Deploy frontend

Build command: `npm run build`
Output directory: `dist`
Node: 20+ (disarankan 22/24)

### Vercel

1. Import repo GitHub.
2. Framework preset: Vite.
3. Add Environment Variables: `VITE_SUPABASE_URL`,
   `VITE_SUPABASE_PUBLISHABLE_KEY` (untuk Production, Preview, Development).
4. Deploy.
5. SPA rewrite sudah disertakan lewat `vercel.json` di root repo (`/(.*)` ->
   `/index.html`). Ini yang membuat `/u/:username`, `/projects/:slug`,
   `/dashboard/*`, `/login` tidak 404 saat dibuka langsung atau di-reload.

6. Salin domain produksi ke `Authentication > URL Configuration`
   (Site URL + Redirect URLs `https://domain-produksi/**`).

### Netlify

1. Import repo. Build command `npm run build`, publish directory `dist`.
2. Environment variables: dua variabel yang sama.
3. Buat `public/_redirects` berisi `/*  /index.html  200` (atau aktifkan
   SPA redirect di Netlify).
4. Tambahkan domain Netlify ke URL Configuration Supabase.

## 5. Edge Function

- `register-with-invitation` memakai `SUPABASE_URL` +
  `SUPABASE_SERVICE_ROLE_KEY`/`SUPABASE_SECRET_KEY` dari runtime Supabase.
  Tidak perlu env tambahan selama function di-deploy di project yang sama.
- Jika project produksi berbeda dari project development, deploy ulang:
  `supabase functions deploy register-with-invitation --no-verify-jwt`.

## 6. Matriks cek sebelum rilis

- [ ] `npm run build` dan `npm run lint` lolos.
- [ ] Signup publik mati (coba `supabase.auth.signUp` langsung harus ditolak).
- [ ] Admin bisa login, membuat undangan, mencabut undangan.
- [ ] Registrasi dengan kode undangan membuat akun + draft portfolio; kode yang
      sama gagal dipakai dua kali; email tidak cocok ditolak.
- [ ] Pengunjung (tanpa login): hanya melihat portfolio dan proyek published;
      phone/DOB/email/location/socials yang privacy-nya off tidak muncul.
- [ ] Siswa A tidak bisa membaca draft siswa B dan tidak bisa mengubah datanya.
- [ ] Siswa tidak bisa mengubah `verified`, `featured`, `published` saat
      di-suspend.
- [ ] Like: satu akun satu like per item; leaderboard terisi.
- [ ] Report dari pengunjung masuk; hanya admin yang bisa membaca.
- [ ] Upload avatar/proyek tampil; bukti prestasi & lampiran pengalaman private
      hanya bisa diakses pemilik/admin lewat signed URL.
- [ ] Reset password + ganti email mengirim email (butuh SMTP custom).
- [ ] Service role key tidak ada di repo/frontend.
