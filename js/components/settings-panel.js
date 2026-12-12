/* لوحة ضبط الأوقات الافتراضية لمراحل الفقرة (تُحفظ في المتصفح) */
Minbar.components.settingsPanel = function (segment, onApply) {
  var el = Minbar.core.el;
  var S = Minbar.core.settings;
  var timed = segment.phases;
  var message = el('p', { class: 'settings__msg', 'aria-live': 'polite' });

  var inputs = timed.map(function (phase) {
    var id = 'dur-' + segment.id + '-' + phase.key;
    var input = el('input', { id: id, type: 'number', min: S.MIN, max: S.MAX, step: 1, inputmode: 'numeric', 'data-phase': phase.key });
    return {
      phase: phase, input: input,
      row: el('div', { class: 'settings__row' }, [
        el('label', { for: id, text: phase.label }),
        input,
        el('span', { class: 'settings__unit', text: 'ثانية' })
      ])
    };
  });

  function fill() { inputs.forEach(function (i) { i.input.value = S.duration(segment, i.phase); }); }

  function save() {
    var values = {};
    inputs.forEach(function (i) {
      /* الحقل الفارغ أو غير الصالح يحتفظ بالقيمة الحالية */
      var raw = i.input.value.trim();
      var v = raw === '' || isNaN(Number(raw)) ? S.duration(segment, i.phase) : S.clamp(raw);
      i.input.value = v;
      values[i.phase.key] = v;
    });
    S.save(segment, values);
    onApply();
    message.textContent = 'تم حفظ الأوقات وإعادة ضبط المؤقتات';
  }

  function restoreDefaults() {
    S.clear(segment);
    fill();
    onApply();
    message.textContent = 'تمت استعادة الأوقات الافتراضية';
  }

  fill();
  return el('details', { class: 'panel settings' }, [
    el('summary', { class: 'panel__summary', text: 'ضبط الأوقات' }),
    el('form', { class: 'settings__form', novalidate: true, onsubmit: function (e) { e.preventDefault(); save(); } }, [
      el('div', { class: 'settings__rows' }, inputs.map(function (i) { return i.row; })),
      el('p', { class: 'settings__hint', text: 'القيم بالثواني، من ' + S.MIN + ' إلى ' + S.MAX + '.' }),
      el('div', { class: 'controls' }, [
        el('button', { class: 'btn btn--primary', type: 'submit', 'data-action': 'save-durations' }, 'حفظ الأوقات'),
        el('button', { class: 'btn', type: 'button', 'data-action': 'default-durations', onclick: restoreDefaults }, 'استعادة الافتراضي')
      ]),
      message
    ])
  ]);
};
