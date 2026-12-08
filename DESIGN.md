# Design System: Cheat AIS (AIS Unmul Native)

Dokumen ini menjadi acuan visual agar panel floating **Cheat AIS** menyatu dengan portal akademik Universitas Mulawarman (`https://ais.unmul.ac.id`), yang dibangun di atas template **Cuba Bootstrap 5** (`color-1.css` & `style.css`).

## 1. Dials & Karakter Visual
- **ENERGY**: `2` (Balanced, rapi, fungsional seperti komponen kartu bawaan AIS)
- **RHYTHM**: `2` (Hierarki jelas antara pemilih semester, skala nilai, tombol aksi, dan log)
- **MOTION**: `1` (Hanya transisi hover, focus, dan progress bar; patuh `prefers-reduced-motion: reduce`)
- **Prinsip**: Permukaan datar tanpa gradient dekoratif, tanpa glassmorphism/blur, tanpa glow, tanpa emoji dekoratif di dalam UI panel, dan tanpa karakter em dash.

## 2. Tipografi
Menggunakan font yang sudah dimuat oleh portal `ais.unmul.ac.id`:
- **Primary UI & Headings**: `"Rubik", "Roboto", system-ui, -apple-system, sans-serif`
- **Body & Meta**: `"Roboto", "Rubik", system-ui, -apple-system, sans-serif`
- **Log & Angka**: `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` untuk log; `font-variant-numeric: tabular-nums` untuk jumlah kuesioner, SKS, IPS, dan persentase progres.

## 3. Palet Warna

### Light Theme (Default AIS Cuba `color-1.css`)
| Token | Hex / Value | Pemakaian |
|---|---|---|
| `--ca-bg` | `#ffffff` | Latar utama kartu panel |
| `--ca-surface` | `#F5F6F9` | Permukaan kontrol, list semester, dan header (`--light2`) |
| `--ca-surface-alt` | `#EEF1F6` | Hover state & track progress (`--light-bg`) |
| `--ca-border` | `#ECF3FA` | Garis pemisah tipis (`--chart-border`) |
| `--ca-border-strong` | `#d5dde8` | Border input, tombol netral, dan item terpilih |
| `--ca-text` | `#2F2F3B` | Teks utama (`--body-font-color`, kontras WCAG AA > 11:1) |
| `--ca-text-muted` | `#52526C` | Teks sekunder & label kecil (kontras > 6.5:1) |
| `--ca-accent` | `#174ea6` | Aksi utama & tombol aktif (`--theme-deafult`) |
| `--ca-accent-hover` | `#123e85` | Hover aksi utama |
| `--ca-accent-soft` | `#e1edff` | Latar tab aktif & tag info (`--light-background-primary`) |
| `--ca-accent-text` | `#13418c` | Teks di atas `--ca-accent-soft` |
| `--ca-warn-bg` / `--ca-warn-text` | `#fff4de` / `#7c4a00` | Badge jumlah kuesioner pending (turunan `--theme-secondary: #FA9C05`) |
| `--ca-ok-bg` / `--ca-ok-text` | `#e6f7ee` / `#006832` | Status selesai / 0 tersisa (turunan `--theme-success: #009b4c`) |
| `--ca-err-bg` / `--ca-err-text` | `#fdecec` / `#8f1c14` | Status gagal / HTTP error (turunan `--theme-danger: #ab2319`) |

### Dark Theme (AIS `body.dark-only`)
Jika pengguna belum menyimpan pilihan tema di `localStorage`, panel otomatis mendeteksi `document.body.classList.contains("dark-only")`.

| Token | Hex / Value | Pemakaian |
|---|---|---|
| `--ca-bg` | `#262932` | Latar kartu mode gelap AIS |
| `--ca-surface` | `#1d1e26` | Permukaan list, kontrol, dan header |
| `--ca-surface-alt` | `#2e3543` | Hover state & track progress |
| `--ca-border` | `#374558` | Border halus mode gelap AIS |
| `--ca-border-strong` | `#475569` | Border kontrol aktif |
| `--ca-text` | `#eef1f6` | Teks utama |
| `--ca-text-muted` | `#a7b1c2` | Teks sekunder (kontras > 6.5:1) |
| `--ca-accent` | `#1a73e8` | Aksi utama (`--theme-info`) |
| `--ca-accent-hover` | `#155db8` | Hover aksi utama |
| `--ca-accent-soft` | `#2e3543` | Latar tab aktif |
| `--ca-accent-text` | `#93c5fd` | Teks aksen lunak |

## 4. Layout, Radius, dan Elevasi
- **Shell Panel**: `width: min(376px, calc(100vw - 20px))`, `max-height: calc(100vh - 32px)`, `border-radius: 10px` (mengikuti radius `.card` Cuba), shadow hanya pada shell luar.
- **Logo Header**: Menggunakan ikon resmi portal AIS Unmul (`https://ais.unmul.ac.id/img/ais_icon.png`) berukuran `16x22` di dalam bingkai `28x28` (dengan fallback teks `AIS` jika gambar gagal dimuat).
- **Mode Simulasi**: Dipisahkan di bawah tombol aksi & progress bar sebagai kartu status (`Mati` vs `Aktif - Tes Saja`), dan mengubah warna tombol aksi utama ke aksen amber kontras tinggi saat aktif agar tidak tertukar dengan pengiriman asli.
- **Kontrol & Tombol**: `border-radius: 6px`, padding nyaman (`7px 10px`), fokus ring `:focus-visible` `2px solid var(--ca-accent)`.
- **Tab Segmented**: `Auto Batch` (pemilih semester + skala + mode simulasi + progress + log lipat) dan `Modal Manual` (penghitung soal terisi `X/35`, isi penuh, isi sisa & kirim yang menjaga jawaban manual pengguna, dan reset).
- **Aksesibilitas**: Seluruh aksi menggunakan `<button>`, checklist menggunakan `<label>` + `<input type="checkbox">`, tombol ikon memiliki `aria-label` dengan SVG `aria-hidden="true"`, tombol `Modal Manual` nonaktif saat modal tidak terbuka, serta `Escape` memperkecil panel saat fokus di dalam panel.
