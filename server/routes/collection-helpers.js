'use strict';
// Small helpers shared by the publications and installations routes.
const store = require('../store');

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
const optUpload = (p) => (isUpload(p) ? p : null);

function cleanHero(h) {
  if (!h || !isUpload(h.path)) return null;
  return { path: h.path, x: num(h.x, 0, 100, 50), y: num(h.y, 0, 100, 50), zoom: num(h.zoom, 1, 3, 1) };
}
function cleanYear(v) {
  if (v === undefined || v === null || v === '') return null;
  const y = parseInt(v, 10);
  if (Number.isNaN(y) || y < 1900 || y > 2100) throw new Error('Year must be a number like 2026.');
  return y;
}
const cleanId = (v) => (typeof v === 'string' && /^[a-zA-Z0-9-]{1,64}$/.test(v) ? v : null);

// Collect every upload path a record references (for cleanup on edit/delete).
function pathsOf(rec, keys) {
  const set = new Set();
  const add = (p) => { if (isUpload(p)) set.add(p); };
  keys.forEach((k) => {
    const v = rec[k];
    if (!v) return;
    if (Array.isArray(v)) v.forEach((it) => { if (it) { add(it.path); add(it.thumb); } });
    else if (typeof v === 'object') { add(v.path); add(v.thumb); }
    else add(v);
  });
  return set;
}

// Standard CRUD router for a JSON collection.
//   file, key: data file and array name (e.g. 'publications.json', 'publications')
//   sanitize(body) -> clean fields (throws Error with a user-facing message)
//   derive(rec) -> rec with derived fields; mediaKeys: fields holding uploads
function crudRouter({ file, key, label, sanitize, derive, mediaKeys }) {
  const express = require('express');
  const { v4: uuidv4 } = require('uuid');
  const router = express.Router();
  const load = () => {
    const data = store.readJSON(file, { [key]: [] });
    if (!Array.isArray(data[key])) return { [key]: [] };
    return data;
  };
  const save = (data) => store.writeJSON(file, data);
  const sorted = () => [...load()[key]].sort((a, b) => (a.order || 0) - (b.order || 0));

  router.get('/', (req, res) => res.json({ [key]: sorted() }));
  router.get('/:id', (req, res) => {
    const found = load()[key].find((x) => x.id === req.params.id);
    if (!found) return res.status(404).json({ error: label + ' not found.' });
    res.json({ item: found });
  });
  router.post('/', (req, res) => {
    try {
      const clean = sanitize(req.body || {});
      const data = load();
      const rec = derive({
        id: uuidv4(),
        slug: uniqueSlug(slugify(clean.title), data[key], null),
        ...clean,
        order: nextOrder(data[key]),
        createdAt: new Date().toISOString(),
      });
      data[key].push(rec);
      save(data);
      res.status(201).json({ item: rec });
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  router.put('/:id', (req, res) => {
    try {
      const data = load();
      const found = data[key].find((x) => x.id === req.params.id);
      if (!found) return res.status(404).json({ error: label + ' not found.' });
      const before = pathsOf(found, mediaKeys);
      const clean = sanitize(req.body || {});
      Object.assign(found, clean, {
        slug: uniqueSlug(slugify(clean.title), data[key], found.id),
        updatedAt: new Date().toISOString(),
      });
      derive(found);
      save(data);
      const after = pathsOf(found, mediaKeys);
      store.deleteUploads([...before].filter((p) => !after.has(p)));
      res.json({ item: found });
    } catch (err) { res.status(400).json({ error: err.message }); }
  });
  router.delete('/:id', (req, res) => {
    const data = load();
    const idx = data[key].findIndex((x) => x.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: label + ' not found.' });
    const removed = data[key].splice(idx, 1)[0];
    save(data);
    store.deleteUploads([...pathsOf(removed, mediaKeys)]);
    res.json({ ok: true });
  });

  router.publicList = sorted;
  return router;
}

module.exports = { text, num, isUpload, optUpload, cleanHero, cleanYear, cleanId, crudRouter };
