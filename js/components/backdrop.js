/* خلفية سينمائية: نجوم بكسلية تتلألأ وتطفو ببطء. تتوقف عند تفضيل تقليل الحركة أو إخفاء الصفحة */
Minbar.components.backdrop = function () {
  var canvas = document.createElement('canvas');
  canvas.className = 'backdrop';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  var ctx = canvas.getContext('2d');
  var colors = ['#38c6ff', '#2f6bff', '#b6ecff'];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var stars = [];
  var px = 3;
  var raf = null;

  function resize() {
    canvas.width = Math.ceil(window.innerWidth / px);
    canvas.height = Math.ceil(window.innerHeight / px);
    var count = Math.round(canvas.width * canvas.height / 900);
    stars = [];
    for (var n = 0; n < count; n++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        speed: 0.02 + Math.random() * 0.06,
        phase: Math.random() * Math.PI * 2,
        color: colors[n % colors.length],
        big: Math.random() < 0.08
      });
    }
    draw(0);
  }

  function draw(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars.forEach(function (s) {
      ctx.globalAlpha = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(t / 900 + s.phase));
      ctx.fillStyle = s.color;
      var x = Math.floor(s.x), y = Math.floor(s.y);
      ctx.fillRect(x, y, 1, 1);
      if (s.big) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
    });
  }

  function tick(t) {
    stars.forEach(function (s) {
      s.y -= s.speed;
      if (s.y < -2) { s.y = canvas.height + 2; s.x = Math.random() * canvas.width; }
    });
    draw(t);
    raf = requestAnimationFrame(tick);
  }

  function play() {
    cancelAnimationFrame(raf);
    if (!reduce.matches && !document.hidden) raf = requestAnimationFrame(tick);
  }

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', play);
  reduce.addEventListener('change', play);
  resize();
  play();
};
