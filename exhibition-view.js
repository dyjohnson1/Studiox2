/* Xavier Haughton Studios: exhibition page renderer.
   XHSExhibition.render(exhibition, mainEl)
   Layouts: "grid" (hero banner + work cards) and "slideshow" (works one by one).
   Both open a full-screen viewer showing the work's views, title, description and details. */
(function () {
  var CSS = [
    '.xe-back{font:13px Inter,sans-serif;color:#999;text-decoration:none;display:inline-block;margin-bottom:34px;transition:opacity .2s}.xe-back:hover{opacity:.5}',
    '.xe-banner{position:relative;width:100%;aspect-ratio:13/5;overflow:hidden;background:#ecebe8;margin-bottom:56px}',
    '.xe-tag{font:11px Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#111;border:1px solid #111;padding:5px 11px;display:inline-block;margin-bottom:20px}',
    '.xe-head{display:grid;grid-template-columns:1.4fr 1fr;gap:70px;align-items:end;margin-bottom:64px}',
    '.xe-head h1{font-family:var(--serif);font-size:clamp(40px,5.5vw,64px);font-weight:500;line-height:1.02}',
    '.xe-meta{font-family:var(--serif);font-size:20px;color:#555;line-height:1.5}',
    '.xe-head.bar{border-bottom:1px solid #111;padding-bottom:30px;margin-bottom:44px}.xe-head.bar .xe-meta{text-align:right}',
    '.xe-sec{display:flex;justify-content:space-between;font:12px Inter,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#999;margin-bottom:28px}',
    /* grid */
    '.xe-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:34px 28px}',
    '.xe-card{position:relative;cursor:pointer;outline:none}',
    '.xe-ph{position:relative;aspect-ratio:4/5}',
    '.xe-in{position:absolute;inset:0;overflow:hidden;background:#ecebe8}',
    '.xe-m{position:absolute;inset:0}',
    '.xe-in img,.xe-in video{width:100%;height:100%;object-fit:cover;display:block}',
    '.xe-dots{position:absolute;bottom:12px;left:0;right:0;display:flex;gap:6px;justify-content:center;z-index:3;pointer-events:none}',
    '.xe-dots i{width:6px;height:6px;border-radius:50%;background:rgba(17,17,17,.28);display:block}.xe-dots i.on{background:rgba(17,17,17,.75)}',
    '.xe-arr{position:absolute;top:50%;margin-top:-20px;width:40px;height:40px;border:0;background:rgba(255,255,255,.9);font:22px/40px Inter,sans-serif;color:#111;cursor:pointer;z-index:4;opacity:0;transition:opacity .2s;padding:0}',
    '.xe-card:hover .xe-arr,.xe-card:focus-within .xe-arr{opacity:1}.xe-arr.p{left:10px}.xe-arr.n{right:10px}',
    '@media(hover:none){.xe-card .xe-arr{display:none}}',
    '.xe-t{font-family:var(--serif);font-style:italic;font-weight:500;font-size:20px;margin-top:14px;line-height:1.2}',
    '.xe-s{font:12px Inter,sans-serif;color:#999;margin-top:4px;letter-spacing:.02em}',
    '.xe-card:focus-visible .xe-in{outline:2px solid #111;outline-offset:3px}',
    /* slideshow */
    '.xe-ss{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:70px;align-items:start;margin-bottom:50px}',
    '.xe-stage{position:relative;height:min(76vh,760px);background:#f1f0ee;overflow:hidden}',
    '.xe-stage img,.xe-stage video{width:100%;height:100%;object-fit:contain;display:block}.xe-stage img{cursor:zoom-in}',
    '.xe-stage .xe-arr{opacity:1;background:rgba(255,255,255,.88)}',
    '.xe-thumbs{display:flex;gap:12px;margin-top:16px;flex-wrap:wrap;align-items:center}',
    '.xe-th{width:92px;height:92px;overflow:hidden;cursor:pointer;border:0;padding:0;background:#ecebe8;outline:1px solid #e4e4e4;outline-offset:2px}',
    '.xe-th.on{outline:2px solid #111}.xe-th img,.xe-th video{width:100%;height:100%;object-fit:cover;display:block}',
    '.xe-thl{font:12px Inter,sans-serif;color:#999;margin-left:6px}',
    '.xe-film{display:flex;gap:12px;overflow-x:auto;padding:4px 4px 10px}',
    '.xe-fi{flex:0 0 auto;width:110px;height:110px;overflow:hidden;cursor:pointer;border:0;padding:0;background:#ecebe8;opacity:.55;transition:opacity .2s;outline-offset:2px}',
    '.xe-fi.on{opacity:1;outline:2px solid #111}.xe-fi:hover{opacity:1}.xe-fi img,.xe-fi video{width:100%;height:100%;object-fit:cover;display:block}',
    /* details block (slideshow + viewer) */
    '.xe-cnt{font:11px Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#999}',
    '.xe-dt{font-family:var(--serif);font-style:italic;font-weight:500;font-size:clamp(32px,3.4vw,44px);line-height:1.05;margin:16px 0 8px}',
    '.xe-dy{font:14px Inter,sans-serif;color:#555}',
    '.xe-rows{margin:26px 0;border-top:1px solid #e4e4e4;border-bottom:1px solid #e4e4e4;padding:16px 0;font:14px/2 Inter,sans-serif;color:#555}',
    '.xe-rows span{display:inline-block;width:110px;color:#999}',
    '.xe-dd p{font-family:var(--serif);font-size:19px;line-height:1.7;color:#333;margin-bottom:16px}',
    /* viewer */
    '.xe-v{position:fixed;inset:0;background:#fff;z-index:600;display:none}.xe-v.open{display:flex}',
    '.xe-vm{flex:1;min-width:0;position:relative;display:flex;flex-direction:column}',
    '.xe-vtop{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:22px 32px;z-index:3;font:12px Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#999;pointer-events:none}',
    '.xe-vclose{pointer-events:auto;background:none;border:0;cursor:pointer;font:12px Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#555;padding:6px 0}.xe-vclose:hover{color:#111}',
    '.xe-vimg{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:70px 80px 10px}',
    '.xe-vimg img,.xe-vimg video{max-width:100%;max-height:100%;display:block;object-fit:contain}',
    '.xe-vn{position:absolute;top:50%;margin-top:-30px;z-index:3;background:none;border:0;cursor:pointer;font:40px/1 Inter,sans-serif;color:#111;padding:10px 16px}.xe-vn:hover{opacity:.5}.xe-vn.p{left:10px}.xe-vn.n{right:10px}',
    '.xe-vth{display:flex;gap:10px;justify-content:center;padding:10px 20px 24px;flex-wrap:wrap}',
    '.xe-vcv,.xe-vs{display:none}',
    '.xe-v.solo .xe-vn{display:none}',
    '.xe-vp{width:440px;flex:0 0 440px;border-left:1px solid #e4e4e4;padding:84px 46px 40px;overflow-y:auto}',
    '.xe-vhint{font:11px Inter,sans-serif;color:#999;letter-spacing:.06em;margin-top:30px}',
    /* responsive */
    '@media(max-width:1100px){.xe-grid{grid-template-columns:repeat(3,1fr)}}',
    '@media(max-width:900px){.xe-ss{grid-template-columns:1fr;gap:34px}.xe-head{grid-template-columns:1fr;gap:20px}.xe-head.bar .xe-meta{text-align:left}}',
    '@media(max-width:760px){.xe-banner{aspect-ratio:4/3;margin-bottom:36px}.xe-grid{grid-template-columns:repeat(2,1fr);gap:28px 16px}.xe-head{margin-bottom:40px}.xe-stage{height:62vh}}',
    '@media(max-width:800px){'+
    '.xe-v.open{display:block;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}'+
    '.xe-vm{display:contents}'+
    '.xe-vtop{position:sticky;top:0;background:#fff;border-bottom:1px solid #eee;padding:14px 18px;pointer-events:auto;font-size:11px;letter-spacing:.06em;white-space:nowrap}'+
    '.xe-vn{display:none}'+
    '.xe-vimg{display:block;flex:none;text-align:center;padding:14px 12px 6px}'+
    '.xe-vimg img,.xe-vimg video{display:block;margin:0 auto;width:auto;max-width:100%;height:auto;max-height:72vh}'+
    '.xe-vcv{display:block;position:absolute;top:50%;margin-top:-18px;width:36px;height:36px;border:0;border-radius:50%;background:rgba(255,255,255,.88);box-shadow:0 1px 6px rgba(0,0,0,.2);font:22px/36px Inter,sans-serif;color:#111;padding:0;z-index:2}'+
    '.xe-vcv.p{left:14px}.xe-vcv.n{right:14px}'+
    '.xe-v.solo .xe-vcv,.xe-v.solo .xe-vs{display:none}'+
    '.xe-vth{padding:6px 12px 8px}'+
    '.xe-vs{display:block;text-align:center;font:11px Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#999;padding:2px 0 16px}.xe-vs.gone{display:none!important}'+
    '.xe-vp{width:auto;flex:none;max-height:none;overflow:visible;border-left:0;border-top:1px solid #e4e4e4;padding:22px 22px 70px}'+
    '.xe-vhint{display:none}'+
    '}'
  ].join('\n');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function addCss() {
    if (document.getElementById('xe-css')) return;
    var s = document.createElement('style');
    s.id = 'xe-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  function mediaTag(v, opts) {
    opts = opts || {};
    if (v.type === 'video') {
      return '<video src="' + esc(v.path) + (opts.controls ? '' : '#t=0.1') + '"' + (opts.controls ? ' controls' : ' muted') +
        ' playsinline preload="metadata"></video>';
    }
    return '<img src="' + esc(v.path) + '" alt="' + esc(opts.alt || '') + '"' + (opts.lazy ? ' loading="lazy"' : '') + '>';
  }
  function dimStr(d) {
    d = d || {};
    var parts = [d.height, d.width, d.depth].filter(function (v) { return v !== null && v !== undefined && v !== ''; });
    return parts.length ? parts.join(' × ') + ' in' : '';
  }
  function paragraphs(t) {
    return String(t || '').split(/\n{2,}|\r\n\r\n/).map(function (p) { return p.trim(); }).filter(Boolean)
      .map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>'; }).join('');
  }
  function detailsHtml(w, ex, counter, withExhibition) {
    var rows = [];
    if (w.medium) rows.push(['Medium', w.medium]);
    var d = dimStr(w.dimensions);
    if (d) rows.push(['Dimensions', d]);
    if (withExhibition) rows.push(['Exhibition', ex.title]);
    return (counter ? '<div class="xe-cnt">' + counter + '</div>' : '') +
      '<div class="xe-dt">' + esc(w.title || 'Untitled') + '</div>' +
      (w.year ? '<div class="xe-dy">' + esc(w.year) + '</div>' : '') +
      (rows.length ? '<div class="xe-rows">' + rows.map(function (r) { return '<div><span>' + r[0] + '</span>' + esc(r[1]) + '</div>'; }).join('') + '</div>' : '') +
      (w.description ? '<div class="xe-dd">' + paragraphs(w.description) + '</div>' : '');
  }

  function worksOf(ex) {
    if (Array.isArray(ex.works)) return ex.works.filter(function (w) { return w.views && w.views.length; });
    return (ex.media || []).map(function (m) { return { title: '', views: [{ type: m.type, path: m.path }] }; });
  }

  /* ---------------- full-screen viewer ---------------- */
  function createViewer(ex, works) {
    var root = document.createElement('div');
    root.className = 'xe-v';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Work viewer');
    root.innerHTML =
      '<div class="xe-vm"><div class="xe-vtop"><span class="xe-vc"></span><button class="xe-vclose" type="button">Close ×</button></div>' +
      '<button class="xe-vn p" type="button" aria-label="Previous">‹</button><button class="xe-vn n" type="button" aria-label="Next">›</button>' +
      '<div class="xe-vimg"></div><div class="xe-vth"></div><div class="xe-vs">‹ &nbsp;Swipe for next&nbsp; ›</div></div>' +
      '<div class="xe-vp"></div>';
    document.body.appendChild(root);
    var st = { w: 0, v: 0 }, opener = null;
    var imgEl = root.querySelector('.xe-vimg'), thEl = root.querySelector('.xe-vth'),
        panel = root.querySelector('.xe-vp'), cEl = root.querySelector('.xe-vc'),
        closeBtn = root.querySelector('.xe-vclose'), hintEl = root.querySelector('.xe-vs');
    try { if (sessionStorage.getItem('xe_swiped')) hintEl.classList.add('gone'); } catch (e) {}

    function draw() {
      var w = works[st.w], v = w.views[st.v];
      cEl.textContent = 'Work ' + (st.w + 1) + ' of ' + works.length + (w.views.length > 1 ? '  ·  View ' + (st.v + 1) + ' of ' + w.views.length : '');
      imgEl.innerHTML = mediaTag(v, { controls: true, alt: (w.title || ex.title) + (v.label ? ', ' + v.label : '') });
      thEl.innerHTML = w.views.length > 1 ? w.views.map(function (x, i) {
        return '<button class="xe-th' + (i === st.v ? ' on' : '') + '" type="button" data-v="' + i + '" aria-label="' + esc(x.label || 'View ' + (i + 1)) + '">' + mediaTag(x) + '</button>';
      }).join('') : '';
      panel.innerHTML = detailsHtml(w, ex, '', true) + '<div class="xe-vhint">← → arrows or swipe · Esc to close</div>';
      // simple swipe cue (phones): tappable chevrons on the image, and a short hint until first use
      imgEl.insertAdjacentHTML('beforeend',
        '<button class="xe-vcv p" type="button" aria-label="Previous">‹</button><button class="xe-vcv n" type="button" aria-label="Next">›</button>');
      root.classList.toggle('solo', works.length < 2 && w.views.length < 2);
      root.scrollTop = 0; panel.scrollTop = 0; // new image: start at the top
    }
    function step(dir) {
      var w = works[st.w];
      if (dir > 0) {
        if (st.v < w.views.length - 1) st.v++;
        else { st.w = (st.w + 1) % works.length; st.v = 0; }
      } else {
        if (st.v > 0) st.v--;
        else { st.w = (st.w - 1 + works.length) % works.length; st.v = works[st.w].views.length - 1; }
      }
      if (!hintEl.classList.contains('gone')) {
        hintEl.classList.add('gone');
        try { sessionStorage.setItem('xe_swiped', '1'); } catch (e) {}
      }
      draw();
    }
    function open(wi, vi) {
      st.w = wi; st.v = vi || 0;
      opener = document.activeElement;
      draw();
      root.classList.add('open');
      document.documentElement.style.overflow = 'hidden';
      closeBtn.focus();
    }
    function close() {
      root.classList.remove('open');
      imgEl.innerHTML = ''; // stops any playing video
      document.documentElement.style.overflow = '';
      if (opener && opener.focus) opener.focus();
    }
    root.querySelector('.xe-vn.p').addEventListener('click', function () { step(-1); });
    root.querySelector('.xe-vn.n').addEventListener('click', function () { step(1); });
    closeBtn.addEventListener('click', close);
    imgEl.addEventListener('click', function (e) {
      var b = e.target.closest('.xe-vcv');
      if (b) step(b.classList.contains('n') ? 1 : -1);
    });
    thEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-v]');
      if (b) { st.v = +b.getAttribute('data-v'); draw(); }
    });
    document.addEventListener('keydown', function (e) {
      if (!root.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    });
    // swipe only on the image area, and only for mostly-horizontal moves, so scrolling the page never changes the work
    var tx = null, ty = null;
    imgEl.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
    imgEl.addEventListener('touchend', function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
    }, { passive: true });
    return { open: open };
  }

  /* ---------------- back link: returns to the page you came from ---------------- */
  var BACK_NAMES = {
    '/': 'Home', '/index.html': 'Home', '/exhibitions.html': 'Exhibitions', '/archive.html': 'Archive',
    '/acquire.html': 'Acquire', '/writings.html': 'Writings', '/biography.html': 'Biography', '/contact.html': 'Contact'
  };
  function backInfo() {
    var info = { label: 'Exhibitions', href: 'exhibitions.html', fromSite: false };
    try {
      var u = new URL(document.referrer);
      if (u.origin === location.origin && u.pathname !== location.pathname && !/^\/admin\//.test(u.pathname)) {
        var path = u.pathname.replace(/\/+$/, '') || '/';
        info.label = BACK_NAMES[path] || 'Back';
        info.href = u.pathname + u.search + u.hash;
        info.fromSite = true;
      }
    } catch (e) { /* no referrer: keep the default */ }
    return info;
  }
  function backHtml() {
    var b = backInfo();
    return '<a href="' + esc(b.href) + '" class="xe-back" data-from-site="' + (b.fromSite ? '1' : '') + '">← ' + esc(b.label) + '</a>';
  }
  function wireBack(main) {
    var a = main.querySelector('.xe-back');
    if (!a) return;
    a.addEventListener('click', function (e) {
      // Same-site referrer and real history: step back so the previous page keeps its scroll position.
      if (a.getAttribute('data-from-site') && history.length > 1) { e.preventDefault(); history.back(); }
    });
  }

  /* ---------------- page header ---------------- */
  function headHtml(ex, bar) {
    var meta = [ex.venue, ex.location].filter(Boolean).map(esc).join('<br>');
    if (ex.dateLabel) meta += (meta ? '<br>' : '') + esc(ex.dateLabel);
    var tag = ex.status ? '<span class="xe-tag">' + esc(ex.status.charAt(0).toUpperCase() + ex.status.slice(1)) + '</span><br>' : '';
    return '<div class="xe-head' + (bar ? ' bar' : '') + '"><div>' + tag + '<h1>' + esc(ex.title) + '</h1></div><div class="xe-meta">' + meta + '</div></div>';
  }

  /* ---------------- layout: hero + grid ---------------- */
  function renderGrid(ex, works, main, viewer) {
    var banner = '';
    if (ex.hero && ex.hero.path) {
      banner = '<div class="xe-banner">' + XHS.heroImg(ex.hero.path, ex.hero, ex.title) + '</div>';
    } else if (works[0] && works[0].views[0] && works[0].views[0].type !== 'video') {
      banner = '<div class="xe-banner">' + XHS.heroImg(works[0].views[0].path, null, ex.title) + '</div>';
    }
    var cards = works.map(function (w, i) {
      var n = w.views.length;
      return '<div class="xe-card" role="button" tabindex="0" data-w="' + i + '" data-i="0" aria-label="Open ' + esc(w.title || 'work ' + (i + 1)) + '">' +
        '<div class="xe-ph">' +
        '<div class="xe-in"><div class="xe-m">' + mediaTag(w.views[0], { lazy: true, alt: w.title }) + '</div>' +
        (n > 1 ? '<div class="xe-dots">' + w.views.map(function (_, k) { return '<i' + (k === 0 ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
          '<button class="xe-arr p" type="button" aria-label="Previous view">‹</button><button class="xe-arr n" type="button" aria-label="Next view">›</button>' : '') +
        '</div></div>' +
        '<div class="xe-t">' + esc(w.title || 'Untitled') + '</div>' +
        '<div class="xe-s">' + [w.year, n > 1 ? n + ' views' : ''].filter(Boolean).map(esc).join(' &nbsp;·&nbsp; ') + '</div></div>';
    }).join('');
    main.innerHTML = backHtml() + banner + headHtml(ex, false) +
      (works.length ? '<div class="xe-sec"><span>Works</span><span>' + works.length + (works.length === 1 ? ' work' : ' works') + '</span></div><div class="xe-grid">' + cards + '</div>' : '');

    var grid = main.querySelector('.xe-grid');
    if (!grid) return;
    function setView(card, k) {
      var w = works[+card.getAttribute('data-w')], n = w.views.length;
      k = (k + n) % n;
      card.setAttribute('data-i', k);
      card.querySelector('.xe-m').innerHTML = mediaTag(w.views[k], { alt: w.title });
      card.querySelectorAll('.xe-dots i').forEach(function (d, j) { d.classList.toggle('on', j === k); });
    }
    grid.addEventListener('click', function (e) {
      var card = e.target.closest('.xe-card');
      if (!card) return;
      var arr = e.target.closest('.xe-arr');
      if (arr) { e.stopPropagation(); setView(card, +card.getAttribute('data-i') + (arr.classList.contains('n') ? 1 : -1)); return; }
      viewer.open(+card.getAttribute('data-w'), +card.getAttribute('data-i'));
    });
    grid.addEventListener('keydown', function (e) {
      var card = e.target.closest('.xe-card');
      if (!card || e.target !== card) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); viewer.open(+card.getAttribute('data-w'), +card.getAttribute('data-i')); }
    });
    var tx = null;
    grid.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    grid.addEventListener('touchend', function (e) {
      var card = e.target.closest('.xe-card');
      if (tx === null || !card) { tx = null; return; }
      var dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 40 && works[+card.getAttribute('data-w')].views.length > 1) {
        e.preventDefault();
        setView(card, +card.getAttribute('data-i') + (dx < 0 ? 1 : -1));
      }
    }, { passive: false });
  }

  /* ---------------- layout: title + slideshow ---------------- */
  function renderSlideshow(ex, works, main, viewer) {
    main.innerHTML = backHtml() + headHtml(ex, true) +
      (works.length ? '<div class="xe-ss"><div><div class="xe-stage"></div><div class="xe-thumbs"></div></div><div class="xe-detail"></div></div>' +
        '<div class="xe-sec"><span>All works</span></div><div class="xe-film"></div>' : '');
    if (!works.length) return;
    var st = { w: 0, v: 0 };
    var stage = main.querySelector('.xe-stage'), thumbs = main.querySelector('.xe-thumbs'),
        detail = main.querySelector('.xe-detail'), film = main.querySelector('.xe-film');
    film.innerHTML = works.map(function (w, i) {
      return '<button class="xe-fi" type="button" data-w="' + i + '" aria-label="' + esc(w.title || 'Work ' + (i + 1)) + '">' + mediaTag(w.views[0]) + '</button>';
    }).join('');

    function draw() {
      var w = works[st.w], v = w.views[st.v], multi = works.length > 1;
      stage.innerHTML = mediaTag(v, { controls: true, alt: w.title || ex.title }) +
        (multi ? '<button class="xe-arr p" type="button" aria-label="Previous work">‹</button><button class="xe-arr n" type="button" aria-label="Next work">›</button>' : '');
      thumbs.innerHTML = w.views.length > 1 ? w.views.map(function (x, i) {
        return '<button class="xe-th' + (i === st.v ? ' on' : '') + '" type="button" data-v="' + i + '" aria-label="' + esc(x.label || 'View ' + (i + 1)) + '">' + mediaTag(x) + '</button>';
      }).join('') + '<span class="xe-thl">Other angles of this work</span>' : '';
      detail.innerHTML = detailsHtml(w, ex, 'Work ' + (st.w + 1) + ' of ' + works.length, false);
      film.querySelectorAll('.xe-fi').forEach(function (f, i) { f.classList.toggle('on', i === st.w); });
    }
    function go(wi) { st.w = (wi + works.length) % works.length; st.v = 0; draw(); }
    stage.addEventListener('click', function (e) {
      if (e.target.closest('.xe-arr')) { go(st.w + (e.target.closest('.xe-arr').classList.contains('n') ? 1 : -1)); return; }
      if (e.target.tagName === 'IMG') viewer.open(st.w, st.v);
    });
    thumbs.addEventListener('click', function (e) {
      var b = e.target.closest('[data-v]');
      if (b) { st.v = +b.getAttribute('data-v'); draw(); }
    });
    film.addEventListener('click', function (e) {
      var b = e.target.closest('[data-w]');
      if (b) go(+b.getAttribute('data-w'));
    });
    document.addEventListener('keydown', function (e) {
      if (document.querySelector('.xe-v.open')) return;
      if (e.key === 'ArrowRight') go(st.w + 1);
      else if (e.key === 'ArrowLeft') go(st.w - 1);
    });
    var tx = null;
    stage.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 50) go(st.w + (dx < 0 ? 1 : -1));
    }, { passive: true });
    draw();
  }

  function render(ex, main) {
    addCss();
    var works = worksOf(ex);
    var viewer = createViewer(ex, works);
    if (ex.layout === 'slideshow') renderSlideshow(ex, works, main, viewer);
    else renderGrid(ex, works, main, viewer);
    wireBack(main);
  }

  window.XHSExhibition = { render: render };
})();
