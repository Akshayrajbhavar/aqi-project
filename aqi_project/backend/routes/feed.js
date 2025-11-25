const express = require('express');
const router = express.Router();
const axios = require('axios');
const cache = require('../cache');

const WAQI_BASE = 'https://api.waqi.info';

function healthRecommendation(aqi){
  if (aqi === undefined || aqi === null) return 'No data';
  if (aqi <= 50) return 'Good — air quality is satisfactory.';
  if (aqi <= 100) return 'Moderate — acceptable but sensitive groups should be cautious.';
  if (aqi <= 150) return 'Unhealthy for sensitive groups — reduce prolonged exertion.';
  if (aqi <= 200) return 'Unhealthy — sensitive groups avoid outdoor exertion.';
  if (aqi <= 300) return 'Very Unhealthy — everyone should avoid outdoor exertion.';
  return 'Hazardous — remain indoors and follow public health guidance.';
}

router.get('/:uid', async (req, res) => {
  const uid = req.params.uid;
  if (!uid) return res.status(400).json({ status: 'error', message: 'Missing station uid' });

  const cacheKey = `feed:${uid}`;
  const cached = cache.get(cacheKey);
  if (cached) return res.json({ ...cached, cached: true });

  try {
    const token = process.env.WAQI_TOKEN;
    const url = `${WAQI_BASE}/feed/@${encodeURIComponent(uid)}/?token=${token}`;
    const vendorRes = await axios.get(url, { timeout: 10000 });
    const v = vendorRes.data;
    if (!v || v.status !== 'ok' || !v.data) return res.status(404).json({ status: 'error', message: 'No feed data' });

    const d = v.data;
    const payload = {
      status: 'ok',
      uid: d.idx || uid,
      name: d.city && d.city.name ? d.city.name : (d.station && d.station.name ? d.station.name : null),
      aqi: d.aqi,
      dominant_pollutant: d.dominentpol || d.dominantpollutant || null,
      iaqi: d.iaqi || {},
      time: (d.time && (d.time.iso || d.time.s)) || null,
      attributions: d.attributions || d.attribution || [],
      attribution: d.attributions ? d.attributions.map(a=>a.name) : []
    };
    payload.health_recommendation = healthRecommendation(payload.aqi);

    cache.set(cacheKey, payload);
    return res.json({ ...payload, cached: false });
  } catch (err) {
    console.error('feed error', err.message || err);
    return res.status(502).json({ status: 'error', message: 'Failed to fetch feed from provider' });
  }
});

module.exports = router;
