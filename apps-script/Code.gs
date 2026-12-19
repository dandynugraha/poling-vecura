/**
 * Vecura Campus Friends 2026: endpoint voting "mau belajar docking bareng Dandy?".
 *
 * Script ini BERDIRI SENDIRI. Dia nempel di spreadsheet voting yang baru,
 * terpisah dari spreadsheet daftar hadir, dan tidak ada hubungannya sama sekali
 * dengan script absen. Dua-duanya punya alamat /exec sendiri-sendiri.
 *
 * CARA PASANG (sekali saja, sekitar 3 menit)
 *  1. Buka sheets.new, bikin spreadsheet BARU. Kasih nama bebas,
 *     misalnya "Voting Belajar Docking VCF26".
 *  2. Di spreadsheet itu: Ekstensi -> Apps Script. Hapus semua isinya,
 *     tempel file ini, lalu simpan.
 *  3. Deploy -> Deployment baru -> ikon gerigi -> Aplikasi web.
 *       Jalankan sebagai : Saya
 *       Siapa yang punya akses : Siapa saja
 *     Deploy -> Beri otorisasi -> izinkan.
 *  4. Salin URL Aplikasi web-nya (yang berakhiran /exec), lalu tempel ke
 *     js/config.js di bagian `endpoint`.
 *
 * KALAU FILE INI DIUBAH LAGI: Deploy -> Kelola deployment -> ikon pensil ->
 * Versi: Versi baru -> Deploy. Alamat /exec-nya tidak berubah.
 *
 * Tabnya dibuat otomatis waktu ada orang voting pertama kali, lengkap dengan
 * judul kolomnya. Tidak perlu disiapkan manual.
 *
 * SOAL ANONIM
 * Tidak ada nama, email, atau nomor yang diminta maupun disimpan. Yang masuk
 * cuma pilihan, tanggal usulan, jenis perangkat, dan satu kode acak yang dibuat
 * di HP pemilih sendiri. Kode itu gunanya dua: satu orang tidak kehitung dua
 * kali, dan dia masih bisa mengubah jawabannya. Kode itu bukan identitas, dan
 * hilang kalau dia menghapus data situs di HP-nya.
 */

var POLL_SHEET = 'Polling Belajar Docking';

var POLL_HEADERS = [
  'Waktu', 'Pilihan', 'Jawaban', 'Tanggal usulan', 'Tanggal (tertulis)',
  'Perangkat', 'ID anonim', 'Poll'
];

/* ============================ pintu masuk ============================ */

function doGet(e) {
  var p = e && e.parameter ? e.parameter : {};
  var out;
  try {
    if (p.action === 'stats') {
      out = pollStats_(p.sheet || POLL_SHEET, p.poll || '');
    } else if (p.action === 'poll') {
      out = savePoll_(JSON.parse(p.pollPayload || p.payload || '{}'));
    } else {
      out = { ok: false, error: 'aksi tidak dikenal' };
    }
  } catch (err) {
    out = { ok: false, error: String(err) };
  }
  var json = JSON.stringify(out);
  if (p.callback) {
    return ContentService.createTextOutput(p.callback + '(' + json + ')')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var out;
  try {
    out = savePoll_(JSON.parse(e.postData.contents));
  } catch (err) {
    out = { ok: false, error: String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/* ============================ alat bantu ============================ */

/** Google melarang : \ / ? * [ ] di nama tab, dan membatasinya 100 karakter. */
function clean_(raw, fallback) {
  raw = String(raw || '').replace(/[:\\\/\?\*\[\]]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!raw) raw = fallback;
  return raw.length > 90 ? raw.substring(0, 90).trim() : raw;
}

/** Ambil tabnya, bikin dulu kalau belum ada, sekalian rapikan judul kolomnya. */
function pollSheet_(ss, name) {
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(POLL_HEADERS);
    sh.getRange(1, 1, 1, POLL_HEADERS.length).setFontWeight('bold')
      .setBackground('#ECFFF7').setFontColor('#073F4C');
    sh.setFrozenRows(1);
    var w = { 1: 150, 2: 110, 3: 280, 4: 130, 5: 210, 6: 170, 7: 170, 8: 190 };
    for (var c in w) if (w.hasOwnProperty(c)) sh.setColumnWidth(+c, w[c]);
  }
  return sh;
}

/* ============================ simpan suara ============================ */

function savePoll_(d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var name = clean_(d.sheet, POLL_SHEET);
    var sh = pollSheet_(ss, name);
    var poll = String(d.poll || '');
    var id = String(d.voterId || '').trim();

    var row = [
      new Date(), d.vote || '', d.voteLabel || '', d.date || '', d.dateLabel || '',
      d.device || '', id, poll
    ];

    // Sudah pernah voting dari perangkat yang sama? Timpa barisnya, jangan
    // tambah baris baru, supaya hitungannya tetap jujur.
    var updated = false;
    var last = sh.getLastRow();
    if (id && last > 1) {
      var keys = sh.getRange(2, 7, last - 1, 2).getValues();   // kolom G dan H
      for (var i = 0; i < keys.length; i++) {
        if (String(keys[i][0]).trim() === id && String(keys[i][1]) === poll) {
          sh.getRange(i + 2, 1, 1, POLL_HEADERS.length).setValues([row]);
          updated = true;
          break;
        }
      }
    }
    if (!updated) {
      sh.appendRow(row);
      sh.getRange(sh.getLastRow(), 4).setNumberFormat('@');
    }

    return { ok: true, updated: updated, sheet: name, stats: tally_(sh, poll) };
  } finally {
    lock.releaseLock();
  }
}

function pollStats_(sheetName, poll) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(clean_(sheetName, POLL_SHEET));
  if (!sh) return { ok: true, stats: { total: 0, votes: {}, dates: {} } };
  return { ok: true, stats: tally_(sh, String(poll || '')) };
}

/** Hitung suara dan tanggal usulan. Tidak mengembalikan apa pun selain angka. */
function tally_(sh, poll) {
  var last = sh.getLastRow();
  var out = { total: 0, votes: {}, dates: {}, topDate: '', topDateCount: 0 };
  if (last < 2) return out;

  var vals = sh.getRange(2, 1, last - 1, POLL_HEADERS.length).getValues();
  for (var i = 0; i < vals.length; i++) {
    var r = vals[i];
    if (poll && String(r[7]) !== poll) continue;
    var v = String(r[1] || '').trim();
    if (!v) continue;
    out.total++;
    out.votes[v] = (out.votes[v] || 0) + 1;
    var day = dateKey_(r[3]);
    if (day) out.dates[day] = (out.dates[day] || 0) + 1;
  }

  // yang paling banyak diusulkan; kalau seri, yang paling awal tanggalnya
  for (var k in out.dates) if (out.dates.hasOwnProperty(k)) {
    var n = out.dates[k];
    if (n > out.topDateCount || (n === out.topDateCount && out.topDate && k < out.topDate)) {
      out.topDateCount = n;
      out.topDate = k;
    }
  }
  return out;
}

/** Sel tanggal bisa terbaca sebagai teks "2027-01-10" atau sebagai Date,
    tergantung bagaimana Sheets menafsirkannya. Keduanya dijadikan satu bentuk. */
function dateKey_(cell) {
  if (cell instanceof Date) {
    return cell.getFullYear() + '-' +
      ('0' + (cell.getMonth() + 1)).slice(-2) + '-' + ('0' + cell.getDate()).slice(-2);
  }
  var s = String(cell || '').trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
}
