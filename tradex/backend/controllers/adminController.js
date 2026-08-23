const Stock = require('../models/Stock');
const User = require('../models/User');

// @route POST /api/admin/stocks
const addStock = async (req, res, next) => {
  try {
    const { symbol, name, exchange, sector, lastPrice } = req.body;
    if (!symbol || !name) return res.status(400).json({ message: 'symbol and name are required' });

    const exists = await Stock.findOne({ symbol: symbol.toUpperCase() });
    if (exists) return res.status(400).json({ message: 'Stock already exists' });

    const stock = await Stock.create({
      symbol: symbol.toUpperCase(),
      name,
      exchange,
      sector,
      lastPrice: lastPrice || 0,
    });
    res.status(201).json(stock);
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/admin/stocks/:id
const updateStock = async (req, res, next) => {
  try {
    const stock = await Stock.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!stock) return res.status(404).json({ message: 'Stock not found' });
    res.json(stock);
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/admin/stocks/:id  (soft delete - deactivate)
const deleteStock = async (req, res, next) => {
  try {
    const stock = await Stock.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!stock) return res.status(404).json({ message: 'Stock not found' });
    res.json({ message: 'Stock deactivated', stock });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    next(err);
  }
};

module.exports = { addStock, updateStock, deleteStock, getAllUsers };
