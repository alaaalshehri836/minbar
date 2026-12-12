/* موجّه بسيط قائم على الوسم (#) — يعمل دون خادم */
(function () {
  var routes = [];
  var listeners = [];
  var leaveFns = [];

  function compile(pattern) {
    var keys = [];
    var regex = new RegExp('^' + pattern.replace(/:(\w+)/g, function (_, k) {
      keys.push(k);
      return '([^/]+)';
    }) + '/?$');
    return { regex: regex, keys: keys };
  }

  function currentPath() {
    var hash = window.location.hash.replace(/^#/, '');
    return hash || '/';
  }

  function resolve() {
    var path = currentPath();
    for (var i = 0; i < routes.length; i++) {
      var match = path.match(routes[i].regex);
      if (match) {
        var params = {};
        routes[i].keys.forEach(function (k, idx) { params[k] = decodeURIComponent(match[idx + 1]); });
        return { route: routes[i], params: params, path: path };
      }
    }
    return { route: null, params: {}, path: path };
  }

  Minbar.core.router = {
    add: function (pattern, render) {
      var c = compile(pattern);
      routes.push({ pattern: pattern, regex: c.regex, keys: c.keys, render: render });
      return this;
    },
    onChange: function (fn) { listeners.push(fn); },
    /* تنظيف عند مغادرة الصفحة الحالية (مثل إيقاف المؤقتات) */
    onLeave: function (fn) { leaveFns.push(fn); },
    go: function (path) { window.location.hash = '#' + path; },
    path: currentPath,
    start: function (fallback) {
      function run() {
        leaveFns.splice(0).forEach(function (fn) { fn(); });
        var result = resolve();
        var render = result.route ? result.route.render : fallback;
        listeners.forEach(function (fn) { fn(result, render); });
      }
      window.addEventListener('hashchange', run);
      run();
    }
  };
})();
