/* Heft 主页 · 交互与动画（无依赖） */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const SVGNS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(SVGNS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  let heroVisible = true;

  /* ───────── 首屏：藏起来的物体（小彩蛋） ─────────
     首屏背后是一张看不见的网格，每格一件日常物体的点云，避开文字。物体按"话题、尺寸"排好序后沿对角线填格：
     左下是小食物，往右上依次是文具玩具、餐具，右上是大厨具。平时完全看不见；指针碰到哪件，那件从接触点起
     亮一下强调色，随后暗回去。只是一点互动趣味，不承载论文内容。点云数据见 js/objects.js。 */
  const field = (() => {
    const cv = $('canvas.field'), hero = $('.hero'), ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, acc = [60, 230, 152], last = 0, lit = false, placed = false, lastW = 0, lastH = 0;
    const ptr = { x: -9999, y: -9999, live: false };
    const SRC = window.HERO_OBJECTS || []; // 已按话题、尺寸排好序
    let objs = [];
    const R = 84, RIPPLE = .45, TAU = 420; // 指针光斑半径 px、亮起的传播速度 px/ms、暗回去的时间常数 ms
    // 真实尺寸 → 占格子的比例：2.5 cm 的樱桃约 0.36，40 cm 的平底锅占满
    const fit = cm => clamp(.36 + .64 * Math.log(cm / 3) / Math.log(40 / 3), .36, 1);

    function readColors() {
      const v = getComputedStyle(hero).getPropertyValue('--w').trim() || '#3ce698';
      const d = document.createElement('div'); d.style.color = v; document.body.appendChild(d);
      acc = getComputedStyle(d).color.match(/\d+/g).slice(0, 3).map(Number); d.remove();
    }
    // 文字占的地方（扣掉进场动画的位移，量到的是落定后的位置）
    function textRects() {
      const hr = hero.getBoundingClientRect(), out = [];
      const shift = e => { const a = e.closest('[data-in]'), t = a && getComputedStyle(a).transform; if (!t || t === 'none') return [0, 0]; const m = new DOMMatrixReadOnly(t); return [m.e, m.f]; };
      const add = (e, b) => { if (!b.width || !b.height) return; const [dx, dy] = shift(e); out.push([b.left - hr.left - dx, b.top - hr.top - dy, b.right - hr.left - dx, b.bottom - hr.top - dy]); };
      $$('.hero .eyebrow, .hero h1 .l, .hero .sub, .hero .paper a, .hero .paper p').forEach(e => { const g = document.createRange(); g.selectNodeContents(e); add(e, g.getBoundingClientRect()); });
      $$('.hero .btns > *, .hero .cover').forEach(e => add(e, e.getBoundingClientRect()));
      return out;
    }
    function place() {
      const top = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 56) + 6;
      const pitch = clamp(Math.round(W / 15), 64, 104), pad = 14;
      const cols = Math.floor((W - 12) / pitch), rows = Math.floor((H - top - 6) / pitch);
      const x0 = (W - cols * pitch) / 2, y0 = top; // 从导航下缘排起：顶部那条空地整行可用
      const rects = textRects();
      const cols_ = [];
      for (let i = 0; i < cols; i++) {
        const col = [];
        for (let j = 0; j < rows; j++) {
          const a = x0 + i * pitch, b = y0 + j * pitch, c = a + pitch, d = b + pitch;
          if (rects.some(([l, t, r, btm]) => a + 8 < r + pad && c - 8 > l - pad && b + 8 < btm + pad && d - 8 > t - pad)) continue;
          col.push({ x: a + pitch / 2, y: b + pitch / 2 });
        }
        if (col.length) cols_.push(col);
      }
      // 横向按话题分区（整列整列地分，格子数按各话题物体数的比例），区内从下往上、从左往右由小到大：
      // 右上角是最大的厨具，左下是小食物
      const TOP = ['food', 'desk', 'table', 'cook'];
      const groups = TOP.map(t => SRC.filter(o => o.topic === t)).filter(g => g.length);
      const n = cols_.reduce((m, c) => m + c.length, 0), m = groups.reduce((m, g) => m + g.length, 0);
      const zones = groups.map(() => []);
      let z = 0, acc_ = 0, goal = n * groups[0].length / m;
      cols_.forEach((col, i) => {
        const left = cols_.length - i, need = groups.length - 1 - z; // 后面每个话题至少留一列
        if (z < groups.length - 1 && zones[z].length && (acc_ + col.length / 2 > goal || left <= need)) { z++; goal += n * groups[z].length / m; }
        zones[z].push(...col); acc_ += col.length;
      });
      const half = pitch / 2 - 5;
      objs = [];
      zones.forEach((cells, zi) => {
        const g = groups[zi];
        cells.sort((p, q) => q.y - p.y || p.x - q.x);
        cells.forEach((cell, k) => {
          const idx = Math.min(g.length - 1, Math.floor(k * g.length / cells.length)), src = g[idx];
          const rep = k > 0 && Math.floor((k - 1) * g.length / cells.length) === idx;
          const f = fit(src.size), rad = half * f, flip = rep && k % 2 ? -1 : 1;
          // 点的顺序由粗到细：小物件只画前一部分，疏密和大物件一致
          const cnt = clamp(Math.round(96 * Math.pow(f, 1.4)), 24, 96), p = src.p;
          const sx = new Float32Array(cnt), sy = new Float32Array(cnt), dz = new Float32Array(cnt);
          for (let i = 0; i < cnt; i++) {
            const X = p[i * 3] * flip, Y = p[i * 3 + 1], Z = p[i * 3 + 2], s3 = 1 + .14 * Z;
            sx[i] = cell.x + X * rad * s3; sy[i] = cell.y - Y * rad * s3; dz[i] = (Z + 1) / 2;
          }
          objs.push({ x: cell.x, y: cell.y, r: rad, sx, sy, dz, h: new Float32Array(cnt), at: new Float32Array(cnt).fill(Infinity), hot: false, t0: -1e9, on: false });
        });
      });
      placed = true; lit = true;
    }
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; lit = true;
      // 手机地址栏伸缩只改一点高度，不重新排
      if (W === lastW && Math.abs(H - lastH) < 140) return;
      lastW = W; lastH = H; place();
    }
    // 指针碰到一件物体：从接触点起，光沿着这件物体的点传开
    const near = (o, x, y) => { if (Math.hypot(x - o.x, y - o.y) > o.r + 16) return false; for (let i = 0; i < o.sx.length; i++) if (Math.hypot(o.sx[i] - x, o.sy[i] - y) < 16) return true; return false; };
    function touch(o, x, y, now) {
      if (now - o.t0 < 700) return;
      o.t0 = now; o.on = true; lit = true;
      for (let i = 0; i < o.sx.length; i++) o.at[i] = now + Math.hypot(o.sx[i] - x, o.sy[i] - y) / RIPPLE;
    }
    const at = e => { const r = hero.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; };
    hero.addEventListener('pointermove', e => { at(e); ptr.live = true; });
    hero.addEventListener('pointerleave', () => { ptr.live = false; });
    hero.addEventListener('pointerdown', e => { at(e); const now = performance.now(); objs.forEach(o => { if (near(o, ptr.x, ptr.y)) touch(o, ptr.x, ptr.y, now); }); });
    ['pointerup', 'pointercancel'].forEach(t => hero.addEventListener(t, e => { if (e.pointerType !== 'mouse') ptr.live = false; }));

    function frame(now) {
      if (!placed) return;
      const dt = Math.min(64, now - (last || now)); last = now;
      if (!ptr.live && !lit) return;
      const k = Math.exp(-dt / TAU), gain = .16 * dt / 16.7, c = acc.join(',');
      let any = false;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const o of objs) {
        const close = ptr.live && Math.hypot(ptr.x - o.x, ptr.y - o.y) < o.r + R;
        if (close) { const hot = near(o, ptr.x, ptr.y); if (hot && !o.hot) touch(o, ptr.x, ptr.y, now); o.hot = hot; o.on = true; } else o.hot = false;
        if (!o.on) continue; // 只处理亮着或刚被碰到的物体
        let alive = false;
        for (let i = 0; i < o.sx.length; i++) {
          let h = o.h[i] * k;
          if (now >= o.at[i]) { h = 1; o.at[i] = Infinity; }
          if (close) { const d = Math.hypot(o.sx[i] - ptr.x, o.sy[i] - ptr.y); if (d < R) h = Math.min(1, h + (1 - d / R) * gain); }
          o.h[i] = h;
          if (o.at[i] !== Infinity) alive = true;
          if (h < .02) continue;
          alive = true;
          const z = o.dz[i];
          ctx.fillStyle = `rgba(${c},${(Math.min(1, h * 1.3) * (.55 + .45 * z)).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(o.sx[i], o.sy[i], (1.1 + 1.1 * h) * (.85 + .3 * z), 0, 6.283); ctx.fill();
        }
        o.on = alive || close; any = any || alive;
      }
      lit = any;
    }
    readColors(); resize();
    // 字体加载完再排一次：文字宽度那时才定（进场动画的位移已在 textRects 里扣掉）
    const relayout = () => { lastW = 0; resize(); };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(relayout);
    addEventListener('resize', resize);
    return { frame, readColors };
  })();

  /* ───────── 意图码 z：16 维离散码，乱码后落定 ───────── */
  const zbox = $('[data-z]');
  // 金属变体：每格是一只滚轮，数字条滚到目标位，相邻格依次错开（机械计数器）
  const zc = Array.from({ length: 16 }, () => {
    const i = document.createElement('i'), st = document.createElement('span');
    st.className = 'strip';
    for (let d = 0; d < 16; d++) { const b = document.createElement('b'); b.textContent = d.toString(16); st.appendChild(b); }
    i.appendChild(st); zbox.appendChild(i);
    return { i, st };
  });
  const setZ = code => zc.forEach(({ i, st }, k) => { st.style.transitionDelay = `${k * 40}ms`; st.style.transform = `translateY(${-code[k] * 28}px)`; i.classList.toggle('hot', code[k] >= 12); });
  const randCode = () => zc.map(() => Math.floor(Math.random() * 16)); // FSQ：16 维 × 16 档
  setZ(randCode());
  if (!RM) setInterval(() => setZ(randCode()), 3400);

  /* ───────── 入场与视频按需播放 ───────── */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
  $$('.rv, .rv-title, .rv-media').forEach(n => io.observe(n));

  /* 视频按需加载：页面里只写 data-src 和封面，离视口约一屏时才挂上 src 开始取元数据；进视口才播，离开就停。
     这样首屏不去拉几十 MB 的视频，往下滚也只取看得到的那段（服务器支持 Range）。 */
  const attach = v => { if (!v.getAttribute('src') && v.dataset.src) { v.preload = 'metadata'; v.src = v.dataset.src; } };
  const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { attach(e.target); near.unobserve(e.target); } }), { rootMargin: '100% 0px' });
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && e.intersectionRatio > .2) { attach(v); v.play().catch(() => {}); } else { v.pause(); }
  }), { threshold: [0, .2, .5] });
  $$('video').forEach(v => {
    v.muted = true; v.removeAttribute('autoplay'); near.observe(v); vio.observe(v);
    const a = parseFloat(v.dataset.start), b = parseFloat(v.dataset.end);
    if (!isNaN(a)) {
      // 元数据可能在脚本运行前就已加载完，所以先检查一次再挂监听
      const seek = () => { if (v.currentTime < a - .25 || (!isNaN(b) && v.currentTime >= b)) v.currentTime = a; };
      if (v.readyState >= 1) seek();
      v.addEventListener('loadedmetadata', seek);
      v.addEventListener('timeupdate', seek);
    }
  });

  /* ───────── 外链：统一从 js/config.js 读取 ───────── */
  const SITE = window.SITE || {};
  $$('[data-link]').forEach(a => {
    const url = SITE[a.dataset.link];
    if (url) { a.href = url; a.querySelector('.soon')?.remove(); return; }
    if (a.hasAttribute('data-optional')) { a.remove(); return; }     // 没填就不显示（如 Contact）
    a.removeAttribute('target'); a.classList.add('pending'); a.setAttribute('aria-disabled', 'true');
    a.title = 'Coming soon'; a.addEventListener('click', e => e.preventDefault());
  });

  /* ───────── 进度条与章节高亮 ───────── */
  const bar = $('.progress');
  const links = $$('.nav nav a');
  const secs = links.map(a => $(a.getAttribute('href')));
  function onScroll() {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--p', (scrollY / h).toFixed(4));
    const y = scrollY + innerHeight * .35;
    let on = -1;
    secs.forEach((s, i) => { if (s.offsetTop <= y) on = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === on));
    // 导航下方是哪种底色
    const under = document.elementsFromPoint(innerWidth / 2, 70).find(n => n.classList && n.classList.contains('sec'));
    nav.classList.toggle('on-light', !!(under && under.classList.contains('light')));
  }
  const nav = $('#nav');
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }).observe($('.hero'));

  /* ───────── 复制引用 ───────── */
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => {
    const txt = b.parentElement.textContent.replace(b.textContent, '').trim();
    navigator.clipboard && navigator.clipboard.writeText(txt).then(() => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1600); });
  }));

  /* ───────── 弱吸附：节顶与节内小标题 ─────────
     吸附点有两种：每节的顶边（对齐导航条下缘），和节内每个 .sub-head（再往下留 --snap-pad，见 css/art.css 的版面尺度）。
     滚动停下 160 ms 后，若某个吸附点刚从下方露出（距目标位置 < min(128px, 15vh)），或刚滚过一点（< min(72px, 8vh)），
     就用 0.45 s 缓出把它对齐；离得远就不动，几个点都近时取最近的。
     再次滚轮、触摸、按键或按下鼠标立刻放手；手指没离开屏幕、页内跳转落地、减弱动态效果时不吸。 */
  (() => {
    if (RM) return;
    const de = document.documentElement;
    const pts = [
      ...$$('.sec').filter(s => !s.classList.contains('hero')).map(el => ({ el, off: 0 })),
      ...$$('.sub-head').map(el => ({ el, off: 1 }))
    ];
    const pad = () => parseFloat(getComputedStyle(de).getPropertyValue('--snap-pad')) || 24;
    let timer = 0, raf = 0, held = false, skip = false;
    const release = () => { if (raf) cancelAnimationFrame(raf); raf = 0; de.style.scrollBehavior = ''; };
    const ease = t => 1 - Math.pow(1 - t, 3);
    function glide(dy) {
      const y0 = scrollY, t0 = performance.now(), T = 450;
      de.style.scrollBehavior = 'auto';
      const step = now => {
        const t = Math.min(1, (now - t0) / T);
        window.scrollTo(0, y0 + dy * ease(t));
        if (t < 1) raf = requestAnimationFrame(step); else release();
      };
      raf = requestAnimationFrame(step);
    }
    function settle() {
      if (held || raf || document.hidden) return;
      if (skip) { skip = false; return; }
      const top = nav.offsetHeight, below = Math.min(128, innerHeight * .15), above = Math.min(72, innerHeight * .08), sp = pad();
      let best = null;
      for (const p of pts) {
        const d = p.el.getBoundingClientRect().top - top - p.off * sp;
        if ((d >= 0 ? d < below : -d < above) && (best === null || Math.abs(d) < Math.abs(best))) best = d;
      }
      if (best === null || Math.abs(best) < 2) return;
      const y = scrollY + best;
      if (y < 0 || y > de.scrollHeight - innerHeight) return;
      glide(best);
    }
    addEventListener('scroll', () => { if (raf) return; clearTimeout(timer); timer = setTimeout(settle, 160); }, { passive: true });
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(t => addEventListener(t, release, { passive: true }));
    addEventListener('touchstart', () => { held = true; }, { passive: true });
    addEventListener('touchend', () => { held = false; clearTimeout(timer); timer = setTimeout(settle, 220); }, { passive: true });
    addEventListener('mousedown', () => { held = true; });   // 拖滚动条时不吸
    addEventListener('mouseup', () => { held = false; });
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', () => { skip = true; }));
  })();

  /* ───────── 主循环 ───────── */
  function loop(now) {
    if (heroVisible) field.frame(now);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
