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

- **Onboarding dua langkah.** Isi pemasukan bulanan, lalu sesuaikan porsi 50/30/20. Slider selalu berjumlah 100%: menggeser satu pos menyesuaikan dua pos lainnya.
- **Catat Cepat.** Geser koin ke atas untuk pemasukan atau ke bawah untuk pengeluaran, ketuk chip nominal (`+500`, `+1rb`, `+5rb`, `+10rb`, ...) yang bertambah tiap diketuk, pilih chip deskripsi (Makan, Kost, Layanan, Cemilan, ...), simpan. Nominal tetap bisa diketik langsung.
- **Dashboard ringkas.** Progress bar per pos, sisa anggaran, Zen Score, dan transaksi hari ini dalam satu layar.
- **Zen Score dan streak.** Zen Score hanya turun saat Kebutuhan atau Keinginan melewati anggaran, jadi hemat tidak pernah dihukum. Streak harian tersimpan di Firestore dan maskot ikut bereaksi.
- **Pengaturan anggaran.** Pemasukan bulanan dan porsi 50/30/20 bisa diubah kapan saja di halaman Profil. Rekap bulan lalu tidak berubah.
- **Rekap bulanan dan ringkasan akhir bulan.** Tiap bulan tersimpan rapi sebagai satu dokumen. Tombol *Buat ringkasan* menulis 2 sampai 3 sorotan dan 1 sampai 2 saran. Dengan kunci Groq, ringkasan ditulis AI. Tanpa kunci atau saat offline, ringkasan berbasis aturan tetap muncul.
- **Offline penuh.** Service worker menyimpan seluruh shell aplikasi, dan cache Firestore menyimpan datamu. Catatan yang dibuat tanpa sinyal tersimpan di perangkat dan terkirim otomatis saat sinyal kembali. Tombol *Cadangkan sekarang* di Profil memaksa pengiriman dan menunjukkan statusnya.
- **Riwayat dan ekspor.** Filter pengeluaran atau pemasukan, lalu unduh CSV bulan berjalan. Ekspor dilindungi token Firebase.
- **Nominal rapi.** Kolom nominal menampilkan titik rupiah (`1.500.000`) sambil mengetik, tetapi data tersimpan sebagai angka bulat.
- **Maskot interaktif.** Pilih Sari atau Bima di halaman Profil. Mata dan kepalanya mengikuti kursor, dan pose berubah mengikuti Zen Score-mu.
- **Mobile first.** Navigasi bawah di ponsel, sidebar di layar lebar, dan animasi yang berhenti otomatis jika perangkatmu meminta *reduced motion*.

## Cara mencatat

Ada tiga tab di lembar catat. Semuanya berjalan di perangkatmu dan tersimpan seketika; pengiriman ke cloud menyusul di latar.

**Cepat** (bawaan): geser koin, ketuk nominal, pilih deskripsi, simpan. Ketuk chip yang sama lagi untuk menambah (badge `x2`, `x3`), dan `Reset ke nol` mengembalikan ke 0. Chip deskripsi sudah tahu pos anggarannya: Makan, Kost, Layanan, dan Transport masuk Kebutuhan; Cemilan dan Hiburan masuk Keinginan; Nabung masuk Tabungan. Untuk pemasukan ada Gaji, Pemberian, dan Lainnya.

**Manual**: formulir lengkap dengan pilihan pos.

**Ketik**: satu baris teks untuk banyak transaksi sekaligus, dengan pratinjau sebelum disimpan. Tanpa AI dan tanpa biaya API.

```text
keluar kebutuhan 15.000 makan siang, keluar keinginan 25000 kopi susu, masuk 1.500.000 gaji
```

| Pola | Contoh |
| --- | --- |
| `keluar <kategori> <nominal> <deskripsi>` | `keluar kebutuhan 15.000 makan siang` |
| `<kategori> <nominal> <deskripsi>` | `keinginan 25000 kopi susu` |
| `masuk <nominal> <deskripsi>` | `masuk 50.000 utang andi` |

Kategori yang dikenali: `kebutuhan`, `keinginan`, `tabungan`. Nominal boleh dengan atau tanpa titik.

## Data di Firestore

Semua data tinggal di bawah `users/{uid}`, jadi tidak pernah bercampur dengan data pengguna lain.

| Jalur | Isi | Catatan |
| --- | --- | --- |
| `users/{uid}` | pemasukan, porsi 50/30/20, streak | streak hanya ditulis sekali sehari |
| `users/{uid}/transactions/{id}` | satu dokumen per catatan | nominal bilangan bulat, tanpa pembaruan |
| `users/{uid}/monthly_summaries/{yyyy-MM}` | total bulan, snapshot anggaran, skor, ringkasan AI | id = bulan, jadi menulis ulang memperbarui dokumen yang sama |

Dashboard hanya mendengarkan transaksi bulan berjalan. Rekap membaca satu dokumen per bulan, bukan memindai transaksi. [`firestore.rules`](firestore.rules) memvalidasi bentuk setiap dokumen dan menolak semua jalur lain.

## Teknologi

| Bagian | Pilihan |
| --- | --- |
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Tampilan | Tailwind CSS 4, desain *soft bento* dengan palet sage, terracotta, dan oat |
| State | Zustand |
| Data dan auth | Firebase Authentication (Google) dan Cloud Firestore |
| Server | Route Handler Next.js dengan Firebase Admin SDK, Groq (opsional) untuk ringkasan AI |
| Animasi | Framer Motion, ditambah CSS `transform` dan `opacity` untuk maskot |
| Offline | Service worker tulisan tangan (`public/sw.js`) dan cache persisten Firestore multi-tab |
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
> Aturan Firestore mengunci seluruh data di `users/{uid}` hanya untuk pemiliknya dan memvalidasi bentuk dokumen. Tempel ulang dan publikasikan [`firestore.rules`](firestore.rules) setiap kali berkas itu berubah, karena aturan hidup di Firebase, bukan di kode aplikasi.

### 3. Isi variabel lingkungan

```bash
cp .env.example .env.local
```

Lalu isi nilainya. Daftar lengkap dan asalnya ada di [`.env.example`](.env.example).

| Variabel | Wajib | Fungsi |
| --- | --- | --- |
| `NEXT_PUBLIC_FIREBASE_*` (6 nilai) | Ya | Login Google dan akses Firestore dari browser |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Untuk ekspor | Verifikasi pengguna dan baca transaksi di server |
| `GROQ_API_KEY` | Tidak | Ringkasan akhir bulan oleh AI. Tanpa ini, ringkasan berbasis aturan dipakai |
| `GROQ_MODEL` | Tidak | Model Groq, bawaan `llama-3.3-70b-versatile` |

> [!WARNING]
> `.env.local` dan file kunci service account berisi rahasia. Keduanya sudah masuk `.gitignore`, jangan pernah dikomit atau dibagikan. Jika kunci pernah bocor, buat ulang di Firebase Console.

### 4. Jalankan

```bash
npm run dev
```

Buka <http://localhost:3000>, masuk dengan Google, isi onboarding, dan mulai mencatat.

> [!TIP]
> Untuk mengecek tipe tanpa mengganggu server dev, jalankan `npx tsc --noEmit`. Jangan menjalankan `npm run build` saat `npm run dev` hidup: keduanya menulis ke folder `.next` yang sama dan halaman akan berubah menjadi error 500. Build ke folder lain aman: `NEXT_DIST_DIR=.next-prod npx next build`. Jika `.next` sudah terlanjur rusak, hentikan server, hapus folder itu, lalu jalankan lagi.

### Menguji mode offline

Service worker hanya aktif di build produksi. Bangun dan jalankan versi produksi, buka aplikasi sekali saat online (service worker menyimpan semua halaman), lalu matikan server atau pilih *Offline* di DevTools:

```bash
NEXT_DIST_DIR=.next-prod npx next build
NEXT_DIST_DIR=.next-prod npx next start -p 3066
```

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan di port 3000 |
| `npm run build` | Build produksi sekaligus pemeriksaan tipe |
| `npm run start` | Menjalankan hasil build |
| `npm run lint` | Menjalankan `next lint` (konfigurasi ESLint belum ditambahkan) |
| `npm test` | Uji logika murni (streak, anggaran, rekap, insight, chip cepat) dengan test runner bawaan Node 22+ |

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
│   ├── quick/            Alur Catat Cepat (geser koin, chip nominal dan deskripsi)
│   ├── recap/            Rekap bulanan dan kartu ringkasan
│   ├── settings/         Editor anggaran dan kartu cadangan
│   ├── mascot/           Maskot SVG, pelacak kursor, data hasil generate
│   ├── icons/            Ikon SVG buatan sendiri
│   ├── layout/           Navigasi, AuthGuard, banner sinkronisasi, toast, service worker
│   └── ui/               Kartu, progress bar, lembar catat, CurrencyInput
└── lib/
    ├── firebase/         Klien (browser, cache offline) dan Admin (server)
    ├── firestore/        Penulisan dan kueri: transaksi, rekap, anggaran, sinkronisasi
    ├── hooks/            Status online, sinkronisasi latar rekap bulanan
    ├── store/            Zustand: auth, transaksi, UI, toast
    └── *.ts              Logika murni yang diuji: tanggal, streak, rasio, rekap, insight, chip cepat

public/sw.js              Service worker (shell offline)
tests/                    Uji logika murni
```

Rincian arsitektur dan alur uang ada di [`CLAUDE.md`](CLAUDE.md). Rancangan produk lengkap ada di [`Perencanaan Proyek Pilah.md`](Perencanaan%20Proyek%20Pilah.md).

## Status dan rencana

Pilah masih berkembang. Yang sudah jalan dan yang belum:

- [x] Login Google, onboarding, dashboard, riwayat, profil
- [x] Catat Cepat (geser, chip nominal, chip deskripsi), Manual, dan Ketik
- [x] Zen Score dan pose maskot yang mengikuti skor
- [x] Streak harian tersimpan di Firestore
- [x] Rekap bulanan di `monthly_summaries`
- [x] Ringkasan akhir bulan dengan AI, plus cadangan berbasis aturan
- [x] Pengaturan pemasukan dan porsi anggaran
- [x] Service worker, mode offline penuh, dan tombol cadangan
- [x] Ekspor CSV dengan verifikasi token
- [ ] Hapus dan ubah transaksi dari antarmuka
- [ ] Ekspor rentang tanggal bebas

> [!NOTE]
> Logika murni diuji dengan `npm test`. Bagian yang bergantung pada Firebase (aturan keamanan, penulisan offline, sinkronisasi) dan panggilan ke Groq belum diuji otomatis. Verifikasinya lewat build produksi, uji offline di browser, dan pengecekan manual di tampilan ponsel.
