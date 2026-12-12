/* واجهة المؤقت: العرض، شريط التقدم، وأزرار التحكم. تُستخدم في كل مراحل الفقرات */
(function () {
  var STEP = 10; /* ثوانٍ لكل ضغطة زيادة/تقليل */
  var WARN = 10; /* آخر ثوانٍ تُميَّز بصرياً */

  var STATUS = { idle: 'جاهز', running: 'جارٍ', paused: 'متوقف مؤقتاً', ended: 'انتهى الوقت' };
  var MAIN = { idle: 'تشغيل', running: 'إيقاف مؤقت', paused: 'استكمال', ended: 'تشغيل' };

  Minbar.components.timerView = function (timer, label) {
    var el = Minbar.core.el;
    var digits = el('div', { class: 'timer__digits', role: 'timer', 'aria-live': 'off' });
    var status = el('p', { class: 'timer__status', 'aria-live': 'polite' });
    var fill = el('div', { class: 'timer__fill' });
    var mainBtn = el('button', { class: 'btn btn--primary timer__main', type: 'button', 'data-action': 'toggle', onclick: timer.toggle });

    var node = el('div', { class: 'timer' }, [
      label ? el('p', { class: 'timer__label', text: label }) : null,
      digits,
      el('div', { class: 'timer__bar pixel-edge', 'aria-hidden': 'true' }, fill),
      status,
      el('div', { class: 'controls' }, [
        el('button', { class: 'btn', type: 'button', 'data-action': 'minus', 'aria-label': 'تقليل ' + STEP + ' ثوانٍ', onclick: function () { timer.adjust(-STEP); } }, '− ' + STEP + ' ث'),
        mainBtn,
        el('button', { class: 'btn', type: 'button', 'data-action': 'plus', 'aria-label': 'زيادة ' + STEP + ' ثوانٍ', onclick: function () { timer.adjust(STEP); } }, '+ ' + STEP + ' ث'),
        el('button', { class: 'btn', type: 'button', 'data-action': 'reset', onclick: function () { timer.reset(); } }, 'إعادة الضبط')
      ])
    ]);

    function render() {
      var sec = timer.seconds();
      digits.textContent = Minbar.core.formatTime(sec);
      status.textContent = STATUS[timer.state];
      mainBtn.textContent = MAIN[timer.state];
      mainBtn.disabled = timer.state === 'ended';
      fill.style.transform = 'scaleX(' + timer.progress() + ')';
      node.setAttribute('data-state', timer.state);
      node.classList.toggle('is-warning', timer.state === 'running' && sec <= WARN && sec > 0);
    }

    var unsubscribe = timer.subscribe(render);
    render();
    return { node: node, destroy: unsubscribe };
  };
})();
