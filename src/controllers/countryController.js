import Country from '../models/Country.js';
import { fetchCountries } from '../utils/fetchCountries.js';
import { fetchExchangeRates } from '../utils/fetchExchangeRates.js';
import { generateSummaryImage, getImagePath } from '../utils/generateImage.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Helper: random 1000-2000
const randMultiplier = () => 1000 + Math.random() * 1000;

// ---------- REFRESH ----------
export const refreshCountries = async (req, res) => {
  try {
    const [countriesRaw, rates] = await Promise.all([
      fetchCountries(),
      fetchExchangeRates(),
    ]);

    const ops = countriesRaw.map(async (c) => {
      const currencyObj = c.currencies[0] ?? {};
      const code = currencyObj.code ?? null;

      let exchange_rate = null;
      let estimated_gdp = 0;

      if (code && rates[code]) {
        exchange_rate = rates[code];
        const multiplier = randMultiplier();
        estimated_gdp = (c.population * multiplier) / exchange_rate;
      }

      const update = {
        capital: c.capital,
        region: c.region,
        population: c.population,
        currency_code: code,
        exchange_rate,
        estimated_gdp,
        flag_url: c.flag_url,
        last_refreshed_at: new Date(),
      };

      return Country.updateOne(
        { name: { $regex: `^${c.name}$`, $options: 'i' } },
        { $setOnInsert: { name: c.name }, $set: update },
        { upsert: true }
      );
    });

    await Promise.all(ops);

    // Update global timestamp (store in a dummy doc)
    await Country.updateOne(
      { name: '__GLOBAL__' },
      { $set: { last_refreshed_at: new Date() } },
      { upsert: true }
    );

    // Generate image
    const total = await Country.countDocuments({ name: { $ne: '__GLOBAL__' } });
    const top5 = await Country.find({ name: { $ne: '__GLOBAL__' } })
      .sort({ estimated_gdp: -1 })
      .limit(5)
      .select('name estimated_gdp');

    const global = await Country.findOne({ name: '__GLOBAL__' });
    await generateSummaryImage(total, top5, global.last_refreshed_at);

    res.json({ message: 'Refresh completed', total_countries: total });
  } catch (err) {
    console.error(err);
    const src = err.message.includes('Exchange') ? 'Exchange API' : 'Countries API';
    res.status(503).json({ error: 'External data source unavailable', details: `Could not fetch data from ${src}` });
  }
};

// ---------- GET ALL ----------
export const getCountries = async (req, res) => {
  try {
    const { region, currency, sort } = req.query;
    let query = { name: { $ne: '__GLOBAL__' } };
    if (region) query.region = region;
    if (currency) query.currency_code = currency;

    let sortObj = {};
    if (sort === 'gdp_desc') sortObj.estimated_gdp = -1;

    const countries = await Country.find(query).sort(sortObj);
    res.json(countries);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ---------- GET ONE ----------
export const getCountryByName = async (req, res) => {
  try {
    const country = await Country.findOne({
      name: { $regex: `^${req.params.name}$`, $options: 'i' },
    });
    if (!country) return res.status(404).json({ error: 'Country not found' });
    res.json(country);
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ---------- DELETE ----------
export const deleteCountry = async (req, res) => {
  try {
    const result = await Country.deleteOne({
      name: { $regex: `^${req.params.name}$`, $options: 'i' },
    });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Country not found' });
    res.json({ message: 'Country deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ---------- STATUS ----------
export const getStatus = async (req, res) => {
  try {
    const total = await Country.countDocuments({ name: { $ne: '__GLOBAL__' } });
    const global = await Country.findOne({ name: '__GLOBAL__' });
    const last = global ? global.last_refreshed_at : null;
    res.json({ total_countries: total, last_refreshed_at: last ? last.toISOString() : null });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ---------- IMAGE ----------
export const getSummaryImage = (req, res) => {
  const imgPath = getImagePath();
  if (!fs.existsSync(imgPath)) {
    return res.status(404).json({ error: 'Summary image not found' });
  }
  res.sendFile(imgPath);
};