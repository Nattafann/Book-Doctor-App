# MediConnect — Fanata Iwari Tiffara

Demo aplikasi web pemesanan janji temu dokter yang dibuat berdasarkan template **MediConnect – Book a Doctor App**. Aplikasi ini ditujukan untuk dijalankan secara lokal melalui VS Code (`localhost`).

## Fitur yang tersedia

- Landing page, registrasi pasien, dan login.
- Dashboard berdasarkan peran **Pasien**, **Dokter**, dan **Admin**.
- Direktori dokter dengan pencarian, filter spesialisasi, dan lokasi.
- Booking janji temu dengan tanggal, waktu, keluhan, dan unggah dokumen pendukung.
- Riwayat janji temu, pembatalan, dan notifikasi.
- Pengajuan akun dokter, termasuk data praktik dan nomor STR untuk ditinjau admin.
- Admin dapat menyetujui/menolak pengajuan dokter serta melihat data dokter, pengguna, dan janji temu.
- Dokter dapat mengonfirmasi, menolak, dan menyelesaikan janji temu pasien.
- Autentikasi JWT, password hash dengan bcrypt, dan pembatasan akses berdasarkan peran.

## Persyaratan

- Node.js 18 atau lebih baru (disarankan versi LTS).
- npm.
- Visual Studio Code dan browser modern.

**MongoDB tidak perlu dipasang untuk demo ini.** Agar bisa langsung dijalankan di localhost tanpa konfigurasi database eksternal, data demo disimpan pada `server/data/mediconnect.json` dan file unggahan pada `server/uploads/`. Struktur API tetap dipisah antara frontend React dan backend Express. Untuk penggunaan nyata/produksi, penyimpanan JSON ini perlu diganti database seperti MongoDB, ditambah validasi/verifikasi tenaga medis, serta pengamanan dan kebijakan privasi yang sesuai.

## Cara menjalankan di VS Code

1. Ekstrak ZIP `MediConnect-Fanata.zip`.
2. Buka folder `MediConnect-Fanata` di VS Code.
3. Buka Terminal → New Terminal.
4. Jalankan:

   ```bash
   npm install
   ```

5. Setelah instalasi selesai, jalankan:

   ```bash
   npm run dev
   ```

6. Buka alamat frontend berikut di browser:

   **http://127.0.0.1:5173**

Backend API berjalan pada **http://127.0.0.1:8000**. Kedua server dijalankan bersamaan oleh perintah `npm run dev`.

Untuk menghentikan server, tekan `Ctrl + C` di terminal.

## Akun demo

| Peran | Email | Kata sandi |
|---|---|---|
| Pasien | `fanata.tiffara@mediconnect.id` | `Fanata123!` |
| Dokter | `dr.andini@mediconnect.id` | `Dokter123!` |
| Admin | `admin@mediconnect.id` | `Admin123!` |

Nama pasien utama sudah diatur menjadi **Fanata Iwari Tiffara**. Akun pasien tersebut juga menjadi akun contoh yang memiliki riwayat janji temu.

## Data dokter dan fasilitas

Nama dokter, klinik, nomor telepon, rating, dan alamat pada project ini adalah **data fiktif untuk demonstrasi**, bukan rekomendasi atau klaim keberadaan dokter/fasilitas nyata. Jangan gunakan data ini untuk membuat keputusan medis atau melakukan transaksi layanan kesehatan sungguhan.

## Penyimpanan dan reset data demo

- Database JSON lokal dibuat otomatis ketika backend pertama kali dijalankan: `server/data/mediconnect.json`.
- Dokumen yang diunggah tersimpan di `server/uploads/`.
- Untuk mengulang dari data awal, hentikan server lalu hapus `server/data/mediconnect.json` dan seluruh file unggahan di `server/uploads/` (jangan hapus `.gitkeep`), kemudian jalankan `npm run dev` lagi.
- Jangan mengunggah dokumen medis asli atau data pribadi sensitif ke versi demo ini.

## Struktur folder

```text
MediConnect-Fanata/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── lib/store.js
│   │   ├── middleware/auth.js
│   │   ├── routes/
│   │   └── index.js
│   ├── uploads/
│   └── package.json
├── package.json
└── README.md
```

## Catatan

Aplikasi ini merupakan prototype/demo lokal. Notifikasi tampil di dalam aplikasi; integrasi email/SMS belum diaktifkan. Data dan profil dokter bersifat contoh, dan formulir STR tidak terhubung ke sistem verifikasi resmi. Aplikasi bukan alat diagnosis maupun pengganti konsultasi tenaga medis.
