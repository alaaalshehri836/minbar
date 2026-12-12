/* بطاقة التحدي وأزرارها: سحب/التالي، إظهار، إعادة التحدي، خلط البطاقات، والعدّادات.
   onRestart تُعيد مؤقتات الفقرة إلى البداية. */
Minbar.components.challengeCard = function (deck, segment, mode, onRestart) {
  var el = Minbar.core.el;
  var wordsVisible = true; /* إظهار الكلمات الممنوعة على الشاشة (قابل للتبديل) */

  var position = el('span', { class: 'challenge__position' });
  var stats = el('span', { class: 'challenge__stats' });
  var body = el('div', { class: 'challenge__body' });

  var drawBtn = el('button', { class: 'btn btn--primary', type: 'button', 'data-action': 'next',
    onclick: function () { deck.draw(); wordsVisible = true; onRestart(); } });
  var revealBtn = el('button', { class: 'btn', type: 'button', 'data-action': 'reveal', onclick: deck.reveal }, 'إظهار التحدي');
  var restartBtn = el('button', { class: 'btn', type: 'button', 'data-action': 'restart', onclick: onRestart }, 'إعادة التحدي');
  var shuffleBtn = el('button', { class: 'btn', type: 'button', 'data-action': 'shuffle', onclick: function () {
    if (deck.used && !deck.isExhausted() && !window.confirm('خلط البطاقات يبدأ مجموعة جديدة من البداية. هل تريد المتابعة؟')) return;
    deck.shuffle(); onRestart();
  } }, 'خلط البطاقات');

  var node = el('div', { class: 'challenge' }, [
    el('div', { class: 'challenge__head' }, [
      el('div', { class: 'challenge__counters' }, [position, stats]),
      el('div', { class: 'controls' }, [drawBtn, revealBtn, restartBtn, shuffleBtn])
    ]),
    body
  ]);

  function toggleWords() { wordsVisible = !wordsVisible; render(); }

  function renderCard(card) {
    var parts = [];
    if (card.tag) parts.push(el('span', { class: 'challenge__tag', text: card.tag }));
    parts.push(card.text
      ? el('p', { class: 'challenge__text' + (card.text.length > 28 ? ' challenge__text--long' : ''), text: card.text })
      : el('p', { class: 'challenge__text challenge__text--note', text: mode.topicNote || '' }));

    if (segment.sides) {
      parts.push(el('div', { class: 'challenge__sides' }, segment.sides.map(function (s) {
        return el('span', { class: 'challenge__side' }, [s.label + ': ', el('strong', { text: s.stance })]);
      })));
    }

    if (card.items && card.items.length) {
      parts.push(el('div', { class: 'challenge__words' }, [
        el('div', { class: 'challenge__words-head' }, [
          el('span', { text: segment.itemsLabel || '' }),
          el('button', { class: 'btn btn--small', type: 'button', 'data-action': 'toggle-words', 'aria-pressed': wordsVisible ? 'true' : 'false', onclick: toggleWords },
            wordsVisible ? 'إخفاء الكلمات' : 'إظهار الكلمات')
        ]),
        wordsVisible
          ? el('ul', { class: 'challenge__items' }, card.items.map(function (i) { return el('li', { text: i }); }))
          : el('p', { class: 'challenge__items-hidden', text: 'الكلمات مخفية عن الشاشة' })
      ]));
    }
    return parts;
  }

  function render() {
    var card = deck.current();
    var total = deck.total();
    position.textContent = card ? 'البطاقة ' + deck.used + ' من ' + total : 'لم تُسحب بطاقة بعد';
    stats.textContent = 'المستخدمة: ' + deck.used + ' · المتبقية: ' + deck.remaining();

    drawBtn.textContent = card ? 'التحدي التالي' : 'سحب بطاقة';
    drawBtn.disabled = deck.isExhausted();
    revealBtn.disabled = !card || deck.revealed;
    restartBtn.disabled = !card;
    node.classList.toggle('is-revealed', !!card && deck.revealed);

    if (!card) {
      body.replaceChildren(el('p', { class: 'challenge__hidden', text: 'اضغط «سحب بطاقة» لاختيار تحدٍّ عشوائي' }));
    } else if (!deck.revealed) {
      body.replaceChildren(el('p', { class: 'challenge__hidden', text: 'التحدي مخفي' }));
    } else {
      body.replaceChildren.apply(body, renderCard(card));
    }

    if (deck.isExhausted()) {
      body.appendChild(el('p', { class: 'challenge__note', text: 'انتهت بطاقات المجموعة — اضغط «خلط البطاقات» لبدء مجموعة جديدة' }));
    }
  }

  var unsubscribe = deck.subscribe(render);
  render();
  return { node: node, destroy: unsubscribe };
};
