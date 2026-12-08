// ============================================================
//  DAFTAR PRODUK — tambah / ubah produk di sini
//  status: "ready" (tersedia), "preorder", "soon" (segera hadir)
//  price: angka rupiah, atau null kalau belum diumumkan
//  image: path gambar di assets/img/ (kosongkan untuk placeholder)
//  links: opsional, link produk spesifik di marketplace
// ============================================================
window.PRODUCTS = [
  {
    id: "homura-tee",
    name: "Homura Tee",
    category: "Apparel",
    game: "Umum",
    status: "soon",
    price: null,
    image: "",
    desc: "Kaos katun combed 24s dengan artwork Homura. Desain final menunggu persetujuan Alter Ego.",
    variants: ["S", "M", "L", "XL", "XXL"],
  },
  {
    id: "hoodie-po",
    name: "Alter Ego Hoodie",
    category: "Apparel",
    game: "Umum",
    status: "preorder",
    price: null,
    image: "",
    desc: "Hoodie fleece tebal dengan logo topeng Alter Ego. Sistem pre-order, produksi setelah kuota terpenuhi.",
    variants: ["M", "L", "XL"],
  },
  {
    id: "cap",
    name: "Alter Ego Cap",
    category: "Apparel",
    game: "Umum",
    status: "soon",
    price: null,
    image: "",
    desc: "Topi baseball bordir logo Alter Ego, strap belakang adjustable.",
    variants: ["All size"],
  },
  {
    id: "photocard-mlbb",
    name: "Photocard Set — MLBB",
    category: "Koleksi",
    game: "MLBB",
    status: "soon",
    price: null,
    image: "",
    desc: "Satu set photocard roster Mobile Legends Alter Ego, edisi terbatas.",
    variants: [],
  },
  {
    id: "photocard-pubgm",
    name: "Photocard Set — PUBG Mobile",
    category: "Koleksi",
    game: "PUBGM",
    status: "soon",
    price: null,
    image: "",
    desc: "Satu set photocard roster PUBG Mobile Alter Ego, edisi terbatas.",
    variants: [],
  },
  {
    id: "keychain",
    name: "Acrylic Keychain",
    category: "Aksesoris",
    game: "Umum",
    status: "soon",
    price: null,
    image: "",
    desc: "Gantungan kunci akrilik double-side dengan maskot topeng Alter Ego.",
    variants: [],
  },
  {
    id: "pin-set",
    name: "Enamel Pin Set",
    category: "Aksesoris",
    game: "Umum",
    status: "soon",
    price: null,
    image: "",
    desc: "Set pin enamel logo dan ikon tim.",
    variants: [],
  },
  {
    id: "sticker-pack",
    name: "Sticker Pack",
    category: "Aksesoris",
    game: "Umum",
    status: "soon",
    price: null,
    image: "",
    desc: "Paket stiker vinyl tahan air: logo, maskot, dan ikon pemain.",
    variants: [],
  },
];

// Jersey resmi (dijual lewat toko resmi; tidak dikelola tim merch saat ini)
window.JERSEYS = [
  { name: "Jersey Homura 26/27", price: 585000 },
  { name: "Alter Ego x ACFC Jogo Bonito", price: 295000 },
];
