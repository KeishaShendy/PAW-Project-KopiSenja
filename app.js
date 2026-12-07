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

// Middleware Wajib Express
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Pasang Middleware Global
app.use(requestLogger);
app.use(validateDate);

// Pasang Routes
app.use('/', indexRoutes);
app.use('/api/chat', chatRoutes);

// Jalankan Server (hanya saat dijalankan langsung dengan node app.js, bukan saat testing)
if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server Kopi Senja berjalan di http://localhost:${port}`);
    console.log(`Status API AI: ${process.env.GEMINI_API_KEY ? 'Terhubung (API Key Ditemukan)' : 'API Key Belum Disetting'}`);
  });
}

module.exports = app;