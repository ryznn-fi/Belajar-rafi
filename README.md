# Kaliber Lab — Web Belajar & Latihan CTF Cybersecurity

Platform web interaktif (offline, tanpa instalasi) untuk mempelajari materi, langkah belajar, dan latihan praktik dari **6 kategori CTF Kaliber 2027 (LSO Kaliber · UMM)**:

1. **Web Exploitation** — HTML comments, JavaScript client-side, hidden parameters, dan validasi lemah.
2. **Binary Exploitation (Pwn)** — Analisis dasar executable, `file`, `chmod +x`, `strings`, dan percabangan logika.
3. **Cryptography** — ASCII Decimal, Base64, sandi Caesar, dan encoding berlapis.
4. **Forensics** — Metadata JPEG/PNG, magic bytes vs ekstensi file, dan trailing data setelah EOF.
5. **Miscellaneous** — Ketelitian instruksi, konversi Hex/Binary, dan resep multi-tahap.
6. **Reverse Engineering** — String tertanam, observasi perbedaan respon input, dan pembacaan logika decompiler.

## Cara Membuka
- **Cara paling mudah:** Buka langsung file `index.html` di browser (Chrome / Edge / Firefox).
- **Atau lewat server lokal (opsional):**
  ```powershell
  cd d:\hackerbelajar
  python -m http.server 8000
  ```
  Lalu buka `http://localhost:8000`.

## Fitur Utama
- **Materi & Konsep** lengkap per kategori beserta bedah contoh slide, kesalahan umum, dan **prinsip keamanan / cara mencegah**.
- **Checklist Langkah Belajar** interaktif (tersimpan otomatis di `localStorage`).
- **18 Tantangan Praktik Interaktif** (3 level tiap kategori) dengan terminal simulasi, DevTools mini, slider Caesar, kalkulator decompiler, hint bertahap, dan validasi flag berbasis SHA-256.
- **Decoder & File Inspector Lokal** (mini CyberChef + pembaca magic bytes, metadata JPEG/PNG, trailing data, dan `strings` langsung di browser tanpa upload ke server).
- **Kuis Konsep (12 Soal)** & **Cheatsheet 1 Halaman**.
- **File Lab Asli** di folder `labs/`:
  - `labs/web/` — 3 halaman HTML/JS standalone untuk latihan menekan **F12 / DevTools** asli.
  - `labs/forensics/` — file JPEG/PNG asli dengan metadata COM, ekstensi tersamar (`catatan_aman.txt`), dan data tambahan di ekor file.
  - `labs/misc/` — file teks latihan untuk diuji dengan CyberChef atau Python.

> **Catatan Etis:** Seluruh materi dan tantangan dibuat khusus untuk tujuan edukasi defensif dan latihan CTF resmi.
