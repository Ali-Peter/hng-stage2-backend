import axios from 'axios';

const URL = 'https://restcountries.com/v2/all?fields=name,capital,region,population,flag,currencies';

export const fetchCountries = async () => {
  const { data } = await axios.get(URL);
  return data.map(c => ({
    name: c.name,
    capital: c.capital ?? null,
    region: c.region ?? null,
    population: c.population,
    flag_url: c.flag,
    currencies: c.currencies ?? [],
  }));
};