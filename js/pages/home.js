Minbar.pages.home = function () {
  var el = Minbar.core.el;
  return el('section', { class: 'page page--home container' }, [
    el('div', { class: 'hero__logo' }, Minbar.components.pixelArt('minbar', { className: 'pixel-art--build', label: 'شعار المنبر' })),
    Minbar.components.pageHeader('المنبر', 'منصة عرض الفقرات والتحديات'),
    el('div', { class: 'actions' }, [
      el('a', { class: 'btn btn--primary', href: '#/segments', text: 'ابدأ العرض' })
    ])
  ]);
};
