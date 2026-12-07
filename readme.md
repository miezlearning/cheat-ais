# Selamat Datang di Script Cheat AIS 😅

**Kuesioner** merupakan salah satu hal penting dalam akademik, berguna sebagai evaluasi dosen kedepannya. Selain itu juga sebagai syarat untuk melihat nilai akhir kalian.

Jadi, pada script kali ini untuk memudahkan mahasiswa dalam mengisi kuisioner. Tentu ini bermanfaat apalagi generasi milenial sekarang itu orangnya mageran. Dilihat dari hasil survey yang ada, maka dari itu saya membuat script ini 😂 (termasuk saya sendiri).

# Takut? Ga Aman? :scream:

**AMAN KOK** Tenang script ini berjalan langsung di browser kalian menggunakan sesi login AIS masing-masing, tidak menyentuh back-end/server secara ilegal dan tidak mengambil data pribadi kalian.

# Yang Baru di v2.0 🚀

- **Floating Control Panel**: Tidak pakai `prompt()` jadul lagi! Muncul panel kontrol rapi di pojok kanan bawah (bisa digeser, di-minimize, dan ditutup).
- **Auto Isi Semester Ini (1-Klik Background)**: Langsung mengisi dan mengirim semua kuesioner dosen yang tersisa di semester aktif lewat background `fetch()` tanpa perlu buka modal atau klik satu-satu, lalu tabel detail KHS otomatis refresh supaya nilai langsung muncul.
- **Scan & Isi Semua Semester**: Memindai seluruh daftar semester di halaman KHS dan otomatis mengisi semua kuesioner yang masih kosong.
- **Support Matkul Multi-Dosen**: Setiap tombol **Isi Kuisioner** dalam satu mata kuliah dipetakan akurat ke masing-masing dosen pengampu.
- **Kontrol Modal Terbuka**: Jika membuka modal kuesioner manual, tersedia tombol **Isi Form**, **Isi & Submit**, dan **Reset**.
- **Progress Bar, Live Log, & Tombol Stop**: Pantau progres pengisian secara real-time dan hentikan proses kapan saja.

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
7. Panel **Cheat AIS v2** akan muncul di pojok kanan bawah:
   - Pilih **Skala Penilaian** (`1`–`5`, `Baik (4-5)`, `Buruk (1-3)`, atau `Acak (1-5)`).
   - Klik **Auto Isi Semester Ini** untuk langsung mengisi semua dosen di semester yang sedang dibuka, **atau** klik **Scan & Isi Semua Semester**.
   - Jika sedang membuka modal kuesioner secara manual, gunakan tombol **Isi Form** / **Isi & Submit** / **Reset**.

# Allow Pasting! 📝
Jika kalian menemukan seperti di gambar, cukup ketik `allow pasting` pada console kalian lalu tekan **Enter** sebelum menempelkan script.

![Allow Pasting](assets/allowpasting.jpg)

### Fitur
- [x] Floating UI Panel (drag, minimize, close, live badge status)
- [x] Pilih nilai skala manual (`1`–`5`) atau acak (`Baik 4-5`, `Buruk 1-3`, `Acak 1-5`)
- [x] Auto isi 1-klik untuk seluruh dosen di semester aktif (termasuk matkul dengan 2+ dosen)
- [x] Scan & auto isi lintas semua semester di halaman KHS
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
