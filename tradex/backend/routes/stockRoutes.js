const express = require('express');
const router = express.Router();
const { getStocks, getStockBySymbol } = require('../controllers/stockController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getStocks);
router.get('/:symbol', protect, getStockBySymbol);

module.exports = router;
