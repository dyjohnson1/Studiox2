'use strict';
// Installations: workshops, community, public and research projects.
const { text, isUpload, cleanHero, cleanYear, cleanId, crudRouter } = require('./collection-helpers');

const TYPES = ['workshop', 'community', 'public', 'research'];
const MAX_PHOTOS = 30;

function sanitize(body) {
  const title = text(body.title, 200);
  if (!title) throw new Error('Title is required.');
  const type = String(body.type || '').trim().toLowerCase();
  if (!TYPES.includes(type)) throw new Error('Type must be one of: ' + TYPES.join(', ') + '.');
  const photos = (Array.isArray(body.photos) ? body.photos : [])
    .filter((p) => p && isUpload(p.path))
    .slice(0, MAX_PHOTOS)
    .map((p) => ({ type: p.type === 'video' ? 'video' : 'image', path: p.path, label: text(p.label, 120) }));
  return {
    title,
    type,
    partner: text(body.partner, 200),
    location: text(body.location, 200),
    dateLabel: text(body.dateLabel, 100),
    year: cleanYear(body.year),
    participants: text(body.participants, 200),
    role: text(body.role, 200),
    description: text(body.description, 8000),
    hero: cleanHero(body.hero),
    photos,
    exhibitionId: cleanId(body.exhibitionId),
    publicationId: cleanId(body.publicationId),
  };
}

function derive(rec) {
  const first = rec.photos.find((p) => p.type !== 'video');
  rec.image = rec.hero ? rec.hero.path : (first ? first.path : null);
  rec.heroPos = rec.hero ? { x: rec.hero.x, y: rec.hero.y, zoom: rec.hero.zoom } : null;
  return rec;
}

module.exports = crudRouter({
  file: 'installations.json',
  key: 'installations',
  label: 'Installation',
  sanitize,
  derive,
  mediaKeys: ['hero', 'photos'],
});
module.exports.TYPES = TYPES;
module.exports.MAX_PHOTOS = MAX_PHOTOS;
