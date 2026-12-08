# Menyambungkan Wishlist ke Google Sheet (±5 menit)

Setelah tersambung, setiap kali pembeli klik ♡ atau mengisi "Kabari saya", datanya masuk ke Google Sheet Jay,
dan website menampilkan "❤ N orang menunggu" di produk Segera Hadir.

1. Buka https://sheets.new → beri nama, misalnya **Alter Merch – Wishlist**.
2. Menu **Extensions → Apps Script**. Hapus isi editor, lalu tempel seluruh isi file `tools/wishlist-apps-script.gs`. Klik 💾 Save.
3. Klik **Deploy → New deployment** → ikon ⚙️ → pilih **Web app**.
   - Description: `wishlist`
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Klik **Deploy**, lalu **Authorize access** dan izinkan (pilih akun Google Jay → Advanced → Go to … → Allow).
4. Salin **Web app URL** (berakhiran `/exec`).
5. Di GitHub, buka `assets/config.js`, klik ✏️, isi:
   `wishlistEndpoint: "https://script.google.com/macros/s/XXXX/exec",`
   lalu **Commit changes**. (Atau kirim URL-nya ke Claude untuk dipasangkan.)

## Hasilnya di Google Sheet
- Tab **Log**: setiap aktivitas wishlist (tambah/hapus/kabari).
- Tab **Kabari**: nomor WhatsApp pembeli yang minta dikabari saat produk rilis → daftar broadcast hari peluncuran.
- Jalankan fungsi `buatRekap` (pilih di dropdown Apps Script → Run) untuk tab **Rekap** berisi ranking produk paling ditunggu.

Catatan privasi: nomor WA hanya boleh dipakai untuk info rilis, sesuai yang tertulis di website. Jangan bagikan sheet ini ke publik.
