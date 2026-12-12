/* مسرح الفقرة: طريقة اللعب، اختيار الوضع (إن وُجد أكثر من وضع)، بطاقة التحدي، مسار المراحل، ولوحة الأوقات.
   مجموعات البطاقات محفوظة للجلسة، والمؤقتات تُنظَّف عند مغادرة الصفحة. */
(function () {
  var MODE_KEY = 'minbar.mode.';

  function savedMode(segment) {
    var key;
    try { key = sessionStorage.getItem(MODE_KEY + segment.id); } catch (e) { key = null; }
    return segment.modes.find(function (m) { return m.key === key; }) || segment.modes[0];
  }

  Minbar.components.segmentStage = function (segment) {
    var el = Minbar.core.el;
    var C = Minbar.components;

    var flow = C.phaseFlow(segment);
    var cardSlot = el('div', { class: 'challenge-slot' });
    var card = null;
    var modeButtons = [];

    function useMode(mode) {
      try { sessionStorage.setItem(MODE_KEY + segment.id, mode.key); } catch (e) { /* تخزين غير متاح */ }
      if (card) card.destroy();
      var deck = Minbar.core.createDeck(segment.type + '.' + mode.key, Minbar.data.challenges[mode.bank]);
      card = C.challengeCard(deck, segment, mode, flow.restart);
      cardSlot.replaceChildren(card.node);
      modeButtons.forEach(function (b) {
        var on = b.getAttribute('data-mode') === mode.key;
        b.classList.toggle('is-current', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    if (segment.modes.length > 1) {
      modeButtons = segment.modes.map(function (m) {
        return el('button', { class: 'btn mode-switch__btn', type: 'button', 'data-mode': m.key,
          onclick: function () { useMode(m); flow.restart(); } }, m.label);
      });
    }

    useMode(savedMode(segment));

    Minbar.core.router.onLeave(function () {
      flow.destroy();
      card.destroy();
    });

    return el('div', { class: 'stage stage--live', id: 'stage' }, [
      el('details', { class: 'panel rules' }, [
        el('summary', { class: 'panel__summary', text: 'طريقة اللعب' }),
        el('ol', { class: 'rules__list' }, segment.rules.map(function (r) { return el('li', { text: r }); }))
      ]),
      modeButtons.length ? el('div', { class: 'controls mode-switch', role: 'group', 'aria-label': 'وضع البطاقات' }, modeButtons) : null,
      cardSlot,
      flow.node,
      C.settingsPanel(segment, flow.applyDurations)
    ]);
  };
})();
