/* نموذج المؤقت: يعتمد على وقت الانتهاء الفعلي لتجنب الانحراف.
   الحالات: idle (جاهز) · running (يعمل) · paused (متوقف مؤقتاً) · ended (انتهى) */
Minbar.core.createTimer = function (seconds) {
  var interval = null;
  var endAt = 0;
  var lastSecond = -1;

  var t = Minbar.core.emitter({
    base: seconds * 1000,     /* المدة المضبوطة (يعود إليها عند إعادة الضبط) */
    total: seconds * 1000,    /* المرجع لشريط التقدم (يتسع عند زيادة الوقت) */
    remaining: seconds * 1000,
    state: 'idle'
  });

  function stopTicking() { clearInterval(interval); interval = null; }

  function sync() {
    if (t.state === 'running') t.remaining = Math.max(0, endAt - Date.now());
    if (t.state === 'running' && t.remaining === 0) {
      stopTicking();
      t.state = 'ended';
      t.emit();
      return;
    }
    var sec = t.seconds();
    if (sec !== lastSecond) { lastSecond = sec; t.emit(); }
  }

  t.seconds = function () { return Math.ceil(t.remaining / 1000); };
  t.progress = function () { return t.total ? t.remaining / t.total : 0; };

  t.start = function () {
    if (t.state === 'running' || t.remaining <= 0) return;
    t.state = 'running';
    endAt = Date.now() + t.remaining;
    stopTicking();
    interval = setInterval(sync, 100);
    lastSecond = -1; sync();
  };
  t.pause = function () {
    if (t.state !== 'running') return;
    t.remaining = Math.max(0, endAt - Date.now());
    stopTicking();
    t.state = 'paused';
    t.emit();
  };
  t.toggle = function () { if (t.state === 'running') t.pause(); else t.start(); };

  t.reset = function (newSeconds) {
    stopTicking();
    if (newSeconds != null) t.base = newSeconds * 1000;
    t.total = t.base;
    t.remaining = t.base;
    t.state = 'idle';
    lastSecond = -1;
    t.emit();
  };

  /* زيادة الوقت أو تقليله بالثواني (قيمة سالبة للتقليل) */
  t.adjust = function (deltaSeconds) {
    var delta = deltaSeconds * 1000;
    if (t.state === 'running') t.remaining = Math.max(0, endAt - Date.now());
    t.remaining = Math.max(0, t.remaining + delta);
    t.total = Math.max(t.total, t.remaining);
    if (t.state === 'running') endAt = Date.now() + t.remaining;
    if (t.state === 'ended' && t.remaining > 0) t.state = 'paused';
    if (t.remaining === 0) { stopTicking(); t.state = 'ended'; }
    lastSecond = -1;
    t.emit();
  };

  t.destroy = function () { stopTicking(); t.clearSubscribers(); };
  return t;
};

/* تنسيق الثواني بصيغة دقائق:ثوانٍ */
Minbar.core.formatTime = function (totalSeconds) {
  var m = Math.floor(totalSeconds / 60);
  var s = totalSeconds % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
};
