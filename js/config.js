/* Pengaturan halaman voting.

   endpoint = alamat web app Apps Script milik VOTING, yang berakhiran /exec.
   Ini PUNYA SENDIRI, bukan punya halaman daftar hadir. Spreadsheet-nya juga
   terpisah, jadi data absen dan data voting tidak pernah ketemu.

   Cara dapat alamatnya ada di apps-script/Code.gs, bagian paling atas.
   Selama masih kosong, halaman ini sengaja menolak mengirim dan memberi tahu
   pemakainya, jadi tidak ada suara yang hilang diam-diam.

   Alamat spreadsheet-nya SENGAJA tidak ditulis di sini. Script-nya nempel di
   spreadsheet, jadi file ini tidak memberi jalan siapa pun untuk membukanya. */
window.POLL_CONFIG = {
  endpoint: 'https://script.google.com/macros/s/AKfycbxxsldDwvwQ4_MkwpMxIUHBtoyBYSJv9g65KjXGM16MsEQtRe2cKA8uOt3nfMAtoctJ/exec',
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
