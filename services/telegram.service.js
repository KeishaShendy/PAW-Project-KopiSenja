const getTelegramConfig = () => {
  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = (process.env.TELEGRAM_CHAT_ID || '').trim();
  return {
    isConfigured: Boolean(token && chatId),
    maskedToken: token ? `${token.slice(0, 8)}...${token.slice(-4)}` : 'Belum disetel',
    chatId: chatId || 'Belum disetel',
  };
};

const testConnection = async () => {
  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  if (!token) {
    return { success: false, message: 'TELEGRAM_BOT_TOKEN belum diisi di file .env.' };
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/getMe`);
    const data = await res.json();
    if (!data.ok) {
      return { success: false, message: `Token Bot ditolak Telegram: ${data.description}` };
    }
    return {
      success: true,
      message: `Terhubung ke Bot @${data.result.username} (${data.result.first_name})`,
    };
  } catch (err) {
    return { success: false, message: `Gagal menghubungi server Telegram: ${err.message}` };
  }
};

const sendBroadcast = async ({ caption, photoUrl, includePhoto, menuName, harga }) => {
  const token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = (process.env.TELEGRAM_CHAT_ID || '').trim();

  if (!token || !chatId) {
    return {
      success: false,
      status: 'Gagal',
      error: 'TELEGRAM_BOT_TOKEN atau TELEGRAM_CHAT_ID belum disetel di file .env.',
    };
  }

  const priceLine = harga ? `\n\nHarga: Rp ${Number(harga).toLocaleString('id-ID')} | Kopi Senja` : '';
  const fullText = `${caption}${priceLine}`;

  try {
    // 1. Coba kirim dengan foto jika tersedia
    if (includePhoto && photoUrl && /^https?:\/\//i.test(photoUrl)) {
      const photoRes = await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          photo: photoUrl,
          caption: fullText.slice(0, 1020), // Batas maksimal caption foto Telegram adalah 1024 karakter
        }),
      });
      const photoData = await photoRes.json();
      if (photoData.ok) {
        return {
          success: true,
          status: 'Terkirim',
          message: `Terkirim langsung ke Telegram (${menuName})!`,
        };
      }
    }

    // 2. Kirim sebagai pesan teks (juga berfungsi sebagai fallback otomatis jika URL foto gagal)
    const msgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: fullText,
      }),
    });
    const msgData = await msgRes.json();

    if (!msgData.ok) {
      return {
        success: false,
        status: 'Gagal',
        error: `Telegram menolak pesan: ${msgData.description}`,
      };
    }

    return {
      success: true,
      status: 'Terkirim',
      message: `Terkirim langsung ke Telegram (${menuName})!`,
    };
  } catch (err) {
    return {
      success: false,
      status: 'Gagal',
      error: `Koneksi ke Telegram gagal: ${err.message}`,
    };
  }
};

module.exports = {
  getTelegramConfig,
  testConnection,
  sendBroadcast,
};