const express = require('express');
const router = express.Router();
const { getPortfolio, getTransactions } = require('../controllers/portfolioController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getPortfolio);
router.get('/transactions', protect, getTransactions);

module.exports = router;
