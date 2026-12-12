/* ناشر أحداث بسيط تشترك فيه النماذج (المؤقت، البطاقات) */
Minbar.core.emitter = function (target) {
  var subs = [];
  target.subscribe = function (fn) {
    subs.push(fn);
    return function () { subs = subs.filter(function (s) { return s !== fn; }); };
  };
  target.emit = function () { subs.slice().forEach(function (fn) { fn(target); }); };
  target.clearSubscribers = function () { subs = []; };
  return target;
};
