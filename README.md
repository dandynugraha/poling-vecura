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

Halaman ini pakai endpoint Apps Script yang sama dengan halaman daftar hadir,
jadi scriptnya perlu diperbarui dulu supaya kenal jalur voting:

1. Buka spreadsheet kamu, lalu **Ekstensi -> Apps Script**.
2. Hapus semua isinya, tempel `apps-script/Code.gs` dari repo ini.
   File itu sudah berisi dua-duanya: daftar hadir dan voting.
3. Simpan, lalu **Deploy -> Kelola deployment -> pensil -> Versi: Versi baru -> Deploy**.

Alamat `/exec`-nya tidak berubah, jadi halaman absen yang sudah jalan tetap aman.
Sebelum langkah ini dilakukan, halaman voting sengaja menolak mengirim dan
memberi tahu pemakainya, jadi tidak ada data nyasar ke tab daftar hadir.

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
