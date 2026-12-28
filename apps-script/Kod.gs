/**
 * LUGHATI TINGKATAN 1 - pelayan data dalam Google Sheet.
 * 1) Dalam Google Sheet baharu: Extensions > Apps Script, tampal fail ini.
 * 2) Jalankan fungsi "sediakan" sekali. Kod kelas dan PIN guru akan muncul dalam helaian "Tetapan".
 * 3) Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Salin pautan /exec.
 */
var H = {
  Tetapan: ['Perkara', 'Nilai'],
  Murid: ['ID', 'Nama', 'Kelas', 'PIN (disulitkan)', 'Daftar'],
  Markah: ['Kod rekod', 'ID', 'Unit', 'Betul', 'Jumlah', 'Perkataan salah', 'Masa', 'Jenis'],
  Kosa: ['Unit (1-10)', 'Arab', 'Maksud'],
  Video: ['Unit (1-10)', 'Pautan YouTube (menggantikan cerita terbina)']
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
    t.appendRow(['Senarai kelas (asingkan dengan koma)', '']);
  }
}

function rawak(n) { return Utilities.getUuid().replace(/-/g, '').slice(0, n).toUpperCase(); }
function helaian(n) {
  return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SS')).getSheetByName(n);
}
function baris(n) { return helaian(n).getDataRange().getValues().slice(1); }
function tetapan(i) { return String(helaian('Tetapan').getRange(i + 2, 2).getValue()).trim(); }
function teks(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^[=+\-@']+/, '').slice(0, n); }
function senaraiKelas() { return tetapan(2).split(',').map(function (x) { return teks(x, 30).toUpperCase(); }).filter(String); }
function hash(s) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)); }
function balas(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Hadkan cubaan kod atau PIN yang salah. */
function semakCubaan(kunci, betul) {
  var c = CacheService.getScriptCache(), k = 'cuba:' + hash(kunci), n = Number(c.get(k) || 0);
  if (n >= 8) throw new Error('Terlalu banyak cubaan. Cuba lagi selepas 10 minit.');
  if (!betul) c.put(k, String(n + 1), 600);
  return betul;
}

/** Kelas, video dan perkataan tambahan guru: boleh dibaca oleh aplikasi. */
function doGet() {
  try {
    var video = {};
    baris('Video').forEach(function (r) { var m = String(r[1]).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/); if (r[0] >= 1 && r[0] <= 10 && m) video[r[0]] = m[1]; });
    return balas({ ok: true, kelas: senaraiKelas(), video: video, kosa: baris('Kosa').filter(function (r) { return r[0] >= 1 && r[0] <= 10 && r[1] && r[2]; })
      .map(function (r) { return [Number(r[0]), teks(r[1], 60), teks(r[2], 80)]; }).slice(0, 1000) });
  } catch (e) { return balas({ ok: false, ralat: 'Pelayan belum disediakan.' }); }
}

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents), f = { masuk: masuk, markah: markah, skor: skor, guru: guru }[d.aksi];
    if (!f) throw new Error('Permintaan tidak dikenali.');
    var o = f(d); o.ok = true; return balas(o);
  } catch (x) { return balas({ ok: false, ralat: x.message }); }
}

function masuk(d) {
  var nama = teks(d.nama, 80).toUpperCase(), kelas = teks(d.kelas, 30).toUpperCase(), pin = String(d.pin || '');
  if (nama.length < 3 || !kelas || !/^\d{4}$/.test(pin)) throw new Error('Isi nama penuh, kelas dan PIN 4 angka.');
  var K = senaraiKelas(); if (K.length && K.indexOf(kelas) < 0) throw new Error('Pilih kelas daripada senarai.');
  if (!semakCubaan('kod:' + nama, teks(d.kod, 20).toUpperCase() === tetapan(0).toUpperCase())) throw new Error('Kod kelas tidak betul. Tanya guru anda.');
  var kunci = LockService.getScriptLock(); kunci.waitLock(20000);
  try {
    var s = helaian('Murid'), semua = baris('Murid'), i;
    for (i = 0; i < semua.length; i++) if (semua[i][1] === nama && semua[i][2] === kelas) break;
    if (i < semua.length) {
      var m = semua[i];
      if (!m[3]) s.getRange(i + 2, 4).setValue(hash(m[0] + pin)); // guru telah mengosongkan PIN: tetapkan yang baharu
      else if (!semakCubaan('pin:' + m[0], m[3] === hash(m[0] + pin))) throw new Error('PIN tidak betul untuk nama ini.');
      return { id: m[0], nama: nama, kelas: kelas, terbaik: terbaik(m[0], 0), kalam: terbaik(m[0], 1) };
    }
    var id = Utilities.getUuid();
    s.appendRow([id, nama, kelas, hash(id + pin), new Date()]);
    return { id: id, nama: nama, kelas: kelas, terbaik: {}, kalam: {} };
  } finally { kunci.releaseLock(); }
}

function adaKalam(r) { return String(r[7]).indexOf('kalam') === 0; }
function terbaik(id, kalam) {
  var t = {};
  baris('Markah').forEach(function (r) { if (r[1] === id && adaKalam(r) === !!kalam) t[r[2]] = Math.max(t[r[2]] || 0, Math.round(r[3] / r[4] * 100)); });
  return t;
}

function markah(d) {
  if (!baris('Murid').some(function (r) { return r[0] === d.id; })) throw new Error('Sila log masuk semula.');
  var kunci = LockService.getScriptLock(); kunci.waitLock(20000);
  try {
    var s = helaian('Markah'), ada = {}, baru = [];
    baris('Markah').forEach(function (r) { ada[r[0]] = 1; });
    (Array.isArray(d.rekod) ? d.rekod : []).slice(0, 50).forEach(function (r) {
      var k = teks(r.kod, 40), u = Number(r.unit), b = Number(r.betul), j = Number(r.jumlah), masa = new Date(r.masa),
        jenis = { 'kalam': 'kalam', 'kalam-rakan': 'kalam-rakan' }[r.jenis] || 'kuiz', penuh = jenis === 'kuiz' ? 10 : 18, had = jenis === 'kalam-rakan' ? 12 : penuh;
      if (!k || ada[k] || u % 1 || b % 1 || !(u >= 1 && u <= 10) || j !== penuh || !(b >= 0 && b <= had)) return;
      ada[k] = 1;
      baru.push([k, d.id, u, b, j, (Array.isArray(r.salah) ? r.salah : []).slice(0, 10).map(function (x) { return teks(x, 60); }).join('; '), isNaN(masa) ? new Date() : masa, jenis]);
    });
    if (baru.length) s.getRange(s.getLastRow() + 1, 1, baru.length, 8).setValues(baru);
    return { simpan: baru.length };
  } finally { kunci.releaseLock(); }
}

/** Papan skor: 10 teratas dalam kelas murid sendiri, dan purata setiap kelas. Mata = markah terbaik kuiz + kalam. */
function skor(d) {
  var m = {}, saya = null;
  baris('Murid').forEach(function (r) { m[r[0]] = { id: r[0], nama: String(r[1]).split(' ').slice(0, 2).join(' '), kelas: r[2], t: {} }; });
  saya = m[d.id]; if (!saya) throw new Error('Sila log masuk semula.');
  baris('Markah').forEach(function (r) { var x = m[r[1]]; if (!x) return; var k = (adaKalam(r) ? 'b' : 'a') + r[2]; x.t[k] = Math.max(x.t[k] || 0, Math.round(r[3] / r[4] * 100)); });
  var semua = Object.keys(m).map(function (k) { var x = m[k]; x.mata = Object.keys(x.t).reduce(function (a, b) { return a + x.t[b]; }, 0); return x; });
  var K = {}; semua.forEach(function (x) { var k = K[x.kelas] = K[x.kelas] || { kelas: x.kelas, jum: 0, murid: 0 }; k.jum += x.mata; k.murid++; });
  var L = semua.filter(function (x) { return x.kelas === saya.kelas; }).sort(function (a, b) { return b.mata - a.mata || (a.nama < b.nama ? -1 : 1); });
  return { saya: { tempat: L.filter(function (x) { return x.mata > saya.mata; }).length + 1, mata: saya.mata, murid: L.length },
    murid: L.slice(0, 10).map(function (x) { return { nama: x.nama, mata: x.mata, saya: x === saya }; }),
    kelas: Object.keys(K).map(function (k) { return { kelas: k, murid: K[k].murid, purata: Math.round(K[k].jum / K[k].murid) }; }).sort(function (a, b) { return b.purata - a.purata; }) };
}

function guru(d) {
  if (!semakCubaan('guru', teks(d.pin, 30).toUpperCase() === tetapan(1).toUpperCase())) throw new Error('PIN guru tidak betul.');
  var m = {}, salah = {};
  baris('Murid').forEach(function (r) { m[r[0]] = { nama: r[1], kelas: r[2], unit: {}, kalam: {}, cuba: 0, akhir: '' }; });
  baris('Markah').forEach(function (r) {
    var x = m[r[1]]; if (!x) return;
    var y = adaKalam(r) ? x.kalam : x.unit; y[r[2]] = Math.max(y[r[2]] || 0, Math.round(r[3] / r[4] * 100)); x.cuba++;
    var t = new Date(r[6]).toISOString(); if (t > x.akhir) x.akhir = t;
    String(r[5]).split('; ').forEach(function (w) { if (w) salah[w] = (salah[w] || 0) + 1; });
  });
  return { murid: Object.keys(m).map(function (k) { return m[k]; }),
    salah: Object.keys(salah).map(function (w) { return [w, salah[w]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 10) };
}
