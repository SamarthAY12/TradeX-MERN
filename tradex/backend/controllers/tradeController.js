const mongoose = require('mongoose');
const Stock = require('../models/Stock');
const Portfolio = require('../models/Portfolio');
const Transaction = require('../models/Transaction');

// @route POST /api/trade/buy  { symbol, quantity }
const buyStock = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { symbol, quantity } = req.body;
    if (!symbol || !quantity || quantity <= 0) {
      return res.status(400).json({ message: 'symbol and a positive quantity are required' });
    }

    const stock = await Stock.findOne({ symbol: symbol.toUpperCase(), isActive: true });
    if (!stock) return res.status(404).json({ message: 'Stock not found' });

    const cost = stock.lastPrice * quantity;

    session.startTransaction();

    const portfolio = await Portfolio.findOne({ userId: req.user._id }).session(session);
    if (portfolio.cashBalance < cost) {
      await session.abortTransaction();
      return res.status(400).json({ message: 'Insufficient virtual funds' });
    }

    portfolio.cashBalance -= cost;

    const existing = portfolio.holdings.find((h) => h.symbol === stock.symbol);
    if (existing) {
      // recompute weighted average buy price
      const totalCost = existing.avgBuyPrice * existing.quantity + cost;
      existing.quantity += Number(quantity);
      existing.avgBuyPrice = totalCost / existing.quantity;
    } else {
      portfolio.holdings.push({
        symbol: stock.symbol,
        quantity,
        avgBuyPrice: stock.lastPrice,
      });
    }

    await portfolio.save({ session });

    await Transaction.create(
      [
        {
          userId: req.user._id,
          symbol: stock.symbol,
          type: 'BUY',
          quantity,
          price: stock.lastPrice,
          total: cost,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    res.status(201).json({ message: 'Buy order executed', portfolio });
  } catch (err) {
    await session.abortTransaction();
    next(err);
  } finally {
    session.endSession();
  }
};

// @route POST /api/trade/sell  { symbol, quantity }
const sellStock = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    const { symbol, quantity } = req.body;
    if (!symbol || !quantity || quantity <= 0) {
      return res.status(400).json({ message: 'symbol and a positive quantity are required' });
    }

    const stock = await Stock.findOne({ symbol: symbol.toUpperCase(), isActive: true });
    if (!stock) return res.status(404).json({ message: 'Stock not found' });

    session.startTransaction();

    const portfolio = await Portfolio.findOne({ userId: req.user._id }).session(session);
    const holding = portfolio.holdings.find((h) => h.symbol === stock.symbol);

    if (!holding || holding.quantity < quantity) {
      await session.abortTransaction();
      return res.status(400).json({ message: 'Not enough shares to sell' });
    }

    const proceeds = stock.lastPrice * quantity;
    portfolio.cashBalance += proceeds;
    holding.quantity -= Number(quantity);

    if (holding.quantity === 0) {
      portfolio.holdings = portfolio.holdings.filter((h) => h.symbol !== stock.symbol);
    }

    await portfolio.save({ session });

    await Transaction.create(
      [
        {
          userId: req.user._id,
          symbol: stock.symbol,
          type: 'SELL',
          quantity,
          price: stock.lastPrice,
          total: proceeds,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    res.json({ message: 'Sell order executed', portfolio });
  } catch (err) {
    await session.abortTransaction();
    next(err);
  } finally {
    session.endSession();
  }
};

// @route GET /api/trade/history
const getTransactionHistory = async (req, res, next) => {
  try {
    const transactions = await Transaction.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(transactions);
  } catch (err) {
    next(err);
  }
};

module.exports = { buyStock, sellStock, getTransactionHistory };
