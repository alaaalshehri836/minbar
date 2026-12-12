Minbar.components.footer = {
  render: function (container) {
    container.replaceChildren(
      Minbar.core.el('div', { class: 'container site-footer__inner' }, [
        Minbar.components.pixelArt('spark', { className: 'site-footer__mark' }),
        'المنبر'
      ])
    );
  }
};
