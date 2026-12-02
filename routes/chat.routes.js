const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chat.controller');
const validateChatInput = require('../middlewares/validateChatInput');

// Pasang validateChatInput agar input kosong ditolak dengan status 400 sebelum masuk ke Gemini
router.post('/', validateChatInput, chatController.handlePromoGeneration);

module.exports = router;