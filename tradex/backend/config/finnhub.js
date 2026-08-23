const axios = require('axios');

const BASE_URL = 'https://finnhub.io/api/v1';

// Fetches a single quote from Finnhub free tier.
// Docs: https://finnhub.io/docs/api/quote
const fetchQuote = async (symbol) => {
  const { data } = await axios.get(`${BASE_URL}/quote`, {
    params: { symbol, token: process.env.FINNHUB_API_KEY },
  });
  // data: { c: currentPrice, h: high, l: low, pc: previousClose, ... }
  return data;
};

// Fetches basic company profile (name, sector) - used once when seeding a new symbol
const fetchProfile = async (symbol) => {
  const { data } = await axios.get(`${BASE_URL}/stock/profile2`, {
    params: { symbol, token: process.env.FINNHUB_API_KEY },
  });
  return data;
};

module.exports = { fetchQuote, fetchProfile };
