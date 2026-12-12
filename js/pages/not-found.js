Minbar.pages.notFound = function () {
  var el = Minbar.core.el;
  return el('section', { class: 'page container' }, [
    Minbar.components.pageHeader('الصفحة غير موجودة', 'الرابط المطلوب غير متاح.'),
    el('a', { class: 'btn btn--primary', href: '#/', text: 'العودة إلى الرئيسية' })
  ]);
};
