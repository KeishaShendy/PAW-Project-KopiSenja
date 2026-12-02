const request = require('supertest');
const app = require('../../app');
const pool = require('../../config/database');
const { sampleProducts } = require('../fixtures/products');

describe('Integration Test - Katalog & CRUD Menu Kopi Senja', () => {
  it('GET /produk harus mengembalikan status 200 dan menampilkan halaman katalog', async () => {
    vi.spyOn(pool, 'query').mockResolvedValue({ rows: sampleProducts });

    const res = await request(app).get('/produk');

    expect(res.status).toBe(200);
    expect(res.text).toBeTruthy();
  });

  it('GET /produk/tambah harus menampilkan halaman form tambah menu (status 200)', async () => {
    const res = await request(app).get('/produk/tambah');

    expect(res.status).toBe(200);
  });

  it('GET /riwayat harus mengembalikan status 200', async () => {
    const res = await request(app).get('/riwayat');

    expect(res.status).toBe(200);
  });

  it('GET /halaman-tidak-ada harus mengembalikan status 404', async () => {
    const res = await request(app).get('/halaman-tidak-ada');

    expect(res.status).toBe(404);
  });
});