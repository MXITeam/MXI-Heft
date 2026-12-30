/* MXI-Sys0 · 北欧 / 冷静风格层的附加行为
   1. 暗面板上一盏很淡的灯随指针移动（金属版"统一光源"的平面版）
   3. 每节顶端的细线进入视口时画出 */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent && parent.appendChild(n); return n; };

  /* 1 ── 暗面板上的淡灯 */
  const panels = $$('.stage, .bib');
  panels.forEach(p => p.classList.add('glow'));
  let px = -9999, py = -9999, queued = false;
  function apply() {
    queued = false;
    for (const m of panels) {
      const r = m.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      m.style.setProperty('--lx', (px - r.left).toFixed(0) + 'px');
      m.style.setProperty('--ly', (py - r.top).toFixed(0) + 'px');
    }
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(apply); } };
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; queue(); }, { passive: true });
  addEventListener('scroll', queue, { passive: true });

  /* 3 ── 节线 */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ruled'); io.unobserve(e.target); } }), { threshold: .04 });
  $$('.sec.pad').forEach(s => io.observe(s));
})();
