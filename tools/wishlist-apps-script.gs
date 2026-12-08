/**
 * Alter Merch — pencatat wishlist & minat pembeli ke Google Sheet.
 * Tempel di Extensions > Apps Script pada Google Sheet, lalu Deploy sebagai Web App.
 * Panduan: tools/PANDUAN-WISHLIST.md
 */
const SHEET_LOG = "Log";        // semua aktivitas (add / remove / notify)
const SHEET_NOTIFY = "Kabari";  // daftar nomor WA yang minta dikabari

function sheet_(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(header);
    sh.setFrozenRows(1);
  }
  return sh;
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  const action = String(p.action || "").slice(0, 10);
  if (["add", "remove", "notify"].indexOf(action) < 0 || !p.product) return out_({ ok: false });
  const row = [new Date(), action, String(p.product).slice(0, 60), String(p.productName || "").slice(0, 120), String(p.cid || "").slice(0, 40)];
  sheet_(SHEET_LOG, ["Waktu", "Aksi", "ID Produk", "Nama Produk", "ID Pengunjung"]).appendRow(row);
  if (action === "notify" && p.wa) {
    sheet_(SHEET_NOTIFY, ["Waktu", "ID Produk", "Nama Produk", "No. WhatsApp", "ID Pengunjung"])
      .appendRow([new Date(), row[2], row[3], "'" + String(p.wa).replace(/[^0-9+]/g, "").slice(0, 20), row[4]]);
  }
  return out_({ ok: true });
}

// Mengembalikan jumlah peminat unik per produk: { counts: { "homura-tee": 12, ... } }
function doGet() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get("counts");
  if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
  const sh = sheet_(SHEET_LOG, ["Waktu", "Aksi", "ID Produk", "Nama Produk", "ID Pengunjung"]);
  const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues() : [];
  const state = {}; // "cid|produk" -> true/false
  rows.forEach(function (r) {
    const key = r[4] + "|" + r[2];
    if (r[1] === "add" || r[1] === "notify") state[key] = true;
    else if (r[1] === "remove") state[key] = false;
  });
  const counts = {};
  Object.keys(state).forEach(function (k) {
    if (!state[k]) return;
    const prod = k.split("|")[1];
    counts[prod] = (counts[prod] || 0) + 1;
  });
  const json = JSON.stringify({ counts: counts });
  cache.put("counts", json, 60); // cache 1 menit
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Opsional: jalankan manual untuk membuat tab "Rekap" berisi ranking peminat. */
function buatRekap() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName("Rekap") || ss.insertSheet("Rekap");
  sh.clear();
  const data = JSON.parse(doGet().getContent()).counts;
  const rows = Object.keys(data).map(function (k) { return [k, data[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
  sh.appendRow(["ID Produk", "Jumlah Peminat"]);
  if (rows.length) sh.getRange(2, 1, rows.length, 2).setValues(rows);
}
