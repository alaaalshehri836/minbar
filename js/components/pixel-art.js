/* يحوّل مصفوفة بكسل إلى SVG حاد الحواف. كل بكسل يحمل ترتيباً (--i) لاستخدامه في حركة التجميع */
Minbar.components.pixelArt = function (name, options) {
  var opts = options || {};
  var rows = Minbar.data.sprites[name];
  var palette = Minbar.data.palette;
  var ns = 'http://www.w3.org/2000/svg';
  var h = rows.length;
  var w = rows[0].length;

  var svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.setAttribute('class', 'pixel-art ' + (opts.className || ''));
  if (opts.label) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', opts.label); }
  else svg.setAttribute('aria-hidden', 'true');

  var i = 0;
  rows.forEach(function (row, y) {
    row.split('').forEach(function (ch, x) {
      if (!palette[ch]) return;
      var r = document.createElementNS(ns, 'rect');
      r.setAttribute('x', x); r.setAttribute('y', y);
      r.setAttribute('width', 1.02); r.setAttribute('height', 1.02);
      r.setAttribute('fill', palette[ch]);
      /* الترتيب من الأسفل للأعلى ليبدو الشعار وكأنه يُبنى */
      r.style.setProperty('--i', (h - y) * w + x);
      svg.appendChild(r);
      i++;
    });
  });
  svg.style.setProperty('--count', i);
  return svg;
};
