/* اختبار شامل لموقع «المنبر» — يتطلب Playwright مع Chromium.
   التشغيل محلياً: node tests/e2e.js  (اختياري: مسار لحفظ اللقطات كمعامل أول)
   على الموقع المنشور: BASE_URL=https://minbar-virid.vercel.app node tests/e2e.js */
const { chromium } = require('playwright');
const path = require('path');
const http = require('http');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const LIVE = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, '') : null;
const BASE = LIVE ? LIVE + '/' : 'file://' + ROOT + '/index.html';
const SHOTS = process.argv[2] || null;
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const watch = (p) => {
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    p.on('request', r => { if (!/^(file|data|blob):/.test(r.url()) && !r.url().startsWith('http://127.0.0.1') && !(LIVE && r.url().startsWith(LIVE))) errs.push('external request ' + r.url()); });
    p.on('dialog', d => d.accept());
  };
  const page = async (opts = {}) => { const c = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce', ...opts }); const p = await c.newPage(); watch(p); return p; };

  /* ===== 1. التنقل والهيكل (مع الحركة مفعّلة) ===== */
  {
    const p = await page({ reducedMotion: 'no-preference' });
    await p.goto(BASE); await p.waitForTimeout(1800);
    ok(await p.evaluate(() => document.documentElement.dir === 'rtl' && document.documentElement.lang === 'ar'), 'rtl/ar');
    ok(await p.locator('.intro').count() === 0, 'intro removed after play');
    ok(await p.locator('.nav__link').count() === 2, 'nav links');
    const routes = [['#/', 'المنبر'], ['#/segments', 'الفقرات'], ['#/segment/1', 'ممنوع تقولها'], ['#/segment/2', 'أقنعني!'], ['#/segment/3', 'مع أو ضد؟'], ['#/segment/9', 'الصفحة غير موجودة'], ['#/vote', 'الصفحة غير موجودة'], ['#/xyz', 'الصفحة غير موجودة']];
    for (const [h, t] of routes) { await p.evaluate(h => location.hash = h, h); await p.waitForTimeout(700); ok(await p.textContent('h1') === t, 'route ' + h); ok(await p.locator('#main > .page').count() === 1, 'single page ' + h); }
    await p.goto(BASE + '#/segments'); await p.waitForTimeout(600);
    await p.click('.card >> nth=1 >> .btn'); await p.waitForTimeout(700); ok(await p.textContent('h1') === 'أقنعني!', 'card link');
    await p.click('.pager >> text=الفقرة التالية'); await p.waitForTimeout(700); ok(await p.textContent('h1') === 'مع أو ضد؟', 'pager next');
    await p.click('.pager >> text=الفقرة السابقة'); await p.waitForTimeout(700); ok(await p.textContent('h1') === 'أقنعني!', 'pager prev');
    await p.goBack(); await p.waitForTimeout(700); ok(await p.textContent('h1') === 'مع أو ضد؟', 'history back');
    for (const h of ['/segments', '/segment/1', '/', '/segment/3']) { await p.evaluate(h => location.hash = h, h); await p.waitForTimeout(40); }
    await p.waitForTimeout(900); ok(await p.textContent('h1') === 'مع أو ضد؟' && await p.locator('#main > .page').count() === 1, 'rapid navigation');
    ok(!(await p.content()).includes('تصويت'), 'no voting text');
  }

  /* ===== 2. المؤقت ===== */
  {
    const p = await page(); await p.clock.install();
    const vis = s => p.locator(s).filter({ visible: true });
    const digits = () => vis('.timer__digits').first().textContent();
    const main = () => vis('[data-action=toggle]');
    await p.goto(BASE + '#/segment/1');
    ok(await digits() === '0:30', 'timer default');
    await main().click(); ok(await main().textContent() === 'إيقاف مؤقت', 'start label');
    await p.clock.runFor(5000); ok(await digits() === '0:25', 'runs');
    await main().click(); await p.clock.runFor(3000); ok(await digits() === '0:25' && await main().textContent() === 'استكمال', 'pause');
    await main().click(); await p.clock.runFor(2000); ok(await digits() === '0:23', 'resume');
    await vis('[data-action=plus]').click(); ok(await digits() === '0:33', 'plus');
    await vis('[data-action=minus]').click(); await vis('[data-action=minus]').click(); ok(await digits() === '0:13', 'minus');
    await p.clock.runFor(4000); ok(await p.locator('.timer.is-warning').count() === 1, 'warning');
    await p.clock.runFor(10000); ok(await digits() === '0:00' && await vis('.timer__status').textContent() === 'انتهى الوقت' && await main().isDisabled(), 'ended');
    await vis('[data-action=plus]').click(); ok(await digits() === '0:10' && !(await main().isDisabled()), 'revive');
    await vis('[data-action=reset]').click(); ok(await digits() === '0:30' && await vis('.timer__status').textContent() === 'جاهز', 'reset');
    await vis('[data-action=minus]').click(); await vis('[data-action=minus]').click(); await vis('[data-action=minus]').click();
    ok(await digits() === '0:00' && await main().isDisabled(), 'minus to zero ends');
    await vis('[data-action=reset]').click();
    /* لوحة الأوقات */
    await p.click('.settings .panel__summary'); await p.fill('input[data-phase=play]', '45'); await p.click('[data-action=save-durations]');
    ok(await digits() === '0:45', 'save duration');
    await p.goto(BASE + '#/segments'); await p.goto(BASE + '#/segment/1'); ok(await digits() === '0:45', 'duration persisted');
    await p.click('.settings .panel__summary'); await p.fill('input[data-phase=play]', '2'); await p.click('[data-action=save-durations]'); ok(await digits() === '0:05', 'clamp min');
    await p.fill('input[data-phase=play]', ''); await p.click('[data-action=save-durations]'); ok(await digits() === '0:05' && await p.inputValue('input[data-phase=play]') === '5', 'empty keeps current');
    await p.fill('input[data-phase=play]', '99999'); await p.click('[data-action=save-durations]'); ok(await digits() === '60:00', 'clamp max');
    await p.click('[data-action=default-durations]'); ok(await digits() === '0:30', 'restore default');
    /* مستقل لكل مرحلة + إيقاف عند المغادرة */
    await p.goto(BASE + '#/segment/2'); await main().click(); await p.clock.runFor(3000);
    await p.click('[data-action=next-phase]'); ok(await digits() === '1:00', 'phase 2 own timer');
    await p.click('[data-action=prev-phase]'); ok(await digits() === '0:20' && await vis('.timer__status').textContent() === 'جاهز', 'phase timer reset on re-entry');
    /* لوحة المفاتيح */
    await main().focus(); await p.keyboard.press('Enter'); ok(await main().textContent() === 'إيقاف مؤقت', 'keyboard activates');
  }

  /* ===== 2ب. التنقل الحر بين المراحل (مستقل عن المؤقت) ===== */
  {
    const p = await page(); await p.clock.install();
    const vis = s => p.locator(s).filter({ visible: true });
    const digits = () => vis('.timer__digits').first().textContent();
    const status = () => vis('.timer__status').first().textContent();
    const current = () => p.locator('.phases__step.is-current').innerText();
    const next = () => p.click('[data-action=next-phase]');
    const prev = () => p.click('[data-action=prev-phase]');
    const step = i => p.click('.phases__step >> nth=' + i);

    /* أقنعني! */
    await p.goto(BASE + '#/segment/2');
    ok(await p.locator('.phases__step').count() === 2 && await p.locator('[data-action=prev-phase]').isDisabled(), 'convince: 2 phases, prev disabled at start');
    await vis('[data-action=toggle]').click(); await p.clock.runFor(4000);
    await next(); ok((await current()).includes('الإقناع') && await digits() === '1:00' && await status() === 'جاهز', 'convince: next before time ends, new timer ready (not running)');
    await p.clock.runFor(3000); ok(await digits() === '1:00', 'convince: new phase timer does not auto-start');
    await prev(); ok((await current()).includes('التحضير') && await digits() === '0:20' && await status() === 'جاهز', 'convince: back to prep without stopping, timer reset');
    await vis('[data-action=toggle]').click(); await p.clock.runFor(25000);
    ok(await status() === 'انتهى الوقت' && (await current()).includes('التحضير'), 'convince: no auto-advance when time ends');
    await next(); ok((await current()).includes('الإقناع') && await digits() === '1:00', 'convince: next after time ended');
    await vis('[data-action=toggle]').click(); await p.clock.runFor(2000);
    ok(await digits() === '0:58' && await status() === 'جارٍ', 'convince: speech timer starts manually');
    await vis('[data-action=toggle]').click(); await p.clock.runFor(2000); ok(await digits() === '0:58' && await status() === 'متوقف مؤقتاً', 'convince: speech timer pauses');
    await p.clock.runFor(70000); ok((await current()).includes('الإقناع'), 'convince: stays on phase');

    /* مع أو ضد؟ */
    await p.goto(BASE + '#/segment/3');
    const labels = await p.locator('.phases__step').allInnerTexts();
    ok(labels.length === 5 && labels[0].includes('التحضير') && labels[1].includes('المتحدثة الأولى (مع)') && labels[2].includes('المتحدثة الثانية (ضد)') && labels[3].includes('رد المتحدثة الأولى (مع)') && labels[4].includes('رد المتحدثة الثانية (ضد)'), 'debate: all 5 phases listed in order');
    await vis('[data-action=toggle]').click(); await p.clock.runFor(5000);
    await step(4); ok((await current()).includes('رد المتحدثة الثانية') && await digits() === '0:30' && await status() === 'جاهز', 'debate: skip directly to phase 5');
    ok(await p.locator('[data-action=next-phase]').isDisabled() && !(await p.locator('[data-action=prev-phase]').isDisabled()), 'debate: next disabled on last');
    await step(1); ok((await current()).includes('المتحدثة الأولى') && await digits() === '0:45', 'debate: jump back to phase 2');
    ok(await p.locator('.phases__step.is-current').count() === 1 && await p.locator('.phases__step[aria-current=step]').count() === 1, 'debate: single current indicator');
    await vis('[data-action=toggle]').click(); await p.clock.runFor(50000);
    ok(await status() === 'انتهى الوقت' && (await current()).includes('المتحدثة الأولى'), 'debate: no auto-advance after end');
    await next(); ok((await current()).includes('المتحدثة الثانية') && await digits() === '0:45' && await status() === 'جاهز', 'debate: next after end');
    await vis('[data-action=toggle]').click(); await p.clock.runFor(10000); await prev();
    ok((await current()).includes('المتحدثة الأولى') && await digits() === '0:45' && await status() === 'جاهز', 'debate: prev while running, old timer stopped & new reset');
    await p.clock.runFor(10000); await step(2); ok(await digits() === '0:45', 'debate: left timer did not keep running');
    const seq = []; await step(0);
    for (let i = 0; i < 5; i++) { await vis('[data-action=toggle]').click(); await p.clock.runFor(1000); seq.push(await digits()); await vis('[data-action=toggle]').click(); if (i < 4) await next(); }
    ok(seq.join() === '0:29,0:44,0:44,0:29,0:29', 'debate: start/pause each phase ' + seq);
    for (let i = 4; i > 0; i--) await prev();
    ok((await current()).includes('التحضير'), 'debate: prev back to start');
    /* الأوقات المعدّلة تُطبَّق عند الدخول للمرحلة */
    await p.click('.settings .panel__summary'); await p.fill('input[data-phase=rebuttal1]', '40'); await p.click('[data-action=save-durations]');
    await step(3); ok(await digits() === '0:40', 'debate: edited duration applies on entry');
    await p.click('[data-action=default-durations]');
    /* أزرار التنقل في ملء الشاشة */
    await p.click('[data-action=fullscreen]');
    ok(await p.waitForFunction(() => document.documentElement.classList.contains('is-fullscreen'), null, { timeout: 3000 }).then(() => true, () => false), 'fullscreen on');
    ok(await p.locator('[data-action=next-phase]').isVisible() && await p.locator('[data-action=prev-phase]').isVisible() && await p.locator('.phases__steps').isVisible(), 'fullscreen: nav buttons & phases visible');
    await prev(); ok((await current()).includes('المتحدثة الثانية'), 'fullscreen: prev works');
    await p.click('[data-action=fullscreen]');
  }

  /* ===== 3. دقة المؤقت في الزمن الحقيقي ===== */
  {
    const p = await page(); await p.goto(BASE + '#/segment/1');
    await p.click('[data-action=toggle]'); await p.waitForTimeout(3150);
    ok(await p.textContent('.timer__digits') === '0:27', 'real-time accuracy');
  }

  /* ===== 4. البطاقات ===== */
  {
    const p = await page();
    const T = s => p.textContent(s);
    await p.goto(BASE);
    const bank = await p.evaluate(() => Object.fromEntries(Object.entries(Minbar.data.challenges).map(([k, v]) => [k, v.length])));
    ok(bank.taboo === 27 && bank.tabooHard === 12 && bank.convince === 26 && bank.debate === 25, 'bank sizes');
    const db = await p.evaluate(() => Minbar.data.challenges);
    ok(db.taboo.every(c => c.text && c.items.length === 3) && db.tabooHard.every(c => c.text === null && c.items.length === 3), 'taboo shape');
    ok(db.convince.every(c => c.tag && c.text.startsWith('أقنعنا')) && db.debate.every(c => c.tag && c.text), 'convince/debate shape');
    ok(new Set(db.taboo.map(c => c.text)).size === 27 && new Set(db.convince.map(c => c.text)).size === 26 && new Set(db.debate.map(c => c.text)).size === 25, 'no duplicate cards');
    for (const [seg, mode, size, label] of [[1, 'normal', 27, 'taboo'], [1, 'hard', 12, 'hard'], [2, null, 26, 'convince'], [3, null, 25, 'debate']]) {
      await p.goto(BASE + '#/segment/' + seg); if (mode) await p.click('[data-mode=' + mode + ']');
      const seen = [];
      while (!(await p.locator('[data-action=next]').isDisabled())) {
        await p.click('[data-action=next]');
        ok(await T('.challenge__hidden') === 'التحدي مخفي', label + ' hidden after draw');
        await p.click('[data-action=reveal]'); seen.push(await p.locator('.challenge__body').innerText());
      }
      ok(seen.length === size && new Set(seen).size === size, label + ' full cycle without repeat');
      ok(await T('.challenge__position') === `البطاقة ${size} من ${size}` && await T('.challenge__stats') === `المستخدمة: ${size} · المتبقية: 0` && await p.locator('.challenge__note').count() === 1, label + ' exhausted');
      await p.click('[data-action=shuffle]'); ok(await T('.challenge__stats') === `المستخدمة: 0 · المتبقية: ${size}`, label + ' shuffle after exhaust');
    }
    await p.goto(BASE + '#/segment/2'); await p.click('[data-action=next]'); await p.click('[data-action=next]'); await p.click('[data-action=reveal]');
    const cur = await T('.challenge__text');
    await p.goto(BASE + '#/segment/1'); await p.goto(BASE + '#/segment/2');
    ok(await T('.challenge__text') === cur && await T('.challenge__position') === 'البطاقة 2 من 26', 'state kept across navigation');
    await p.reload(); ok(await T('.challenge__text') === cur, 'state kept on reload');
    await p.click('[data-action=restart]'); ok(await T('.challenge__position') === 'البطاقة 2 من 26' && await T('.challenge__text') === cur, 'restart keeps card');
    let asked = false; p.once('dialog', () => { asked = true; });
    await p.click('[data-action=shuffle]'); ok(asked && await T('.challenge__stats') === 'المستخدمة: 0 · المتبقية: 26', 'shuffle confirm mid-set');
    /* كلمات ممنوعة */
    await p.goto(BASE + '#/segment/1'); await p.click('[data-mode=normal]'); await p.click('[data-action=next]'); await p.click('[data-action=reveal]');
    ok(await p.locator('.challenge__items li').count() === 3, 'words shown');
    await p.click('[data-action=toggle-words]'); ok(await p.locator('.challenge__items').count() === 0, 'words hidden');
    await p.click('[data-action=toggle-words]'); ok(await p.locator('.challenge__items li').count() === 3, 'words shown again');
    await p.click('[data-mode=hard]'); await p.click('[data-action=next]'); await p.click('[data-action=reveal]');
    ok(await T('.challenge__text') === 'الموضوع يختاره المقدم', 'hard mode note');
    await p.goto(BASE + '#/segments'); await p.goto(BASE + '#/segment/1'); ok(await p.getAttribute('[data-mode=hard]', 'aria-pressed') === 'true', 'mode remembered');
    /* مع أو ضد */
    await p.goto(BASE + '#/segment/3'); await p.click('[data-action=next]'); await p.click('[data-action=reveal]');
    ok((await T('.challenge__sides')).includes('مع') && (await T('.challenge__sides')).includes('ضد'), 'debate sides');
    const got = []; for (let i = 0; i < 5; i++) { got.push(await p.locator('.timer__digits').filter({ visible: true }).textContent()); if (i < 4) await p.click('[data-action=next-phase]'); }
    ok(got.join() === '0:30,0:45,0:45,0:30,0:30', 'debate phase durations');
    ok(await p.locator('.phases__step').count() === 5 && await p.locator('[data-action=next-phase]').isDisabled(), 'debate 5 phases');
    await p.click('[data-action=restart]'); ok(await p.locator('.phases__step.is-current').innerText() === '1\nالتحضير'.replace('\n', '\n'), 'restart back to phase 1');
    /* جلسة جديدة */
    const q = await page(); await q.goto(BASE + '#/segment/2');
    ok(await q.textContent('.challenge__stats') === 'المستخدمة: 0 · المتبقية: 26', 'new session fresh deck');
  }

  /* ===== 5. ملء الشاشة والدقات المختلفة ===== */
  {
    const sizes = [[1920, 1080], [1366, 768], [1024, 768], [800, 600], [375, 667]];
    for (const [w, h] of sizes) {
      const p = await page({ viewport: { width: w, height: h } });
      for (const r of ['#/', '#/segments', '#/segment/1', '#/segment/2', '#/segment/3']) {
        await p.goto(BASE + r);
        if (r.startsWith('#/segment/')) { await p.click('[data-action=next]'); await p.click('[data-action=reveal]'); }
        ok(!(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `no h-overflow ${w}x${h} ${r}`);
      }
      if (w >= 1024) {
        await p.goto(BASE + '#/segment/1'); await p.click('[data-action=fullscreen]');
        ok(await p.waitForFunction(() => document.documentElement.classList.contains('is-fullscreen'), null, { timeout: 3000 }).then(() => true, () => false), `fullscreen ${w}x${h}`);
        ok(await p.locator('.settings').isHidden() && await p.locator('.site-footer').isHidden(), 'fullscreen hides extras');
        /* كل عناصر التحكم الأساسية تظهر في شاشة واحدة دون تمرير */
        for (const s of [1, 2, 3]) {
          await p.goto(BASE + '#/segment/' + s); await p.click('[data-action=next]'); await p.click('[data-action=reveal]');
          const bottom = await p.evaluate(() => Math.max(...[...document.querySelectorAll('.timer__digits, [data-action=toggle], .phases__steps, .phases__nav, .challenge__body')]
            .filter(e => e.offsetParent).map(e => e.getBoundingClientRect().bottom + scrollY)));
          ok(bottom <= h, `fits one screen ${w}x${h} segment ${s} (${Math.round(bottom)})`);
        }
        await p.goto(BASE + '#/segment/1');
        if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `final-${w}x${h}.png`) });
        await p.click('[data-action=fullscreen]');
        ok(await p.waitForFunction(() => !document.documentElement.classList.contains('is-fullscreen'), null, { timeout: 3000 }).then(() => true, () => false), 'fullscreen exit');
      }
    }
  }

  /* ===== 6. التشغيل عبر خادم ويب (محلياً فقط) ===== */
  if (!LIVE) {
    const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
    const miss = [];
    const srv = http.createServer((req, res) => {
      const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0]));
      if (!f.startsWith(ROOT) || !fs.existsSync(f)) { miss.push(req.url); res.statusCode = 404; return res.end(); }
      res.setHeader('Content-Type', types[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(res);
    }).listen(0, '127.0.0.1');
    await new Promise(r => srv.once('listening', r));
    const p = await page(); await p.goto(`http://127.0.0.1:${srv.address().port}/#/segment/3`);
    await p.click('[data-action=next]'); await p.waitForTimeout(500);
    ok(miss.length === 0, 'http: no 404 ' + miss.join());
    ok(await p.evaluate(async () => { await document.fonts.ready; return document.fonts.check('700 20px "Reem Kufi"') && document.fonts.check('20px Tajawal'); }), 'fonts loaded');
    srv.close();
  }

  /* ===== 7. أجهزة حقيقية: جوال وآيباد ولابتوب ===== */
  for (const name of ['iPhone 13', 'iPad (gen 7)', 'iPad (gen 7) landscape', 'Desktop Chrome']) {
    const dev = require('playwright').devices[name];
    const p = await page({ ...dev, reducedMotion: 'reduce' });
    for (const s of [1, 2, 3]) {
      await p.goto(BASE + '#/segment/' + s); await p.click('[data-action=next]'); await p.click('[data-action=reveal]');
      await p.click('[data-action=toggle]');
      ok(await p.locator('.challenge__text').isVisible() && !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${name} segment ${s}`);
      if (SHOTS && s === 1) await p.screenshot({ path: path.join(SHOTS, `device-${name.replace(/\W+/g, '-')}.png`), fullPage: false });
    }
  }

  /* ===== 8. تحديث الصفحات الداخلية ===== */
  {
    const p = await page();
    for (const h of ['#/segments', '#/segment/1', '#/segment/2', '#/segment/3']) {
      await p.goto(BASE + h); const before = await p.textContent('h1'); await p.reload();
      ok(await p.textContent('h1') === before, 'reload keeps page ' + h);
    }
    if (LIVE) for (const u of ['/segment/2', '/segments', '/any/deep/path']) {
      const r = await p.goto(LIVE + u); ok(r.status() === 200 && await p.textContent('h1') === 'المنبر', 'deep path served ' + u);
    }
  }

  ok(errs.length === 0, 'no console errors / external requests: ' + errs.join(' | '));
  console.log(`\nنجح: ${pass} · فشل: ${fail}`);
  await b.close();
  process.exitCode = fail ? 1 : 0;
})();
