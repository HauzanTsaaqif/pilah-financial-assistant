<div align="center">

<img src="public/icons/icon-512.png" alt="Logo Pilah: diagram donat 50/30/20 berwarna sage dan terracotta" width="120">

# Pilah

**Pilah uangmu, tenangkan pikiranmu.**

Asisten keuangan pribadi berbasis web (PWA) dengan aturan 50/30/20, antarmuka yang lembut, dan dua teman maskot yang menemani kamu mencatat.

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%2B_Firestore-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com)

[Fitur](#fitur) · [Mulai cepat](#mulai-cepat) · [Cara mencatat](#cara-mencatat) · [Struktur](#struktur-proyek) · [Status](#status-dan-rencana)

</div>

![Maskot Pilah: Bima melambai, Sari bersorak, Bima mengacungkan jempol, Sari tenang](docs/mascots.png)

## Kenapa Pilah?

Mencatat uang sering terasa seperti PR. Pilah dibuat sebaliknya: **cepat, tenang, dan tidak menghakimi**. Kamu cukup menentukan pemasukan bulanan, Pilah membaginya ke tiga pos, lalu kamu mencatat pengeluaran dalam hitungan detik, dari ponsel, sambil ditemani maskot yang ikut senang kalau bulanmu berjalan baik.

|  | Porsi bawaan | Untuk apa |
| --- | --- | --- |
| **Kebutuhan** | 50% | Kos, makan, transport, tagihan |
| **Keinginan** | 30% | Kopi, nonton, jajan, hobi |
| **Tabungan** | 20% | Dana darurat dan tujuan jangka panjang |

Porsi bisa kamu atur sendiri lewat slider saat onboarding.

## Fitur

- **Onboarding dua langkah.** Isi pemasukan bulanan, lalu sesuaikan porsi 50/30/20 dan lihat nominalnya langsung.
- **Dashboard ringkas.** Progress bar per pos, sisa anggaran, dan transaksi hari ini dalam satu layar.
- **Zen Score.** Skor 0 sampai 100 yang hanya turun saat Kebutuhan atau Keinginan melewati anggaran. Hemat tidak pernah dihukum.
- **Dua cara mencatat.** Mode *Manual* untuk satu transaksi, mode *Quick* untuk menulis beberapa transaksi sekaligus dalam satu baris.
- **Nominal rapi.** Kolom nominal menampilkan titik rupiah (`1.500.000`) sambil mengetik, tetapi data tersimpan sebagai angka bulat.
- **Riwayat dan ekspor.** Filter pengeluaran atau pemasukan, lalu unduh CSV bulan berjalan. Ekspor dilindungi token Firebase.
- **Maskot interaktif.** Pilih Sari atau Bima di halaman Profil. Mata dan kepalanya mengikuti kursor, dan pose berubah mengikuti Zen Score-mu.
- **Mobile first.** Navigasi bawah di ponsel, sidebar di layar lebar, dan animasi yang berhenti otomatis jika perangkatmu meminta *reduced motion*.
- **Siap offline.** Cache Firestore (IndexedDB) menyimpan data supaya tetap terbuka tanpa sinyal.

## Cara mencatat

Mode Quick membaca satu baris teks, memecahnya per koma, dan menampilkan pratinjau sebelum disimpan. Semuanya berjalan di perangkatmu, tanpa AI dan tanpa biaya API.

```text
keluar kebutuhan 15.000 makan siang, keluar keinginan 25000 kopi susu, masuk 1.500.000 gaji
```

| Pola | Contoh |
| --- | --- |
| `keluar <kategori> <nominal> <deskripsi>` | `keluar kebutuhan 15.000 makan siang` |
| `<kategori> <nominal> <deskripsi>` | `keinginan 25000 kopi susu` |
| `masuk <nominal> <deskripsi>` | `masuk 50.000 utang andi` |

Kategori yang dikenali: `kebutuhan`, `keinginan`, `tabungan`. Nominal boleh dengan atau tanpa titik.

## Teknologi

| Bagian | Pilihan |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Tampilan | Tailwind CSS 4, desain *soft bento* dengan palet sage, terracotta, dan oat |
| State | Zustand |
| Data dan auth | Firebase Authentication (Google) dan Cloud Firestore |
| Server | Route Handler Next.js dengan Firebase Admin SDK |
| Animasi | Framer Motion, ditambah CSS `transform` dan `opacity` untuk maskot |
| Utilitas | date-fns (locale Indonesia) |

Semua ikon dan maskot digambar sendiri sebagai SVG datar bergaya Duolingo, tanpa library ikon dan tanpa emoji.

## Mulai cepat

### Prasyarat

- Node.js 20 atau lebih baru
- Proyek Firebase dengan **Authentication** (provider Google) dan **Cloud Firestore** aktif

### 1. Pasang dependensi

```bash
npm install
```

### 2. Siapkan Firebase

1. Di Firebase Console, buat aplikasi **Web** dan salin konfigurasinya.
2. Di **Authentication > Sign-in method**, aktifkan **Google**.
3. Di **Firestore Database**, buat database, lalu tempel isi [`firestore.rules`](firestore.rules) di tab **Rules** dan publikasikan.
4. Di **Project settings > Service accounts**, buat private key baru (dibutuhkan oleh ekspor CSV).

> [!NOTE]
> Aturan Firestore mengunci seluruh data di `users/{uid}` hanya untuk pemiliknya. Tidak ada pengguna yang bisa membaca data pengguna lain.

### 3. Isi variabel lingkungan

```bash
cp .env.example .env.local
```

Lalu isi nilainya. Daftar lengkap dan asalnya ada di [`.env.example`](.env.example).

| Variabel | Wajib | Fungsi |
| --- | --- | --- |
| `NEXT_PUBLIC_FIREBASE_*` (6 nilai) | Ya | Login Google dan akses Firestore dari browser |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Untuk ekspor | Verifikasi pengguna dan baca transaksi di server |
| `GROQ_API_KEY` | Tidak | Saran bulanan berbasis AI (lihat [status](#status-dan-rencana)) |

> [!WARNING]
> `.env.local` dan file kunci service account berisi rahasia. Keduanya sudah masuk `.gitignore`, jangan pernah dikomit atau dibagikan. Jika kunci pernah bocor, buat ulang di Firebase Console.

### 4. Jalankan

```bash
npm run dev
```

Buka <http://localhost:3000>, masuk dengan Google, isi onboarding, dan mulai mencatat.

> [!TIP]
> Untuk mengecek tipe tanpa mengganggu server dev, jalankan `npx tsc --noEmit`. Jangan menjalankan `npm run build` saat `npm run dev` hidup: keduanya menulis ke folder `.next` yang sama dan halaman akan berubah menjadi error 500. Jika itu terjadi, hentikan server, hapus folder `.next`, lalu jalankan lagi.

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan di port 3000 |
| `npm run build` | Build produksi sekaligus pemeriksaan tipe |
| `npm run start` | Menjalankan hasil build |
| `npm run lint` | Menjalankan `next lint` (konfigurasi ESLint belum ditambahkan) |

## Struktur proyek

```text
src/
├── app/
│   ├── (app)/            Halaman setelah login: dashboard, history, profile (satu layout bersama)
│   ├── api/              export (CSV, wajib token) dan monthly-insights
│   ├── login/            Halaman masuk
│   ├── onboarding/       Setup pemasukan dan porsi 50/30/20
│   └── page.tsx          Landing page
├── components/
│   ├── mascot/           Maskot SVG, pelacak kursor, data hasil generate
│   ├── icons/            Ikon SVG buatan sendiri
│   ├── layout/           BottomNav, Sidebar, AuthGuard, AuthProvider
│   └── ui/               Kartu, progress bar, modal catat, CurrencyInput
└── lib/
    ├── firebase/         Klien (browser) dan Admin (server)
    ├── store/            Zustand: auth, transaksi, UI
    └── utils/            Format rupiah, parser Quick, Zen Score
```

Rincian arsitektur dan alur uang ada di [`CLAUDE.md`](CLAUDE.md). Rancangan produk lengkap ada di [`Perencanaan Proyek Pilah.md`](Perencanaan%20Proyek%20Pilah.md).

## Status dan rencana

Pilah masih berkembang. Yang sudah jalan dan yang belum:

- [x] Login Google, onboarding, dashboard, riwayat, profil
- [x] Catat Manual dan Quick, nominal berformat rupiah
- [x] Zen Score dan pose maskot yang mengikuti skor
- [x] Ekspor CSV dengan verifikasi token
- [x] Maskot animasi dan ikon kustom
- [ ] Streak harian tersimpan ke Firestore (angka streak saat ini masih 0)
- [ ] Ringkasan akhir bulan dengan AI (route sudah ada, belum dipanggil dari aplikasi)
- [ ] Service worker untuk shell offline penuh (manifest PWA sudah ada)
- [ ] Rekap bulanan tersimpan di `monthly_summaries`

> [!NOTE]
> Aplikasi belum memiliki test otomatis. Perubahan saat ini diverifikasi lewat `npm run build` dan pengecekan manual di tampilan ponsel.
