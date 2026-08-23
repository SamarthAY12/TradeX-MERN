// Run with: npm run seed
// Populates the Stocks collection with a starter list of well-known US symbols
// so the app has data to show immediately without waiting on rate-limited calls.
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./db');
const Stock = require('../models/Stock');
const { fetchQuote, fetchProfile } = require('./finnhub');

const STARTER_SYMBOLS = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA',
  'META', 'NVDA', 'NFLX', 'JPM', 'DIS',
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const seed = async () => {
  await connectDB();

  for (const symbol of STARTER_SYMBOLS) {
    try {
      const [quote, profile] = await Promise.all([fetchQuote(symbol), fetchProfile(symbol)]);

      await Stock.findOneAndUpdate(
        { symbol },
        {
          symbol,
          name: profile.name || symbol,
          exchange: profile.exchange || 'US',
          sector: profile.finnhubIndustry || 'N/A',
          lastPrice: quote.c || 0,
          previousClose: quote.pc || 0,
          dayHigh: quote.h || 0,
          dayLow: quote.l || 0,
          lastUpdated: new Date(),
        },
        { upsert: true, new: true }
      );
      console.log(`Seeded ${symbol}`);

      // Free tier is rate-limited (~60/min) - stay well under that
      await sleep(1100);
    } catch (err) {
      console.error(`Failed to seed ${symbol}: ${err.message}`);
    }
  }

  console.log('Seeding complete');
  mongoose.connection.close();
};

seed();
