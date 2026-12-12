/* شريط التنقل الرئيسي — مكوّن مشترك */
(function () {
  var el = Minbar.core.el;

  var links = [
    { path: '/',         label: 'الرئيسية' },
    { path: '/segments', label: 'الفقرات' }
  ];

  function isActive(linkPath, current) {
    if (linkPath === '/') return current === '/';
    return current === linkPath || current.indexOf(linkPath === '/segments' ? '/segment' : linkPath) === 0;
  }

  Minbar.components.nav = {
    render: function (container) {
      var list = el('ul', { class: 'nav__list' }, links.map(function (l) {
        return el('li', {}, el('a', { class: 'nav__link', href: '#' + l.path, 'data-path': l.path, text: l.label }));
      }));

      container.replaceChildren(
        el('div', { class: 'site-header__inner container' }, [
          el('a', { class: 'brand', href: '#/', 'aria-label': 'المنبر — الصفحة الرئيسية' }, [
            Minbar.components.pixelArt('minbar', { className: 'brand__logo' }),
            el('span', { class: 'brand__name', text: 'المنبر' })
          ]),
          el('nav', { class: 'nav', 'aria-label': 'التنقل الرئيسي' }, list),
          Minbar.components.fullscreenToggle()
        ])
      );
    },
    setActive: function (container, current) {
      container.querySelectorAll('.nav__link').forEach(function (a) {
        var active = isActive(a.getAttribute('data-path'), current);
        a.classList.toggle('is-active', active);
        if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
    }
  };
})();
