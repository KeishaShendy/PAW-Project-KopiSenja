const genAI = require('../../../config/gemini');
const { generatePromo } = require('../../../services/gemini.service');
const { sampleAiCaption } = require('../../fixtures/products');

describe('Unit Test - Gemini Service', () => {
  it('harus mengembalikan teks promosi Telegram ketika Gemini API berhasil', async () => {
    vi.spyOn(genAI, 'getGenerativeModel').mockReturnValue({
      generateContent: vi.fn().mockResolvedValue({
        response: { text: () => sampleAiCaption },
      }),
    });

    const result = await generatePromo('Americano Hot', 'Telegram', 'Santai / Gen-Z');

    expect(result).toBe(sampleAiCaption);
  });

  it('harus melempar error ketika layanan Gemini API gagal / kuota habis', async () => {
    vi.spyOn(genAI, 'getGenerativeModel').mockReturnValue({
      generateContent: vi.fn().mockRejectedValue(new Error('API Quota Exceeded')),
    });

    await expect(
      generatePromo('Americano Hot', 'Telegram', 'Santai / Gen-Z')
    ).rejects.toThrow('Gagal meracik kata-kata');
  });
});