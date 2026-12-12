/* مسار المراحل: لكل مرحلة مؤقت مستقل، مع شريط مراحل وأزرار السابق/التالي.
   التنقل حر ومستقل عن المؤقت: لا يشترط انتهاء الوقت ولا ينتقل تلقائياً عند انتهائه.
   عند الانتقال يُعاد ضبط مؤقت المرحلة المغادرة ومؤقت المرحلة الجديدة (دون تشغيل).
   فقرة بمرحلة واحدة تظهر دون شريط المراحل. */
Minbar.components.phaseFlow = function (segment) {
  var el = Minbar.core.el;
  var C = Minbar.components;
  var current = 0;

  var phases = segment.phases.map(function (phase) {
    var item = { phase: phase, timer: Minbar.core.createTimer(Minbar.core.settings.duration(segment, phase)) };
    item.view = C.timerView(item.timer, phase.label);
    item.panel = el('div', { class: 'phase', 'data-phase': phase.key, hidden: true }, item.view.node);
    return item;
  });

  var single = phases.length === 1;
  var steps = phases.map(function (p, i) {
    return el('li', {}, el('button', {
      class: 'phases__step', type: 'button', onclick: function () { goTo(i); }
    }, [el('span', { class: 'phases__num', text: String(i + 1) }), p.phase.label]));
  });
  var prevBtn = el('button', { class: 'btn', type: 'button', 'data-action': 'prev-phase', onclick: function () { goTo(current - 1); } }, 'المرحلة السابقة');
  var nextBtn = el('button', { class: 'btn btn--primary', type: 'button', 'data-action': 'next-phase', onclick: function () { goTo(current + 1); } }, 'المرحلة التالية');
  var title = el('p', { class: 'phases__title', 'aria-live': 'polite' });

  var node = el('div', { class: 'phases' }, [
    single ? null : el('ol', { class: 'phases__steps', 'aria-label': 'مراحل الفقرة' }, steps),
    single ? null : title,
    el('div', { class: 'phases__panels' }, phases.map(function (p) { return p.panel; })),
    single ? null : el('div', { class: 'controls phases__nav' }, [prevBtn, nextBtn])
  ]);

  function goTo(i) {
    if (i < 0 || i >= phases.length) return;
    if (i !== current) {
      /* إيقاف مؤقت المرحلة المغادرة وتجهيز مؤقت المرحلة الجديدة بوقتها الكامل، دون تشغيل */
      phases[current].timer.reset();
      phases[i].timer.reset();
    }
    current = i;
    phases.forEach(function (p, idx) {
      p.panel.hidden = idx !== i;
      var step = steps[idx].firstChild;
      step.classList.toggle('is-current', idx === i);
      if (idx === i) step.setAttribute('aria-current', 'step'); else step.removeAttribute('aria-current');
    });
    title.textContent = 'المرحلة ' + (i + 1) + ' من ' + phases.length;
    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === phases.length - 1;
  }

  function eachTimer(fn) { phases.forEach(function (p) { fn(p.timer, p.phase); }); }

  goTo(0);

  return {
    node: node,
    goTo: goTo,
    /* إعادة كل المراحل لبدايتها */
    restart: function () {
      eachTimer(function (t) { t.reset(); });
      goTo(0);
    },
    /* تطبيق الأوقات المحفوظة بعد تعديلها */
    applyDurations: function () {
      eachTimer(function (t, phase) { t.reset(Minbar.core.settings.duration(segment, phase)); });
    },
    destroy: function () {
      phases.forEach(function (p) { p.view.destroy(); p.timer.destroy(); });
    }
  };
};
