const express = require('express');
const router = express.Router();
const { getStocks, addStock, editStock, deleteStock, getStockOptions } = require('../controllers/stockController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(getStocks)
  .post(protect, admin, addStock);

router.route('/:id')
  .put(protect, admin, editStock)
  .delete(protect, admin, deleteStock);

router.route('/:id/options')
  .get(getStockOptions);

module.exports = router;
