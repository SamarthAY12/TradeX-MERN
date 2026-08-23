const Stock = require('../models/Stock');

// @route GET /api/stocks?search=apple&page=1&limit=20
const getStocks = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const query = { isActive: true };

    if (search) {
      query.$or = [
        { symbol: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
      ];
    }

    const stocks = await Stock.find(query)
      .sort({ symbol: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Stock.countDocuments(query);

    res.json({ stocks, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/stocks/:symbol
const getStockBySymbol = async (req, res, next) => {
  try {
    const stock = await Stock.findOne({ symbol: req.params.symbol.toUpperCase() });
    if (!stock) return res.status(404).json({ message: 'Stock not found' });
    res.json(stock);
  } catch (err) {
    next(err);
  }
};

module.exports = { getStocks, getStockBySymbol };
