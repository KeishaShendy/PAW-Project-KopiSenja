// WAJIB DI BARIS PALING ATAS: Memuat variabel environment dari file .env (API Key Gemini)
require('dotenv').config();

const express = require('express');
const path = require('path');
const app = express();
const port = 3000;

// Import Middleware & Routes
const requestLogger = require('./middlewares/logger');
const validateDate = require('./middlewares/validateDate');
const indexRoutes = require('./routes/indexRoutes');
const chatRoutes = require('./routes/chat.routes');

// Set View Engine ke EJS & Folder Public
app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));

// Middleware Keamanan HTTP Headers & Content Security Policy (Week 12)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://unpkg.com https://cdn.jsdelivr.net; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "font-src 'self' https://fonts.gstatic.com; " +
    "img-src 'self' data: blob: https://images.unsplash.com https://*.unsplash.com; " +
    "connect-src 'self';"
  );
  next();
});

// Middleware Wajib Express
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Pasang Middleware Global
app.use(requestLogger);
app.use(validateDate);

// Pasang Routes
app.use('/', indexRoutes);
app.use('/api/chat', chatRoutes);

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server Kopi Senja berjalan di http://localhost:${port}`);
    console.log(`Status API AI: ${process.env.GEMINI_API_KEY ? 'Terhubung (API Key Ditemukan)' : 'API Key Belum Disetting'}`);
  });
}

module.exports = app;