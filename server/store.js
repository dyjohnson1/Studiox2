'use strict';
const fs = require('fs');
const path = require('path');

// Storage locations can be moved onto a persistent disk in production by
// setting DATA_DIR and UPLOADS_DIR (e.g. /var/data/data, /var/data/uploads).
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(__dirname, '..', 'data');
const UPLOADS_DIR = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.join(__dirname, '..', 'uploads');
const WORKS_UPLOAD_DIR = path.join(UPLOADS_DIR, 'works');

// Ensure required directories exist on startup.
function ensureDirs() {
  [DATA_DIR, UPLOADS_DIR, WORKS_UPLOAD_DIR].forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
}

function filePath(name) {
  return path.join(DATA_DIR, name);
}

// Read a JSON file, returning `fallback` if it does not exist or is corrupt.
function readJSON(name, fallback) {
  const fp = filePath(name);
  try {
    if (!fs.existsSync(fp)) return fallback;
    const raw = fs.readFileSync(fp, 'utf8');
    if (!raw.trim()) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.error(`[store] Failed to read ${name}:`, err.message);
    return fallback;
  }
}

// Atomically write a JSON file (write to temp then rename).
function writeJSON(name, data) {
  ensureDirs();
  const fp = filePath(name);
  const tmp = `${fp}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, fp);
}

// Map a public upload URL (e.g. /uploads/works/x.jpg) to a file inside
// UPLOADS_DIR. Returns null for anything outside that folder.
function uploadDiskPath(publicPath) {
  const p = String(publicPath || '');
  if (!p.startsWith('/uploads/')) return null;
  const disk = path.resolve(UPLOADS_DIR, p.slice('/uploads/'.length));
  if (disk !== UPLOADS_DIR && !disk.startsWith(UPLOADS_DIR + path.sep)) return null;
  return disk;
}

// Delete uploaded files by public path; ignores anything outside UPLOADS_DIR.
function deleteUploads(paths) {
  (paths || []).forEach((p) => {
    try {
      const disk = uploadDiskPath(p);
      if (disk && fs.existsSync(disk)) fs.unlinkSync(disk);
    } catch (err) {
      console.error('[store] Failed to delete upload', p, err.message);
    }
  });
}

module.exports = {
  uploadDiskPath,
  deleteUploads,
  DATA_DIR,
  UPLOADS_DIR,
  WORKS_UPLOAD_DIR,
  ensureDirs,
  readJSON,
  writeJSON,
};
