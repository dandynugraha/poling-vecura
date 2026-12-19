# Voting: mau belajar docking bareng Dandy?

Satu halaman voting anonim buat dibagikan lewat Instagram. Dibuat untuk layar
HP dulu (iPhone dan Android), tapi tetap rapi di laptop. Hasilnya masuk ke
spreadsheet yang sama dengan halaman daftar hadir, tapi di tab sendiri.

**Buka di:** https://dandynugraha.github.io/poling-vecura/

## Cara kerjanya

1. Orang buka link, pilih satu dari tiga jawaban. Begitu dipilih, musiknya masuk
   pelan-pelan, lalu mengulang terus dengan sambungan yang halus.
2. Lanjut ke satu kolom tanggal: isi tanggal yang paling pas buat dia.
3. Kirim, lalu langsung kelihatan hasil sementara semua orang dalam bentuk bar,
   plus tanggal yang paling banyak diusulkan.

Tidak memakai emoji sama sekali. Semua gambarnya stiker Vecura dari set yang
sama dengan halaman daftar hadir, dan ikon suaranya digambar sendiri.

## Soal anonim

Tidak ada nama, email, atau nomor yang diminta maupun disimpan. Yang masuk ke
spreadsheet cuma:

| Kolom | Isinya |
|---|---|
| Waktu | kapan dia voting |
| Pilihan, Jawaban | gas / minat / nanti |
| Tanggal usulan | tanggal pilihannya, bentuk 2027-01-10 |
| Tanggal (tertulis) | tanggal yang sama, ditulis lengkap |
| Perangkat | "HP / iOS", "Laptop / Windows", segitu saja |
| ID anonim | kode acak yang dibuat di HP dia sendiri |
| Poll | nama polingnya, buat jaga-jaga kalau nanti bikin poling lain |

Kode anonim itu bukan identitas. Gunanya cuma dua: satu orang tidak kehitung
dua kali, dan dia masih bisa mengubah jawabannya. Kalau dia hapus data situs di
HP-nya, kodenya hilang dan dia jadi orang baru.

## Yang harus dilakukan sekali di Google Sheets

Voting ini punya **spreadsheet dan Apps Script sendiri**, terpisah dari halaman
daftar hadir. Dua-duanya tidak saling kenal, jadi data absen tidak akan pernah
tercampur dengan data voting.

1. Buka `sheets.new`, bikin spreadsheet **baru**. Kasih nama bebas,
   misalnya "Voting Belajar Docking VCF26".
2. Di spreadsheet itu: **Ekstensi -> Apps Script**. Hapus semua isinya,
   tempel `apps-script/Code.gs` dari repo ini, lalu simpan.
3. **Deploy -> Deployment baru -> ikon gerigi -> Aplikasi web**
   - Jalankan sebagai: **Saya**
   - Siapa yang punya akses: **Siapa saja**

   Deploy, lalu beri otorisasi.
4. Salin URL yang berakhiran `/exec`, tempel ke `js/config.js` di bagian
   `endpoint`.

Tab "Polling Belajar Docking" dibuat otomatis waktu ada orang voting pertama
kali, lengkap dengan judul kolomnya. Tidak perlu disiapkan manual.

Selama `endpoint` masih kosong, halaman votingnya sengaja menolak mengirim dan
memberi tahu pemakainya, jadi tidak ada suara yang hilang diam-diam.

## Alamat spreadsheet

Sengaja tidak ada di mana pun dalam repo ini. Scriptnya nempel di spreadsheet,
jadi orang yang buka kode ini di GitHub tetap tidak bisa membuka datanya.

## Mengubah isinya

Hampir semua yang perlu diubah ada di `js/config.js`: tiga pilihan jawaban
beserta stikernya, batas tanggal yang boleh dipilih, dan nama tab tujuannya.
Judul pertanyaannya ada di `index.html`. Tidak perlu menyentuh file lain.

## Musiknya

`assets/sound2.mp3`, salinan dari `04 Aset Bersama/Audio/sond 2.mp3`. Bunyinya
begitu orang memilih jawaban, jadi masih dalam satu ketukan jari dan tidak
ditolak browser HP. Naik turunnya suara memakai Web Audio supaya ikut jalan di
iPhone, karena di sana `volume` pada elemen audio memang diabaikan.
