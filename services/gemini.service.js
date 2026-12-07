const genAI = require('../config/gemini');

const PLATFORM_GUIDES = {
  Telegram: 'Buat teks yang asik, singkat, padat, rapi untuk broadcast grup/channel Telegram, sertakan ajakan datang atau pesan sekarang.',
  Instagram: 'Buat caption Instagram yang visual, engaging, enak dibaca, dan akhiri dengan 4-6 hashtag relevan (#KopiSenja #KopiJogja).',
  WhatsApp: 'Buat pesan WhatsApp Blast yang hangat, personal seperti menyapa teman akrab, mudah dibaca cepat, dan ada ajakan mampir.',
  Facebook: 'Buat copywriting Facebook Page yang informatif, ramah untuk semua kalangan, menonjolkan cita rasa menu dan suasana Kopi Senja.',
};

const LENGTH_GUIDES = {
  Pendek: 'Maksimal 2-3 kalimat singkat (di bawah 40 kata).',
  Sedang: 'Sekitar 1-2 paragraf ringkas (50-90 kata).',
  Panjang: 'Sekitar 2-3 paragraf lengkap dengan storytelling ringan (100-150 kata).',
};

const generatePromo = async (menuName, platform = 'Telegram', tone = 'Santai / Gen-Z', options = {}) => {
  try {
    const aiModelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite';
    const model = genAI.getGenerativeModel({ model: aiModelName });

    const {
      kategori = '',
      harga = '',
      deskripsi = '',
      komposisi = '',
      panjangCaption = 'Sedang',
      tujuanPromosi = 'Menarik Pembelian',
    } = options || {};

    const normalizedPlatform =
      Object.keys(PLATFORM_GUIDES).find((key) => String(platform).toLowerCase().includes(key.toLowerCase())) || 'Telegram';

    const detailLines = [
      kategori ? `- Kategori: ${kategori}` : null,
      harga ? `- Harga: Rp ${Number(harga).toLocaleString('id-ID')}` : null,
      deskripsi ? `- Deskripsi: ${deskripsi}` : null,
      komposisi ? `- Komposisi/Bahan: ${komposisi}` : null,
    ].filter(Boolean).join('\n');

    const prompt = `ATURAN SISTEM:
Kamu adalah Copywriter andalan kafe 'Kopi Senja' di Yogyakarta. Tugasmu HANYA membuat teks promosi untuk menu kafe (kopi, non-kopi, pastry, camilan/snack, dan makanan berat kafe).
- JIKA MENU BUKAN MINUMAN ATAU MAKANAN KAFE, TOLAK: "Maaf, saya asisten Kopi Senja dan hanya membuat promosi menu minuman dan makanan kafe."
- Langsung tulis teks promosi siap pakai tanpa kalimat pengantar.

DETAIL MENU:
- Nama Menu: "${menuName}"
${detailLines}

PERMINTAAN PENGGUNA:
- Platform Distribusi: ${normalizedPlatform}
- Gaya Bahasa: ${tone}
- Tujuan Promosi: ${tujuanPromosi}
- Panjang Teks: ${LENGTH_GUIDES[panjangCaption] || LENGTH_GUIDES.Sedang}
- Panduan Platform: ${PLATFORM_GUIDES[normalizedPlatform]}`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    throw new Error(`Gagal meracik kata-kata menggunakan model ${process.env.GEMINI_MODEL}: ` + error.message);
  }
};

module.exports = { generatePromo };