const ALLOWED_CATEGORIES = [
  'Kopi Susu',
  'Kopi Hitam',
  'Non-Kopi',
  'Pastry & Snack',
  'Makanan Berat',
];

const stripHtmlTags = (str) => String(str || '').replace(/<[^>]*>/g, '');

const validateProductInput = (req, res, next) => {
  const rawNama = req.body.nama !== undefined ? String(req.body.nama) : '';
  const rawKategori = req.body.kategori !== undefined ? String(req.body.kategori) : '';
  const rawHarga = req.body.harga !== undefined ? String(req.body.harga) : '';
  const rawStok = req.body.stok !== undefined ? String(req.body.stok) : '';
  const rawGambar = req.body.gambar !== undefined ? String(req.body.gambar) : '';
  const rawDeskripsi = req.body.deskripsi !== undefined ? String(req.body.deskripsi) : '';
  const rawKomposisi = req.body.komposisi !== undefined ? String(req.body.komposisi) : '';

  // 1. Proses Sanitasi Input
  const cleanNama = stripHtmlTags(rawNama).trim();
  const cleanKategori = stripHtmlTags(rawKategori).trim();
  const cleanGambar = rawGambar.trim();
  const cleanDeskripsi = rawDeskripsi.trim();
  const cleanKomposisi = stripHtmlTags(rawKomposisi).trim();

  const sanitizationNotes = [];
  if (rawNama !== cleanNama) {
    sanitizationNotes.push(`Nama menu disanitasi dari "${rawNama}" menjadi "${cleanNama}"`);
  }
  if (rawKomposisi !== cleanKomposisi) {
    sanitizationNotes.push(`Komposisi disanitasi dari "${rawKomposisi}" menjadi "${cleanKomposisi}"`);
  }

  // Simpan hasil sanitasi kembali ke req.body
  req.body.nama = cleanNama;
  req.body.kategori = cleanKategori;
  req.body.gambar = cleanGambar;
  req.body.deskripsi = cleanDeskripsi;
  req.body.komposisi = cleanKomposisi;
  req.sanitizationNotes = sanitizationNotes;

  // 2. Validasi Input Server-Side
  const errors = [];

  if (!cleanNama) {
    errors.push('Nama menu wajib diisi dan tidak boleh hanya berisi spasi atau tag HTML.');
  } else if (cleanNama.length > 100) {
    errors.push('Nama menu maksimal 100 karakter.');
  }

  if (!ALLOWED_CATEGORIES.includes(cleanKategori)) {
    errors.push('Kategori menu tidak valid. Pilih salah satu kategori yang tersedia.');
  }

  const parsedHarga = Number(rawHarga.trim());
  if (rawHarga.trim() === '' || Number.isNaN(parsedHarga)) {
    errors.push('Harga harus berupa angka yang valid.');
  } else if (parsedHarga < 1000 || parsedHarga > 10000000) {
    errors.push('Harga harus berada di rentang Rp 1.000 hingga Rp 10.000.000 (angka ekstrem ditolak).');
  }

  const parsedStok = Number(rawStok.trim());
  if (rawStok.trim() === '' || Number.isNaN(parsedStok) || !Number.isInteger(parsedStok)) {
    errors.push('Stok harus berupa bilangan bulat yang valid.');
  } else if (parsedStok < 0 || parsedStok > 10000) {
    errors.push('Stok harus berada di rentang 0 hingga 10.000 porsi/cup.');
  }

  if (cleanGambar && !/^https?:\/\/.+/i.test(cleanGambar)) {
    errors.push('URL Foto Produk harus diawali dengan http:// atau https://.');
  }

  if (errors.length > 0) {
    const isEdit = Boolean(req.params.id);
    return res.status(400).render('form-produk', {
      pageTitle: isEdit ? 'Edit Menu' : 'Tambah Menu',
      activePage: isEdit ? 'katalog' : 'tambah',
      breadcrumbParent: 'Manajemen Menu',
      breadcrumbCurrent: isEdit ? 'Edit Menu' : 'Tambah Menu',
      isEdit,
      produk: {
        id: req.params.id,
        nama: cleanNama,
        kategori: cleanKategori || 'Kopi Susu',
        harga: rawHarga,
        stok: rawStok,
        gambar: cleanGambar,
        deskripsi: cleanDeskripsi,
        komposisi: cleanKomposisi,
      },
      categories: ALLOWED_CATEGORIES,
      errors,
    });
  }

  next();
};

module.exports = validateProductInput;