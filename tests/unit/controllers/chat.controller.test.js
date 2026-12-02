const { handlePromoGeneration } = require('../../../controllers/chat.controller');
const geminiService = require('../../../services/gemini.service');
const HistoryModel = require('../../../models/HistoryModel');
const { validChatPayload, sampleAiCaption } = require('../../fixtures/products');

describe('Unit Test - Chat Controller', () => {
  it('harus mengembalikan response JSON sukses dan menyimpan riwayat', async () => {
    vi.spyOn(geminiService, 'generatePromo').mockResolvedValue(sampleAiCaption);
    const historySpy = vi.spyOn(HistoryModel, 'add').mockImplementation(() => true);

    const req = { body: validChatPayload };
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    await handlePromoGeneration(req, res);

    expect(historySpy).toHaveBeenCalledTimes(1);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: { reply: sampleAiCaption },
    });
  });

  it('harus mengembalikan status 500 jika Gemini service mengalami error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(geminiService, 'generatePromo').mockRejectedValue(new Error('Gemini Error'));

    const req = { body: validChatPayload };
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };

    await handlePromoGeneration(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: 'Layanan AI sedang sibuk atau API Key tidak valid.',
    });
  });
});