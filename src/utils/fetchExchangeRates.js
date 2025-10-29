import axios from 'axios';

const URL = 'https://open.er-api.com/v6/latest/USD';

let cachedRates = null;
let cacheTime = null;
const CACHE_TTL = 5 * 60 * 1000; // 5 min

export const fetchExchangeRates = async () => {
  if (cachedRates && cacheTime && Date.now() - cacheTime < CACHE_TTL) {
    return cachedRates;
  }

  const { data } = await axios.get(URL);
  if (data.result !== 'success') throw new Error('Exchange API failed');
  cachedRates = data.rates;
  cacheTime = Date.now();
  return cachedRates;
};