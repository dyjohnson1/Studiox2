'use strict';
const express = require('express');
const store = require('../store');

const router = express.Router();
const FILE = 'settings.json';

const DEFAULTS = {
  heroTitle: '',
  heroMeta: '',
  heroImage: null,
  heroPos: { x: 50, y: 50, zoom: 1 },
};

// Focal point (x, y in %) and zoom (1-3) used to position an image in its frame.
function cleanPos(p) {
  const n = (v, lo, hi, d) => {
    const x = parseFloat(v);
    return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d;
  };
  p = p || {};
  return { x: n(p.x, 0, 100, 50), y: n(p.y, 0, 100, 50), zoom: n(p.zoom, 1, 3, 1) };
}

function load() {
  const data = store.readJSON(FILE, { settings: { ...DEFAULTS } });
  const settings = Object.assign({ ...DEFAULTS }, data.settings || {});
  settings.heroPos = cleanPos(settings.heroPos);
  return { settings };
}

function save(settings) {
  store.writeJSON(FILE, { settings });
}

// GET /api/settings - the single hero/settings record
router.get('/', (req, res) => {
  res.json(load());
});

// PUT /api/settings - update the hero/settings record
router.put('/', (req, res) => {
  const body = req.body || {};
  const heroImage = body.heroImage ? String(body.heroImage) : null;
  if (heroImage && !heroImage.startsWith('/uploads/')) {
    return res.status(400).json({ error: 'Invalid hero image path.' });
  }
  const settings = {
    heroTitle: String(body.heroTitle || '').trim(),
    heroMeta: String(body.heroMeta || '').trim(),
    heroImage,
    heroPos: cleanPos(body.heroPos),
    updatedAt: new Date().toISOString(),
  };
  save(settings);
  res.json({ settings });
});

module.exports = router;
