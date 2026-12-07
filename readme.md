# Selamat Datang di Script Cheat AIS 😅

**Kuesioner** merupakan salah satu hal penting dalam akademik, berguna sebagai evaluasi dosen kedepannya. Selain itu juga sebagai syarat untuk melihat nilai akhir kalian.

Jadi, pada script kali ini untuk memudahkan mahasiswa dalam mengisi kuisioner. Tentu ini bermanfaat apalagi generasi milenial sekarang itu orangnya mageran. Dilihat dari hasil survey yang ada, maka dari itu saya membuat script ini 😂 (termasuk saya sendiri).

# Takut? Ga Aman? :scream:

**AMAN KOK** Tenang script ini hanya berjalan di browser kalian sendiri pakai sesi login AIS kalian masing-masing, tidak menyentuh bagian dalam server ataupun merusak website unmul.

# Preview Tampilan (v2.2) ✨

Tampilan panel sekarang udah ngikutin gaya portal **AIS Unmul** (lihat detail desainnya di [`DESIGN.md`](DESIGN.md)), jadi berasa fitur bawaan + otomatis ngikutin mode terang/gelap AIS kalian.

| Mode Terang (Default AIS) | Mode Gelap (Dark Mode AIS) |
|---|---|
| ![Preview Light](assets/preview-light.png) | ![Preview Dark](assets/preview-dark.png) |

# Cara Memakai Script 🤖

**DISARANKAN MENGGUNAKAN LAPTOP/PC** 💻

Caranya cukup simpel jadi jangan stupid banget, tolong dipahami :

1. Buka Halaman **AIS** atau [**klik aku**](https://ais.unmul.ac.id/).
2. Buka Navbar **Perkuliahan**, setelah itu kebagian **Kartu Hasil Studi** atau [**klik aku**](https://ais.unmul.ac.id/mahasiswa/khs).
3. Pilih **Tahun Ajar/Semester** kalian yang ingin diisi kuisionernya (atau langsung lanjut aja kalau mau milih beberapa semester sekaligus dari panel).
4. Buka **Console** pada browser kalian masing-masing.
   > **TIPS** : Gunakan **F12** atau buka artikel [berikut](https://sko.dev/referensi/javascript/menulis-js-pada-console-browser) apalagi produk apple mac.
5. Masukkan Scriptnya, copy salah satu disini: [versi panjang](versi%20panjang.js) (kode lengkap) atau [versi pendek](versi%20pendek.js) (ringkas buat langsung copas).
6. Jalankan script dengan menekan tombol **ENTER**.
7. Panel **Cheat AIS v2.2** bakal langsung muncul di pojok kanan bawah:
   - Centang semester mana aja yang mau diisi (atau pakai tombol cepat `Aktif` / `Semua` / `Bersih`).
   - Pilih **Skala Penilaian** (`1`–`5`, `Baik (4-5)`, `Buruk (1-3)`, atau `Acak (1-5)`).
   - Klik **Jalankan** → klik **OK** di konfirmasi → kelar, semuanya langsung keisi otomatis!


# Allow Pasting! 📝
Jika kalian menemukan seperti digambar, cukup ketik `allow pasting` pada console kalian lalu tekan **Enter** sebelum copas scriptnya.

![Allow Pasting](assets/allowpasting.jpg)


# Cara memakai fitur otomatis & manualnya

Sekarang di v2.2 nggak pakai `prompt()` jadul atau harus klik tombol <span style="color:orange">**ISI KUISIONER**</span> satu per satu lagi. Cukup berdiam/idle di halaman KHS, jalankan script, nanti muncul panel dengan 2 tab:

1. **Tab Auto Batch (Full Otomatis)**
   - Bisa milih semester mana aja yang mau diproses lewat checklist, nggak harus semua sekaligus.
   - Udah aman buat matkul yang dosennya lebih dari 1, punya progress bar, log aktivitas, tombol **Stop**, plus konfirmasi sebelum kirim biar nggak kepencet.
   - **Pengen nyoba dulu biar yakin?** Centang **Mode simulasi**, script bakal jalanin scan & validasi doang tanpa ngirim data beneran ke server. **Effortless** banget pokoknya (sambil turuan juga bisa).

2. **Tab Modal Manual (Opsional)**
   - Kalau masih pengen buka modal dosen tertentu secara manual, tinggal pindah ke tab **Modal Manual**.
   - Ada tombol **Isi 35 Soal**, **Isi Sisa & Kirim** (jawaban yang udah kalian pilih manual nggak bakal ketimpa, cuma ngisi sisanya aja), dan **Reset Jawaban**. Tombolnya juga otomatis nonaktif kalau modalnya lagi ketutup, jadi nggak bakal salah kirim.

### Masih tidak paham? yaudah tunggu videonya deh. 😤

> **Video Tutorial v2.2 (Coming Soon)**, video panduan versi terbaru lagi disiapin ya, sabar dulu!

<details>
<summary>Arsip video tutorial versi lama (v1 - pakai prompt menu)</summary>

1. **Fitur Isi Manual (v1)**

https://github.com/user-attachments/assets/ed66c829-85a4-40de-9a42-0357906f8fc1

2. **Fitur Isi Otomatis (v1)**

https://github.com/user-attachments/assets/88c9fb94-7368-408d-bea8-852e68a4e8d6

</details>


### Fitur
- [x] Floating Panel native gaya **AIS Unmul** (bisa digeser, di-minimize, & ada tema **Light / Dark**)
- [x] Pilih semester sesuka hati (semester aktif, beberapa semester, atau semua)
- [x] Pilih nilai skala manual (`1`–`5`) atau acak (`Baik 4-5`, `Buruk 1-3`, `Acak 1-5`)
- [x] Auto semua dosen langsung terisi tanpa perlu buka modal satu-satu (support 2+ dosen per matkul)
- [x] **Mode Simulasi (Dry Run)** + dialog konfirmasi sebelum kirim + anti kirim ganda
- [x] Tab **Modal Manual** (`Isi 35 Soal`, `Isi Sisa & Kirim` tanpa nimpa pilihan sendiri, `Reset Jawaban`)
- [x] Progress bar, log aktivitas real-time, proteksi sesi habis & timeout, plus tombol **Stop**
- [x] Support di hp (jika ada console dev).

### Script Lainnya
- Mau cetak KHS otomatis multi-semester sekaligus? Cek di folder [`cetak khs ais`](cetak%20khs%20ais/readme.md).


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

## Interactive Version |  Fitur Otomatis Lainnya

- Login: Masuk otomatis saat NIM dan PASSWORD sudah diatur.
- CAPTCHA: Mengisi CAPTCHA secara otomatis di halaman login.

## ©Credit: [bang aldinh](https://github.com/aldinh777/cheat-sia/tree/master/source) (inspirasi dalam membuat script.)
