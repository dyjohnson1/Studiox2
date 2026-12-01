'use strict';
// Small file-backed session store so logins survive server restarts.
// Sessions are kept in memory and flushed to data/sessions.json.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const session = require('express-session');
const store = require('./store');

const SESSIONS_FILE = path.join(store.DATA_DIR, 'sessions.json');
const SECRET_FILE = path.join(store.DATA_DIR, '.session-secret');

// Use SESSION_SECRET if set; otherwise create one once and reuse it.
function getSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  store.ensureDirs();
  try {
    const existing = fs.readFileSync(SECRET_FILE, 'utf8').trim();
    if (existing) return existing;
  } catch (e) { /* create below */ }
  const secret = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(SECRET_FILE, secret, { mode: 0o600 });
  return secret;
}

class FileStore extends session.Store {
  constructor() {
    super();
    this.sessions = {};
    this.timer = null;
    try {
      this.sessions = JSON.parse(fs.readFileSync(SESSIONS_FILE, 'utf8')) || {};
    } catch (e) { this.sessions = {}; }
    this.prune();
  }

  prune() {
    const now = Date.now();
    Object.keys(this.sessions).forEach((sid) => {
      const exp = this.sessions[sid] && this.sessions[sid].cookie && this.sessions[sid].cookie.expires;
      if (exp && new Date(exp).getTime() <= now) delete this.sessions[sid];
    });
  }

  flush() {
    if (this.timer) return;
    this.timer = setTimeout(() => {
      this.timer = null;
      try {
        store.ensureDirs();
        const tmp = SESSIONS_FILE + '.' + process.pid + '.tmp';
        fs.writeFileSync(tmp, JSON.stringify(this.sessions), { mode: 0o600 });
        fs.renameSync(tmp, SESSIONS_FILE);
      } catch (e) { console.error('[sessions] write failed:', e.message); }
    }, 200);
  }

  get(sid, cb) {
    const s = this.sessions[sid];
    if (!s) return cb(null, null);
    const exp = s.cookie && s.cookie.expires;
    if (exp && new Date(exp).getTime() <= Date.now()) {
      delete this.sessions[sid];
      this.flush();
      return cb(null, null);
    }
    cb(null, s);
  }
  set(sid, sess, cb) { this.sessions[sid] = JSON.parse(JSON.stringify(sess)); this.flush(); cb && cb(null); }
  touch(sid, sess, cb) { if (this.sessions[sid]) { this.sessions[sid].cookie = JSON.parse(JSON.stringify(sess.cookie)); this.flush(); } cb && cb(null); }
  destroy(sid, cb) { delete this.sessions[sid]; this.flush(); cb && cb(null); }
}

module.exports = { FileStore, getSecret };
