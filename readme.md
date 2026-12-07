# Selamat Datang di Script Cheat AIS 😅

**Kuesioner** merupakan salah satu hal penting dalam akademik, berguna sebagai evaluasi dosen kedepannya. Selain itu juga sebagai syarat untuk melihat nilai akhir kalian.

Jadi, pada script kali ini untuk memudahkan mahasiswa dalam mengisi kuisioner. Tentu ini bermanfaat apalagi generasi milenial sekarang itu orangnya mageran. Dilihat dari hasil survey yang ada, maka dari itu saya membuat script ini 😂 (termasuk saya sendiri).

# Takut? Ga Aman? :scream:

**AMAN KOK** Tenang script ini berjalan langsung di browser kalian menggunakan sesi login AIS masing-masing, tidak menyentuh back-end/server secara ilegal dan tidak mengambil data pribadi kalian.

# Yang Baru di v2.2 🚀

- **Desain Native AIS Unmul**: Tampilan panel sekarang mengikuti sistem desain portal `ais.unmul.ac.id` (Cuba Bootstrap 5 — lihat [`DESIGN.md`](DESIGN.md)), lengkap dengan auto-deteksi mode gelap AIS (`body.dark-only`) dan toggle Light/Dark.
- **Pemilih Semester & Mode Simulasi (Dry Run)**: Pilih semester mana saja lewat checklist di dalam panel (hanya semester aktif, beberapa semester pilihan, atau semua sekaligus), lengkap dengan **Mode Simulasi** untuk uji coba aman tanpa mengirim data ke server.
- **Auto Isi Background 1-Klik**: Langsung mengambil form dan mengirim seluruh kuesioner dosen tanpa perlu buka modal satu-satu, lalu tabel detail KHS otomatis refresh supaya nilai langsung muncul.
- **Konfirmasi, Perlindungan Sesi, Timeout & Anti-Duplikat**: Ada konfirmasi sebelum kirim agar tidak kepencet, hanya mengirim 1x POST per kuesioner (anti kirim ganda), serta otomatis berhenti dengan pesan jelas jika sesi login AIS habis atau request timeout.
- **Kontrol Modal Manual Lebih Aman**: Tombol di tab **Modal Manual** (`Isi 35 Soal`, `Isi Sisa & Kirim`, `Reset Jawaban`) hanya aktif saat modal benar-benar terbuka dan tetap mempertahankan jawaban manual yang sudah kamu pilih.

# Cara Memakai Script 🤖

**DISARANKAN MENGGUNAKAN LAPTOP/PC** 💻

Caranya cukup simpel, ikuti langkah berikut:

1. Buka Halaman **AIS** atau [**klik aku**](https://ais.unmul.ac.id/).
2. Buka Navbar **Perkuliahan**, setelah itu ke bagian **Kartu Hasil Studi** atau [**klik aku**](https://ais.unmul.ac.id/mahasiswa/khs).
3. Pilih **Tahun Ajar/Semester** yang ingin diisi kuesionernya (atau langsung jalankan untuk scan semua semester).
4. Buka **Console** pada browser kalian masing-masing.
   > **TIPS** : Gunakan **F12** atau buka artikel [berikut](https://sko.dev/referensi/javascript/menulis-js-pada-console-browser) apalagi produk apple mac.
5. Copy dan tempel salah satu script berikut ke Console:
   - [versi panjang.js](versi%20panjang.js) (kode lengkap, mudah dibaca)
   - [versi pendek.js](versi%20pendek.js) (versi minify, ringkas untuk copas cepat)
6. Jalankan script dengan menekan tombol **ENTER**.
7. Panel **Cheat AIS v2.2** akan muncul di pojok kanan bawah:
   - Centang semester yang ingin diproses pada bagian **Pilih Semester** (atau gunakan tombol cepat `Aktif` / `Semua` / `Bersih`).
   - Pilih **Skala Penilaian** (`1`–`5`, `Baik (4-5)`, `Buruk (1-3)`, atau `Acak (1-5)`), serta aktifkan **Mode simulasi** jika hanya ingin uji coba tanpa kirim.
   - Klik **Jalankan** untuk langsung mengisi dan mengirim semua kuesioner dosen pada semester yang dipilih tanpa perlu membuka modal.
   - Jika sedang membuka modal kuesioner secara manual, pindah ke tab **Modal Manual** untuk memakai tombol **Isi 35 Soal** / **Isi Sisa & Kirim** / **Reset Jawaban**.

# Allow Pasting! 📝
Jika kalian menemukan seperti di gambar, cukup ketik `allow pasting` pada console kalian lalu tekan **Enter** sebelum menempelkan script.

![Allow Pasting](assets/allowpasting.jpg)

### Fitur
- [x] Floating UI Panel 2-Tab (`Auto Batch` & `Modal Manual`) dengan tema **Light / Dark**
- [x] Pemilih semester fleksibel + **Mode Simulasi (Dry Run)** tanpa kirim ke server
- [x] Pilih nilai skala manual (`1`–`5`) atau acak (`Baik 4-5`, `Buruk 1-3`, `Acak 1-5`)
- [x] Auto isi 1-klik di background untuk seluruh dosen (termasuk matkul dengan 2+ dosen)
- [x] Progress bar, log aktivitas real-time, dan tombol **Stop**
- [x] Support di HP (jika menggunakan browser dengan DevTools/console)

# Script Lainnya
- Cetak KHS otomatis multi-semester: lihat folder [`cetak khs ais`](cetak%20khs%20ais/readme.md).

# Lisensi dan Peringatan
```
/*
 * ================================
 * PERINGATAN: Penggunaan Kode
 * ================================
 *
 * Skrip ini dibuat untuk tujuan pribadi dan pendidikan. 
 * Dilarang keras untuk menjual, menyewakan, atau mendistribusikan kode ini 
 * untuk tujuan komersial tanpa izin tertulis dari penulis.
 *
 * Jika Anda ingin menggunakan kode ini untuk keperluan komersial, 
 * harap hubungi penulis terlebih dahulu untuk mendapatkan izin.
 *
 * Terima kasih telah menghargai karya ini.
 * 
 * ================================
 * Penulis: Miez
 * Kontak: Discord  miezlipp     & Instagram @miezlipp
 * ================================
 *
 * Hak Cipta © 2024 Miez. Semua hak dilindungi.
 */
```

# Interactive Version

Pada versi yang lebih interaktif kalian bisa menggunakan tombol pada keyboard seperti :
https://github.com/Veirt/sia-helpers

Gunakan tombol berikut di halaman `/mahasiswa/khs` pada AIS Unmul:

- `Alt + 1`: Mengisi semua jawaban kuesioner dengan nilai 1.<br>
- `Alt + 2`: Mengisi semua jawaban kuesioner dengan nilai 2.<br>
- `Alt + 3`: Mengisi semua jawaban kuesioner dengan nilai 3.<br>
- `Alt + 4`: Mengisi semua jawaban kuesioner dengan nilai 4.<br>
- `Alt + 5`: Mengisi semua jawaban kuesioner dengan nilai 5.<br>
- `Alt + Q`: Mengaktifkan/mematikan pengisian kuesioner otomatis. Saat aktif, kuesioner akan diisi dengan nilai acak antara 4-5 dan dikirim secara otomatis.<br>
- `Alt + P`: Mengatur ulang semua jawaban kuesioner (menghapus semua centang).

## Interactive Version | Fitur Otomatis Lainnya

- Login: Masuk otomatis saat NIM dan PASSWORD sudah diatur.
- CAPTCHA: Mengisi CAPTCHA secara otomatis di halaman login.

## ©Credit: [bang aldinh](https://github.com/aldinh777/cheat-sia/tree/master/source) (inspirasi dalam membuat script.)
