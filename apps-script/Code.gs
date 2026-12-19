/**
 * Vecura Campus Friends 2026: satu script untuk dua halaman.
 *
 *   1. Daftar hadir  -> tiap event punya tab sendiri
 *   2. Voting        -> tab "Polling Belajar Docking", anonim
 *
 * File ini menggantikan isi Apps Script yang lama. Halaman absen yang sudah
 * jalan TIDAK berubah perilakunya, cuma ketambahan jalur baru untuk voting.
 *
 * CARA PASANG (sekali saja, sekitar 2 menit)
 *  1. Buka spreadsheet kamu di Google Sheets.
 *  2. Ekstensi -> Apps Script. Hapus semua isinya, tempel file ini.
 *  3. Simpan.
 *  4. Deploy -> Kelola deployment -> ikon pensil -> Versi: Versi baru -> Deploy.
 *     Alamat /exec-nya tetap sama, jadi tidak ada yang perlu diganti di web.
 *
 * Script ini NEMPEL di spreadsheet, jadi alamat spreadsheet-nya tidak pernah
 * muncul di kode yang di-upload ke GitHub.
 *
 * Soal voting: tidak ada nama, email, atau nomor yang diminta maupun disimpan.
 * Yang masuk cuma pilihan, usulan waktu, jenis perangkat, dan satu kode acak
 * yang dibuat di HP pemilih. Kode itu gunanya supaya satu orang tidak kehitung
 * dua kali dan masih bisa mengubah jawabannya.
 */

var FALLBACK_SHEET = 'Attendance';
var POLL_SHEET = 'Polling Belajar Docking';

var HEADERS = [
  'Timestamp', 'Event', 'Event date', 'Format', 'Full name', 'Email', 'WhatsApp',
  'Institution', 'Faculty / Program', 'Level', 'Year', 'Vecura account',
  'Referral used', 'Referral code', 'Docking familiarity (1-5)',
  'Confidence after (1-5)', 'Wants to try first', 'Feedback',
  'Consent to report', 'Consent photo', 'Time to fill (s)', 'Device'
];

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
    } else if (p.payload) {
      out = save_(JSON.parse(p.payload));
    } else {
      out = { ok: false, error: 'no payload' };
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
    var body = JSON.parse(e.postData.contents);
    out = body && body.poll ? savePoll_(body) : save_(body);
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

function headedSheet_(ss, name, headers, widths) {
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.getRange(1, 1, 1, headers.length).setFontWeight('bold')
      .setBackground('#ECFFF7').setFontColor('#073F4C');
    sh.setFrozenRows(1);
    for (var c in widths) if (widths.hasOwnProperty(c)) sh.setColumnWidth(+c, widths[c]);
  }
  return sh;
}

/* ======================= 1. daftar hadir ======================= */

function tabName_(d) { return clean_(d.sheet || d.event, FALLBACK_SHEET); }

function sheetFor_(ss, name) {
  return headedSheet_(ss, name, HEADERS,
    { 1: 150, 2: 240, 5: 190, 6: 230, 9: 220, 18: 320 });
}

function save_(d) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var name = tabName_(d);
    var sh = sheetFor_(ss, name);

    // Satu orang mengisi sekali per event. Tiap event punya tab sendiri, jadi
    // cukup lihat kolom email di tab ini saja.
    var email = String(d.email || '').toLowerCase().trim();
    if (email) {
      var last = sh.getLastRow();
      if (last > 1) {
        var vals = sh.getRange(2, 6, last - 1, 1).getValues();   // kolom F = Email
        for (var i = 0; i < vals.length; i++) {
          if (String(vals[i][0]).toLowerCase().trim() === email) {
            return { ok: true, duplicate: true, sheet: name };
          }
        }
      }
    }

    sh.appendRow([
      new Date(), d.event || '', d.eventDate || '', d.format || '', d.name || '', email,
      d.phone ? "'" + d.phone : '', d.institution || '', d.program || '', d.level || '',
      d.year || '', d.account || '', d.referralUsed || '', d.referralCode || '',
      d.familiarity || '', d.confidence || '', d.interest || '', d.feedback || '',
      d.consentData || '', d.consentPhoto || '', d.durationSec || '', d.device || ''
    ]);
    return { ok: true, row: sh.getLastRow(), sheet: name };
  } finally {
    lock.releaseLock();
  }
}

/* ============================ 2. voting ============================ */

function pollSheet_(ss, name) {
  return headedSheet_(ss, name, POLL_HEADERS,
    { 1: 150, 2: 110, 3: 280, 4: 130, 5: 210, 6: 170, 7: 170, 8: 190 });
}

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
