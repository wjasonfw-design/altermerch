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

## Keranjang & checkout
- Pembeli tidak perlu login (checkout tamu). Keranjang disimpan di browser pembeli.
- Saat checkout, pembeli isi nama, no. WA, dan alamat, lalu pesanan terkirim sebagai pesan WhatsApp ke admin.
- **Wajib:** isi `whatsapp` di `assets/config.js` dengan nomor admin (format `62812xxxx`). Kalau kosong, pembeli hanya bisa menyalin detail pesanan.
- Hanya produk berstatus `ready` / `preorder` **dan** punya `price` yang bisa masuk keranjang.
- Tabel ukuran jersey ada di `SIZE_CHARTS` di `assets/products.js` (angka saat ini estimasi, sesuaikan dengan vendor).

## Wishlist & data minat
- Produk `soon` (Segera Hadir) bisa di-wishlist (♡). Katalog diurutkan: Tersedia → Pre-order → Segera Hadir.
- Untuk mengirim data wishlist + nomor WA "Kabari saya" ke Google Sheet: ikuti `tools/PANDUAN-WISHLIST.md`, lalu isi `wishlistEndpoint` di `assets/config.js`.
