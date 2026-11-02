# **Product Requirements & Design Document (PRD)**

**Proyek:** Pilah

**Versi:** 1.4 (Pembaruan Integrasi Keamanan Firebase & Arsitektur Env)

## **1\. Identitas Aplikasi**

* **Nama Aplikasi:** Pilah  
* **Motto:** "Pilah uangmu, tenangkan pikiranmu."  
* **Deskripsi Utama:** Pilah adalah asisten keuangan berbasis web (PWA) yang dirancang untuk generasi muda. Menggunakan pendekatan aturan 50/30/20 (Elizabeth Warren), Pilah membantu pengguna melacak pengeluaran dengan antarmuka yang bebas stres, organik, dan menjunjung tinggi *mindfulness*.  
* **Vibe & Emosi:** Nyaman, tenang, organik, sederhana, tidak menghakimi, *effortless* (tanpa beban).

## **2\. Alur Pengguna (User Flow)**

Alur dirancang untuk meminimalisir hambatan (*friction*) dan kelelahan kognitif.

1. **Halaman Utama (Landing Page):** Penjelasan konsep *slow-living finance*, edukasi metode 50/30/20.  
2. **Autentikasi (Login/Sign Up):** Sangat simpel menggunakan akun Google (Firebase Auth).  
3. **Onboarding (Setup Bulan Ini):** Input total pemasukan, sistem otomatis membaginya ke slider 50/30/20 (bisa disesuaikan).  
4. **Dashboard Utama (Visualisasi & Afirmasi):**  
   * **Ringkasan Finansial:** Menampilkan sisa perkiraan uang dan persentase terpakai dari 3 kategori (Kebutuhan, Keinginan, Tabungan) menggunakan *progress bar* melengkung yang lembut.  
   * **Konsistensi Rules (Zen Score):** Menampilkan skor seberapa patuh pengguna terhadap porsi 50/30/20 minggu ini.  
   * **Sistem Afirmasi & Pencapaian:** Menggunakan gamifikasi yang menenangkan. Misalnya, *streak* harian mencatat keuangan direpresentasikan dengan animasi tanaman yang tumbuh membesar (menggunakan Framer Motion). Ada pesan afirmasi acak (contoh: *"Kamu berhemat dengan baik hari ini, terima kasih sudah peduli pada masa depanmu"*).  
   * **Desain Interaktif:** Animasi memantul (*spring*) yang sangat halus saat perpindahan tab, namun tetap responsif dan tidak memakan resource layar.  
5. **Pencatatan Harian (Effortless Input):**  
   Terdapat dua mode pencatatan yang mengutamakan kemudahan dan berjalan cepat di sisi klien (Client-Side) tanpa biaya API pihak ketiga:  
   * **A. Mode Manual (Super Simpel):**  
     Tekan tombol (+) \-\> Pilih "Manual" \-\> Klik salah satu dari 3 kategori (Kebutuhan/Keinginan/Tabungan) \-\> Masukkan Nominal \-\> Tambahkan Deskripsi (Opsional) \-\> Simpan. Data langsung masuk ke daftar riwayat hari ini.  
   * **B. Mode Pintar / Quick Command (Regex & Local Keyword):**  
     Input satu baris teks untuk memasukkan banyak data sekaligus tanpa AI. Menggunakan *Regex* (Pola) dan Kamus Lokal.  
     * *Contoh Pola Regex:* "\[Jenis\] \[Kategori\] \[Nominal\] \[Deskripsi\]"  
     * *Input:* keluar kebutuhan 15000 makan siang, keluar keinginan 25000 kopi susu, masuk 50000 utang andi  
     * Sistem secara pintar memotong kalimat berdasarkan tanda koma/kata kunci, memecahnya, dan menyimpannya sebagai 3 entri data terpisah secara instan.  
6. **Review Akhir Bulan (AI Insights):**  
   * Generate rangkuman pengeluaran.  
   * Groq API memberikan 1-2 saran spesifik yang dapat ditindaklanjuti. (AI **hanya** dipanggil di akhir bulan untuk menghemat *cost* operasional server).  
   * Ekspor log pengeluaran ke Excel (.xlsx / .csv) berdasarkan rentang tanggal.

## **3\. Sistem Desain (Design System)**

### **A. Palet Warna (Ketenangan Hijau Organik)**

* **Background (Kertas Oat):** \#F7F5F0 \- Hangat dan tidak menyilaukan.  
* **Primary Accent (Sage / Matcha Green):** \#7D9B76 \- Tombol utama dan indikator Tabungan.  
* **Text / Ink (Deep Forest):** \#2C3329 \- Menggantikan warna hitam pekat agar mata nyaman.  
* **Secondary Tone (Soft Terracotta):** \#D99B78 \- Penanda alokasi Keinginan (hangat, bukan merah peringatan).  
* **Neutral Element (Pebble Grey):** \#E4E3DD \- Garis pembatas dan latar input.

### **B. Tipografi & Gaya UI (Soft Bento Grid)**

* **Font:** Plus Jakarta Sans atau Quicksand.  
* **Bentuk:** *Large border-radius* (16px \- 24px). Tanpa sudut tajam.  
* **Whitespace:** Ruang kosong yang lega antar elemen.  
* **Micro-interactions:** Transisi lambat dan mulus (0.3s \- 0.5s) menggunakan Framer Motion.

## **4\. Strategi Responsif & Arsitektur CSS (Tailwind)**

Pengembangan **wajib** menggunakan prinsip **Mobile-First**. Karena aplikasi PWA menargetkan interaksi harian instan, 80% penggunaan akan terjadi di *smartphone*. Tailwind CSS digunakan sebagai fondasi *styling* untuk menjamin kecepatan *development*, konsistensi desain, dan performa tinggi (CSS di-*purge* sehingga ukurannya sangat kecil di *production*).

### **A. Konfigurasi Responsif (Breakpoints)**

Desain merespons perangkat secara elegan tanpa mengganggu tata letak (layout shift):

* **Default (Mobile / Smartphone):** Lebar layar \< 640px. UI dioptimalkan untuk navigasi jempol dan area pandang sempit. Menggunakan satu kolom.  
* **md: (Tablet / iPad):** Lebar layar ≥ 768px. Memanfaatkan layar yang lebih lebar untuk menampilkan *Bento Grid* (2 kolom) pada dashboard.  
* **lg: (Desktop / PC):** Lebar layar ≥ 1024px. Menggunakan tata letak maksimal (3 kolom atau *sidebar navigation*) tanpa membuat konten terlihat kosong melompong. Layar akan dibatasi lebar maksimalnya (contoh: max-w-5xl mx-auto) agar tetap fokus.

### **B. Arsitektur Layouting**

* **Navigasi Mobile:** Menggunakan **Bottom Navigation Bar** (seperti aplikasi natif iOS/Android). Mudah dijangkau ibu jari, berisi menu esensial: *Home, Riwayat, (+) Tambah, Profil*. Area atas dibebaskan (*safe-area-inset*) untuk kelegaan visual.  
* **Navigasi Desktop/iPad:** Bottom Bar akan otomatis disembunyikan (hidden md:flex) dan digantikan oleh **Sidebar** yang minimalis di sebelah kiri.  
* **Bento Grid System:** Dashboard menggunakan utilitas Grid dari Tailwind (grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4). Memastikan elemen membesar dan mengecil secara proporsional.

### **C. Implementasi Tailwind Config (tailwind.config.ts)**

Palet warna dan tipografi akan didaftarkan sebagai *custom utility* di dalam file konfigurasi Tailwind, sehingga developer tidak perlu menulis kode hex berulang kali, melainkan cukup menggunakan *class* seperti bg-oat, text-ink, atau border-pebble.

## **5\. Tech Stack & Library Optimasi**

* **Framework:** Next.js (App Router) \- Bagus untuk SEO Landing Page dan API terintegrasi.  
* **Database & Auth:** Firebase (Firestore & Firebase Auth) \- Realtime, gratis batas wajar, cepat.  
* **Styling & CSS:** **Tailwind CSS** \- *Utility-first* CSS yang membuat *styling* super cepat, responsif, dan performa *build* sangat ringan.  
* **Animasi:** Framer Motion \- Membangun interaksi halus.  
* **Ikon:** Lucide React (ringan dan elegan).  
* **State Management:** Zustand (sangat ringan, lebih simpel dari Redux).  
* **Form & Validasi:** React Hook Form \+ Zod (mencegah error input tanpa re-render berlebih).  
* **PWA:** next-pwa (agar bisa diinstall di HP seperti aplikasi *native*).  
* **Tanggal/Waktu:** date-fns (jauh lebih ringan dari Moment.js).

## **6\. Daftar API & Alur Komunikasi**

Agar aplikasi super ringan dan *offline-ready*, komunikasi dibagi dua: **Client-Side** (Firestore SDK) dan **Server-Side** (Next.js Route).

### **A. Server-Side APIs (Next.js /api/ Routes)**

Hanya digunakan untuk operasi yang butuh keamanan rahasia (*Secret Keys*).

1. **POST /api/monthly-insights**  
   * **Payload:** JSON rekap pengeluaran bulanan.  
   * **Fungsi:** Menyuntikkan GROQ\_API\_KEY di server, memanggil AI untuk saran akhir bulan, dan mengembalikan teks respons ke *client*.  
2. **GET /api/export** (Opsional)  
   * **Query:** ?startDate=2026-08-01\&endDate=2026-08-31  
   * **Fungsi:** Mengambil data dari Firestore menggunakan *Firebase Admin*, menyusunnya menjadi file .xlsx, dan mengirimnya sebagai *downloadable stream*.

### **B. Client-Side Functions (Firestore SDK \- React/Zustand)**

Ini adalah "API" utama aplikasi yang dijalankan langsung di *browser* HP pengguna agar transisi instan.

1. **addTransaction(data):** Menyimpan pengeluaran manual/pintar.  
2. **getTransactions(month):** Mengambil data transaksi bulan berjalan dengan metode onSnapshot (realtime update jika ada perubahan).  
3. **updateUserGamification(streak, score):** Mengupdate poin Zen Score dan rentetan (*streak*) input harian tanaman.  
4. **updateBudget(income):** Mengatur ulang gaji pokok dan rasio 50/30/20 di bulan yang baru.

## **7\. Struktur Database NoSQL (Firestore)**

Desain difokuskan pada keamanan lapis ganda dan kemudahan query menggunakan **Sub-collections**. Setiap data pengguna terisolasi sepenuhnya.

### **Collection: users**

Menyimpan profil utama, preferensi 50/30/20, dan status gamifikasi.

* **Document ID:** {Firebase\_UID} (Contoh: uid\_12345)  
  * email: String ("user@gmail.com")  
  * name: String ("Budi")  
  * baseIncome: Number (5000000)  
  * ratios: Object { needs: 50, wants: 30, savings: 20 }  
  * gamification: Object  
    * currentStreak: Number (5) \- *Jumlah hari berturut-turut input data.*  
    * lastEntryDate: Timestamp \- *Untuk mengecek apakah streak putus.*  
    * zenScore: Number (85) \- *Nilai kepatuhan rasio bulan ini.*  
  * createdAt: Timestamp

### **Sub-Collection: transactions (Di dalam users/{UID}/transactions)**

Menyimpan seluruh log uang masuk dan keluar. Disimpan di dalam users agar query pencarian jauh lebih cepat dan terisolasi.

* **Document ID:** Auto-generated (Contoh: txn\_abc987)  
  * type: String ("expense" | "income")  
  * category: String ("needs" | "wants" | "savings" | null) \-\> *null untuk income*  
  * amount: Number (25000)  
  * description: String ("Beli kopi susu")  
  * date: Timestamp \- *Waktu transaksi yang diinput user*  
  * createdAt: Timestamp \- *Waktu data masuk ke sistem*

### **Sub-Collection: monthly\_summaries (Di dalam users/{UID}/monthly\_summaries)**

Digunakan untuk menyimpan riwayat bulan-bulan sebelumnya dan saran AI, agar aplikasi tidak perlu me-load ribuan transaksi lama dan tidak perlu memanggil AI dua kali untuk bulan yang sama.

* **Document ID:** {YYYY-MM} (Contoh: 2026-08)  
  * monthString: String ("Agustus 2026")  
  * totalIncome: Number (6000000)  
  * totalNeeds: Number (3000000)  
  * totalWants: Number (2000000)  
  * totalSavings: Number (1000000)  
  * aiInsight: String ("Saran AI tersimpan...")  
  * finalZenScore: Number (90)

## **8\. Keamanan & Optimasi Query**

### **Firebase Security Rules**

Data **wajib** dikunci. Tidak ada user yang bisa membaca data user lain, dan tidak ada akses yang diizinkan jika belum *login*.

rules\_version \= '2';  
service cloud.firestore {  
  match /databases/{database}/documents {  
    // Hanya user yang login yang bisa mengakses dokumen mereka sendiri  
    match /users/{userId} {  
      allow read, write: if request.auth \!= null && request.auth.uid \== userId;  
        
      // Aturan yang sama berlaku untuk semua sub-collection (transactions, dll)  
      match /{document=\*\*} {  
        allow read, write: if request.auth \!= null && request.auth.uid \== userId;  
      }  
    }  
  }  
}

### **Optimasi Query (Client-Side)**

Untuk mencegah *loading* lama dan tagihan Firestore yang membengkak, aplikasi Pilah akan menerapkan:

1. **Query Terbatas:** Dashboard hanya mengambil transaksi dari tanggal 1 hingga akhir bulan saat ini where("date", "\>=", startOfMonth).  
2. **Local Caching:** Menggunakan fungsi enableIndexedDbPersistence() dari Firebase. Jika pengguna membuka aplikasi saat tidak ada sinyal internet, data kemarin akan dimuat dari memori HP lokal secara instan.

## **9\. Konfigurasi & Integrasi Firebase (Environment Variables)**

Aplikasi "Pilah" mengadopsi arsitektur keamanan *hybrid* Next.js, sehingga kredensial Firebase harus dikelola dalam dua lapisan yang ketat.

**Perhatian Keamanan:** Semua kunci ini akan disimpan secara lokal di dalam file .env.local di *root* proyek Next.js Anda. File ini **wajib** dimasukkan ke dalam .gitignore.

### **A. Konfigurasi Client-Side (Public)**

Kunci-kunci ini diambil dari tahap "Client Config" di Firebase Console. Memiliki awalan NEXT\_PUBLIC\_ agar Next.js mengizinkan kunci ini dibaca oleh *browser* pengguna (PWA) untuk keperluan Login Google dan baca/tulis data ke Firestore secara real-time.

\# .env.local  
NEXT\_PUBLIC\_FIREBASE\_API\_KEY="AIzaSyYourClientAPIKeyHere"  
NEXT\_PUBLIC\_FIREBASE\_AUTH\_DOMAIN="pilah-app.firebaseapp.com"  
NEXT\_PUBLIC\_FIREBASE\_PROJECT\_ID="pilah-app"  
NEXT\_PUBLIC\_FIREBASE\_STORAGE\_BUCKET="pilah-app.appspot.com"  
NEXT\_PUBLIC\_FIREBASE\_MESSAGING\_SENDER\_ID="123456789012"  
NEXT\_PUBLIC\_FIREBASE\_APP\_ID="1:123456789012:web:abcdef123456"

*Kunci publik ini diinisialisasi di dalam file seperti src/lib/firebase/client.ts menggunakan library firebase/app dan firebase/firestore.*

### **B. Konfigurasi Server-Side / Admin SDK (Secret / JSON Key)**

Kunci-kunci ini diekstrak dari **Service Account JSON** yang diunduh dari pengaturan proyek Firebase. Kunci ini memiliki hak istimewa tingkat dewa (bypass aturan keamanan) dan **hanya boleh** dieksekusi di *backend* (folder app/api/... di Next.js) untuk tugas seperti ekspor Excel atau interaksi API Groq.

Ekstrak client\_email dan private\_key dari file JSON yang diunduh, lalu masukkan ke dalam variabel lingkungan *tanpa* awalan NEXT\_PUBLIC\_.

\# .env.local  
FIREBASE\_CLIENT\_EMAIL="firebase-adminsdk-xxx@pilah-app.iam.gserviceaccount.com"  
\# Catatan penting: Untuk format PRIVATE\_KEY, pastikan pemotongan baris (\\n) dikelola dengan benar   
\# jika terjadi error saat memanggil API.  
FIREBASE\_PRIVATE\_KEY="-----BEGIN PRIVATE KEY-----\\nMIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKY...\\n-----END PRIVATE KEY-----\\n"

*Kunci rahasia ini diinisialisasi di dalam file seperti src/lib/firebase/admin.ts menggunakan library firebase-admin.*