const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chat.controller');
const validateChatInput = require('../middlewares/validateChatInput');

router.post('/', validateChatInput, chatController.handlePromoGeneration);
router.post('/assistant', chatController.handleAssistantChat);
router.post('/telegram/send', chatController.handleTelegramBroadcast);
router.get('/telegram/test', chatController.handleTestTelegram);

module.exports = router;