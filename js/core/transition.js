/* انتقال سينمائي بين الصفحات: خروج ناعم للمحتوى القديم ثم دخول متدرّج للجديد (الدخول معرّف في motion.css) */
(function () {
  var OUT_MS = 260;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var pending = null;

  function enter(container, node, onSwap) {
    Array.prototype.forEach.call(node.children, function (child, idx) {
      child.style.setProperty('--stagger', idx);
    });
    container.classList.remove('is-leaving');
    Minbar.core.mount(container, node);
    if (onSwap) onSwap();
  }

  Minbar.core.transition = function (container, node, onSwap) {
    clearTimeout(pending);
    if (reduce.matches || !container.firstChild) return enter(container, node, onSwap);
    container.classList.add('is-leaving');
    pending = setTimeout(function () { enter(container, node, onSwap); }, OUT_MS);
  };
})();
