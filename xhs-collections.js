/* Xavier Haughton Studios: Publications and Installations on the public site.
   Needs xhs-hero.js (XHS.posStyle) loaded first for saved image positions.

   XHSC.renderPublications(el, list)      list page
   XHSC.renderPublication(main, pub, ex)  one book (+ reader)
   XHSC.renderInstallations(el, list)     list page (with Type filter + search)
   XHSC.renderInstallation(main, item, related)
   XHSC.openReader(pub, startPage)        full-screen page-by-page reader
   XHSC.linkRelated(main, exhibition)     "Publication / Installation" line on an exhibition page
*/
(function () {
  'use strict';

  var TYPES = [['workshop', 'Workshop'], ['community', 'Community'], ['public', 'Public'], ['research', 'Research']];
  var TYPE_LABEL = {}; TYPES.forEach(function (t) { TYPE_LABEL[t[0]] = t[1]; });
  var BACK_NAMES = {
    '/': 'Home', '/index.html': 'Home', '/exhibitions.html': 'Exhibitions', '/archive.html': 'Archive',
    '/acquire.html': 'Acquire', '/writings.html': 'Writings', '/biography.html': 'Biography',
    '/contact.html': 'Contact', '/publications.html': 'Publications', '/installations.html': 'Installations',
    '/exhibition-detail.html': 'Exhibition', '/publication.html': 'Publication', '/installation.html': 'Installation',
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function paragraphs(t) {
    return String(t || '').split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean)
      .map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>'; }).join('');
  }
  function posImg(path, pos) {
    var st = (window.XHS && XHS.posStyle) ? XHS.posStyle(pos || {}) : 'width:100%;height:100%;object-fit:cover;display:block;';
    return '<img src="' + esc(path) + '" alt="" loading="lazy" style="' + st + '">';
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function pubMeta(p) { return [p.kind || 'Artist book', p.pageCount ? plural(p.pageCount, 'page', 'pages') : '', p.year].filter(Boolean).join(' · '); }
  function insMeta(x) { return [x.partner, x.location, x.dateLabel || x.year].filter(Boolean).join(' · '); }

  var CSS = [
    /* shared */
    '.xc-empty{font-family:var(--serif);font-style:italic;font-size:22px;color:var(--gray);padding:30px 0 120px}',
    '.xc-back{display:inline-block;font-family:var(--sans);font-size:13px;color:var(--gray);text-decoration:none;margin-bottom:26px}',
    '.xc-back:hover{color:var(--black)}',
    '.xc-tag{display:inline-block;font-family:var(--sans);font-size:11px;letter-spacing:.14em;text-transform:uppercase;border:1px solid var(--black);padding:5px 11px;color:var(--black)}',
    '.xc-tag.muted{border-color:var(--line);color:#555;font-size:10.5px;padding:4px 10px}',
    /* publications list */
    '.xc-pubs{display:grid;grid-template-columns:repeat(3,1fr);gap:70px 56px;padding-bottom:110px}',
    '.xc-pub{display:block}.xc-pl{text-decoration:none;color:inherit;display:block}',
    '.xc-cv{position:relative;aspect-ratio:3/4;display:flex;align-items:flex-end;justify-content:center;background:#f4f3f0}',
    '.xc-cv img{max-width:86%;max-height:88%;display:block;box-shadow:0 1px 2px rgba(0,0,0,.06),0 12px 34px rgba(0,0,0,.12);margin-bottom:6%;transition:transform .6s cubic-bezier(.2,.6,.2,1)}',
    '.xc-pl:hover .xc-cv img{transform:translateY(-6px)}',
    '.xc-pub h3{font-family:var(--serif);font-size:26px;font-weight:500;margin-top:24px;line-height:1.15}',
    '.xc-pub .m{font-family:var(--sans);font-size:13px;color:var(--gray);margin-top:6px;line-height:1.6}',
    '.xc-read{display:inline-block;margin-top:14px;font-family:var(--sans);font-size:11px;letter-spacing:.14em;text-transform:uppercase;border-bottom:1px solid var(--black);padding-bottom:3px;color:var(--black);text-decoration:none}',
    /* one publication */
    '.xc-book{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:80px;align-items:center;padding-bottom:110px}',
    '.xc-book .xc-cv{background:#f4f3f0;cursor:pointer;max-height:calc(100vh - 200px);min-height:360px}',
    '.xr-x:focus:not(:focus-visible),.xc-lbt .x:focus:not(:focus-visible){outline:none}',
    '.xc-book h1{font-family:var(--serif);font-size:clamp(40px,5vw,62px);font-weight:500;line-height:1.02;margin:20px 0 14px}',
    '.xc-book .m{font-family:var(--sans);font-size:13.5px;color:var(--gray);margin-bottom:28px}',
    '.xc-book .tx p{font-family:var(--serif);font-size:20px;line-height:1.6;color:#222;margin-bottom:16px;max-width:560px}',
    '.xc-btn{display:inline-block;margin-top:18px;font-family:var(--sans);font-size:11px;letter-spacing:.14em;text-transform:uppercase;background:var(--black);color:#fff;border:1px solid var(--black);padding:14px 26px;cursor:pointer;text-decoration:none}',
    '.xc-btn:hover{opacity:.82}',
    '.xc-rel{font-family:var(--sans);font-size:13px;color:var(--gray);margin-top:26px;line-height:1.7}',
    '.xc-rel a{color:var(--black);text-decoration:none;border-bottom:1px solid var(--black)}',
    /* installations list */
    '.xc-ins{display:grid;grid-template-columns:1fr 1fr;gap:64px 40px;padding-bottom:110px}',
    '.xc-in{text-decoration:none;color:inherit;display:block}',
    '.xc-in.hide{display:none}',
    '.xc-in .ph{position:relative;aspect-ratio:4/3;overflow:hidden;background:#ecebe8}',
    '.xc-in .ph>div{position:absolute;inset:0;transition:transform .8s cubic-bezier(.2,.6,.2,1)}',
    '.xc-in:hover .ph>div{transform:scale(1.03)}',
    '.xc-in h3{font-family:var(--serif);font-size:28px;font-weight:500;margin-top:22px;line-height:1.15}',
    '.xc-in .m{font-family:var(--sans);font-size:13px;color:var(--gray);margin:6px 0 12px;line-height:1.6}',
    '.xc-none{display:none;font-family:var(--serif);font-style:italic;font-size:20px;color:var(--gray);padding:10px 0 80px}',
    /* one installation */
    '.xc-hero{position:relative;aspect-ratio:21/9;overflow:hidden;background:#ecebe8;margin-bottom:40px}',
    '.xc-ih h1{font-family:var(--serif);font-size:clamp(38px,5vw,58px);font-weight:500;line-height:1.04;margin:22px 0 30px}',
    '.xc-cols{display:grid;grid-template-columns:300px 1fr;gap:70px;border-top:1px solid var(--line);padding-top:34px}',
    '.xc-cols dl{display:grid;grid-template-columns:110px 1fr;gap:12px 14px;font-family:var(--sans);font-size:13.5px;align-content:start}',
    '.xc-cols dt{color:var(--light)}.xc-cols dd{color:#333;margin:0}',
    '.xc-cols .tx p{font-family:var(--serif);font-size:20px;line-height:1.65;color:#222;margin-bottom:18px;max-width:660px}',
    '.xc-gal{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:56px 0 30px}',
    '.xc-gal button{position:relative;aspect-ratio:1;overflow:hidden;background:#ecebe8;border:0;padding:0;cursor:zoom-in}',
    '.xc-gal button.w{grid-column:span 2;aspect-ratio:auto}',
    '.xc-gal img,.xc-gal video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
    '.xc-gal .vb{position:absolute;top:8px;right:8px;background:rgba(17,17,17,.7);color:#fff;font:10px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:3px 6px}',
    '.xc-foot{border-top:1px solid var(--line);padding:26px 0 100px;font-family:var(--sans);font-size:13px;color:var(--gray)}',
    '.xc-foot a{color:var(--black);text-decoration:none;border-bottom:1px solid var(--black)}',
    /* exhibition page: related line */
    '.xc-xrel{font-family:var(--sans);font-size:13.5px;color:var(--gray);margin:-28px 0 44px;line-height:1.8}',
    '.xc-xrel a{color:var(--black);text-decoration:none;border-bottom:1px solid var(--black)}',
    /* lightbox */
    '.xc-lb{position:fixed;inset:0;z-index:600;background:rgba(255,255,255,.98);display:none;flex-direction:column}',
    '.xc-lb.open{display:flex}',
    '.xc-lbt{display:flex;justify-content:space-between;align-items:center;padding:20px 30px;font:11px Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#888}',
    '.xc-lbt button{background:none;border:0;cursor:pointer;font:inherit;letter-spacing:inherit;text-transform:inherit;color:#111}',
    '.xc-lbs{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;gap:20px;padding:0 24px}',
    '.xc-lbs img,.xc-lbs video{max-width:100%;max-height:100%;object-fit:contain;display:block}',
    '.xc-lbm{flex:1;min-width:0;height:100%;display:flex;align-items:center;justify-content:center}',
    '.xc-lbc{text-align:center;font:13px Inter,sans-serif;color:#666;padding:14px 24px 26px;min-height:20px}',
    '.xc-arr{width:46px;height:46px;flex:none;border-radius:50%;border:1px solid #ddd;background:#fff;font-size:22px;color:#333;cursor:pointer}',
    '.xc-arr:hover{border-color:#111}',
    /* reader */
    '.xr{position:fixed;inset:0;z-index:600;background:#f6f5f2;display:none;flex-direction:column;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}',
    '.xr.open{display:flex}',
    '.xr-top{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:20px 30px;font:11px Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#888;border-bottom:1px solid #e7e5e0;background:#fff}',
    '.xr-t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.xr-t b{font-weight:500;color:#111}',
    '.xr-x{justify-self:end;background:none;border:0;cursor:pointer;font:inherit;letter-spacing:inherit;text-transform:inherit;color:#111;padding:0}',
    '.xr-stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;gap:28px;padding:28px}',
    '.xr-book{display:flex;position:relative;touch-action:pan-y pinch-zoom}',
    '.xr-book img{display:block;background:#fff;pointer-events:none;-webkit-user-drag:none}',
    '.xr-book.two img+img{box-shadow:inset 12px 0 18px -14px rgba(0,0,0,.25)}',
    '.xr-book::after{content:"";position:absolute;inset:0;box-shadow:0 2px 6px rgba(0,0,0,.05),0 22px 60px rgba(0,0,0,.12);pointer-events:none}',
    '.xr-book.two::before{content:"";position:absolute;top:0;bottom:0;left:50%;width:1px;background:rgba(0,0,0,.08);z-index:1}',
    '.xr-hit{position:absolute;top:0;bottom:0;width:50%;cursor:pointer;z-index:2}.xr-hit.p{left:0;cursor:w-resize}.xr-hit.n{right:0;cursor:e-resize}',
    '.xr-arr{width:46px;height:46px;flex:none;border-radius:50%;border:1px solid #ddd;background:#fff;font-size:22px;color:#333;cursor:pointer}',
    '.xr-arr:hover{border-color:#111}.xr-arr:disabled{opacity:.25;cursor:default}',
    '.xr-bar{padding:0 30px 22px;display:flex;flex-direction:column;align-items:center;gap:14px}',
    '.xr-prog{width:min(520px,80%);height:2px;background:#e3e0da}.xr-prog i{display:block;height:100%;background:#111;transition:width .25s ease}',
    '.xr-th{display:flex;gap:8px;overflow-x:auto;max-width:100%;padding:2px 2px 6px;scrollbar-width:thin}',
    '.xr-th button{flex:none;width:38px;height:50px;padding:0;border:1px solid #e3e0da;background:#fff;cursor:pointer;overflow:hidden}',
    '.xr-th button img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}',
    '.xr-th button.on{border-color:#111;outline:1px solid #111}',
    '.xr-sw{text-align:center;font:10.5px Inter,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#999;padding:0 0 12px;display:none}',
    '@media(max-width:900px){.xc-pubs{grid-template-columns:1fr 1fr;gap:50px 26px}.xc-book{grid-template-columns:1fr;gap:40px}.xc-cols{grid-template-columns:1fr;gap:30px}}',
    '@media(max-width:760px){',
    '.xc-ins{grid-template-columns:1fr;gap:48px}.xc-pub h3{font-size:21px}.xc-hero{aspect-ratio:4/3}',
    '.xc-gal{grid-template-columns:1fr 1fr;gap:10px}.xc-gal button.w{grid-column:span 2;aspect-ratio:4/3}',
    '.xr-top{padding:14px 18px;grid-template-columns:auto 1fr}.xr-t{display:none}.xr-c{justify-self:start}',
    '.xr-stage{padding:16px 14px 12px;gap:0}.xr-arr{display:none}.xr-th{display:none}.xr-bar{padding:0 18px 20px}',
    '.xr-sw{display:block}.xr-sw.gone{display:none}',
    '.xc-lbt{padding:14px 18px}.xc-lbs{padding:0 10px}.xc-arr{display:none}',
    '}',
  ].join('\n');

  function addCss() {
    if (document.getElementById('xc-css')) return;
    var s = document.createElement('style'); s.id = 'xc-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------- back link (named for the page you came from) ---------- */
  function backHtml(defLabel, defHref) {
    var label = defLabel, href = defHref, fromSite = false;
    try {
      var u = new URL(document.referrer);
      if (u.origin === location.origin && u.pathname !== location.pathname && !/^\/admin\//.test(u.pathname)) {
        label = BACK_NAMES[u.pathname.replace(/\/+$/, '') || '/'] || 'Back';
        href = u.pathname + u.search + u.hash; fromSite = true;
      }
    } catch (e) { /* no referrer */ }
    return '<a href="' + esc(href) + '" class="xc-back"' + (fromSite ? ' data-from-site="1"' : '') + '>← ' + esc(label) + '</a>';
  }
  function wireBack(root) {
    var a = root.querySelector('.xc-back');
    if (a) a.addEventListener('click', function (e) {
      if (a.getAttribute('data-from-site') && history.length > 1) { e.preventDefault(); history.back(); }
    });
  }

  function swipe(el, onLeft, onRight) {
    var sx = 0, sy = 0, on = false;
    el.addEventListener('touchstart', function (e) { if (e.touches.length !== 1) { on = false; return; } on = true; sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', function (e) {
      if (!on) return; on = false;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) { if (dx < 0) onLeft(); else onRight(); }
    }, { passive: true });
  }

  /* ================= Publications ================= */
  function coverSrc(p) { return p.image || (p.pages && p.pages[0] && (p.pages[0].thumb || p.pages[0].path)) || ''; }

  function renderPublications(el, list) {
    addCss();
    if (!list.length) { el.innerHTML = '<p class="xc-empty">The first publications are on their way.</p>'; return; }
    el.innerHTML = '<div class="xc-pubs">' + list.map(function (p) {
      var href = 'publication.html?p=' + encodeURIComponent(p.slug || p.id);
      var src = coverSrc(p);
      return '<div class="xc-pub reveal in"><a href="' + href + '" class="xc-pl" aria-label="' + esc(p.title) + '"><div class="xc-cv">' + (src ? '<img src="' + esc(src) + '" alt="" loading="lazy">' : '') + '</div>' +
        '<h3>' + esc(p.title) + '</h3><div class="m">' + esc(pubMeta(p)) + '</div></a>' +
        (p.pageCount ? '<a class="xc-read" href="' + href + '&read=1">Read</a>' : '') + '</div>';
    }).join('') + '</div>';
  }

  function renderPublication(main, p, ex) {
    addCss();
    var src = coverSrc(p);
    main.innerHTML = backHtml('Publications', 'publications.html') +
      '<div class="xc-book">' +
        '<div class="xc-cv" id="xcCover" title="Read">' + (src ? '<img src="' + esc(src) + '" alt="">' : '') + '</div>' +
        '<div><span class="xc-tag">' + esc(p.kind || 'Artist book') + '</span>' +
        '<h1>' + esc(p.title) + '</h1><div class="m">' + esc(pubMeta(p)) + '</div>' +
        '<div class="tx">' + paragraphs(p.description) + '</div>' +
        (p.pageCount ? '<button type="button" class="xc-btn" id="xcRead">Read</button>' : '<p class="xc-rel">Pages coming soon.</p>') +
        (ex ? '<div class="xc-rel">Accompanies the exhibition <a href="exhibition-detail.html?ex=' + encodeURIComponent(ex.slug || ex.id) + '">' + esc(ex.title) + '</a></div>' : '') +
        '</div></div>';
    wireBack(main);
    if (!p.pageCount) return;
    var open = function () { openReader(p, 0); };
    document.getElementById('xcRead').addEventListener('click', open);
    document.getElementById('xcCover').addEventListener('click', open);
    var q = new URLSearchParams(location.search);
    if (q.get('read') || q.get('page')) openReader(p, Math.max(0, (parseInt(q.get('page'), 10) || 1) - 1));
  }

  /* ---------- reader ---------- */
  var reader = null;
  function openReader(p, start) {
    addCss();
    if (reader) reader.root.remove();
    var pages = p.pages || [], n = pages.length;
    if (!n) return;
    var root = document.createElement('div');
    root.className = 'xr';
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', p.title);
    root.innerHTML =
      '<div class="xr-top"><div class="xr-t"><b>' + esc(p.title) + '</b> · ' + esc(p.kind || 'Artist book') + '</div><div class="xr-c" aria-live="polite"></div><button type="button" class="xr-x">Close ×</button></div>' +
      '<div class="xr-stage"><button type="button" class="xr-arr p" aria-label="Previous page">‹</button><div class="xr-book"></div><button type="button" class="xr-arr n" aria-label="Next page">›</button></div>' +
      '<div class="xr-sw">‹ &nbsp;Swipe to turn the page&nbsp; ›</div>' +
      '<div class="xr-bar"><div class="xr-prog"><i></i></div><div class="xr-th">' +
        pages.map(function (pg, i) { return '<button type="button" data-i="' + i + '" aria-label="Page ' + (i + 1) + '"><img src="' + esc(pg.thumb || pg.path) + '" alt="" loading="lazy"></button>'; }).join('') +
      '</div></div>';
    document.body.appendChild(root);
    var book = root.querySelector('.xr-book'), stage = root.querySelector('.xr-stage');
    var cnt = root.querySelector('.xr-c'), prog = root.querySelector('.xr-prog i');
    var th = root.querySelector('.xr-th'), sw = root.querySelector('.xr-sw');
    var prevBtn = root.querySelector('.xr-arr.p'), nextBtn = root.querySelector('.xr-arr.n');
    try { if (sessionStorage.getItem('xr_swiped')) sw.classList.add('gone'); } catch (e) { /* ignore */ }

    var views = [], v = 0;
    function ratio(i) { var pg = pages[i]; return pg && pg.w && pg.h ? pg.w / pg.h : 0.75; }
    function twoUp() {
      if (p.spreads === false || window.innerWidth < 900) return false;
      return ratio(Math.min(1, n - 1)) < 1.05; // landscape pages are already spreads
    }
    function build() {
      var page = views.length ? views[v][0] : start;
      views = [];
      if (twoUp()) {
        views.push([0]);
        for (var i = 1; i < n; i += 2) views.push(i + 1 < n ? [i, i + 1] : [i]);
      } else {
        for (var j = 0; j < n; j++) views.push([j]);
      }
      v = 0;
      views.forEach(function (vw, k) { if (vw.indexOf(page) !== -1) v = k; });
    }
    function layout() {
      var vw = views[v];
      var aw = stage.clientWidth - (window.innerWidth < 761 ? 28 : 56 + 2 * 74);
      var ah = stage.clientHeight - (window.innerWidth < 761 ? 28 : 56);
      var tot = vw.reduce(function (s, i) { return s + ratio(i); }, 0);
      var h = Math.max(120, Math.min(ah, aw / tot));
      [].forEach.call(book.querySelectorAll('img'), function (im, k) { im.style.height = Math.floor(h) + 'px'; im.style.width = Math.floor(h * ratio(vw[k])) + 'px'; });
    }
    function show() {
      var vw = views[v];
      book.className = 'xr-book' + (vw.length === 2 ? ' two' : '');
      book.innerHTML = vw.map(function (i) { return '<img src="' + esc(pages[i].path) + '" alt="Page ' + (i + 1) + '" draggable="false">'; }).join('') +
        '<div class="xr-hit p"></div><div class="xr-hit n"></div>';
      layout();
      var a = vw[0] + 1, b = vw[vw.length - 1] + 1;
      cnt.textContent = (a === b ? 'Page ' + a : 'Pages ' + a + '–' + b) + ' of ' + n;
      prog.style.width = (b / n * 100) + '%';
      prevBtn.disabled = v === 0; nextBtn.disabled = v === views.length - 1;
      [].forEach.call(th.children, function (bt, i) { bt.classList.toggle('on', vw.indexOf(i) !== -1); });
      var on = th.children[vw[0]];
      if (on && th.offsetParent) th.scrollLeft = on.offsetLeft - th.clientWidth / 2 + on.clientWidth;
      // preload the next and previous spread
      [v - 1, v + 1].forEach(function (k) { if (views[k]) views[k].forEach(function (i) { var im = new Image(); im.src = pages[i].path; }); });
      try { var u = new URL(location.href); u.searchParams.delete('read'); u.searchParams.set('page', a); history.replaceState(null, '', u.pathname + u.search); } catch (e) { /* ignore */ }
    }
    function go(d) {
      var nv = Math.min(views.length - 1, Math.max(0, v + d));
      if (nv === v) return;
      v = nv; show();
      if (!sw.classList.contains('gone')) { sw.classList.add('gone'); try { sessionStorage.setItem('xr_swiped', '1'); } catch (e) { /* ignore */ } }
    }
    function close() {
      root.classList.remove('open');
      document.documentElement.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      try { var u = new URL(location.href); u.searchParams.delete('read'); u.searchParams.delete('page'); history.replaceState(null, '', u.pathname + u.search); } catch (e) { /* ignore */ }
      if (reader && reader.opener) try { reader.opener.focus(); } catch (e) { /* ignore */ }
    }
    function onKey(e) {
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
      else if (e.key === 'Home') { v = 0; show(); }
      else if (e.key === 'End') { v = views.length - 1; show(); }
      else if (e.key === 'Escape') close();
    }
    var rt = 0;
    function onResize() { clearTimeout(rt); rt = setTimeout(function () { var was = views[v] && views[v][0]; start = was; views = []; build(); show(); }, 120); }

    prevBtn.addEventListener('click', function () { go(-1); });
    nextBtn.addEventListener('click', function () { go(1); });
    book.addEventListener('click', function (e) {
      if (e.target.classList.contains('xr-hit')) go(e.target.classList.contains('n') ? 1 : -1);
    });
    th.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var i = +b.getAttribute('data-i');
      views.forEach(function (vw, k) { if (vw.indexOf(i) !== -1) v = k; });
      show();
    });
    root.querySelector('.xr-x').addEventListener('click', close);
    root.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    swipe(stage, function () { go(1); }, function () { go(-1); });
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);

    reader = { root: root, opener: document.activeElement };
    start = Math.min(n - 1, Math.max(0, start || 0));
    document.documentElement.style.overflow = 'hidden';
    root.classList.add('open');
    build(); show();
    root.querySelector('.xr-x').focus({ preventScroll: true });
  }

  /* ================= Installations ================= */
  function insCard(x) {
    var href = 'installation.html?i=' + encodeURIComponent(x.slug || x.id);
    return '<a class="xc-in reveal in" data-type="' + esc(x.type) + '" href="' + href + '">' +
      '<div class="ph"><div>' + (x.image ? posImg(x.image, x.heroPos) : '') + '</div></div>' +
      '<h3>' + esc(x.title) + '</h3><div class="m">' + esc(insMeta(x)) + '</div>' +
      '<span class="xc-tag muted">' + esc(TYPE_LABEL[x.type] || x.type) + '</span></a>';
  }

  // el: container for cards; filtersEl: .filters container; searchEl: input
  function renderInstallations(el, list, filtersEl, searchEl) {
    addCss();
    if (!list.length) { el.innerHTML = '<p class="xc-empty">Installations and community projects will appear here soon.</p>'; return; }
    el.innerHTML = '<div class="xc-ins">' + list.map(insCard).join('') + '</div><p class="xc-none">Nothing matches that filter.</p>';
    var type = 'all';
    if (filtersEl) {
      filtersEl.innerHTML = '<span class="filter-label">Type</span><button class="filter-btn active" data-type="all">All</button>' +
        TYPES.map(function (t) { return '<button class="filter-btn" data-type="' + t[0] + '">' + t[1] + '</button>'; }).join('');
    }
    var cards = [].slice.call(el.querySelectorAll('.xc-in'));
    function apply() {
      var q = searchEl ? searchEl.value.trim().toLowerCase() : '', shown = 0;
      cards.forEach(function (c) {
        var ok = (type === 'all' || c.getAttribute('data-type') === type) && (!q || c.textContent.toLowerCase().indexOf(q) !== -1);
        c.classList.toggle('hide', !ok); if (ok) shown++;
      });
      el.querySelector('.xc-none').style.display = shown ? 'none' : 'block';
    }
    if (filtersEl) filtersEl.addEventListener('click', function (e) {
      var b = e.target.closest('.filter-btn'); if (!b) return;
      [].forEach.call(filtersEl.querySelectorAll('.filter-btn'), function (x) { x.classList.toggle('active', x === b); });
      type = b.getAttribute('data-type'); apply();
    });
    if (searchEl) searchEl.addEventListener('input', apply);
  }

  function renderInstallation(main, x, rel) {
    addCss();
    rel = rel || {};
    var rows = [['Partner', x.partner], ['Location', x.location], ['Dates', x.dateLabel || x.year], ['Participants', x.participants], ['Role', x.role]]
      .filter(function (r) { return r[1]; });
    var photos = x.photos || [];
    var gal = photos.map(function (p, i) {
      var wide = i === 0 && photos.length >= 3;
      var media = p.type === 'video'
        ? '<video src="' + esc(p.path) + '" muted playsinline preload="metadata"></video><span class="vb">Video</span>'
        : '<img src="' + esc(p.path) + '" alt="' + esc(p.label || '') + '" loading="lazy">';
      return '<button type="button" class="' + (wide ? 'w' : '') + '" data-i="' + i + '" aria-label="Open photo ' + (i + 1) + '">' + media + '</button>';
    }).join('');
    var links = [];
    if (rel.exhibition) links.push('<a href="exhibition-detail.html?ex=' + encodeURIComponent(rel.exhibition.slug || rel.exhibition.id) + '">' + esc(rel.exhibition.title) + '</a> (exhibition)');
    if (rel.publication) links.push('<a href="publication.html?p=' + encodeURIComponent(rel.publication.slug || rel.publication.id) + '">' + esc(rel.publication.title) + '</a> (publication)');

    main.innerHTML = backHtml('Installations', 'installations.html') +
      (x.image ? '<div class="xc-hero">' + posImg(x.image, x.heroPos) + '</div>' : '') +
      '<div class="xc-ih"><span class="xc-tag">' + esc(TYPE_LABEL[x.type] || x.type) + '</span><h1>' + esc(x.title) + '</h1></div>' +
      '<div class="xc-cols"><dl>' + rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>' +
      '<div class="tx">' + paragraphs(x.description) + '</div></div>' +
      (gal ? '<div class="xc-gal">' + gal + '</div>' : '<div style="height:40px"></div>') +
      (links.length ? '<div class="xc-foot">Related: ' + links.join(' · ') + '</div>' : '<div style="height:80px"></div>');
    wireBack(main);
    if (photos.length) {
      var lb = lightbox(photos);
      main.querySelector('.xc-gal').addEventListener('click', function (e) {
        var b = e.target.closest('button[data-i]'); if (b) lb.open(+b.getAttribute('data-i'), b);
      });
    }
  }

  function lightbox(items) {
    var root = document.createElement('div');
    root.className = 'xc-lb'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
    root.innerHTML = '<div class="xc-lbt"><span class="c"></span><button type="button" class="x">Close ×</button></div>' +
      '<div class="xc-lbs"><button type="button" class="xc-arr p" aria-label="Previous">‹</button><div class="xc-lbm"></div><button type="button" class="xc-arr n" aria-label="Next">›</button></div>' +
      '<div class="xc-lbc"></div>';
    document.body.appendChild(root);
    var i = 0, opener = null, m = root.querySelector('.xc-lbm');
    function show() {
      var p = items[i];
      m.innerHTML = p.type === 'video' ? '<video src="' + esc(p.path) + '" controls playsinline></video>' : '<img src="' + esc(p.path) + '" alt="' + esc(p.label || '') + '">';
      root.querySelector('.c').textContent = (i + 1) + ' of ' + items.length;
      root.querySelector('.xc-lbc').textContent = p.label || '';
    }
    function go(d) { i = (i + d + items.length) % items.length; show(); }
    function close() { root.classList.remove('open'); m.innerHTML = ''; document.documentElement.style.overflow = ''; document.removeEventListener('keydown', key); if (opener) opener.focus(); }
    function key(e) { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); }
    root.querySelector('.x').addEventListener('click', close);
    root.querySelector('.p').addEventListener('click', function () { go(-1); });
    root.querySelector('.n').addEventListener('click', function () { go(1); });
    swipe(root.querySelector('.xc-lbs'), function () { go(1); }, function () { go(-1); });
    return {
      open: function (k, from) {
        i = k; opener = from || null; show();
        root.classList.add('open'); document.documentElement.style.overflow = 'hidden';
        document.addEventListener('keydown', key);
        root.querySelector('.x').focus({ preventScroll: true });
      },
    };
  }

  /* ---------- exhibition page: related publication / installations ---------- */
  function linkRelated(main, ex) {
    addCss();
    Promise.all([
      fetch('/api/public/publications').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }),
      fetch('/api/public/installations').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }),
    ]).then(function (res) {
      var pubs = ((res[0] && res[0].publications) || []).filter(function (p) { return p.exhibitionId === ex.id && p.pageCount; });
      var ins = ((res[1] && res[1].installations) || []).filter(function (x) { return x.exhibitionId === ex.id; });
      if (!pubs.length && !ins.length) return;
      var parts = pubs.map(function (p) { return 'Publication: <a href="publication.html?p=' + encodeURIComponent(p.slug || p.id) + '&read=1">Read “' + esc(p.title) + '”</a>'; })
        .concat(ins.map(function (x) { return 'Installation: <a href="installation.html?i=' + encodeURIComponent(x.slug || x.id) + '">' + esc(x.title) + '</a>'; }));
      var line = document.createElement('div');
      line.className = 'xc-xrel';
      line.innerHTML = parts.join('<br>');
      var head = main.querySelector('.xe-head');
      if (head) head.insertAdjacentElement('afterend', line); else main.appendChild(line);
    });
  }

  window.XHSC = {
    esc: esc, TYPES: TYPES, TYPE_LABEL: TYPE_LABEL, pubMeta: pubMeta, insMeta: insMeta, coverSrc: coverSrc, posImg: posImg,
    renderPublications: renderPublications, renderPublication: renderPublication, openReader: openReader,
    renderInstallations: renderInstallations, renderInstallation: renderInstallation, linkRelated: linkRelated,
  };
})();
