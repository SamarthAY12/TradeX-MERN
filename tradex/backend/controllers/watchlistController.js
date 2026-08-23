const Watchlist = require('../models/Watchlist');
const Stock = require('../models/Stock');

// @route GET /api/watchlist
const getWatchlist = async (req, res, next) => {
  try {
    const watchlist = await Watchlist.findOne({ userId: req.user._id });
    const stocks = await Stock.find({ symbol: { $in: watchlist?.symbols || [] } });
    res.json(stocks);
  } catch (err) {
    next(err);
  }
};

// @route POST /api/watchlist  { symbol }
const addToWatchlist = async (req, res, next) => {
  try {
    const { symbol } = req.body;
    if (!symbol) return res.status(400).json({ message: 'symbol is required' });

    const watchlist = await Watchlist.findOneAndUpdate(
      { userId: req.user._id },
      { $addToSet: { symbols: symbol.toUpperCase() } },
      { new: true, upsert: true }
    );
    res.json(watchlist);
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/watchlist/:symbol
const removeFromWatchlist = async (req, res, next) => {
  try {
    const watchlist = await Watchlist.findOneAndUpdate(
      { userId: req.user._id },
      { $pull: { symbols: req.params.symbol.toUpperCase() } },
      { new: true }
    );
    res.json(watchlist);
  } catch (err) {
    next(err);
  }
};

module.exports = { getWatchlist, addToWatchlist, removeFromWatchlist };
