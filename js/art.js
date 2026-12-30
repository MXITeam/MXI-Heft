/* MXI-CLINCH · 艺术层（图层叠压、光影、节奏）。只做装饰，不承载论文内容；样式见 css/art.css。
   1 标题扫光：每个 .rv-title 叠一层同字高光，入场时扫过一次
   2 数字计数：[data-count] 进入视口时按 50 Hz（20 ms 一拍，System 0 的控制频率）从 0 数到终值
   3 指针灯：每节里一盏淡蓝的灯随指针走，灯下显出一层细点阵；大章号被指针附近点亮
   4 视差：大章号慢移、首屏光迹分速
   5 首屏光迹：蓝色意图带、绿色闭环执行（带光头）、橙色开环分岔（止于 ×），每个块边界一拍 */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* 1 ── 标题扫光 */
  $$('.rv-title').forEach(h => {
    const s = document.createElement('span');
    s.className = 'lit'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = h.innerHTML;
    h.appendChild(s);
  });

  /* 2 ── 数字计数 */
  const run = n => {
    const to = parseFloat(n.dataset.count), dec = (n.dataset.count.split('.')[1] || '').length || 1;
    if (RM) { n.textContent = to.toFixed(dec); return; }
    const T = 1200, t0 = performance.now();
    let last = -1;
    const tick = now => {
      const k = Math.min((now - t0) / T, 1), q = Math.floor((now - t0) / 20);
      if (q !== last || k === 1) { last = q; n.textContent = (to * (1 - Math.pow(1 - k, 4))).toFixed(dec); }
      if (k < 1) requestAnimationFrame(tick);
    };
    n.textContent = (0).toFixed(dec);
    requestAnimationFrame(tick);
  };
  const cio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { cio.unobserve(e.target); run(e.target); } }), { threshold: .6 });
  $$('[data-count]').forEach(n => cio.observe(n));

  /* 3 ── 指针灯与大章号的光 */
  const pads = $$('.sec.pad');
  if (FINE && !RM) {
    pads.forEach(s => {
      const l = document.createElement('div');
      l.className = 'lumen'; l.setAttribute('aria-hidden', 'true');
      s.prepend(l);
    });
    let px = -1e4, py = -1e4, queued = false;
    const apply = () => {
      queued = false;
      pads.forEach(s => {
        const r = s.getBoundingClientRect();
        const inside = px >= r.left && px <= r.right && py >= r.top && py <= r.bottom;
        s.classList.toggle('lit', inside);
        if (!inside) return;
        s.style.setProperty('--mx', (px - r.left).toFixed(0) + 'px');
        s.style.setProperty('--my', (py - r.top).toFixed(0) + 'px');
        const n = $('.numeral span', s);
        if (n) { const b = n.getBoundingClientRect(); n.style.setProperty('--nx', (px - b.left).toFixed(0) + 'px'); n.style.setProperty('--ny', (py - b.top).toFixed(0) + 'px'); }
      });
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(apply); } };
    addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; queue(); }, { passive: true });
    addEventListener('scroll', queue, { passive: true });
    document.addEventListener('pointerleave', () => { px = py = -1e4; queue(); });
  }

  /* 4 ── 视差 */
  const nums = $$('.numeral span'), trails = $('.hero .trails');
  const parallax = () => {
    const vh = innerHeight;
    nums.forEach(n => {
      const s = n.parentElement.getBoundingClientRect();
      if (s.bottom < -200 || s.top > vh + 200) return;
      const p = (vh - s.top) / (vh + s.height);           // 0：节顶刚露出，1：节底离开
      n.style.setProperty('--py', ((p - .25) * -180).toFixed(1) + 'px');
    });
    if (trails && scrollY < vh * 1.2) trails.style.setProperty('--hy', (scrollY * .32).toFixed(1) + 'px');
  };
  if (!RM) {
    let q = false;
    addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; parallax(); }); } }, { passive: true });
    addEventListener('resize', parallax);
    parallax();
  }

  /* 5 ── 首屏光迹（示意，取 Fig. 1 的形：意图带、闭环、开环分岔） */
  if (trails) {
    const X0 = 1000, X1 = 1640, N = 200;
    const sig = x => 1 / (1 + Math.exp(-(x - 1250) / 52));
    const intent = x => 620 - 300 * sig(x) + 14 * Math.sin((x - X0) / 150);
    const exe = x => intent(x) + 5 * Math.sin(x / 23) * Math.exp(-Math.pow((x - 1250) / 140, 2)) + 2.4 * Math.sin(x / 9.7);
    const pathOf = (f, a, b, n = N) => { let d = ''; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + f(x).toFixed(1); } return d; };
    const CHUNK = [1090, 1240, 1390, 1540];                 // 块边界：每拍一格
    const glow = mk('g', {}, trails);
    CHUNK.forEach(x => mk('line', { class: 'ck', x1: x, x2: x, y1: 230, y2: 720 }, glow));
    mk('path', { class: 'band', d: pathOf(intent, X0, X1) }, trails);
    // 开环分岔：从块的起点照计划走，实际接触与计划不符，误差越积越大，止于 ×
    const branches = [[1090, 1, 1210], [1240, -1, 1360], [1390, 1, 1510]].map(([x0, dir, x1]) => {
      const f = x => intent(x) + dir * Math.pow(Math.max(x - x0, 0) / (x1 - x0), 2.2) * 70 + (dir > 0 ? .6 : -.6) * (x - x0) * .08;
      const p = mk('path', { class: 'ol' }, trails);
      const ex = x1, ey = f(x1);
      const xg = mk('g', { class: 'x' }, trails);
      mk('line', { x1: ex - 8, y1: ey - 8, x2: ex + 8, y2: ey + 8 }, xg);
      mk('line', { x1: ex - 8, y1: ey + 8, x2: ex + 8, y2: ey - 8 }, xg);
      return { x0, x1, p, xg, f };
    });
    const ex = mk('path', { class: 'exe', d: pathOf(exe, X0, X1) }, trails);
    const EL = ex.getTotalLength();
    ex.style.strokeDasharray = `${EL} ${EL}`;
    const head = mk('circle', { class: 'head', r: 3.4 }, trails);
    const cks = $$('.ck', trails);
    const T = 8000;                                        // 一个循环 8 s
    let vis = true;
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe($('.hero'));
    const draw = u => {
      const x = X0 + (X1 - X0) * u;
      ex.style.strokeDashoffset = (EL * (1 - u)).toFixed(1);
      head.setAttribute('cx', x.toFixed(1)); head.setAttribute('cy', exe(x).toFixed(1));
      head.style.opacity = u < .995 ? 1 : 0;
      branches.forEach(b => {
        const k = clamp((x - b.x0) / (b.x1 - b.x0), 0, 1);
        b.p.style.opacity = x < b.x0 ? 0 : (u > .97 ? 0 : .85);
        if (x > b.x0) b.p.setAttribute('d', pathOf(b.f, b.x0, b.x0 + (b.x1 - b.x0) * k, 48));
        b.xg.classList.toggle('on', k >= 1 && u < .97);
      });
      cks.forEach((c, i) => c.classList.toggle('on', Math.abs(x - CHUNK[i]) < 18));
    };
    if (RM) draw(.999);
    else {
      const t0 = performance.now();
      const loop = now => { if (vis) draw(((now - t0) % T) / T); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }
})();
