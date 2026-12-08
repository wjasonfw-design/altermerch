(function () {
  const cfg = window.STORE_CONFIG || { links: {} };
  const products = window.PRODUCTS || [];
  const charts = window.SIZE_CHARTS || {};
  const $ = (id) => document.getElementById(id);

  const STATUS = {
    ready: { label: "Tersedia", cls: "badge-ready" },
    preorder: { label: "Pre-order", cls: "badge-preorder" },
    soon: { label: "Segera Hadir", cls: "badge-soon" },
  };

  const rupiah = (n) => (n == null ? "Harga segera diumumkan" : "Rp" + n.toLocaleString("id-ID"));
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const byId = (id) => products.find((p) => p.id === id);
  const canBuy = (p) => p && p.price != null && (p.status === "ready" || p.status === "preorder");
  const ORDER = { ready: 0, preorder: 1, soon: 2 };
  const sortByStatus = (list) =>
    list.map((p, i) => [p, i]).sort((a, b) => (ORDER[a[0].status] ?? 3) - (ORDER[b[0].status] ?? 3) || a[1] - b[1]).map((x) => x[0]);

  const thumb = (p) =>
    p.image
      ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" />`
      : `<img class="ph" src="assets/img/logo.png" alt="" /><span class="ph-label">Foto segera hadir</span>`;
  const thumbCls = (p) => "thumb" + (p.imageBg === "light" ? " light" : "");

  const waLink = (text) => (cfg.whatsapp ? `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(text)}` : "");

  // ---------- Toast ----------
  const toastEl = document.createElement("div");
  toastEl.className = "toast";
  document.body.appendChild(toastEl);
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  // ---------- Keranjang (disimpan di browser pembeli) ----------
  const CART_KEY = "altermerch_cart_v1";
  const loadCart = () => {
    try {
      return (JSON.parse(localStorage.getItem(CART_KEY)) || []).filter((i) => canBuy(byId(i.id)));
    } catch (e) {
      return [];
    }
  };
  let cart = loadCart();
  const cartCount = () => cart.reduce((n, i) => n + i.qty, 0);
  const cartTotal = () => cart.reduce((n, i) => n + byId(i.id).price * i.qty, 0);
  const saveCart = () => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderCart();
  };
  function addToCart(id, variant, qty) {
    const line = cart.find((i) => i.id === id && i.variant === variant);
    if (line) line.qty = Math.min(99, line.qty + qty);
    else cart.push({ id, variant, qty });
    saveCart();
  }

  // ---------- Wishlist (produk Segera Hadir) ----------
  const WISH_KEY = "altermerch_wishlist_v1";
  const CID_KEY = "altermerch_cid";
  let wish = [];
  try {
    wish = (JSON.parse(localStorage.getItem(WISH_KEY)) || []).filter((id) => byId(id));
  } catch (e) {}
  let cid = localStorage.getItem(CID_KEY);
  if (!cid) {
    cid = Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem(CID_KEY, cid);
  }
  const canWish = (p) => p && p.status === "soon";
  const inWish = (id) => wish.includes(id);
  let counts = {};

  // Kirim data minat ke Google Sheet (lihat tools/wishlist-apps-script.gs)
  function track(action, p, extra) {
    if (!cfg.wishlistEndpoint) return Promise.resolve(false);
    const body = new URLSearchParams(Object.assign({ action, product: p.id, productName: p.name, cid, page: location.pathname }, extra || {}));
    return fetch(cfg.wishlistEndpoint, { method: "POST", mode: "no-cors", body })
      .then(() => true)
      .catch(() => false);
  }
  function loadCounts() {
    if (!cfg.wishlistEndpoint) return;
    fetch(cfg.wishlistEndpoint)
      .then((r) => r.json())
      .then((d) => {
        counts = (d && d.counts) || {};
        refreshCards();
      })
      .catch(() => {});
  }
  const countFor = (id) => Math.max(counts[id] || 0, inWish(id) ? 1 : 0);
  const waitText = (id) => {
    const n = countFor(id);
    return cfg.wishlistEndpoint && n > 0 ? `❤ ${n} orang menunggu` : "";
  };

  function toggleWish(id) {
    const p = byId(id);
    if (!canWish(p)) return;
    const was = inWish(id);
    if (was) wish = wish.filter((x) => x !== id);
    else wish.push(id);
    localStorage.setItem(WISH_KEY, JSON.stringify(wish));
    if (cfg.wishlistEndpoint) counts[id] = Math.max(0, (counts[id] || 0) + (was ? -1 : 1));
    track(was ? "remove" : "add", p);
    toast(was ? "Dihapus dari wishlist" : "❤ Masuk wishlist, kami kabari saat rilis!");
    refreshCards();
    updateBadges();
    if (!drawer.hidden && step === "wish") renderCart();
  }

  // ---------- Kartu produk ----------
  const cardHTML = (p) => {
    const s = STATUS[p.status] || STATUS.soon;
    const heart = canWish(p)
      ? `<button class="heart${inWish(p.id) ? " on" : ""}" data-wish="${esc(p.id)}" aria-pressed="${inWish(p.id)}" aria-label="Wishlist ${esc(p.name)}">${inWish(p.id) ? "♥" : "♡"}</button>`
      : "";
    return `<div class="card" data-id="${esc(p.id)}" role="button" tabindex="0" aria-label="${esc(p.name)}">
      <div class="${thumbCls(p)}">${thumb(p)}<span class="badge ${s.cls}">${s.label}</span>${heart}</div>
      <div class="card-body">
        <span class="card-meta">${esc(p.category)}${p.game && p.game !== "Umum" ? " · " + esc(p.game) : ""}</span>
        <h3 class="card-title">${esc(p.name)}</h3>
        <span class="card-price">${rupiah(p.price)}</span>
        ${canWish(p) ? `<span class="card-wait" data-wait="${esc(p.id)}">${waitText(p.id)}</span>` : ""}
      </div>
    </div>`;
  };
  const bindCards = (el) => {
    el.addEventListener("click", (e) => {
      const h = e.target.closest("[data-wish]");
      if (h) return toggleWish(h.dataset.wish);
      const card = e.target.closest(".card");
      if (card) openModal(byId(card.dataset.id));
    });
    el.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("card")) {
        e.preventDefault();
        openModal(byId(e.target.dataset.id));
      }
    });
  };
  function refreshCards() {
    document.querySelectorAll("[data-wish]").forEach((b) => {
      const on = inWish(b.dataset.wish);
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
      if (b.classList.contains("heart")) b.textContent = on ? "♥" : "♡";
      else b.textContent = on ? "♥ Ada di Wishlist" : "♡ Tambah ke Wishlist";
    });
    document.querySelectorAll("[data-wait]").forEach((el) => (el.textContent = waitText(el.dataset.wait)));
  }
  const categories = [...new Set(products.map((p) => p.category))];

  // ---------- Beranda: unggulan ----------
  const featuredEl = $("featuredGrid");
  if (featuredEl) {
    let list = products.filter((p) => p.featured);
    if (!list.length) list = products.slice(0, 4);
    featuredEl.innerHTML = sortByStatus(list).slice(0, 4).map(cardHTML).join("");
    bindCards(featuredEl);
  }

  // ---------- Beranda: kotak kategori ----------
  const tilesEl = $("categoryTiles");
  if (tilesEl) {
    tilesEl.innerHTML = categories
      .map((c) => {
        const items = products.filter((p) => p.category === c);
        const cover = items.find((p) => p.image) || {};
        return `<a class="cat${cover.imageBg === "light" ? " cat-light" : ""}" href="katalog.html?kategori=${encodeURIComponent(c)}">
          ${cover.image ? `<img src="${esc(cover.image)}" alt="" loading="lazy" />` : ""}
          <span class="cat-label"><b>${esc(c)}</b><small>${items.length} produk</small></span></a>`;
      })
      .join("");
  }

  // ---------- Beranda: jersey ----------
  const jerseyEl = $("jerseyList");
  if (jerseyEl) {
    jerseyEl.innerHTML = products.filter((p) => p.category === "Jersey").map(cardHTML).join("");
    bindCards(jerseyEl);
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
      const groups = [
        ["ready", "Tersedia sekarang", ""],
        ["preorder", "Pre-order", "Dipesan dulu, diproduksi setelah periode pre-order ditutup."],
        ["soon", "Segera hadir", "Klik ♡ untuk wishlist. Produk dengan peminat terbanyak kami rilis duluan!"],
      ];
      const html = groups
        .map(([st, title, sub]) => {
          const g = list.filter((p) => (p.status || "soon") === st);
          if (!g.length) return "";
          return `<div class="group-head"><h2>${title} <span>${g.length}</span></h2>${sub ? `<p>${sub}</p>` : ""}</div>${g.map(cardHTML).join("")}`;
        })
        .join("");
      grid.innerHTML = html || `<p class="empty">Belum ada produk di kategori ini.</p>`;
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
    if (qs.get("status") === "soon") {
      const heads = grid.querySelectorAll(".group-head");
      const last = heads[heads.length - 1];
      if (last) setTimeout(() => last.scrollIntoView({ behavior: "smooth" }), 100);
    }
  }

  // ---------- Modal produk ----------
  const modal = $("modal");
  const modalBody = $("modalBody");
  let current = null;

  function sizeChartHTML(key) {
    const c = charts[key];
    if (!c) return "";
    return `<details class="sizechart">
      <summary>📏 ${esc(c.title)}</summary>
      <div class="table-wrap"><table>
        <thead><tr>${c.columns.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${c.rows.map((r) => `<tr>${r.map((v, i) => `<td>${i === 0 ? `<b>${esc(v)}</b>` : esc(v)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table></div>
      <p class="muted small-note">${esc(c.note || "")}</p>
    </details>`;
  }

  function marketplaceButtons(p) {
    const l = Object.assign({}, cfg.links, p.links || {});
    const btns = [];
    if (p.status !== "soon") {
      if (l.tokopedia) btns.push(`<a class="btn btn-tokopedia btn-sm" href="${esc(l.tokopedia)}" target="_blank" rel="noopener">Tokopedia</a>`);
      if (l.shopee) btns.push(`<a class="btn btn-shopee btn-sm" href="${esc(l.shopee)}" target="_blank" rel="noopener">Shopee</a>`);
    }
    const wa = waLink(`Halo admin Alter Merch, saya mau tanya soal ${p.name}.`);
    if (wa) btns.push(`<a class="btn btn-wa btn-sm" href="${esc(wa)}" target="_blank" rel="noopener">Tanya Admin</a>`);
    else if (p.status === "soon" && cfg.links.instagram)
      btns.push(`<a class="btn btn-ghost btn-sm" href="${esc(cfg.links.instagram)}" target="_blank" rel="noopener">Pantau info drop di Instagram</a>`);
    return btns.length ? `<div class="alt-buy">${p.status !== "soon" ? '<span class="muted">Atau beli di:</span>' : ""}${btns.join("")}</div>` : "";
  }

  function openModal(p) {
    if (!p) return;
    current = { p, variant: null, qty: 1 };
    const s = STATUS[p.status] || STATUS.soon;
    const buyable = canBuy(p);
    const hasVar = p.variants && p.variants.length > 1;
    if (p.variants && p.variants.length === 1) current.variant = p.variants[0];
    const noun = p.sizeChart ? "ukuran" : "varian";
    modalBody.innerHTML = `
      <div class="${thumbCls(p)}">${thumb(p)}<span class="badge ${s.cls}">${s.label}</span></div>
      <div class="modal-info">
        <span class="card-meta">${esc(p.category)}${p.game && p.game !== "Umum" ? " · " + esc(p.game) : ""}</span>
        <h3 id="modalTitle">${esc(p.name)}</h3>
        <span class="price">${rupiah(p.price)}</span>
        <p>${esc(p.desc || "")}</p>
        ${
          p.variants && p.variants.length
            ? `<div><div class="label">Pilih ${noun}</div>
               <div class="variants${buyable ? " selectable" : ""}" id="variantPick">${p.variants
                 .map((v) => `<button type="button" data-v="${esc(v)}" class="${current.variant === v ? "on" : ""}"${buyable ? "" : " disabled"}>${esc(v)}</button>`)
                 .join("")}</div></div>`
            : ""
        }
        ${p.sizeChart ? sizeChartHTML(p.sizeChart) : ""}
        ${
          buyable
            ? `<div class="buy-row">
                 <div class="qty"><button type="button" data-q="-1" aria-label="Kurangi">−</button><span id="qtyVal">1</span><button type="button" data-q="1" aria-label="Tambah">+</button></div>
                 <button type="button" class="btn btn-primary" id="addBtn">🛒 Tambah ke Keranjang</button>
               </div>
               <p class="form-err" id="varErr" hidden>Pilih ${noun} dulu ya.</p>`
            : canWish(p)
            ? `<div class="wish-box">
                 <button type="button" class="btn btn-primary block wish-btn${inWish(p.id) ? " on" : ""}" data-wish="${esc(p.id)}">${inWish(p.id) ? "♥ Ada di Wishlist" : "♡ Tambah ke Wishlist"}</button>
                 <span class="card-wait center" data-wait="${esc(p.id)}">${waitText(p.id)}</span>
                 <form class="notify" id="notifyForm">
                   <label for="notifyWa">Mau dikabari saat rilis? (opsional)</label>
                   <div class="notify-row"><input id="notifyWa" name="wa" inputmode="tel" placeholder="No. WhatsApp, mis. 0812..." autocomplete="tel" /><button class="btn btn-ghost btn-sm" type="submit">Kabari saya</button></div>
                   <small class="muted">Nomor hanya dipakai untuk info rilis produk Alter Merch.</small>
                 </form>
               </div>`
            : `<div class="notice">Harga belum diumumkan.</div>`
        }
        ${marketplaceButtons(p)}
      </div>`;
    const nf = $("notifyForm");
    if (nf)
      nf.addEventListener("submit", (e) => {
        e.preventDefault();
        const wa = nf.wa.value.replace(/[^0-9+]/g, "");
        if (wa.length < 9) return toast("Nomor WhatsApp belum benar");
        if (!inWish(p.id)) toggleWish(p.id);
        track("notify", p, { wa });
        nf.innerHTML = `<p class="ok">✅ Siap! Kami kabari lewat WhatsApp saat ${esc(p.name)} rilis.</p>`;
      });
    modalBody.querySelectorAll(".wish-btn").forEach((b) => b.addEventListener("click", () => toggleWish(p.id)));
    if (buyable) {
      const pick = $("variantPick");
      if (pick)
        pick.addEventListener("click", (e) => {
          const b = e.target.closest("button[data-v]");
          if (!b) return;
          current.variant = b.dataset.v;
          pick.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
          $("varErr").hidden = true;
        });
      modalBody.querySelector(".qty").addEventListener("click", (e) => {
        const b = e.target.closest("button[data-q]");
        if (!b) return;
        current.qty = Math.max(1, Math.min(99, current.qty + Number(b.dataset.q)));
        $("qtyVal").textContent = current.qty;
      });
      $("addBtn").addEventListener("click", () => {
        if (hasVar && !current.variant) {
          $("varErr").hidden = false;
          return;
        }
        addToCart(p.id, current.variant || "", current.qty);
        closeModal();
        toast(`${p.name}${current.variant ? " (" + current.variant + ")" : ""} masuk keranjang`);
      });
    }
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }
  modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) closeModal();
  });

  // ---------- Drawer keranjang + checkout tamu ----------
  const drawer = document.createElement("aside");
  drawer.className = "drawer";
  drawer.hidden = true;
  drawer.innerHTML = `<div class="drawer-backdrop" data-dclose></div>
    <div class="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="drawerTitle">
      <div class="drawer-head"><h3 id="drawerTitle">Keranjang</h3><button class="icon-btn" data-dclose aria-label="Tutup">✕</button></div>
      <div class="drawer-body" id="drawerBody"></div>
      <div class="drawer-foot" id="drawerFoot"></div>
    </div>`;
  document.body.appendChild(drawer);
  let step = "cart";

  function openDrawer(mode) {
    if (step === "done" || mode === "wish" || step === "wish") step = mode === "wish" ? "wish" : "cart";
    renderCart();
    drawer.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeDrawer() {
    drawer.hidden = true;
    document.body.style.overflow = "";
    if (step === "done") step = "cart";
  }

  function updateBadges() {
    const n = cartCount();
    document.querySelectorAll(".cart-count").forEach((el) => {
      el.textContent = n;
      el.hidden = n === 0;
    });
    document.querySelectorAll(".wish-count").forEach((el) => {
      el.textContent = wish.length;
      el.hidden = wish.length === 0;
    });
  }

  function renderCart() {
    updateBadges();
    const body = $("drawerBody");
    const foot = $("drawerFoot");
    if (step === "done") return;
    if (step === "wish") {
      $("drawerTitle").textContent = `Wishlist (${wish.length})`;
      body.innerHTML = wish.length
        ? `<p class="muted small-note">Produk yang kamu tunggu. Wishlist membantu kami menentukan produk mana yang dirilis duluan.</p>` +
          wish
            .map((id) => {
              const p = byId(id);
              return `<div class="cart-line">
              <div class="${thumbCls(p)} mini">${thumb(p)}</div>
              <div class="cl-info"><b>${esc(p.name)}</b><span class="muted">${esc(p.category)} · Segera hadir</span>
              <span class="card-wait" data-wait="${esc(p.id)}">${waitText(p.id)}</span>
              <div class="cl-actions"><button class="link-btn" data-open="${esc(p.id)}">Lihat detail</button><button class="link-btn" data-unwish="${esc(p.id)}">Hapus</button></div></div></div>`;
            })
            .join("")
        : `<div class="cart-empty"><div class="big">♡</div><p>Wishlist masih kosong.</p><p class="muted small-note">Klik ♡ di produk "Segera Hadir" untuk menambahkannya.</p><a class="btn btn-primary btn-sm" href="katalog.html?status=soon">Lihat produk segera hadir</a></div>`;
      foot.innerHTML = "";
      return;
    }
    if (!cart.length) {
      step = "cart";
      $("drawerTitle").textContent = "Keranjang";
      body.innerHTML = `<div class="cart-empty"><div class="big">🛒</div><p>Keranjang masih kosong.</p><a class="btn btn-primary btn-sm" href="katalog.html">Mulai belanja</a></div>`;
      foot.innerHTML = "";
      return;
    }
    if (step === "cart") {
      $("drawerTitle").textContent = `Keranjang (${cartCount()})`;
      body.innerHTML = cart
        .map((i, idx) => {
          const p = byId(i.id);
          return `<div class="cart-line">
            <div class="${thumbCls(p)} mini">${thumb(p)}</div>
            <div class="cl-info">
              <b>${esc(p.name)}</b>
              ${i.variant ? `<span class="muted">Ukuran: ${esc(i.variant)}</span>` : ""}
              <span class="cl-price">${rupiah(p.price)}</span>
              <div class="cl-actions">
                <div class="qty sm"><button data-idx="${idx}" data-d="-1" aria-label="Kurangi">−</button><span>${i.qty}</span><button data-idx="${idx}" data-d="1" aria-label="Tambah">+</button></div>
                <button class="link-btn" data-rm="${idx}">Hapus</button>
              </div>
            </div>
          </div>`;
        })
        .join("");
      foot.innerHTML = `<div class="total"><span>Subtotal</span><b>${rupiah(cartTotal())}</b></div>
        <p class="muted small-note">Ongkir dihitung admin setelah pesanan diterima.</p>
        <button class="btn btn-primary block" id="toCheckout">Lanjut ke Checkout</button>`;
      $("toCheckout").onclick = () => {
        step = "checkout";
        renderCart();
      };
    } else if (step === "checkout") {
      $("drawerTitle").textContent = "Checkout";
      body.innerHTML = `<p class="muted small-note">Tidak perlu daftar akun. Isi data pengiriman, lalu pesanan dikirim ke admin lewat WhatsApp.</p>
        <form id="coForm" class="co-form" novalidate>
          <label>Nama lengkap*<input name="nama" required autocomplete="name" /></label>
          <label>No. WhatsApp*<input name="hp" required inputmode="tel" autocomplete="tel" placeholder="08xxxxxxxxxx" /></label>
          <label>Alamat lengkap*<textarea name="alamat" required rows="3" autocomplete="street-address" placeholder="Jalan, nomor rumah, RT/RW, kelurahan, kecamatan"></textarea></label>
          <div class="two"><label>Kota/Kabupaten*<input name="kota" required autocomplete="address-level2" /></label>
          <label>Kode pos*<input name="kodepos" required inputmode="numeric" autocomplete="postal-code" /></label></div>
          <label>Catatan (opsional)<input name="catatan" /></label>
          <p class="form-err" id="coErr" hidden>Lengkapi semua data bertanda *.</p>
        </form>
        <div class="summary">${cart
          .map((i) => {
            const p = byId(i.id);
            return `<div><span>${i.qty}× ${esc(p.name)}${i.variant ? " (" + esc(i.variant) + ")" : ""}</span><span>${rupiah(p.price * i.qty)}</span></div>`;
          })
          .join("")}</div>`;
      foot.innerHTML = `<div class="total"><span>Subtotal</span><b>${rupiah(cartTotal())}</b></div>
        <button class="btn btn-wa block" id="placeOrder">Kirim Pesanan via WhatsApp</button>
        <button class="link-btn center" id="backCart">← Kembali ke keranjang</button>`;
      $("backCart").onclick = () => {
        step = "cart";
        renderCart();
      };
      $("placeOrder").onclick = placeOrder;
    }
  }

  drawer.addEventListener("click", (e) => {
    if (e.target.closest("[data-dclose]")) return closeDrawer();
    const q = e.target.closest("button[data-d]");
    if (q) {
      const idx = Number(q.dataset.idx);
      cart[idx].qty = Math.min(99, cart[idx].qty + Number(q.dataset.d));
      if (cart[idx].qty < 1) cart.splice(idx, 1);
      saveCart();
      return;
    }
    const uw = e.target.closest("button[data-unwish]");
    if (uw) return toggleWish(uw.dataset.unwish);
    const op = e.target.closest("button[data-open]");
    if (op) {
      closeDrawer();
      return openModal(byId(op.dataset.open));
    }
    const rm = e.target.closest("button[data-rm]");
    if (rm) {
      cart.splice(Number(rm.dataset.rm), 1);
      saveCart();
    }
  });

  function placeOrder() {
    const d = Object.fromEntries(new FormData($("coForm")).entries());
    if (["nama", "hp", "alamat", "kota", "kodepos"].some((k) => !String(d[k] || "").trim())) {
      $("coErr").hidden = false;
      return;
    }
    const now = new Date();
    const orderId =
      "AE-" +
      String(now.getFullYear()).slice(2) +
      String(now.getMonth() + 1).padStart(2, "0") +
      String(now.getDate()).padStart(2, "0") +
      "-" +
      Math.random().toString(36).slice(2, 6).toUpperCase();
    const msg = [
      "Halo admin Alter Merch, saya mau pesan:",
      "",
      `No. Pesanan: ${orderId}`,
      ...cart.map((i) => {
        const p = byId(i.id);
        return `- ${i.qty}x ${p.name}${i.variant ? " (" + i.variant + ")" : ""} = ${rupiah(p.price * i.qty)}`;
      }),
      `Subtotal: ${rupiah(cartTotal())} (belum termasuk ongkir)`,
      "",
      `Nama: ${d.nama}`,
      `No. WA: ${d.hp}`,
      `Alamat: ${d.alamat}, ${d.kota} ${d.kodepos}`,
      d.catatan ? `Catatan: ${d.catatan}` : null,
    ]
      .filter((x) => x !== null)
      .join("\n");
    const wa = waLink(msg);
    step = "done";
    $("drawerTitle").textContent = "Pesanan dibuat";
    $("drawerBody").innerHTML = `<div class="cart-empty"><div class="big">✅</div>
      <p>Nomor pesanan <b>${orderId}</b></p>
      ${
        wa
          ? `<p class="muted">Kalau WhatsApp tidak terbuka otomatis, klik tombol di bawah.</p><a class="btn btn-wa" href="${esc(wa)}" target="_blank" rel="noopener">Buka WhatsApp</a>`
          : `<p class="muted">Nomor WhatsApp admin belum diatur. Salin detail pesanan ini dan kirim ke admin.</p>`
      }
      <textarea class="order-text" readonly rows="10">${esc(msg)}</textarea>
      <button class="btn btn-ghost btn-sm" id="copyOrder">Salin detail pesanan</button></div>`;
    $("drawerFoot").innerHTML = `<button class="btn btn-ghost block" data-dclose>Selesai</button>`;
    $("copyOrder").onclick = () => {
      if (navigator.clipboard) navigator.clipboard.writeText(msg).then(() => toast("Detail pesanan disalin"));
    };
    if (wa) window.open(wa, "_blank", "noopener");
    cart = [];
    localStorage.setItem(CART_KEY, "[]");
    updateBadges();
  }

  document.querySelectorAll("[data-open-cart]").forEach((b) => b.addEventListener("click", () => openDrawer("cart")));
  document.querySelectorAll("[data-open-wish]").forEach((b) => b.addEventListener("click", () => openDrawer("wish")));
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!modal.hidden) closeModal();
    else if (!drawer.hidden) closeDrawer();
  });
  renderCart();
  loadCounts();

  // ---------- Tempat belanja ----------
  const stores = [
    { key: "official", name: "Toko Resmi", desc: "Belanja langsung dari situs resmi Alter Ego." },
    { key: "tokopedia", name: "Tokopedia", desc: "Gratis ongkir & promo marketplace." },
    { key: "shopee", name: "Shopee", desc: "Voucher, cashback & Shopee Live." },
    { key: "instagram", name: "Instagram", desc: "Info drop terbaru & pengumuman pre-order." },
  ].filter((s) => cfg.links[s.key]);
  if ($("stores"))
    $("stores").innerHTML = stores
      .map((s) => `<a class="store" href="${esc(cfg.links[s.key])}" target="_blank" rel="noopener">
      <span class="store-name">${s.name}</span><p>${s.desc}</p><span class="go">Kunjungi →</span></a>`)
      .join("");
  if ($("footerLinks"))
    $("footerLinks").innerHTML = stores.map((s) => `<a href="${esc(cfg.links[s.key])}" target="_blank" rel="noopener">${s.name}</a>`).join("");

  // ---------- Lain-lain ----------
  if ($("year")) $("year").textContent = new Date().getFullYear();
  const nav = $("navLinks");
  $("navToggle").addEventListener("click", () => nav.classList.toggle("open"));
  nav.addEventListener("click", (e) => {
    if (e.target.tagName === "A") nav.classList.remove("open");
  });
})();
