import express from 'express';
import {
  refreshCountries,
  getCountries,
  getCountryByName,
  deleteCountry,
  getStatus,
  getSummaryImage,
} from '../controllers/countryController.js';

const router = express.Router();

router.post('/refresh', refreshCountries);
router.get('/', getCountries);
router.get('/:name', getCountryByName);
router.delete('/:name', deleteCountry);
router.get('/status', getStatus); // not under /countries
router.get('/image', getSummaryImage);

export default router;