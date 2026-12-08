const express = require('express');
const router = express.Router();
const saas = require('../controllers/saasController');
const validateProductInput = require('../middlewares/validateProductInput');

// Autentikasi Demo
router.get('/login', saas.renderLogin);
router.post('/login', saas.handleLogin);

// Overview
router.get('/', saas.renderDashboard);

// Manajemen Menu (Dilindungi Server-Side Validation & Sanitization)
router.get('/produk', saas.renderKatalog);
router.get('/produk/tambah', saas.renderTambahMenu);
router.post('/produk/tambah', validateProductInput, saas.handleTambahMenu);
router.get('/produk/edit/:id', saas.renderEditMenu);
router.post('/produk/edit/:id', validateProductInput, saas.handleEditMenu);
router.post('/produk/hapus/:id', saas.handleHapusMenu);
router.get('/produk/hapus/:id', saas.handleHapusMenu);

// AI Marketing
router.get('/ai-promo', saas.renderAiPromo);
router.get('/riwayat', saas.renderRiwayat);
router.get('/kampanye', saas.renderKampanye);

// Distribusi & Analitik
router.get('/telegram', saas.renderTelegram);
router.get('/laporan', saas.renderLaporan);
router.get('/laporan/ekspor', saas.handleEksporLaporan);

// Pengaturan
router.get('/outlet', saas.renderOutlet);
router.get('/pengaturan', saas.renderPengaturan);
router.get('/pengguna', saas.renderPengguna);

module.exports = router;