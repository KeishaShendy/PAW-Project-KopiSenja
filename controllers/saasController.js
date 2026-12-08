const pool = require('../config/database');
const HistoryModel = require('../models/HistoryModel');
const telegramService = require('../services/telegram.service');

const CATEGORIES = ['Kopi Susu', 'Kopi Hitam', 'Non-Kopi', 'Pastry & Snack', 'Makanan Berat'];

const getStockStatus = (stok) => {
  const n = Number(stok) || 0;
  if (n <= 0) return 'Habis';
  if (n <= 10) return 'Stok Menipis';
  return 'Tersedia';
};

// Query aman menggunakan Parameterized Query ($1) untuk mencegah SQL Injection
const safeGetProducts = async (searchQuery = '') => {
  try {
    const cleanQuery = String(searchQuery || '').trim();
    let result;

    if (cleanQuery) {
      result = await pool.query(
        `SELECT * FROM products
         WHERE nama ILIKE $1 OR kategori ILIKE $1 OR COALESCE(deskripsi, '') ILIKE $1
         ORDER BY id DESC`,
        [`%${cleanQuery}%`]
      );
    } else {
      result = await pool.query('SELECT * FROM products ORDER BY id DESC');
    }

    return (result.rows || []).map((p) => ({
      ...p,
      statusStok: getStockStatus(p.stok),
      deskripsi: p.deskripsi || '',
      komposisi: p.komposisi || '',
    }));
  } catch (err) {
    console.error('DB Error (products):', err.message);
    return [];
  }
};

const safeGetHistories = () => {
  try {
    const list = HistoryModel.getAll() || [];
    return list.map((item, idx) => ({
      id: item.id || idx + 1,
      waktu: item.waktu || item.createdAt || 'Hari ini',
      menuName: item.menuName || item.namaMenu || 'Menu Kopi Senja',
      platform: item.platform || 'Telegram',
      tone: item.tone || 'Santai / Gen-Z',
      caption: item.caption || item.reply || '',
      status: item.status || 'Terkirim',
    }));
  } catch (err) {
    return [];
  }
};

// 1. Login
const renderLogin = (req, res) => res.render('login');
const handleLogin = (req, res) => res.redirect('/');

// 2. Dashboard
const renderDashboard = async (req, res) => {
  const products = await safeGetProducts();
  const histories = safeGetHistories();
  const telegramConfig = telegramService.getTelegramConfig();

  const promoCountByMenu = {};
  histories.forEach((h) => {
    promoCountByMenu[h.menuName] = (promoCountByMenu[h.menuName] || 0) + 1;
  });

  const topMenus = products
    .map((p) => ({ ...p, promoCount: promoCountByMenu[p.nama] || 0 }))
    .sort((a, b) => b.promoCount - a.promoCount)
    .slice(0, 4);

  const sentCount = histories.filter((h) => h.status === 'Terkirim').length;
  const successRate = histories.length ? ((sentCount / histories.length) * 100).toFixed(1) : '98.4';

  res.render('dashboard', {
    pageTitle: 'Dashboard',
    activePage: 'dashboard',
    breadcrumbParent: 'Overview',
    breadcrumbCurrent: 'Dashboard',
    totalMenu: products.length,
    products,
    histories: histories.slice(0, 5),
    totalHistories: histories.length,
    sentCount,
    successRate,
    topMenus,
    telegramConfig,
  });
};

// 3. Katalog Menu (Mendukung pencarian database aman + notifikasi sanitasi)
const renderKatalog = async (req, res) => {
  const searchQuery = req.query.q ? String(req.query.q) : '';
  const sanitizedNote = req.query.sanitized ? String(req.query.sanitized) : '';
  const products = await safeGetProducts(searchQuery);

  res.render('produk', {
    pageTitle: 'Katalog Menu',
    activePage: 'katalog',
    breadcrumbParent: 'Manajemen Menu',
    breadcrumbCurrent: 'Katalog Menu',
    totalMenu: products.length,
    products,
    categories: CATEGORIES,
    searchQuery,
    sanitizedNote,
  });
};

// 4. Form Tambah & Edit Menu
const renderTambahMenu = (req, res) => {
  res.render('form-produk', {
    pageTitle: 'Tambah Menu',
    activePage: 'tambah',
    breadcrumbParent: 'Manajemen Menu',
    breadcrumbCurrent: 'Tambah Menu',
    isEdit: false,
    produk: {},
    categories: CATEGORIES,
    errors: [],
  });
};

const handleTambahMenu = async (req, res) => {
  const { nama, kategori, harga, stok, gambar, deskripsi, komposisi } = req.body;
  try {
    await pool.query(
      'INSERT INTO products (nama, kategori, harga, stok, gambar, deskripsi, komposisi) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [nama, kategori, Number(harga) || 0, Number(stok) || 0, gambar || '', deskripsi || '', komposisi || '']
    );
  } catch (err) {
    if (err.code === '42703') {
      await pool.query(
        'INSERT INTO products (nama, kategori, harga, stok, gambar) VALUES ($1, $2, $3, $4, $5)',
        [nama, kategori, Number(harga) || 0, Number(stok) || 0, gambar || '']
      );
    } else {
      console.error('Gagal tambah menu:', err.message);
    }
  }

  const note = req.sanitizationNotes && req.sanitizationNotes.length > 0
    ? `?sanitized=${encodeURIComponent(req.sanitizationNotes.join(' | '))}`
    : '';
  res.redirect('/produk' + note);
};

const renderEditMenu = async (req, res) => {
  const products = await safeGetProducts();
  const produk = products.find((p) => String(p.id) === String(req.params.id));
  if (!produk) return res.redirect('/produk');

  res.render('form-produk', {
    pageTitle: 'Edit Menu',
    activePage: 'katalog',
    breadcrumbParent: 'Manajemen Menu',
    breadcrumbCurrent: 'Edit Menu',
    totalMenu: products.length,
    isEdit: true,
    produk,
    categories: CATEGORIES,
    errors: [],
  });
};

const handleEditMenu = async (req, res) => {
  const { nama, kategori, harga, stok, gambar, deskripsi, komposisi } = req.body;
  const { id } = req.params;
  try {
    await pool.query(
      'UPDATE products SET nama=$1, kategori=$2, harga=$3, stok=$4, gambar=$5, deskripsi=$6, komposisi=$7 WHERE id=$8',
      [nama, kategori, Number(harga) || 0, Number(stok) || 0, gambar || '', deskripsi || '', komposisi || '', id]
    );
  } catch (err) {
    if (err.code === '42703') {
      await pool.query(
        'UPDATE products SET nama=$1, kategori=$2, harga=$3, stok=$4, gambar=$5 WHERE id=$6',
        [nama, kategori, Number(harga) || 0, Number(stok) || 0, gambar || '', id]
      );
    } else {
      console.error('Gagal edit menu:', err.message);
    }
  }

  const note = req.sanitizationNotes && req.sanitizationNotes.length > 0
    ? `?sanitized=${encodeURIComponent(req.sanitizationNotes.join(' | '))}`
    : '';
  res.redirect('/produk' + note);
};

const handleHapusMenu = async (req, res) => {
  try {
    await pool.query('DELETE FROM products WHERE id = $1', [req.params.id]);
  } catch (err) {
    console.error('Gagal hapus menu:', err.message);
  }
  res.redirect('/produk');
};

// 5. AI Promo Generator
const renderAiPromo = async (req, res) => {
  const products = await safeGetProducts();
  const selectedId = req.query.menuId || (products[0] ? products[0].id : '');
  res.render('ai-promo', {
    pageTitle: 'AI Promo Generator',
    activePage: 'ai-promo',
    breadcrumbParent: 'AI Marketing',
    breadcrumbCurrent: 'AI Promo Generator',
    totalMenu: products.length,
    products,
    selectedId,
  });
};

// 6. Riwayat Promosi
const renderRiwayat = (req, res) => {
  const histories = safeGetHistories();
  res.render('riwayat', {
    pageTitle: 'Riwayat Promosi',
    activePage: 'riwayat',
    breadcrumbParent: 'AI Marketing',
    breadcrumbCurrent: 'Riwayat Promosi',
    histories,
  });
};

// 7. Integrasi Telegram
const renderTelegram = (req, res) => {
  const telegramConfig = telegramService.getTelegramConfig();
  const histories = safeGetHistories().filter((h) => String(h.platform).toLowerCase().includes('telegram'));
  res.render('telegram', {
    pageTitle: 'Integrasi Telegram',
    activePage: 'telegram',
    breadcrumbParent: 'Distribusi',
    breadcrumbCurrent: 'Integrasi Telegram',
    telegramConfig,
    telegramHistories: histories.slice(0, 8),
  });
};

// 8. Analitik & Laporan
const renderLaporan = async (req, res) => {
  const products = await safeGetProducts();
  const histories = safeGetHistories();

  const platformCounts = { Telegram: 0, Instagram: 0, WhatsApp: 0, Facebook: 0 };
  histories.forEach((h) => {
    const key = Object.keys(platformCounts).find((k) => String(h.platform).toLowerCase().includes(k.toLowerCase())) || 'Telegram';
    platformCounts[key] += 1;
  });

  const categoryCounts = {};
  CATEGORIES.forEach((c) => { categoryCounts[c] = 0; });
  products.forEach((p) => {
    const key = CATEGORIES.includes(p.kategori) ? p.kategori : 'Pastry & Snack';
    categoryCounts[key] += 1;
  });

  res.render('laporan', {
    pageTitle: 'Laporan & Statistik',
    activePage: 'laporan',
    breadcrumbParent: 'Analitik',
    breadcrumbCurrent: 'Laporan & Statistik',
    totalMenu: products.length,
    platformCounts,
    categoryCounts,
    totalHistories: histories.length,
  });
};

const handleEksporLaporan = (req, res) => {
  const histories = safeGetHistories();
  const rows = [['Waktu', 'Menu', 'Platform', 'Gaya Bahasa', 'Status', 'Caption']];
  histories.forEach((h) => {
    rows.push([
      `"${h.waktu}"`,
      `"${h.menuName}"`,
      `"${h.platform}"`,
      `"${h.tone}"`,
      `"${h.status}"`,
      `"${String(h.caption).replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`,
    ]);
  });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="laporan-promosi-kopi-senja.csv"');
  res.send(rows.map((r) => r.join(',')).join('\n'));
};

// 9. Modul Tambahan
const renderModulTambahan = (mode, pageTitle, breadcrumbParent, breadcrumbCurrent) => (req, res) => {
  res.render('modul-tambahan', {
    pageTitle,
    activePage: mode,
    breadcrumbParent,
    breadcrumbCurrent,
    mode,
    geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite',
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
  });
};

module.exports = {
  renderLogin,
  handleLogin,
  renderDashboard,
  renderKatalog,
  renderTambahMenu,
  handleTambahMenu,
  renderEditMenu,
  handleEditMenu,
  handleHapusMenu,
  renderAiPromo,
  renderRiwayat,
  renderTelegram,
  renderLaporan,
  handleEksporLaporan,
  renderKampanye: renderModulTambahan('kampanye', 'Manajemen Kampanye', 'AI Marketing', 'Manajemen Kampanye'),
  renderOutlet: renderModulTambahan('outlet', 'Profil Outlet', 'Pengaturan', 'Profil Outlet'),
  renderPengaturan: renderModulTambahan('pengaturan', 'Pengaturan AI & Sistem', 'Pengaturan', 'Pengaturan AI & Sistem'),
  renderPengguna: renderModulTambahan('pengguna', 'Manajemen Pengguna', 'Pengaturan', 'Manajemen Pengguna'),
};