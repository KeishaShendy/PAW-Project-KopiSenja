const request = require('supertest');
const app = require('../../app');
const genAI = require('../../config/gemini');
const HistoryModel = require('../../models/HistoryModel');
const {
  validChatPayload,
  invalidChatPayload,
  sampleAiCaption,
} = require('../fixtures/products');

describe('Integration Test - Endpoint AI Promo Generator (/api/chat)', () => {
  it('POST /api/chat dengan data valid harus mengembalikan 200 dan teks promosi JSON', async () => {
    vi.spyOn(genAI, 'getGenerativeModel').mockReturnValue({
      generateContent: vi.fn().mockResolvedValue({
        response: { text: () => sampleAiCaption },
      }),
    });
    vi.spyOn(HistoryModel, 'add').mockImplementation(() => true);

    const res = await request(app).post('/api/chat').send(validChatPayload);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: { reply: sampleAiCaption },
    });
  });

  it('POST /api/chat dengan data kosong harus ditolak middleware (status 400)', async () => {
    const res = await request(app).post('/api/chat').send(invalidChatPayload);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});