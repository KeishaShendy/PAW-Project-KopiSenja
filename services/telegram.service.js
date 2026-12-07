const getTelegramConfig = () => {
  const token = process.env.TELEGRAM_BOT_TOKEN || '';
  const chatId = process.env.TELEGRAM_CHAT_ID || '-1001928374650';
  const channelName = process.env.TELEGRAM_CHANNEL_NAME || '@KopiSenjaJogja_Promo';
  const maskedToken = token
    ? `${token.slice(0, 12)}••••••••••••••••••••${token.slice(-4)}`
    : '7829410293:AAH••••••••••••••••••••8xK (Simulasi)';

  return { isConfigured: Boolean(token && process.env.TELEGRAM_CHAT_ID), token, chatId, channelName, maskedToken };
};

const testConnection = async () => {
  const config = getTelegramConfig();
  if (!config.isConfigured) {
    return {
      success: true,
      mode: 'simulasi',
      botUsername: '@KopiSenjaPromoBot',
      channelName: config.channelName,
      message: `Mode Simulasi aktif. Bot @KopiSenjaPromoBot siap diuji untuk ${config.channelName}.`,
    };
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${config.token}/getMe`);
    const data = await response.json();
    if (!data.ok) throw new Error(data.description || 'Token Bot tidak valid.');
    return {
      success: true,
      mode: 'live',
      botUsername: `@${data.result.username}`,
      channelName: config.channelName,
      message: `Bot @${data.result.username} terhubung dan siap mengirim ke ${config.channelName}.`,
    };
  } catch (error) {
    return { success: false, mode: 'live', message: `Gagal terhubung ke Telegram: ${error.message}` };
  }
};

const sendBroadcast = async ({ caption, photoUrl = '', includePhoto = false, menuName = '', harga = '' }) => {
  const config = getTelegramConfig();
  let finalText = caption;
  if (harga && !finalText.includes(String(harga))) {
    finalText += `\n\nMenu: ${menuName} — Rp ${Number(harga).toLocaleString('id-ID')}`;
  }

  if (!config.isConfigured) {
    return {
      success: true,
      status: 'Terkirim',
      mode: 'simulasi',
      channelName: config.channelName,
      message: `Broadcast berhasil disimulasikan ke ${config.channelName}.`,
    };
  }

  try {
    const usePhoto = includePhoto && photoUrl && photoUrl.startsWith('http');
    const endpoint = usePhoto ? 'sendPhoto' : 'sendMessage';
    const payload = usePhoto
      ? { chat_id: config.chatId, photo: photoUrl, caption: finalText }
      : { chat_id: config.chatId, text: finalText };

    const response = await fetch(`https://api.telegram.org/bot${config.token}/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!data.ok) throw new Error(data.description || 'Pengiriman Telegram ditolak.');
    return { success: true, status: 'Terkirim', mode: 'live', channelName: config.channelName, message: `Terkirim ke ${config.channelName}.` };
  } catch (error) {
    return { success: false, status: 'Gagal', mode: 'live', channelName: config.channelName, message: error.message };
  }
};

module.exports = { getTelegramConfig, testConnection, sendBroadcast };