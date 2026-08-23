const mongoose = require('mongoose');

const stockSchema = new mongoose.Schema(
  {
    symbol: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true },
    exchange: { type: String, default: 'US' },
    sector: { type: String, default: 'N/A' },
    lastPrice: { type: Number, default: 0 },
    previousClose: { type: Number, default: 0 },
    dayHigh: { type: Number, default: 0 },
    dayLow: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true }, // admin can deactivate a listing
  },
  { timestamps: true }
);

stockSchema.index({ symbol: 1 });
stockSchema.index({ name: 'text', symbol: 'text' }); // enables text search

module.exports = mongoose.model('Stock', stockSchema);
