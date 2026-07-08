const express = require('express');
const { processChat, getFaqs, getFaqAnswer, getCourseListByDept, searchFaq, createFeedback } = require('../controllers/helper.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

// All chatbot helper endpoints require authentication
router.use(protect);

router.post('/chat', processChat);
router.get('/chatbot/faq', getFaqs);
router.post('/chatbot/query', getFaqAnswer);
router.get('/chatbot/courses', getCourseListByDept);
router.post('/chatbot/search', searchFaq);
router.post('/chatbot/feedback', createFeedback);

module.exports = router;
