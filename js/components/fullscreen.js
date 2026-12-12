/* زر ملء الشاشة للعرض على البروجكتر. يضيف الصنف is-fullscreen على الجذر لتكبير العناصر */
Minbar.components.fullscreenToggle = function () {
  var root = document.documentElement;
  var supported = !!(root.requestFullscreen && document.exitFullscreen);
  if (!supported) return null;

  var btn = Minbar.core.el('button', {
    class: 'btn fullscreen-toggle', type: 'button', 'data-action': 'fullscreen',
    onclick: function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else root.requestFullscreen().catch(function () { /* رفض المتصفح الطلب */ });
    }
  });

  function sync() {
    var on = !!document.fullscreenElement;
    root.classList.toggle('is-fullscreen', on);
    btn.textContent = on ? 'الخروج من ملء الشاشة' : 'ملء الشاشة';
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  document.addEventListener('fullscreenchange', sync);
  sync();
  return btn;
};
