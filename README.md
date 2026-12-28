# Lughati Tingkatan 1

Aplikasi Bahasa Arab Tingkatan 1, Maahad Sains Tok Guru.

- `data.js`: kandungan 10 unit. `config.js`: pautan Google Apps Script. `sw.js`: tukar `VERSI` setiap kali aplikasi dikemas kini.
- `apps-script/Kod.gs`: pelayan data. Tampal dalam Google Sheet, jalankan `sediakan`, kemudian deploy sebagai Web app.
- Jangan simpan nama, markah atau PIN murid dalam repositori ini. Semuanya berada dalam Google Sheet guru.

Tajuk unit merujuk buku teks Al-Lughah Al-Arabiah Al-Muasirah Tingkatan 1 (2027). Fon: Plus Jakarta Sans dan Noto Naskh Arabic (OFL).

Cerita: `cerita.js` (teks dan soalan), `adegan.js` (lukisan SVG), `suara/` (narasi MP3 dalam bentuk base64, satu fail setiap unit). Narasi ialah suara sintetik Supertonic 3 (lelaki, `sid` 6), model berlesen OpenRAIL-M.
Permainan Kembara Kalam menggunakan pengecaman suara pelayar (ar-SA); tiada audio murid disimpan oleh aplikasi ini.
