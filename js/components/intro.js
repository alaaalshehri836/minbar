/* افتتاحية سينمائية عند تحميل الموقع: شريطا «ليتربوكس» ينسحبان ويكشفان المشهد */
Minbar.components.intro = function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var el = Minbar.core.el;
  var intro = el('div', { class: 'intro', 'aria-hidden': 'true' }, [
    el('div', { class: 'intro__bar intro__bar--top' }),
    el('div', { class: 'intro__bar intro__bar--bottom' })
  ]);
  document.body.appendChild(intro);
  intro.addEventListener('animationend', function (e) {
    if (e.target.classList.contains('intro__bar--bottom')) intro.remove();
  });
};
