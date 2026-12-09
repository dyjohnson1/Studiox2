'use strict';
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const store = require('../store');

const router = express.Router();
const FILE = 'exhibitions.json';

const STATUSES = ['current', 'upcoming', 'past'];
const LAYOUTS = ['grid', 'slideshow'];
const MAX_WORKS = 15;
const MAX_VIEWS = 5;

function load() {
  const data = store.readJSON(FILE, { exhibitions: [] });
  if (!Array.isArray(data.exhibitions)) return { exhibitions: [] };
  return data;
}
function save(data) { store.writeJSON(FILE, data); }
function slugify(t) {
  return String(t).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
function uniqueSlug(base, items, excludeId) {
  let slug = base || 'item';
  let n = 2;
  while (items.some((i) => i.slug === slug && i.id !== excludeId)) slug = base + '-' + n++;
  return slug;
}
function nextOrder(items) {
  return items.length ? Math.max(...items.map((i) => i.order || 0)) + 1 : 1;
}

const num = (v, lo, hi, d) => {
  const x = parseFloat(v);
  return Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d;
};
const text = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
const isUpload = (p) => typeof p === 'string' && p.startsWith('/uploads/');

function cleanHero(h) {
  if (!h || !isUpload(h.path)) return null;
  return { path: h.path, x: num(h.x, 0, 100, 50), y: num(h.y, 0, 100, 50), zoom: num(h.zoom, 1, 3, 1) };
}

function cleanDim(v) {
  if (v === undefined || v === null || v === '') return null;
  const n = parseFloat(v);
  return Number.isNaN(n) ? null : n;
}

function cleanWork(w) {
  w = w || {};
  const views = (Array.isArray(w.views) ? w.views : [])
    .filter((v) => v && isUpload(v.path))
    .slice(0, MAX_VIEWS)
    .map((v) => ({
      type: v.type === 'video' ? 'video' : 'image',
      path: v.path,
      label: text(v.label, 40),
    }));
  const d = w.dimensions || {};
  return {
    id: typeof w.id === 'string' && w.id ? w.id : uuidv4(),
    title: text(w.title, 200),
    year: text(w.year, 20),
    medium: text(w.medium, 200),
    dimensions: { height: cleanDim(d.height), width: cleanDim(d.width), depth: cleanDim(d.depth) },
    description: text(w.description, 3000),
    views,
  };
}

// Convert a legacy flat media list (or single image) into works with one view each.
function worksFromLegacy(ex) {
  const media = Array.isArray(ex.media) ? ex.media : [];
  const list = media.length ? media : (ex.image ? [{ type: 'image', path: ex.image }] : []);
  return list.filter((m) => m && isUpload(m.path)).slice(0, MAX_WORKS).map((m) => cleanWork({
    views: [{ type: m.type, path: m.path }],
  }));
}

// Fields derived from works/hero that the public pages use directly.
function withDerived(ex) {
  const firstView = ex.works && ex.works[0] && ex.works[0].views[0];
  const src = ex.hero ? ex.hero.path : (firstView && firstView.type !== 'video' ? firstView.path : null);
  ex.image = src || null;
  ex.heroPos = ex.hero ? { x: ex.hero.x, y: ex.hero.y, zoom: ex.hero.zoom } : null;
  return ex;
}

function allPaths(ex) {
  const set = new Set();
  if (ex.hero && ex.hero.path) set.add(ex.hero.path);
  (ex.works || []).forEach((w) => (w.views || []).forEach((v) => set.add(v.path)));
  (ex.media || []).forEach((m) => m && m.path && set.add(m.path));
  if (ex.image) set.add(ex.image);
  return set;
}

function sanitize(body) {
  const title = text(body.title, 200);
  if (!title) throw new Error('Title is required.');

  let year = null;
  if (body.year !== undefined && body.year !== null && body.year !== '') {
    year = parseInt(body.year, 10);
    if (Number.isNaN(year)) throw new Error('Year must be a number.');
  }
  const status = String(body.status || '').trim().toLowerCase();
  if (status && !STATUSES.includes(status)) throw new Error(`status must be one of: ${STATUSES.join(', ')}`);
  const layout = String(body.layout || 'grid').trim().toLowerCase();
  if (!LAYOUTS.includes(layout)) throw new Error(`layout must be one of: ${LAYOUTS.join(', ')}`);

  let works;
  if (Array.isArray(body.works)) works = body.works.slice(0, MAX_WORKS).map(cleanWork);
  else works = worksFromLegacy(body); // old clients still sending media[] / image

  let hero = cleanHero(body.hero);
  if (!hero && !Array.isArray(body.works) && body.image && isUpload(body.image)) {
    hero = cleanHero({ path: body.image });
  }

  return {
    title,
    venue: text(body.venue, 200),
    location: text(body.location, 200),
    dateLabel: text(body.dateLabel, 100),
    year,
    status: status || 'past',
    layout,
    hero,
    works,
  };
}

// One-time upgrade of records saved before works/hero existed. Safe to run on every start.
function migrate() {
  const data = load();
  let changed = false;
  data.exhibitions.forEach((ex) => {
    if (Array.isArray(ex.works)) return;
    const heroItem = (ex.media || []).find((m) => m && m.isHero) || null;
    const heroPath = (heroItem && heroItem.path) || ex.image || null;
    ex.layout = 'grid';
    ex.hero = isUpload(heroPath) ? { path: heroPath, x: 50, y: 50, zoom: 1 } : null;
    ex.works = worksFromLegacy(ex);
    delete ex.media;
    withDerived(ex);
    changed = true;
  });
  if (changed) save(data);
  return changed;
}

router.get('/', (req, res) => {
  const data = load();
  const exhibitions = [...data.exhibitions].sort((a, b) => (a.order || 0) - (b.order || 0));
  res.json({ exhibitions });
});

router.get('/:id', (req, res) => {
  const found = load().exhibitions.find((e) => e.id === req.params.id);
  if (!found) return res.status(404).json({ error: 'Exhibition not found.' });
  res.json({ exhibition: found });
});

router.post('/', (req, res) => {
  try {
    const clean = sanitize(req.body);
    const data = load();
    const exhibition = withDerived({
      id: uuidv4(),
      slug: uniqueSlug(slugify(clean.title), data.exhibitions, null),
      ...clean,
      order: nextOrder(data.exhibitions),
      createdAt: new Date().toISOString(),
    });
    data.exhibitions.push(exhibition);
    save(data);
    res.status(201).json({ exhibition });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', (req, res) => {
  try {
    const data = load();
    const found = data.exhibitions.find((e) => e.id === req.params.id);
    if (!found) return res.status(404).json({ error: 'Exhibition not found.' });

    const before = allPaths(found);
    const clean = sanitize(req.body);
    Object.assign(found, clean, {
      slug: uniqueSlug(slugify(clean.title), data.exhibitions, found.id),
      updatedAt: new Date().toISOString(),
    });
    delete found.media;
    withDerived(found);
    if (Object.prototype.hasOwnProperty.call(req.body, 'order')) {
      const ord = parseInt(req.body.order, 10);
      if (!Number.isNaN(ord)) found.order = ord;
    }
    save(data);
    const after = allPaths(found);
    store.deleteUploads([...before].filter((p) => !after.has(p)));
    res.json({ exhibition: found });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', (req, res) => {
  const data = load();
  const idx = data.exhibitions.findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Exhibition not found.' });
  const removed = data.exhibitions.splice(idx, 1)[0];
  save(data);
  store.deleteUploads([...allPaths(removed)]);
  res.json({ ok: true });
});

module.exports = router;
module.exports.migrate = migrate;
module.exports.STATUSES = STATUSES;
module.exports.LAYOUTS = LAYOUTS;
