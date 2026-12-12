/* حفظ الأوقات المعدّلة لكل فقرة في المتصفح، مع الرجوع للقيم الافتراضية */
(function () {
  var PREFIX = 'minbar.durations.';
  var MIN = 5, MAX = 3600;

  function read(segmentId) {
    try { return JSON.parse(localStorage.getItem(PREFIX + segmentId)) || {}; }
    catch (e) { return {}; }
  }

  Minbar.core.settings = {
    MIN: MIN,
    MAX: MAX,
    clamp: function (n) { return Math.min(MAX, Math.max(MIN, Math.round(Number(n) || 0))); },
    /* المدة الفعلية لمرحلة: المعدّلة إن وجدت وإلا الافتراضية */
    duration: function (segment, phase) {
      var saved = read(segment.id)[phase.key];
      return saved ? this.clamp(saved) : phase.seconds;
    },
    save: function (segment, values) {
      try { localStorage.setItem(PREFIX + segment.id, JSON.stringify(values)); } catch (e) { /* تخزين غير متاح */ }
    },
    clear: function (segment) {
      try { localStorage.removeItem(PREFIX + segment.id); } catch (e) { /* تخزين غير متاح */ }
    }
  };
})();
