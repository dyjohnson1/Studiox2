/* Xavier Haughton Studios: small shared media carousel (images + videos).
   XHSCarousel.mount(containerEl, media, { onImageClick(path), fit })
   media: [{ type: 'image'|'video', path }]. Arrows, dots and counter only show
   when there is more than one item. Arrow keys also navigate. */
(function () {
  var CSS =
    '.xc{position:absolute;inset:0;overflow:hidden;}' +
    '.xc-slide{position:absolute;inset:0;opacity:0;transition:opacity .5s ease;pointer-events:none;}' +
    '.xc-slide.active{opacity:1;pointer-events:auto;}' +
    '.xc-slide img,.xc-slide video{width:100%;height:100%;display:block;object-fit:var(--xc-fit,cover);}' +
    '.xc-arrow{position:absolute;top:50%;transform:translateY(-50%);z-index:5;width:44px;height:44px;border:none;' +
    'cursor:pointer;background:rgba(255,255,255,.85);color:#111;font-size:22px;line-height:44px;padding:0;transition:background .2s;}' +
    '.xc-arrow:hover{background:#fff;}.xc-prev{left:14px;}.xc-next{right:14px;}' +
    '.xc-counter{position:absolute;bottom:14px;left:14px;z-index:5;font:11px/1 Inter,sans-serif;letter-spacing:.1em;' +
    'color:#fff;background:rgba(17,17,17,.6);padding:5px 9px;}' +
    '.xc-dots{position:absolute;bottom:16px;left:0;right:0;z-index:5;display:flex;gap:8px;justify-content:center;pointer-events:none;}' +
    '.xc-dots button{pointer-events:auto;width:8px;height:8px;border-radius:50%;border:none;padding:0;cursor:pointer;' +
    'background:rgba(255,255,255,.5);}.xc-dots button.active{background:#fff;}';

  function addCss() {
    if (document.getElementById('xc-css')) return;
    var s = document.createElement('style');
    s.id = 'xc-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function mount(container, media, opts) {
    opts = opts || {};
    media = (media || []).filter(function (m) { return m && m.path; });
    if (!container || !media.length) return null;
    addCss();
    if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
    if (opts.fit) container.style.setProperty('--xc-fit', opts.fit);

    var root = document.createElement('div');
    root.className = 'xc';
    var html = media.map(function (m, i) {
      var inner = m.type === 'video'
        ? '<video src="' + esc(m.path) + '" controls playsinline preload="metadata"></video>'
        : '<img src="' + esc(m.path) + '" alt="" data-i="' + i + '">';
      return '<div class="xc-slide' + (i === 0 ? ' active' : '') + '">' + inner + '</div>';
    }).join('');
    var multi = media.length > 1;
    if (multi) {
      html += '<button class="xc-arrow xc-prev" type="button" aria-label="Previous">‹</button>' +
        '<button class="xc-arrow xc-next" type="button" aria-label="Next">›</button>' +
        '<div class="xc-counter">1 / ' + media.length + '</div>' +
        '<div class="xc-dots">' + media.map(function (_, i) {
          return '<button type="button" aria-label="Go to ' + (i + 1) + '"' + (i === 0 ? ' class="active"' : '') + '></button>';
        }).join('') + '</div>';
    }
    root.innerHTML = html;
    container.appendChild(root);

    var idx = 0;
    var slides = root.querySelectorAll('.xc-slide');
    var dots = root.querySelectorAll('.xc-dots button');
    var counter = root.querySelector('.xc-counter');
    function show(n) {
      idx = (n + media.length) % media.length;
      slides.forEach(function (s, i) {
        s.classList.toggle('active', i === idx);
        var v = s.querySelector('video');
        if (v && i !== idx) { try { v.pause(); } catch (e) {} }
      });
      dots.forEach(function (d, i) { d.classList.toggle('active', i === idx); });
      if (counter) counter.textContent = (idx + 1) + ' / ' + media.length;
    }
    if (multi) {
      root.querySelector('.xc-prev').addEventListener('click', function (e) { e.stopPropagation(); show(idx - 1); });
      root.querySelector('.xc-next').addEventListener('click', function (e) { e.stopPropagation(); show(idx + 1); });
      dots.forEach(function (d, i) { d.addEventListener('click', function (e) { e.stopPropagation(); show(i); }); });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') show(idx - 1);
        else if (e.key === 'ArrowRight') show(idx + 1);
      });
    }
    if (opts.onImageClick) {
      root.querySelectorAll('img').forEach(function (im) {
        im.style.cursor = 'zoom-in';
        im.addEventListener('click', function () { opts.onImageClick(media[+im.getAttribute('data-i')].path); });
      });
    }
    return { show: show };
  }

  window.XHSCarousel = { mount: mount };
})();
