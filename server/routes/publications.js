'use strict';
// Publications: artist books and catalogs, shown page by page.
// Pages are images (the admin turns a PDF into one image per page in the
// browser), so the PDF itself is never stored or served.
const { text, isUpload, optUpload, cleanYear, cleanId, crudRouter } = require('./collection-helpers');

const MAX_PAGES = 400;

function cleanPage(p) {
  if (!p || !isUpload(p.path)) return null;
  const w = parseInt(p.w, 10), h = parseInt(p.h, 10);
  return {
    path: p.path,
    thumb: optUpload(p.thumb),
    w: Number.isFinite(w) && w > 0 ? w : null,
    h: Number.isFinite(h) && h > 0 ? h : null,
  };
}

function sanitize(body) {
  const title = text(body.title, 200);
  if (!title) throw new Error('Title is required.');
  const pages = (Array.isArray(body.pages) ? body.pages : []).map(cleanPage).filter(Boolean);
  if (pages.length > MAX_PAGES) throw new Error('A publication can have at most ' + MAX_PAGES + ' pages.');
  return {
    title,
    kind: text(body.kind, 60) || 'Artist book',
    year: cleanYear(body.year),
    description: text(body.description, 3000),
    cover: optUpload(body.cover),
    pages,
    spreads: body.spreads !== false, // desktop: show facing pages side by side
    exhibitionId: cleanId(body.exhibitionId),
  };
}

// Public pages read these directly.
function derive(rec) {
  rec.pageCount = rec.pages.length;
  rec.image = rec.cover || (rec.pages[0] && (rec.pages[0].thumb || rec.pages[0].path)) || null;
  return rec;
}

module.exports = crudRouter({
  file: 'publications.json',
  key: 'publications',
  label: 'Publication',
  sanitize,
  derive,
  mediaKeys: ['cover', 'pages'],
});
module.exports.MAX_PAGES = MAX_PAGES;
