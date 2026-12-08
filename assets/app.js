(function () {
  const cfg = window.STORE_CONFIG || { links: {} };
  const products = window.PRODUCTS || [];
  const jerseys = window.JERSEYS || [];

  const STATUS = {
    ready: { label: "Tersedia", cls: "badge-ready" },
    preorder: { label: "Pre-order", cls: "badge-preorder" },
    soon: { label: "Segera Hadir", cls: "badge-soon" },
  };

  const rupiah = (n) =>
    n == null ? "Harga segera diumumkan" : "Rp" + n.toLocaleString("id-ID");

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const thumb = (p) =>
    p.image
      ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" />`
      : `<img class="ph" src="assets/img/logo.png" alt="" /><span class="ph-label">Foto segera hadir</span>`;

  const waLink = (text) =>
    cfg.whatsapp ? `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(text)}` : "";

  const $ = (id) => document.getElementById(id);
  const cardHTML = (p) => {
    const s = STATUS[p.status] || STATUS.soon;
    return `<button class="card" data-id="${esc(p.id)}">
      <div class="thumb">${thumb(p)}<span class="badge ${s.cls}">${s.label}</span></div>
      <div class="card-body">
        <span class="card-meta">${esc(p.category)}${p.game && p.game !== "Umum" ? " · " + esc(p.game) : ""}</span>
        <h3 class="card-title">${esc(p.name)}</h3>
        <span class="card-price">${rupiah(p.price)}</span>
      </div>
    </button>`;
  };
  const bindCards = (el) =>
    el.addEventListener("click", (e) => {
      const card = e.target.closest(".card");
      if (card) openModal(products.find((p) => p.id === card.dataset.id));
    });
  const categories = [...new Set(products.map((p) => p.category))];

  // ---------- Beranda: unggulan ----------
  const featuredEl = $("featuredGrid");
  if (featuredEl) {
    let list = products.filter((p) => p.featured);
    if (!list.length) list = products.slice(0, 4);
    featuredEl.innerHTML = list.slice(0, 4).map(cardHTML).join("");
    bindCards(featuredEl);
  }

  // ---------- Beranda: kotak kategori ----------
  const tilesEl = $("categoryTiles");
  if (tilesEl) {
    const tiles = categories.map((c) => {
      const items = products.filter((p) => p.category === c);
      const cover = (items.find((p) => p.image) || {}).image;
      return { label: c, count: items.length + " produk", href: "katalog.html?kategori=" + encodeURIComponent(c), img: cover };
    });
    if (jerseys.length) tiles.push({ label: "Jersey", count: jerseys.length + " produk", href: "#jersey", img: jerseys[0].image, light: true });
    tilesEl.innerHTML = tiles
      .map((t) => `<a class="cat${t.light ? " cat-light" : ""}" href="${esc(t.href)}">
        ${t.img ? `<img src="${esc(t.img)}" alt="" loading="lazy" />` : ""}
        <span class="cat-label"><b>${esc(t.label)}</b><small>${esc(t.count)}</small></span></a>`)
      .join("");
  }

  // ---------- Halaman katalog: filter + grid ----------
  const filterEl = $("filters");
  const grid = $("productGrid");
  if (filterEl && grid) {
    const filters = [
      { key: "all", label: "Semua" },
      ...categories.map((c) => ({ key: "cat:" + c, label: c })),
      ...[...new Set(products.map((p) => p.game).filter((g) => g && g !== "Umum"))].map((g) => ({ key: "game:" + g, label: g })),
    ];
    const qs = new URLSearchParams(location.search);
    let active = qs.get("kategori") ? "cat:" + qs.get("kategori") : qs.get("game") ? "game:" + qs.get("game") : "all";
    if (!filters.some((f) => f.key === active)) active = "all";
    const drawFilters = () =>
      (filterEl.innerHTML = filters
        .map((f) => `<button class="chip${f.key === active ? " active" : ""}" data-key="${esc(f.key)}" role="tab">${esc(f.label)}</button>`)
        .join(""));
    const renderGrid = () => {
      const list = products.filter((p) => {
        if (active === "all") return true;
        const [type, val] = active.split(":");
        return type === "cat" ? p.category === val : p.game === val;
      });
      grid.innerHTML = list.length ? list.map(cardHTML).join("") : `<p class="empty">Belum ada produk di kategori ini.</p>`;
      const cnt = $("resultCount");
      if (cnt) cnt.textContent = list.length + " produk";
    };
    filterEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      active = btn.dataset.key;
      drawFilters();
      renderGrid();
      const [type, val] = active.split(":");
      const url = active === "all" ? location.pathname : `${location.pathname}?${type === "cat" ? "kategori" : "game"}=${encodeURIComponent(val)}`;
      history.replaceState(null, "", url);
    });
    drawFilters();
    renderGrid();
    bindCards(grid);
  }

  // ---------- Modal ----------
  const modal = document.getElementById("modal");
  const modalBody = document.getElementById("modalBody");
  function buyButtons(p) {
    const l = Object.assign({}, cfg.links, p.links || {});
    const btns = [];
    if (p.status !== "soon") {
      if (l.tokopedia) btns.push(`<a class="btn btn-tokopedia" href="${esc(l.tokopedia)}" target="_blank" rel="noopener">Beli di Tokopedia</a>`);
      if (l.shopee) btns.push(`<a class="btn btn-shopee" href="${esc(l.shopee)}" target="_blank" rel="noopener">Beli di Shopee</a>`);
      if (l.official) btns.push(`<a class="btn btn-ghost" href="${esc(l.official)}" target="_blank" rel="noopener">Toko Resmi</a>`);
    }
    const wa = waLink(`Halo admin Alter Merch, saya mau tanya soal ${p.name}.`);
    if (wa) btns.push(`<a class="btn btn-wa" href="${esc(wa)}" target="_blank" rel="noopener">Tanya Admin (WhatsApp)</a>`);
    else if (p.status === "soon" && cfg.links.instagram)
      btns.push(`<a class="btn btn-ghost" href="${esc(cfg.links.instagram)}" target="_blank" rel="noopener">Pantau info drop di Instagram</a>`);
    return btns.join("");
  }
  function openModal(p) {
    if (!p) return;
    const s = STATUS[p.status] || STATUS.soon;
    modalBody.innerHTML = `
      <div class="thumb">${thumb(p)}<span class="badge ${s.cls}">${s.label}</span></div>
      <div class="modal-info">
        <span class="card-meta">${esc(p.category)}${p.game && p.game !== "Umum" ? " · " + esc(p.game) : ""}</span>
        <h3 id="modalTitle">${esc(p.name)}</h3>
        <span class="price">${rupiah(p.price)}</span>
        <p>${esc(p.desc || "")}</p>
        ${p.variants && p.variants.length ? `<div class="variants">${p.variants.map((v) => `<span>${esc(v)}</span>`).join("")}</div>` : ""}
        <div class="buy">${buyButtons(p)}</div>
      </div>`;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }
  modal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  // ---------- Jersey ----------
  const jerseyLink = cfg.links.official || cfg.links.tokopedia || cfg.links.shopee;
  if ($("jerseyList")) $("jerseyList").innerHTML = jerseys
    .map((j) => `<div class="jersey">
      ${j.image ? `<div class="jersey-img"><img src="${esc(j.image)}" alt="${esc(j.name)}" loading="lazy" /><span class="badge badge-ready">Ready Stock</span></div>` : ""}
      <div class="jersey-info"><h3>${esc(j.name)}</h3><p>${rupiah(j.price)}</p>
      ${jerseyLink ? `<a class="btn btn-primary btn-sm" href="${esc(jerseyLink)}" target="_blank" rel="noopener">Beli</a>` : ""}</div></div>`)
    .join("");

  // ---------- Stores ----------
  const stores = [
    { key: "official", name: "Toko Resmi", desc: "Belanja langsung dari situs resmi Alter Ego." },
    { key: "tokopedia", name: "Tokopedia", desc: "Gratis ongkir & promo marketplace." },
    { key: "shopee", name: "Shopee", desc: "Voucher, cashback & Shopee Live." },
    { key: "instagram", name: "Instagram", desc: "Info drop terbaru & pengumuman pre-order." },
  ].filter((s) => cfg.links[s.key]);
  if ($("stores")) $("stores").innerHTML = stores
    .map((s) => `<a class="store" href="${esc(cfg.links[s.key])}" target="_blank" rel="noopener">
      <span class="store-name">${s.name}</span><p>${s.desc}</p><span class="go">Kunjungi →</span></a>`)
    .join("");
  document.getElementById("footerLinks").innerHTML = stores
    .map((s) => `<a href="${esc(cfg.links[s.key])}" target="_blank" rel="noopener">${s.name}</a>`)
    .join("");

  // ---------- Misc ----------
  document.getElementById("year").textContent = new Date().getFullYear();
  const nav = document.getElementById("navLinks");
  document.getElementById("navToggle").addEventListener("click", () => nav.classList.toggle("open"));
  nav.addEventListener("click", (e) => { if (e.target.tagName === "A") nav.classList.remove("open"); });
})();
