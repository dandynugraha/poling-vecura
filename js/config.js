/* Pengaturan halaman voting.
   endpoint = alamat web app Apps Script (yang berakhiran /exec).
   Alamat spreadsheet-nya SENGAJA tidak ditulis di sini. Script-nya nempel di
   spreadsheet, jadi file ini tidak memberi jalan siapa pun untuk membukanya.
   Hasil voting masuk ke tab tersendiri, namanya ada di `sheet` di bawah. */
window.POLL_CONFIG = {
  endpoint: 'https://script.google.com/macros/s/AKfycbyif1pAxPMAkbvZQ6YRtVgsZ_62zilNti7gjDmsxN7cxv1Up8HDLjjOaRVfwxRpN9I/exec',
  sheet: 'Polling Belajar Docking',
  poll: 'belajar-docking-2026',

  // Stikernya dari set resmi VCF26. Tidak memakai emoji.
  options: [
    { id: 'gas',   pic: 'assets/go.png',   label: 'Gas, aku ikut',
      note: 'Catat aku, tinggal kasih tahu tanggalnya' },
    { id: 'minat', pic: 'assets/look.png', label: 'Minat, tapi lihat tanggalnya dulu',
      note: 'Tertarik, tinggal cocok-cocokin jadwal' },
    { id: 'nanti', pic: 'assets/calm.png', label: 'Belum bisa, lain kali ya',
      note: 'Lagi padat, tapi tetap mau dikabarin' }
  ],

  // kalimat yang muncul di layar hasil, per pilihan
  thanks: {
    gas:   'Sip, kamu masuk daftar!',
    minat: 'Oke, dicatat ya.',
    nanti: 'Nggak apa-apa, makasih sudah mampir.'
  },

  // batas tanggal yang boleh diusulkan
  dateFrom: 0,     // mulai hari ini
  dateDays: 180    // sampai 180 hari ke depan
};
