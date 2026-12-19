# PIXELCRAFT — Digital Service

Website pemesanan jasa pembuatan website & aplikasi. Static site (HTML + CSS + JS), tanpa build step.

## 1. Ganti nomor WhatsApp admin
Buka `js/script.js`, ubah baris:

    const ADMIN_WHATSAPP = "628xxxxxxxxxx";

Format internasional tanpa tanda `+` (contoh 0812-3456-7890 -> `6281234567890`).
Selama masih `628xxxxxxxxxx`, tombol "Kirim Detail Order" menampilkan peringatan dan tidak membuka WhatsApp.

## 2. Jalankan lokal
Buka `index.html` di browser, atau:

    npx serve .

## 3. Deploy ke Vercel
- Lewat dashboard: Add New > Project > upload / import folder ini. Framework Preset: **Other**, tanpa build command, output directory dikosongkan (root).
- Lewat CLI: `npx vercel --prod` dari folder ini.

`index.html` berada di root project.

## Fitur
- Carousel: auto-slide 2 detik, bisa digeser/diseret manual, tombol panah, tombol jeda/putar, tetap jalan otomatis setelah digeser.
- Klik gambar portfolio untuk memperbesar.
- Filter katalog (Semua / Website / Aplikasi), FAQ, pratinjau + salin pesan WhatsApp.
- Draft form tersimpan otomatis di perangkat pengunjung, tombol kosongkan form.
- Progress baca, menu aktif sesuai bagian, tombol kembali ke atas.
