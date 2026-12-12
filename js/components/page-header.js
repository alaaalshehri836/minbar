/* ترويسة الصفحة — عنوان ووصف اختياري، تُستخدم في جميع الصفحات */
Minbar.components.pageHeader = function (title, subtitle) {
  var el = Minbar.core.el;
  return el('header', { class: 'page-header' }, [
    el('h1', { class: 'page-header__title', text: title }),
    subtitle ? el('p', { class: 'page-header__subtitle', text: subtitle }) : null
  ]);
};
