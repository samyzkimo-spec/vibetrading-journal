const express = require('express');
const fetch = require('node-fetch');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json());

// Serve from /public if it exists, otherwise from root
const publicDir = fs.existsSync(path.join(__dirname, 'public'))
  ? path.join(__dirname, 'public')
  : __dirname;

app.use(express.static(publicDir));

// Fallback: always serve index.html for GET /
app.get('/', (req, res) => {
  const indexPath = path.join(publicDir, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).send('index.html not found. Check your file structure.');
  }
});

const BINANCE_BASE = 'https://fapi.binance.com';

function sign(secret, queryString) {
  return crypto.createHmac('sha256', secret).update(queryString).digest('hex');
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, time: Date.now() });
});

// Proxy: GET /api/binance?path=/fapi/v1/userTrades&symbol=BTCUSDT&...
// Expects headers: x-api-key, x-api-secret
app.get('/api/binance', async (req, res) => {
  const apiKey = req.headers['x-api-key'];
  const apiSecret = req.headers['x-api-secret'];

  if (!apiKey || !apiSecret) {
    return res.status(400).json({ error: 'Missing API key or secret' });
  }

  const endpointPath = req.query.path;
  if (!endpointPath) {
    return res.status(400).json({ error: 'Missing path param' });
  }

  // Build query string from remaining params (exclude 'path')
  const params = { ...req.query };
  delete params.path;
  params.timestamp = Date.now();
  params.recvWindow = 5000;

  const queryString = Object.entries(params)
    .map(([k, v]) => `${k}=${v}`)
    .join('&');

  const signature = sign(apiSecret, queryString);
  const url = `${BINANCE_BASE}${endpointPath}?${queryString}&signature=${signature}`;

  try {
    const response = await fetch(url, {
      headers: { 'X-MBX-APIKEY': apiKey }
    });
    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json(data);
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Proxy: fetch account info (to verify connection)
app.get('/api/binance/account', async (req, res) => {
  const apiKey = req.headers['x-api-key'];
  const apiSecret = req.headers['x-api-secret'];

  if (!apiKey || !apiSecret) {
    return res.status(400).json({ error: 'Missing credentials' });
  }

  const timestamp = Date.now();
  const qs = `timestamp=${timestamp}&recvWindow=5000`;
  const sig = sign(apiSecret, qs);
  const url = `${BINANCE_BASE}/fapi/v2/account?${qs}&signature=${sig}`;

  try {
    const r = await fetch(url, { headers: { 'X-MBX-APIKEY': apiKey } });
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json(data);
    // Only return safe fields
    res.json({
      totalWalletBalance: data.totalWalletBalance,
      totalUnrealizedProfit: data.totalUnrealizedProfit,
      feeTier: data.feeTier,
      canTrade: data.canTrade
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Vibe Trading Journal running on port ${PORT}`);
});





