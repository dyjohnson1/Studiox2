'use strict';
// GET /api/backup (admin only): streams a .tar of all content (data/*.json and
// every file under uploads/). Credentials and sessions are never included.
const express = require('express');
const fs = require('fs');
const path = require('path');
const store = require('../store');

const router = express.Router();
const SKIP_DATA = new Set(['users.json', 'sessions.json']);

function octal(n, len) {
  return n.toString(8).padStart(len - 1, '0') + '\0';
}

function tarHeader(name, size, mtime) {
  const h = Buffer.alloc(512, 0);
  h.write(name, 0, 100, 'utf8');
  h.write('0000644\0', 100);
  h.write('0000000\0', 108);
  h.write('0000000\0', 116);
  h.write(octal(size, 12), 124);
  h.write(octal(Math.floor(mtime / 1000), 12), 136);
  h.write('        ', 148); // checksum placeholder (8 spaces)
  h.write('0', 156);
  h.write('ustar\0', 257);
  h.write('00', 263);
  let sum = 0;
  for (let i = 0; i < 512; i++) sum += h[i];
  h.write(sum.toString(8).padStart(6, '0') + '\0 ', 148);
  return h;
}

function walk(dir, base, out) {
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
    const abs = path.join(dir, e.name);
    const rel = base + '/' + e.name;
    if (e.isDirectory()) walk(abs, rel, out);
    else if (e.isFile()) out.push({ abs, rel });
  });
}

function collectFiles() {
  const files = [];
  if (fs.existsSync(store.DATA_DIR)) {
    fs.readdirSync(store.DATA_DIR).forEach((f) => {
      if (f.endsWith('.json') && !SKIP_DATA.has(f)) {
        files.push({ abs: path.join(store.DATA_DIR, f), rel: 'data/' + f });
      }
    });
  }
  walk(store.UPLOADS_DIR, 'uploads', files);
  return files.filter((f) => Buffer.byteLength(f.rel) <= 100);
}

router.get('/', async (req, res) => {
  const stamp = new Date().toISOString().slice(0, 10);
  res.setHeader('Content-Type', 'application/x-tar');
  res.setHeader('Content-Disposition', `attachment; filename="xhs-backup-${stamp}.tar"`);
  try {
    for (const f of collectFiles()) {
      const st = fs.statSync(f.abs);
      res.write(tarHeader(f.rel, st.size, st.mtimeMs));
      await new Promise((resolve, reject) => {
        const rs = fs.createReadStream(f.abs);
        rs.on('error', reject);
        rs.on('end', resolve);
        rs.pipe(res, { end: false });
      });
      const pad = (512 - (st.size % 512)) % 512;
      if (pad) res.write(Buffer.alloc(pad, 0));
    }
    res.end(Buffer.alloc(1024, 0)); // end-of-archive marker
  } catch (err) {
    console.error('[backup] failed:', err.message);
    res.destroy(err);
  }
});

module.exports = router;
