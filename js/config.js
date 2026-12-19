/* Pengaturan halaman voting.
   endpoint = alamat web app Apps Script (yang berakhiran /exec).
   Alamat spreadsheet-nya SENGAJA tidak ditulis di sini. Script-nya nempel di
   spreadsheet, jadi file ini tidak memberi jalan siapa pun untuk membukanya.
   Hasil voting masuk ke tab tersendiri, namanya ada di `sheet` di bawah. */
window.POLL_CONFIG = {
  endpoint: 'https://script.google.com/macros/s/AKfycbyif1pAxPMAkbvZQ6YRtVgsZ_62zilNti7gjDmsxN7cxv1Up8HDLjjOaRVfwxRpN9I/exec',
  sheet: 'Polling Belajar Docking',
  poll: 'belajar-docking-2026',

  options: [
    { id: 'gas',   emo: '\u{1F680}', label: 'GAS, aku ikut',
      note: 'Catat aku, tinggal kasih tahu tanggalnya' },
    { id: 'minat', emo: '\u{1F440}', label: 'Minat, tapi lihat tanggalnya dulu',
      note: 'Tertarik, tinggal cocok-cocokin jadwal' },
    { id: 'nanti', emo: '\u{1F91D}', label: 'Belum bisa, lain kali ya',
      note: 'Lagi padat, tapi tetap mau dikabarin' }
  ],

  windows: [
    { id: 'des-akhir',  label: 'Akhir Desember 2026' },
    { id: 'jan-awal',   label: 'Awal Januari 2027' },
    { id: 'jan-tengah', label: 'Pertengahan Januari 2027' },
    { id: 'jan-akhir',  label: 'Akhir Januari 2027' },
    { id: 'feb',        label: 'Februari 2027' },
    { id: 'bebas',      label: 'Bebas, ikut jadwal kamu' }
  ],

  // kalimat yang muncul di layar hasil, per pilihan
  thanks: {
    gas:   'Sip, kamu masuk daftar!',
    minat: 'Oke, dicatat ya.',
    nanti: 'Nggak apa-apa, makasih sudah mampir.'
  }
};
