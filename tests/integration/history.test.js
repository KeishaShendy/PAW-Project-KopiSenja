const request = require('supertest');
const app = require('../../app');
const pool = require('../../config/database');
const HistoryModel = require('../../models/HistoryModel');
const { sampleProducts, sampleAiCaption } = require('../fixtures/products');

describe('Integration Test - Riwayat Promo & Halaman Utama Kopi Senja', () => {
  it('GET / harus menampilkan halaman Dasbor (status 200)', async () => {
    vi.spyOn(pool, 'query').mockResolvedValue({ rows: sampleProducts });
    vi.spyOn(HistoryModel, 'getAll').mockReturnValue([]);

    const res = await request(app).get('/');

    expect(res.status).toBe(200);
  });

  it('GET /riwayat harus menampilkan daftar riwayat teks promosi AI (status 200)', async () => {
    vi.spyOn(HistoryModel, 'getAll').mockReturnValue([
      {
        id: 1,
        waktu: '02/12/2026 14:00',
        menuName: 'Americano Hot',
        platform: 'Telegram',
        tone: 'Santai / Gen-Z',
        caption: sampleAiCaption,
      },
    ]);

    const res = await request(app).get('/riwayat');

    expect(res.status).toBe(200);
    expect(res.text).toContain('Americano Hot');
  });

  it('GET /pengaturan harus menampilkan halaman Pengaturan Sistem (status 200)', async () => {
    const res = await request(app).get('/pengaturan');

    expect(res.status).toBe(200);
  });
});