/* صفحة الفقرة — قالب واحد مشترك للفقرات الثلاث */
Minbar.pages.segment = function (params) {
  var el = Minbar.core.el;
  var segment = Minbar.data.getSegment(params.id);
  if (!segment) return Minbar.pages.notFound();

  var list = Minbar.data.segments;
  var idx = list.indexOf(segment);
  var prev = list[idx - 1];
  var next = list[idx + 1];

  return el('section', { class: 'page container', 'data-segment': segment.id }, [
    Minbar.components.pageHeader(segment.title, segment.summary),
    Minbar.components.segmentStage(segment),
    el('nav', { class: 'pager', 'aria-label': 'التنقل بين الفقرات' }, [
      prev ? el('a', { class: 'btn', href: '#/segment/' + prev.id, text: 'الفقرة السابقة' }) : el('span'),
      el('a', { class: 'btn', href: '#/segments', text: 'كل الفقرات' }),
      next ? el('a', { class: 'btn btn--primary', href: '#/segment/' + next.id, text: 'الفقرة التالية' })
           : el('span')
    ])
  ]);
};
