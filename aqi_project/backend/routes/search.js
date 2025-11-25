const express = require('express');
const router = express.Router();
const axios = require('axios');
const cache = require('../cache');

const WAQI_BASE = 'https://api.waqi.info';

router.get('/', async (req, res) => {
  const q = (req.query.city || '').trim();
  if (!q) return res.status(400).json({ status: 'error', message: 'Missing query parameter `city`' });

  const cacheKey = `search:${q.toLowerCase()}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json({ status: 'ok', query: q, results: cached.results, cached: true });

  try {
    const token = process.env.WAQI_TOKEN;
    const url = `${WAQI_BASE}/search/?keyword=${encodeURIComponent(q)}&token=${token}`;
    const vendorRes = await axios.get(url, { timeout: 8000 });

    if (!vendorRes.data) return res.status(502).json({ status: 'error', message: 'Invalid response from provider' });
    if (vendorRes.data.status !== 'ok') return res.status(404).json({ status: 'error', message: 'No results found' });

    // normalize
    const results = (vendorRes.data.data || []).map(item => ({
      uid: item.uid,
      name: item.station && item.station.name ? item.station.name : item.name,
      lat: item.station && item.station.geo ? item.station.geo[0] : (item.lat || null),
      lon: item.station && item.station.geo ? item.station.geo[1] : (item.lon || null),
      aqi: item.aqi
    }));

    cache.set(cacheKey, { results });
    return res.json({ status: 'ok', query: q, results, cached: false });
  } catch (err) {
    console.error('search error', err.message || err);
    return res.status(502).json({ status: 'error', message: 'Failed to fetch from WAQI provider' });
  }
});

module.exports = router;
