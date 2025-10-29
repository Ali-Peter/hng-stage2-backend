import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import countryRoutes from './routes/countryRoutes.js';

dotenv.config();
await connectDB();

const app = express();
app.use(express.json());

app.get('/status', async (req, res) => {
  res.json({ status: 'API is running', timestamp: new Date().toISOString() });
});

app.use('/countries', countryRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));