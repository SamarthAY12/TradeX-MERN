const Portfolio = require('../models/Portfolio');
const Stock = require('../models/Stock');

// @route GET /api/portfolio
// Returns holdings enriched with current price + gain/loss calculations
const getPortfolio = async (req, res, next) => {
  try {
    const portfolio = await Portfolio.findOne({ userId: req.user._id });
    if (!portfolio) return res.status(404).json({ message: 'Portfolio not found' });

    const symbols = portfolio.holdings.map((h) => h.symbol);
    const stocks = await Stock.find({ symbol: { $in: symbols } });
    const priceMap = Object.fromEntries(stocks.map((s) => [s.symbol, s.lastPrice]));

    let totalHoldingsValue = 0;

    const enrichedHoldings = portfolio.holdings.map((h) => {
      const currentPrice = priceMap[h.symbol] || 0;
      const marketValue = currentPrice * h.quantity;
      const investedValue = h.avgBuyPrice * h.quantity;
      const gainLoss = marketValue - investedValue;
      const gainLossPercent = investedValue ? (gainLoss / investedValue) * 100 : 0;

      totalHoldingsValue += marketValue;

      return {
        symbol: h.symbol,
        quantity: h.quantity,
        avgBuyPrice: h.avgBuyPrice,
        currentPrice,
        marketValue,
        gainLoss,
        gainLossPercent,
      };
    });

    res.json({
      cashBalance: portfolio.cashBalance,
      holdings: enrichedHoldings,
      totalHoldingsValue,
      netWorth: portfolio.cashBalance + totalHoldingsValue,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getPortfolio };
