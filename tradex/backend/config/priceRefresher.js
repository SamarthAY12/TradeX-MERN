// Periodically refreshes cached prices for all active stocks.
// This is the caching layer that protects the free Finnhub tier from
// rate-limit errors: the frontend NEVER calls Finnhub directly, it only
// reads from our own MongoDB cache.
const cron = require('node-cron');
const Stock = require('../models/Stock');
const { fetchQuote } = require('./finnhub');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const refreshPrices = async () => {
  const stocks = await Stock.find({ isActive: true });
  console.log(`[priceRefresher] refreshing ${stocks.length} symbols...`);

  for (const stock of stocks) {
    try {
      const quote = await fetchQuote(stock.symbol);
      stock.lastPrice = quote.c || stock.lastPrice;
      stock.previousClose = quote.pc || stock.previousClose;
      stock.dayHigh = quote.h || stock.dayHigh;
      stock.dayLow = quote.l || stock.dayLow;
      stock.lastUpdated = new Date();
      await stock.save();

      await sleep(1100); // stay under free-tier rate limit
    } catch (err) {
      console.error(`[priceRefresher] failed for ${stock.symbol}: ${err.message}`);
    }
  }
};

const startPriceRefresher = () => {
  const pattern = process.env.STOCK_REFRESH_CRON || '*/5 * * * *';
  cron.schedule(pattern, refreshPrices);
  console.log(`[priceRefresher] scheduled with pattern "${pattern}"`);
};

module.exports = { startPriceRefresher, refreshPrices };
