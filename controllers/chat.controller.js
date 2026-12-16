const pool = require('../config/database');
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

// === WEEK 13: Endpoint Tanya-Jawab Asisten AI Katalog ===
const handleAssistantChat = async (req, res) => {
  try {
    const rawQuestion = req.body?.question;
    const question = typeof rawQuestion === 'string' ? rawQuestion.trim() : '';

    if (!question) {
      return res.status(400).json({
        success: false,
        errorCode: 'INVALID_INPUT',
        error: 'Pertanyaan tidak boleh kosong. Silakan masukkan pertanyaan seputar menu Kopi Senja.',
      });
    }

    if (question.length > 500) {
      return res.status(400).json({
        success: false,
        errorCode: 'INPUT_TOO_LONG',
        error: 'Pertanyaan terlalu panjang (maksimal 500 karakter).',
      });
    }

    // Ambil konteks data produk terbaru langsung dari PostgreSQL
    let products = [];
    try {
      const dbResult = await pool.query('SELECT * FROM products ORDER BY id DESC');
      products = dbResult.rows || [];
    } catch (dbErr) {
      console.error('Gagal mengambil konteks produk dari PostgreSQL:', dbErr.message);
    }

    const aiResult = await geminiService.askMenuAssistant(question, products);

    return res.status(200).json({
      success: true,
      data: aiResult,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    const errorCode = error.errorCode || 'AI_SERVICE_ERROR';
    console.error(`[AI Assistant Error][${errorCode}]`, error.message);

    return res.status(statusCode).json({
      success: false,
      errorCode,
      error: error.message || 'Terjadi kesalahan saat menghubungi layanan AI.',
    });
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
  handleAssistantChat,
  handleTelegramBroadcast,
  handleTestTelegram,
};