# Alter Merch

Website katalog merchandise resmi **Alter Ego Esports**. Situs statis (HTML/CSS/JS biasa), di-hosting gratis lewat **GitHub Pages**. Tidak perlu build atau install apa pun.

## Cara mengubah isi website (langsung dari GitHub)

Buka file, klik ikon pensil ✏️, ubah, lalu klik **Commit changes**. Website otomatis ter-update dalam 1–2 menit.

| Mau ubah apa | File |
|---|---|
| Link Tokopedia, Shopee, toko resmi, Instagram, nomor WhatsApp admin | `assets/config.js` |
| Tambah / ubah produk, harga, status, produk unggulan beranda (`featured: true`) | `assets/products.js` |
| Teks beranda (judul, FAQ, dll.) / halaman katalog | `index.html` / `katalog.html` |
| Warna brand | bagian atas `assets/style.css` |

### Ganti logo & foto produk
1. Upload gambar ke folder `assets/img/` (klik **Add file → Upload files**).
2. Logo: timpa `assets/img/logo.svg` (atau upload `logo.png` lalu ganti nama file di `index.html`).
3. Foto produk: isi kolom `image` di `assets/products.js`, contoh `image: "assets/img/homura-tee.jpg"`.

### Status produk
- `ready` → badge **Tersedia**, tombol beli Tokopedia/Shopee muncul
- `preorder` → badge **Pre-order**, tombol beli muncul
- `soon` → badge **Segera Hadir**, hanya tombol tanya admin / info Instagram

> Semua produk & desain wajib disetujui Alter Ego sebelum ditampilkan sebagai `ready`.

## Mengaktifkan GitHub Pages
**Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / root → Save.**
Alamat website: `https://wjasonfw-design.github.io/altermerch/`

Catatan: GitHub Pages gratis hanya untuk repository **public**. Untuk repository private perlu akun GitHub Pro.

## Coba di komputer sendiri
Buka `index.html` langsung di browser.
