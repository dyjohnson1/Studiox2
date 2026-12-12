/* Xavier Haughton Studios — shared admin helpers */
(function () {
  const API = {
    async request(method, url, body, isForm) {
      const opts = { method, headers: {}, credentials: 'same-origin' };
      if (body !== undefined && body !== null) {
        if (isForm) {
          opts.body = body; // FormData
        } else {
          opts.headers['Content-Type'] = 'application/json';
          opts.body = JSON.stringify(body);
        }
      }
      const res = await fetch(url, opts);
      let data = null;
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        data = await res.json().catch(() => null);
      }
      if (!res.ok) {
        // Session expired/invalid: send the user to login instead of failing silently.
        if (res.status === 401 && !/\/api\/(login|me)$/.test(url)
            && !window.location.pathname.endsWith('/login.html')) {
          window.location.href = '/admin/login.html?expired=1';
          throw new Error('Your session expired. Please log in again.');
        }
        const msg = (data && data.error) || `Request failed (${res.status})`;
        const err = new Error(msg);
        err.status = res.status;
        throw err;
      }
      return data;
    },
    get(url) { return this.request('GET', url); },
    post(url, body) { return this.request('POST', url, body); },
    put(url, body) { return this.request('PUT', url, body); },
    del(url) { return this.request('DELETE', url); },
    upload(url, formData) { return this.request('POST', url, formData, true); },
  };

  // Ensure the current user is authenticated; redirect to login if not.
  async function requireSession() {
    try {
      const me = await API.get('/api/me');
      if (!me || !me.authenticated) {
        window.location.href = '/admin/login.html';
        return null;
      }
      return me.user;
    } catch (e) {
      window.location.href = '/admin/login.html';
      return null;
    }
  }

  // Render the shared top bar into an element with id="adminBar".
  function renderBar(active, user) {
    const el = document.getElementById('adminBar');
    if (!el) return;
    el.innerHTML =
      '<a class="brand" href="/admin/dashboard.html">Xavier Haughton Studios</a>' +
      '<div class="bar-links">' +
      '<a href="/" target="_blank" rel="noopener">View Live Site ↗</a>' +
      linkTag('/admin/dashboard.html', 'Dashboard', active) +
      linkTag('/admin/hero-form.html', 'Hero', active) +
      linkTag('/admin/exhibition-form.html', 'Exhibitions', active) +
      linkTag('/admin/installation-form.html', 'Installations', active) +
      linkTag('/admin/publication-form.html', 'Publications', active) +
      linkTag('/admin/acquire-form.html', 'Acquire', active) +
      linkTag('/admin/series-form.html', 'Series', active) +
      linkTag('/admin/work-form.html', 'Work', active) +
      linkTag('/admin/writing-form.html', 'Writings', active) +
      linkTag('/admin/access-control.html', 'Access', active) +
      (user ? '<span class="who">' + escapeHtml(user.username) + '</span>' : '') +
      '<button class="btn-logout" id="logoutBtn">Log out</button>' +
      '</div>';
    const lo = document.getElementById('logoutBtn');
    if (lo) lo.addEventListener('click', async () => {
      await API.post('/api/logout').catch(() => {});
      window.location.href = '/admin/login.html';
    });

    // Insert a Back button just under the bar (skip on the dashboard itself).
    if (active !== 'dashboard' && !document.getElementById('adminBackRow')) {
      const row = document.createElement('div');
      row.id = 'adminBackRow';
      row.className = 'admin-back-row';
      row.innerHTML = '<button type="button" class="btn-back" id="adminBackBtn">← Back</button>';
      el.insertAdjacentElement('afterend', row);
      const back = document.getElementById('adminBackBtn');
      back.addEventListener('click', () => {
        // Go to the previous page if we came from within the app, else dashboard.
        if (document.referrer && document.referrer.indexOf(window.location.origin) === 0
            && document.referrer !== window.location.href) {
          history.back();
        } else {
          window.location.href = '/admin/dashboard.html';
        }
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Reusable media manager: manages an array of {type,path,order,isHero} items
  // with upload (image or video), reorder, hero selection, and removal.
  // Renders into a container element; call getItems() to read the current list.
  //
  //   const mm = Admin.createMediaManager({
  //     slotsEl, fileInput, statusEl, max: 5, hero: true,
  //     accept: 'image+video', onError: (msg)=>showMsg(msg,'error')
  //   });
  //   mm.set(existingArray); mm.getItems();
  // ---------------------------------------------------------------------------
  function createMediaManager(opts) {
    const slotsEl = opts.slotsEl;
    const fileInput = opts.fileInput;
    const statusEl = opts.statusEl || null;
    const max = opts.max || 5;
    const useHero = opts.hero !== false;
    const onError = opts.onError || function () {};
    let items = [];

    function preview(item) {
      if (item.type === 'video') {
        return '<video src="' + escapeHtml(item.path) + '" muted playsinline preload="metadata" style="width:100%;height:100%;object-fit:cover;"></video>' +
          '<span class="media-badge">Video</span>';
      }
      return '<img src="' + escapeHtml(item.path) + '" alt="">';
    }

    function render() {
      items.sort((a, b) => a.order - b.order);
      items.forEach((it, i) => { it.order = i + 1; });
      if (useHero && items.length && !items.some((i) => i.isHero)) items[0].isHero = true;

      let html = '';
      for (let i = 0; i < max; i++) {
        const it = items[i];
        if (it) {
          html += '<div class="img-slot">' + preview(it) +
            '<div class="reorder">' +
            (i > 0 ? '<button type="button" data-act="up" data-i="' + i + '">↑</button>' : '') +
            (i < items.length - 1 ? '<button type="button" data-act="down" data-i="' + i + '">↓</button>' : '') +
            '</div>' +
            '<div class="slot-tools">' +
            (useHero ? '<label><input type="radio" name="mm-hero" data-i="' + i + '"' + (it.isHero ? ' checked' : '') + '> Hero</label>' : '<span></span>') +
            '<button type="button" data-act="remove" data-i="' + i + '">Remove</button>' +
            '</div></div>';
        } else {
          html += '<div class="img-slot"><div class="slot-empty">Empty slot</div></div>';
        }
      }
      slotsEl.innerHTML = html;

      slotsEl.querySelectorAll('[data-act]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = parseInt(btn.dataset.i, 10);
          const act = btn.dataset.act;
          if (act === 'remove') items.splice(i, 1);
          else if (act === 'up') swap(i, i - 1);
          else if (act === 'down') swap(i, i + 1);
          if (useHero && items.length && !items.some((x) => x.isHero)) items[0].isHero = true;
          render();
        });
      });
      if (useHero) {
        slotsEl.querySelectorAll('input[name="mm-hero"]').forEach((radio) => {
          radio.addEventListener('change', () => {
            const i = parseInt(radio.dataset.i, 10);
            items.forEach((it, idx) => { it.isHero = idx === i; });
          });
        });
      }
    }

    function swap(a, b) {
      if (b < 0 || b >= items.length) return;
      const t = items[a]; items[a] = items[b]; items[b] = t;
      items.forEach((it, i) => { it.order = i + 1; });
    }

    if (fileInput) {
      fileInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (items.length >= max) {
          onError('You can add at most ' + max + ' media items.');
          e.target.value = '';
          return;
        }
        if (statusEl) statusEl.textContent = 'Uploading…';
        try {
          const fd = new FormData();
          fd.append('media', file);
          const res = await API.upload('/api/upload', fd);
          items.push({
            type: res.type || 'image',
            path: res.path,
            order: items.length + 1,
            isHero: useHero && items.length === 0,
          });
          if (useHero && !items.some((i) => i.isHero)) items[0].isHero = true;
          render();
          if (statusEl) statusEl.textContent = '';
        } catch (err) {
          if (statusEl) statusEl.textContent = '';
          onError(err.message);
        }
        e.target.value = '';
      });
    }

    return {
      set(arr) {
        items = (arr || []).map((it, i) => ({
          type: it.type === 'video' ? 'video' : 'image',
          path: it.path,
          order: it.order || i + 1,
          isHero: !!it.isHero,
        }));
        render();
      },
      getItems() {
        return items.map((it, i) => ({ type: it.type || 'image', path: it.path, order: i + 1, isHero: !!it.isHero }));
      },
      render,
      count() { return items.length; },
    };
  }

  function linkTag(href, label, active) {
    const cls = active === label.toLowerCase() ? ' class="active"' : '';
    return '<a href="' + href + '"' + cls + '>' + label + '</a>';
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  // Show a message in an element with id="msg".
  function showMsg(text, type) {
    const el = document.getElementById('msg');
    if (!el) return;
    el.textContent = text;
    el.className = 'msg show ' + (type || 'error');
    if (type === 'success') {
      setTimeout(() => { el.className = 'msg'; }, 4000);
    }
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function qs(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  // ---------------------------------------------------------------------------
  // Reposition frame: drag an image inside a frame and zoom, with live previews
  // of every other frame the image appears in. Non-destructive: stores the path
  // plus a focal point (x, y in %) and zoom; the original file is untouched.
  // The CSS below is identical to what the public site uses.
  //
  //   const rp = Admin.createRepositioner({
  //     mount, maxSize: 2400, onError,
  //     frames: [{ label, ratio, width, main: true }, { label, ratio, width }, ...]
  //   });
  //   rp.set({ path, x, y, zoom }); rp.get() -> {path,x,y,zoom} | null
  // ---------------------------------------------------------------------------
  function posStyle(p) {
    const x = p.x, y = p.y, z = p.zoom;
    return 'width:100%;height:100%;object-fit:cover;display:block;object-position:' + x + '% ' + y +
      '%;transform:scale(' + z + ');transform-origin:' + x + '% ' + y + '%;';
  }

  function createRepositioner(opts) {
    const mount = opts.mount;
    const frames = opts.frames;
    const mainFrame = frames.find((f) => f.main) || frames[0];
    const others = frames.filter((f) => f !== mainFrame);
    const onError = opts.onError || function () {};
    let st = null; // { path, x, y, zoom }
    let natural = null; // { w, h } of the image, for drag math

    mount.innerHTML =
      '<div class="rp">' +
        '<div class="rp-main">' +
          '<div class="rp-label">' + escapeHtml(mainFrame.label) + ' <span>(drag the image to move it; drag the phone preview to set left/right)</span></div>' +
          '<div class="rp-frame" style="width:' + mainFrame.width + 'px;aspect-ratio:' + mainFrame.ratio + ';"></div>' +
          '<div class="rp-zoom"><span>Zoom</span><input type="range" min="100" max="300" step="1" value="100"><span class="rp-zv">100%</span></div>' +
          '<div class="rp-actions">' +
            '<label class="btn small secondary rp-choose">Choose image<input type="file" accept="image/jpeg,image/png,image/webp" hidden></label>' +
            '<button type="button" class="btn small secondary rp-reset">Reset position</button>' +
            '<button type="button" class="btn small danger rp-remove">Remove</button>' +
            '<span class="rp-status"></span>' +
          '</div>' +
        '</div>' +
        '<div class="rp-previews">' + others.map((f, i) =>
          '<div class="rp-pv"><div class="rp-label">' + escapeHtml(f.label) + '</div>' +
          '<div class="rp-pframe" data-i="' + i + '" style="touch-action:none;cursor:grab;width:' + f.width + 'px;aspect-ratio:' + f.ratio + ';"></div></div>'
        ).join('') + '</div>' +
      '</div>';

    const frameEl = mount.querySelector('.rp-frame');
    const zoomEl = mount.querySelector('.rp-zoom input');
    const zoomVal = mount.querySelector('.rp-zv');
    const statusEl = mount.querySelector('.rp-status');
    const previewEls = mount.querySelectorAll('.rp-pframe');

    function render() {
      const html = (s) => '<img src="' + escapeHtml(s.path) + '" alt="" draggable="false" style="' + posStyle(s) + '">';
      if (!st) {
        frameEl.innerHTML = '<div class="rp-empty">No image yet. Choose one to position it.</div>';
        previewEls.forEach((el) => { el.innerHTML = ''; });
        frameEl.classList.remove('has-img');
        zoomEl.disabled = true;
        return;
      }
      frameEl.classList.add('has-img');
      zoomEl.disabled = false;
      frameEl.innerHTML = html(st) + '<div class="rp-grid"></div>';
      previewEls.forEach((el) => { el.innerHTML = html(st); });
      zoomEl.value = Math.round(st.zoom * 100);
      zoomVal.textContent = Math.round(st.zoom * 100) + '%';
    }

    function loadNatural(path) {
      natural = null;
      const im = new Image();
      im.onload = () => { natural = { w: im.naturalWidth, h: im.naturalHeight }; };
      im.src = path;
    }

    // --- drag to move (works in the main frame and in every preview frame) ---
    // The picture is positioned by object-position (x,y) and then scaled about the same
    // point, so a 1% change in x moves the picture by (zoom*overflow + frame*(zoom-1))/100 px.
    // Dividing the pointer movement by that keeps the picture under your finger at any zoom.
    // Each frame uses its own size, so dragging the narrow phone preview is what lets you
    // choose the left/right position (a wide frame has no sideways room at 100% zoom).
    function attachDrag(el) {
      let drag = null;
      el.addEventListener('pointerdown', (e) => {
        if (!st || !natural) return;
        const fw = el.clientWidth, fh = el.clientHeight;
        const s = Math.max(fw / natural.w, fh / natural.h);
        const z = st.zoom;
        drag = {
          sx: e.clientX, sy: e.clientY, x0: st.x, y0: st.y,
          kx: z * Math.max(0, natural.w * s - fw) + fw * (z - 1),
          ky: z * Math.max(0, natural.h * s - fh) + fh * (z - 1),
        };
        el.setPointerCapture(e.pointerId);
        el.classList.add('dragging');
        e.preventDefault();
      });
      el.addEventListener('pointermove', (e) => {
        if (!drag) return;
        const clamp = (v) => Math.min(100, Math.max(0, v));
        if (drag.kx > 1) st.x = Math.round(clamp(drag.x0 - ((e.clientX - drag.sx) / drag.kx) * 100) * 10) / 10;
        if (drag.ky > 1) st.y = Math.round(clamp(drag.y0 - ((e.clientY - drag.sy) / drag.ky) * 100) * 10) / 10;
        render();
      });
      const end = () => { drag = null; el.classList.remove('dragging'); };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
    }
    attachDrag(frameEl);
    previewEls.forEach(attachDrag);

    // --- zoom ---
    zoomEl.addEventListener('input', () => {
      if (!st) return;
      st.zoom = parseInt(zoomEl.value, 10) / 100;
      render();
    });

    // --- buttons ---
    mount.querySelector('.rp-reset').addEventListener('click', () => {
      if (!st) return;
      st.x = 50; st.y = 50; st.zoom = 1; render();
    });
    mount.querySelector('.rp-remove').addEventListener('click', () => { st = null; natural = null; render(); });

    // --- upload (larger max size so big frames stay sharp) ---
    mount.querySelector('.rp-choose input').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      statusEl.textContent = 'Uploading…';
      try {
        const fd = new FormData();
        fd.append('media', file);
        const res = await API.upload('/api/upload?max=' + (opts.maxSize || 2400), fd);
        st = { path: res.path, x: 50, y: 50, zoom: 1 };
        loadNatural(res.path);
        statusEl.textContent = '';
        render();
      } catch (err) {
        statusEl.textContent = '';
        onError(err.message);
      }
      e.target.value = '';
    });

    render();
    return {
      set(h) {
        st = h && h.path ? { path: h.path, x: +h.x, y: +h.y, zoom: +h.zoom || 1 } : null;
        if (st) { if (!Number.isFinite(st.x)) st.x = 50; if (!Number.isFinite(st.y)) st.y = 50; loadNatural(st.path); }
        render();
      },
      get() { return st ? { path: st.path, x: st.x, y: st.y, zoom: st.zoom } : null; },
    };
  }

  window.Admin = { API, requireSession, renderBar, showMsg, escapeHtml, qs, createMediaManager, createRepositioner };
})();
