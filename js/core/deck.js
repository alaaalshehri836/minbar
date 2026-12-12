/* نموذج مجموعة البطاقات: سحب عشوائي دون تكرار حتى نهاية المجموعة، خلط، وعدّادات.
   تُحفظ الحالة في sessionStorage: تبقى عند التنقل داخل الموقع (وحتى عند تحديث الصفحة)،
   وتبدأ مجموعة جديدة مخلوطة عند فتح جلسة جديدة (تبويب أو نافذة جديدة). */
(function () {
  var PREFIX = 'minbar.deck.';
  var cache = {}; /* نسخة واحدة لكل مجموعة طوال الجلسة */

  function shuffled(n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(i);
    for (var j = n - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var t = a[j]; a[j] = a[k]; a[k] = t;
    }
    return a;
  }

  function load(id, size) {
    try {
      var s = JSON.parse(sessionStorage.getItem(PREFIX + id));
      /* تجاهل الحالة المحفوظة إن تغيّر حجم البنك */
      if (s && Array.isArray(s.order) && s.order.length === size && s.used >= 0 && s.used <= size) return s;
    } catch (e) { /* حالة تالفة */ }
    return null;
  }

  Minbar.core.createDeck = function (id, cards) {
    if (cache[id]) return cache[id];
    var bank = cards || [];
    var saved = load(id, bank.length);

    var d = Minbar.core.emitter({
      order: saved ? saved.order : shuffled(bank.length),
      used: saved ? saved.used : 0,          /* عدد البطاقات المسحوبة في المجموعة الحالية */
      revealed: saved ? !!saved.revealed : false
    });

    function save() {
      try { sessionStorage.setItem(PREFIX + id, JSON.stringify({ order: d.order, used: d.used, revealed: d.revealed })); }
      catch (e) { /* تخزين غير متاح */ }
    }
    function changed() { save(); d.emit(); }

    d.total = function () { return bank.length; };
    d.remaining = function () { return bank.length - d.used; };
    d.isExhausted = function () { return d.used >= bank.length; };
    d.current = function () { return d.used ? bank[d.order[d.used - 1]] : null; };

    /* سحب البطاقة التالية من الترتيب العشوائي */
    d.draw = function () {
      if (d.isExhausted()) return;
      d.used += 1;
      d.revealed = false;
      changed();
    };
    d.reveal = function () { if (d.current() && !d.revealed) { d.revealed = true; changed(); } };

    /* خلط جديد وبدء مجموعة جديدة، مع تجنّب أن تكون أول بطاقة هي الحالية */
    d.shuffle = function () {
      var last = d.used ? d.order[d.used - 1] : -1;
      d.order = shuffled(bank.length);
      if (d.order.length > 1 && d.order[0] === last) {
        d.order[0] = d.order[d.order.length - 1];
        d.order[d.order.length - 1] = last;
      }
      d.used = 0;
      d.revealed = false;
      changed();
    };

    cache[id] = d;
    return d;
  };
})();
