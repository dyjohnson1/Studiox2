/* Xavier Haughton Studios: apply a saved focal point + zoom to an image.
   Same rule as the admin reposition frame, so what you see there is what shows here. */
(function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function num(v, d) { v = parseFloat(v); return isFinite(v) ? v : d; }
  function style(pos) {
    var x = num(pos && pos.x, 50), y = num(pos && pos.y, 50), z = num(pos && pos.zoom, 1);
    return 'width:100%;height:100%;object-fit:cover;display:block;object-position:' + x + '% ' + y +
      '%;transform:scale(' + z + ');transform-origin:' + x + '% ' + y + '%;';
  }
  window.XHS = window.XHS || {};
  window.XHS.posStyle = style;
  window.XHS.heroImg = function (path, pos, alt) {
    return '<img src="' + esc(path) + '" alt="' + esc(alt || '') + '" style="' + style(pos) + '">';
  };
})();
