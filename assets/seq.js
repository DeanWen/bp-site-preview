/* Boba Passport: plays the sequence in view. No storage, network or timers. */
(() => {
  const seqs = [...document.querySelectorAll('.seq')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur;
  const sync = () => seqs.forEach(f => f.classList.toggle('on', f == cur && !document.hidden));
  for (const f of seqs) {
    const ol = f.querySelector('.frames'), lis = [...ol.children], c = f.classList;
    const step = i => document.querySelectorAll(`#${f.id}-beats li`).forEach((b, j) => { b.ariaCurrent = i == j ? 'step' : null; });
    const [pp, back, next] = f.querySelectorAll('.ctl button');
    back.hidden = next.hidden = !still;
    back.onclick = next.onclick = e => ol.scrollBy(e.currentTarget == next ? ol.clientWidth : -ol.clientWidth, 0);
    pp.onclick = () => c.contains('done') ? (c.remove('done', 'live'), f.offsetWidth, c.add('live')) : c.toggle('held');
    f.go = () => { ol.scrollLeft = 0; c.add('live'); pp.hidden = false; };
    const on = e => {
      const i = lis.indexOf(e.target);
      if (e.type == 'animationend') !i && (step(lis.length - 1), c.add('done'));
      else if (!i || i > 0 && e.type == 'animationiteration') step(i);
    };
    for (const t of ['start', 'iteration', 'end']) f.addEventListener('animation' + t, on);
  }
  if (still) return;
  const io = new IntersectionObserver(es => {
    for (const e of es) {
      const f = e.target;
      if (!e.isIntersecting) { if (cur == f) cur = 0; continue; }
      cur = f;
      if (f.t0) continue;
      const t0 = f.t0 = performance.now(), im = [...f.querySelectorAll('img')];
      Promise.all(im.map(i => (i.loading = 'eager', i.complete && i.naturalWidth) || new Promise(r => i.onload = i.onerror = r)))
        .then(() => im.every(i => i.naturalWidth) && performance.now() - t0 < 4000 && f.go());
    }
    sync();
  }, {threshold: 0.6});
  seqs.forEach(f => io.observe(f));
  document.addEventListener('visibilitychange', sync);
})();
