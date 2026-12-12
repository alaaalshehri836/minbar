/* أدوات مساعدة لبناء العناصر */
Minbar.core.el = function (tag, attrs, children) {
  var node = document.createElement(tag);
  Object.entries(attrs || {}).forEach(function (pair) {
    var key = pair[0], val = pair[1];
    if (val == null || val === false) return;
    if (key === 'class') node.className = val;
    else if (key === 'text') node.textContent = val;
    else if (key.indexOf('on') === 0) node.addEventListener(key.slice(2), val);
    else node.setAttribute(key, val === true ? '' : val);
  });
  [].concat(children || []).forEach(function (child) {
    if (child == null) return;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  });
  return node;
};

Minbar.core.mount = function (container, node) {
  container.replaceChildren(node);
};
