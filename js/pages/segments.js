Minbar.pages.segments = function () {
  var el = Minbar.core.el;
  var cards = Minbar.data.segments.map(function (s) {
    return el('li', { class: 'card' }, [
      el('span', { class: 'card__eyebrow', text: 'الفقرة ' + s.order }),
      el('h2', { class: 'card__title', text: s.title }),
      el('p', { class: 'card__text', text: s.summary }),
      el('a', { class: 'btn btn--primary', href: '#/segment/' + s.id, text: 'الدخول إلى الفقرة' })
    ]);
  });
  return el('section', { class: 'page container' }, [
    Minbar.components.pageHeader('الفقرات', 'اختر الفقرة للبدء'),
    el('ul', { class: 'grid' }, cards)
  ]);
};
