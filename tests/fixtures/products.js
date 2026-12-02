const sampleProducts = [
  {
    id: 1,
    nama: 'Americano Hot',
    kategori: 'Coffee',
    harga: 18000,
    stok: 25,
    gambar: 'https://example.com/americano.jpg',
  },
  {
    id: 2,
    nama: 'Es Kopi Susu Senja',
    kategori: 'Signature',
    harga: 22000,
    stok: 15,
    gambar: 'https://example.com/kopisusu.jpg',
  },
];

const validChatPayload = {
  menuName: 'Americano Hot',
  platform: 'Telegram',
  tone: 'Santai / Gen-Z',
};

const invalidChatPayload = {
  menuName: '',
  platform: '',
  tone: '',
};

const sampleAiCaption =
  '☕ Lagi butuh booster buat nugas? Yuk cobain Americano Hot di Kopi Senja cuma Rp18.000! #KopiSenja';

module.exports = {
  sampleProducts,
  validChatPayload,
  invalidChatPayload,
  sampleAiCaption,
};