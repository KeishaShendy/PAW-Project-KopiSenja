# Laporan Pengujian Keamanan Aplikasi Web (Week 12)
**Project:** Kopi Senja — Admin SaaS & AI Promo Generator  
**Stack:** Node.js, Express.js, EJS, PostgreSQL, Google Gemini API, Telegram Bot API  

---

## 1. Validasi Input Server-Side
- **Target Pengujian:** Form Tambah Menu (`POST /produk/tambah`)
- **Skenario & Payload:** Menghapus atribut `required` pada `<input id="inNama">` melalui Browser DevTools (Inspect Element), mengosongkan Nama Menu, mengisi Harga dengan angka ekstrem `999999999999`, dan Stok dengan nilai negatif `-5`.
- **Bukti Screenshot:**
  ![Validasi Input Server-Side](image/week12-validasi.jpg)
- **Hasil & Analisis:** **AMAN.** Middleware `middlewares/validateProductInput.js` di sisi server tetap memvalidasi seluruh field meskipun validasi HTML frontend telah dihapus. Server menolak permintaan dengan status HTTP `400 Bad Request`, menampilkan kotak peringatan merah berisi rincian kesalahan, dan mencegah data tidak valid masuk ke database PostgreSQL.

---

## 2. Sanitasi Input (Input Sanitization)
- **Target Pengujian:** Form Tambah Menu (`POST /produk/tambah`)
- **Skenario & Payload:** Mengisi Nama Menu dengan tag HTML dan spasi berlebih: `   <b>Shendy</b>   `
- **Bukti Screenshot:**
  ![Sanitasi Input](image/week12-sanitasi.jpg)
- **Hasil & Analisis:** **AMAN.** Middleware `validateProductInput.js` menghapus tag HTML (`stripHtmlTags`) serta memangkas spasi berlebih (`.trim()`). Input tersimpan bersih di database sebagai `Shendy` dan sistem menampilkan notifikasi perbandingan hasil sanitasi.

---

## 3. HTML Escaping (`<%= %>` vs `<%- %>`)
- **Target Pengujian:** Katalog Menu (`views/produk.ejs` pada field `deskripsi`)
- **Skenario & Payload:** `<b>apa gitu</b>`
- **Bukti Auto-Escape (`<%= item.deskripsi %>`):**
  ![Auto Escape Aman](image/week12-escape-safe.jpg)
- **Bukti Raw HTML Pembanding (`<%- item.deskripsi %>`):**
  ![Raw HTML Pembanding](image/week12-escape-raw.jpg)
- **Hasil & Analisis:** **AMAN.** Penggunaan tag `<%= item.deskripsi %>` di EJS mengaktifkan *auto-escaping* yang mengubah karakter `<` dan `>` menjadi entitas teks aman, sehingga payload tampil apa adanya sebagai `<b>apa gitu</b>`. Saat diuji sementara menggunakan `<%- item.deskripsi %>`, browser merender tag HTML mentah menjadi huruf cetak tebal (**apa gitu**). Kode telah dikembalikan ke `<%= item.deskripsi %>`.

---

## 4. SQL Injection
- **Target Pengujian:** Pencarian Katalog Menu (`GET /produk?q=...`)
- **Skenario & Payload:** `' OR '1'='1`
- **Bukti Screenshot:**
  ![Pengujian SQL Injection](image/week12-sqli.png)
- **Hasil & Analisis:** **AMAN.** Query pencarian database pada `controllers/saasController.js` menggunakan *Parameterized Query* (`WHERE nama ILIKE $1 OR kategori ILIKE $1 ...` dengan parameter `['%...%']`). Karakter tanda kutip tunggal dan operator logika `OR` diperlakukan murni sebagai teks pencarian biasa, bukan perintah SQL, sehingga menghasilkan `0` menu dan tidak membocorkan seluruh isi tabel database.

---

## 5. XSS (Cross-Site Scripting) & Content Security Policy (CSP)
- **Target Pengujian:** AI Promo Generator (`views/ai-promo.ejs` & `POST /api/chat`)
- **Skenario & Payload:** `<script>alert('XSS dari ' + document.cookie)</script>`
- **Bukti Pengujian Input XSS & Broadcast Telegram:**
  ![Pengujian XSS](image/week12-xss.jpg)
- **Bukti Response Header Content-Security-Policy:**
  ![Response Header CSP](image/week12-csp.jpg)
- **Hasil & Analisis:** **AMAN.**
  1. **DOM & Output Escaping:** Input tambahan dari pengguna ditampilkan ulang menggunakan properti `.textContent` (bukan `.innerHTML`) dan hasil caption AI ditempatkan di dalam `<textarea>`, sehingga browser tidak memunculkan *popup* `alert()` maupun mengeksekusi `document.cookie`.
  2. **Content Security Policy (CSP):** Server mengirimkan header `Content-Security-Policy` dari middleware keamanan di `app.js` sebagai lapisan perlindungan tambahan di sisi browser.