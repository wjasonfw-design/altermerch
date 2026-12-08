// ============================================================
//  PENGATURAN TOKO — ubah bagian ini saja untuk ganti link toko
// ============================================================
window.STORE_CONFIG = {
  brand: "Alter Merch",
  team: "Alter Ego Esports",
  // Ganti dengan link toko resmi (bukan link pencarian) begitu siap:
  links: {
    official: "", // TODO: link situs resmi toko (tombol disembunyikan selama kosong)
    tokopedia: "https://www.tokopedia.com/search?q=alter%20ego%20esports", // TODO: link toko Tokopedia
    shopee: "https://shopee.co.id/search?keyword=alter%20ego%20esports",   // TODO: link toko Shopee
    instagram: "https://www.instagram.com/alteregoesports/", // TODO: cek handle IG resmi
  },
  // Nomor WhatsApp admin untuk pre-order / pertanyaan (format 62xxxx, tanpa +)
  whatsapp: "", // TODO: isi nomor WA admin, contoh "6281234567890"
  // URL Web App Google Apps Script untuk mencatat wishlist & minat pembeli ke Google Sheet.
  // Cara buat: lihat tools/PANDUAN-WISHLIST.md. Kosongkan = wishlist hanya tersimpan di browser pembeli.
  wishlistEndpoint: "",
};
