/**
 * LUGHATI TINGKATAN 1 - pelayan data dalam Google Sheet.
 * 1) Dalam Google Sheet baharu: Extensions > Apps Script, tampal fail ini.
 * 2) Jalankan fungsi "sediakan" sekali. Kod kelas dan PIN guru akan muncul dalam helaian "Tetapan".
 * 3) Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Salin pautan /exec.
 */
var H = {
  Tetapan: ['Perkara', 'Nilai'],
  Murid: ['ID', 'Nama', 'Kelas', 'PIN (disulitkan)', 'Daftar'],
  Markah: ['Kod rekod', 'ID', 'Unit', 'Betul', 'Jumlah', 'Perkataan salah', 'Masa'],
  Kosa: ['Unit (1-10)', 'Arab', 'Maksud']
};

function sediakan() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  PropertiesService.getScriptProperties().setProperty('SS', ss.getId());
  Object.keys(H).forEach(function (n) {
    var s = ss.getSheetByName(n) || ss.insertSheet(n);
    if (!s.getLastRow()) { s.appendRow(H[n]); s.setFrozenRows(1); }
  });
  ss.getSheetByName('Murid').getRange('B:D').setNumberFormat('@');
  var t = ss.getSheetByName('Tetapan');
  t.getRange('B:B').setNumberFormat('@');
  if (t.getLastRow() < 2) {
    t.appendRow(['Kod kelas (beri kepada murid)', rawak(6)]);
    t.appendRow(['PIN guru (rahsia)', rawak(8)]);
  }
}

function rawak(n) { return Utilities.getUuid().replace(/-/g, '').slice(0, n).toUpperCase(); }
function helaian(n) {
  return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SS')).getSheetByName(n);
}
function baris(n) { return helaian(n).getDataRange().getValues().slice(1); }
function tetapan(i) { return String(helaian('Tetapan').getRange(i + 2, 2).getValue()).trim(); }
function teks(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^[=+\-@']+/, '').slice(0, n); }
function hash(s) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }
function balas(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Hadkan cubaan kod atau PIN yang salah. */
function semakCubaan(kunci, betul) {
  var c = CacheService.getScriptCache(), k = 'cuba:' + hash(kunci), n = Number(c.get(k) || 0);
  if (n >= 8) throw new Error('Terlalu banyak cubaan. Cuba lagi selepas 10 minit.');
  if (!betul) c.put(k, String(n + 1), 600);
  return betul;
}

/** Perkataan tambahan guru: boleh dibaca oleh aplikasi. */
function doGet() {
  try {
    return balas({ ok: true, kosa: baris('Kosa').filter(function (r) { return r[0] >= 1 && r[0] <= 10 && r[1] && r[2]; })
      .map(function (r) { return [Number(r[0]), teks(r[1], 60), teks(r[2], 80)]; }).slice(0, 1000) });
  } catch (e) { return balas({ ok: false, ralat: 'Pelayan belum disediakan.' }); }
}

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents), f = { masuk: masuk, markah: markah, guru: guru }[d.aksi];
    if (!f) throw new Error('Permintaan tidak dikenali.');
    var o = f(d); o.ok = true; return balas(o);
  } catch (x) { return balas({ ok: false, ralat: x.message }); }
}

function masuk(d) {
  var nama = teks(d.nama, 80).toUpperCase(), kelas = teks(d.kelas, 30).toUpperCase(), pin = String(d.pin || '');
  if (nama.length < 3 || !kelas || !/^\d{4}$/.test(pin)) throw new Error('Isi nama penuh, kelas dan PIN 4 angka.');
  if (!semakCubaan('kod:' + nama, teks(d.kod, 20).toUpperCase() === tetapan(0).toUpperCase())) throw new Error('Kod kelas tidak betul. Tanya guru anda.');
  var kunci = LockService.getScriptLock(); kunci.waitLock(20000);
  try {
    var s = helaian('Murid'), semua = baris('Murid'), i;
    for (i = 0; i < semua.length; i++) if (semua[i][1] === nama && semua[i][2] === kelas) break;
    if (i < semua.length) {
      var m = semua[i];
      if (!m[3]) s.getRange(i + 2, 4).setValue(hash(m[0] + pin)); // guru telah mengosongkan PIN: tetapkan yang baharu
      else if (!semakCubaan('pin:' + m[0], m[3] === hash(m[0] + pin))) throw new Error('PIN tidak betul untuk nama ini.');
      return { id: m[0], nama: nama, kelas: kelas, terbaik: terbaik(m[0]) };
    }
    var id = Utilities.getUuid();
    s.appendRow([id, nama, kelas, hash(id + pin), new Date()]);
    return { id: id, nama: nama, kelas: kelas, terbaik: {} };
  } finally { kunci.releaseLock(); }
}

function terbaik(id) {
  var t = {};
  baris('Markah').forEach(function (r) { if (r[1] === id) t[r[2]] = Math.max(t[r[2]] || 0, Math.round(r[3] / r[4] * 100)); });
  return t;
}

function markah(d) {
  if (!baris('Murid').some(function (r) { return r[0] === d.id; })) throw new Error('Sila log masuk semula.');
  var kunci = LockService.getScriptLock(); kunci.waitLock(20000);
  try {
    var s = helaian('Markah'), ada = {}, baru = [];
    baris('Markah').forEach(function (r) { ada[r[0]] = 1; });
    (Array.isArray(d.rekod) ? d.rekod : []).slice(0, 50).forEach(function (r) {
      var k = teks(r.kod, 40), u = Number(r.unit), b = Number(r.betul), j = Number(r.jumlah), masa = new Date(r.masa);
      if (!k || ada[k] || u % 1 || b % 1 || !(u >= 1 && u <= 10) || j !== 10 || !(b >= 0 && b <= j)) return;
      ada[k] = 1;
      baru.push([k, d.id, u, b, j, (Array.isArray(r.salah) ? r.salah : []).slice(0, 10).map(function (x) { return teks(x, 60); }).join('; '), isNaN(masa) ? new Date() : masa]);
    });
    if (baru.length) s.getRange(s.getLastRow() + 1, 1, baru.length, 7).setValues(baru);
    return { simpan: baru.length };
  } finally { kunci.releaseLock(); }
}

function guru(d) {
  if (!semakCubaan('guru', teks(d.pin, 30).toUpperCase() === tetapan(1).toUpperCase())) throw new Error('PIN guru tidak betul.');
  var m = {}, salah = {};
  baris('Murid').forEach(function (r) { m[r[0]] = { nama: r[1], kelas: r[2], unit: {}, cuba: 0, akhir: '' }; });
  baris('Markah').forEach(function (r) {
    var x = m[r[1]]; if (!x) return;
    x.unit[r[2]] = Math.max(x.unit[r[2]] || 0, Math.round(r[3] / r[4] * 100)); x.cuba++;
    var t = new Date(r[6]).toISOString(); if (t > x.akhir) x.akhir = t;
    String(r[5]).split('; ').forEach(function (w) { if (w) salah[w] = (salah[w] || 0) + 1; });
  });
  return { murid: Object.keys(m).map(function (k) { return m[k]; }),
    salah: Object.keys(salah).map(function (w) { return [w, salah[w]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 10) };
}
