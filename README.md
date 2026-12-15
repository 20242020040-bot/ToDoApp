# TodoApp

Aplikasi **To-Do List** berbasis React Native dan Expo untuk mencatat, mengelola, memfilter, mengubah, dan menghapus tugas harian dengan tampilan modern bertema navy dan blue sky.

## Tampilan Aplikasi

<p align="center">
  <img src="docs/screenshots/todoapp-main.jpeg" alt="Tampilan utama aplikasi TodoApp" width="360">
</p>

Tampilan utama menampilkan dashboard ringkasan, progress penyelesaian tugas, filter tugas, daftar kartu tugas, dan formulir penambahan tugas.

## Fitur Utama

- Menambahkan tugas baru
- Menandai atau membatalkan status tugas selesai
- Mengedit judul tugas melalui tekan lama pada kartu tugas
- Menghapus satu tugas dengan konfirmasi
- Menghapus seluruh tugas yang sudah selesai
- Memfilter tugas:
  - Semua
  - Belum Selesai
  - Selesai
- Menampilkan ringkasan jumlah seluruh, aktif, dan selesai
- Menampilkan progress penyelesaian tugas secara otomatis
- Konfirmasi menggunakan `Alert.alert`
- Animasi progress bar dan kemunculan kartu tugas
- Tampilan responsif untuk perangkat Android

## Tema Desain

Aplikasi menggunakan palet warna modern dan konsisten:

- Navy: `#1B2A49`
- Blue Sky: `#7CC4F5`
- Sky Soft: `#E3F2FD`
- Background: `#F4F8FC`
- Card: `#FFFFFF`
- Text Utama: `#1E2B45`
- Text Sekunder: `#7B8BA3`
- Success: `#3D8063`
- Danger: `#C0394B`

## Teknologi

- React Native
- Expo
- React Hooks
- React Native Animated
- JavaScript

## Struktur Utama

```text
TodoApp/
├── App.js                       # Komponen dan tampilan utama aplikasi
├── app.json                     # Konfigurasi Expo
├── assets/                      # Icon dan splash application
├── docs/screenshots/            # Screenshot dokumentasi
├── index.js                     # Entry point aplikasi
├── package.json                 # Dependencies dan script
└── README.md                    # Dokumentasi project
```

## Cara Menjalankan

### 1. Install dependency

```bash
npm install
```

### 2. Jalankan aplikasi

```bash
npx expo start
```

### 3. Buka aplikasi

- Pindai QR Code menggunakan aplikasi Expo Go pada Android.
- Tekan `a` pada terminal untuk membuka emulator Android.
- Tekan `w` untuk membuka versi web bila tersedia.

## Penggunaan

1. Ketik judul tugas pada kolom **Tambah tugas baru**.
2. Tekan ikon `+` atau tombol submit pada keyboard untuk menambahkan tugas.
3. Ketuk kartu tugas atau checkbox untuk mengubah status selesai.
4. Tekan lama kartu tugas untuk membuka dialog edit.
5. Gunakan tombol filter untuk menampilkan tugas berdasarkan status.
6. Tekan ikon hapus untuk menghapus satu tugas setelah konfirmasi.
7. Tekan **Hapus yang Selesai** untuk menghapus seluruh tugas selesai.

## Repository

https://github.com/20242020040-bot/ToDoApp
