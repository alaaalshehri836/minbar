/* نقطة تشغيل التطبيق */
(function () {
  var header = document.getElementById('site-header');
  var main = document.getElementById('main');
  var nav = Minbar.components.nav;
  var router = Minbar.core.router;
  var pages = Minbar.pages;

  nav.render(header);
  Minbar.components.footer.render(document.getElementById('site-footer'));

  router
    .add('/', pages.home)
    .add('/segments', pages.segments)
    .add('/segment/:id', pages.segment);

  Minbar.components.backdrop();
  Minbar.components.intro();

  router.onChange(function (result, render) {
    nav.setActive(header, result.path);
    Minbar.core.transition(main, render(result.params), function () {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    });
  });

  router.start(pages.notFound);
})();
