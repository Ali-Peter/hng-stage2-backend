import mongoose from 'mongoose';

const countrySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  capital: { type: String },
  region: { type: String },
  population: { type: Number, required: true },
  currency_code: { type: String },
  exchange_rate: { type: Number },
  estimated_gdp: { type: Number },
  flag_url: { type: String },
  last_refreshed_at: { type: Date, default: Date.now },
});

export default mongoose.model('Country', countrySchema);