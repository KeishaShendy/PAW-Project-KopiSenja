const geminiService = require('../services/gemini.service');
const telegramService = require('../services/telegram.service');
const HistoryModel = require('../models/HistoryModel');

const handlePromoGeneration = async (req, res) => {
  try {
    const { menuName, platform, tone, kategori, harga, deskripsi, komposisi, panjangCaption, tujuanPromosi } = req.body;
    const aiResponse = await geminiService.generatePromo(menuName, platform, tone, {
      kategori, harga, deskripsi, komposisi, panjangCaption, tujuanPromosi,
    });

    HistoryModel.add({
      menuName,
      platform: platform || 'Telegram',
      tone,
      caption: aiResponse,
      status: 'Draft',
    });

    res.json({ success: true, data: { reply: aiResponse } });
  } catch (error) {
    console.error('Error dari Gemini:', error);
    res.status(500).json({ success: false, error: 'Layanan AI sedang sibuk atau API Key tidak valid.' });
  }
};

const handleTelegramBroadcast = async (req, res) => {
  try {
    const { menuName, tone, caption, photoUrl, includePhoto, harga } = req.body;
    if (!caption || !menuName) {
      return res.status(400).json({ success: false, error: 'Nama menu dan caption wajib diisi.' });
    }
    const result = await telegramService.sendBroadcast({ caption, photoUrl, includePhoto, menuName, harga });
    HistoryModel.add({ menuName, platform: 'Telegram', tone: tone || 'Santai / Gen-Z', caption, status: result.status });
    res.status(result.success ? 200 : 502).json(result);
  } catch (error) {
    res.status(500).json({ success: false, status: 'Gagal', error: 'Gagal mengirim broadcast Telegram.' });
  }
};

const handleTestTelegram = async (req, res) => {
  const result = await telegramService.testConnection();
  res.status(result.success ? 200 : 500).json(result);
};

module.exports = {
  handlePromoGeneration,
  handleTelegramBroadcast,
  handleTestTelegram,
};