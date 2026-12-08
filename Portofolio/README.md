# Portfolio MySQL — source code

Windows: instal Node.js 22.12+ dan MySQL 8.4 LTS, pastikan service MySQL aktif, lalu jalankan `START-WINDOWS.bat`. Launcher akan menginstal dependensi, meminta konfigurasi database dan akun admin pada startup pertama, menguji koneksi, lalu menjalankan frontend dan API. Website: http://localhost:5173; admin: http://localhost:5173/admin.

Untuk konfigurasi MySQL yang sudah ada, salin `.env.example` ke `.env`, gunakan `database/schema.sql` dan `database/create-user.sql` dengan password sendiri, lalu `npm run admin:create`. Perintah umum: `npm run dev`, `npm test`, `npm run lint`, `npm run build`, `npm run db:check`. Jangan commit `.env`.

Data Supabase lama tidak berada di ZIP. Untuk memindahkannya, hentikan perubahan data pada Supabase, isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY sementara di .env, jalankan `npm run db:export`, kemudian `npm run db:import -- "backup/nama-file.json"` saat API berhenti dan tabel portofolio kosong. Impor tidak menimpa data. Akun admin dibuat ulang; hapus kredensial Supabase dari .env setelah selesai. Aset eksternal harus tetap tersedia atau dipindah.

Production: gunakan hosting Node.js persisten dengan MySQL, bukan konfigurasi Vercel lama. Jalankan build, atur APP_ORIGIN sesuai domain HTTPS, NODE_ENV=production, PORT dan HOST sesuai hosting, serta TLS DB jika remote, kemudian npm start. OAuth Google opsional membutuhkan GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_ADMIN_EMAIL (admin aktif Gmail/Workspace) dan redirect URI APP_ORIGIN + /api/auth/google/callback.

Verifikasi: unit test, sintaks, dan integritas ZIP diperiksa. Instalasi dependensi, build/lint penuh, live MySQL, dan OAuth belum dapat diuji di lingkungan pembuat karena akses registry/database tidak tersedia.
