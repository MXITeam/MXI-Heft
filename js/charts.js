/* Heft · 统计图
   数字全部来自 js/data.js（tools/paper_numbers.py 从 paper/tables 生成），这里不手抄任何结果。
   论文三个指标：SR-MT（跟踪）、ND（不掉）、CR（完成率）。
   配色：我们的方法 = 强调色（--w），Dexify = 正文墨色（--text），PPO / SuperMimic = 灰（--muted），CLINCH-C = 参考色（--c）；
   每条线、每个点都有直接标注，颜色不单独承载身份。图表在进入视口时按"拍子"依次出现（见 js/art.js 的 --beat）。 */
(() => {
  const P = window.PAPER;
  if (!P) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const f1 = v => v.toFixed(1);
  const sgn = v => (v > 0.05 ? '+' : v < -0.05 ? '−' : '±') + Math.abs(v).toFixed(1);
  const OURS = P.snapshot.model, OURS_C = P.snapshot.model_c;
  const METHODS = [
    { key: 'PPO (FDR proxy)', cls: 'base', short: 'PPO' },
    { key: 'SuperMimic', cls: 'base', short: 'SuperMimic' },
    { key: 'Dexify', cls: 'dex', short: 'Dexify' },
    { key: OURS, cls: 'ours', short: OURS }
  ];
  // 论文 §5.1 的评测集划分（正文数字，不在表格里）
  const COUNTS = { held_out: { all: 939, in_hand: 176, transport: 763 }, seen: { all: 1013, in_hand: 89, transport: 924 } };
  const METRIC = { 'SR-MT': 'Tracking', ND: 'No drop', CR: 'Completion rate' }; // 论文 §3.4 的名称
  const K3 = ['SR-MT', 'ND', 'CR'];
  const REG = { all: 'All', in_hand: 'In-hand', transport: 'Transport' };

  /* ───────── 提示框：悬停与键盘聚焦都显示同样内容 ───────── */
  const tip = $('.tip');
  const placeTip = (x, y) => {
    const r = tip.getBoundingClientRect();
    let tx = x + 14, ty = y + 16;
    if (tx + r.width > innerWidth - 8) tx = x - r.width - 14;
    if (ty + r.height > innerHeight - 8) ty = y - r.height - 16;
    tip.style.transform = `translate(${tx}px, ${ty}px)`;
  };
  const showTip = (html, x, y) => { tip.innerHTML = html; tip.classList.add('on'); placeTip(x, y); };
  document.addEventListener('pointerover', e => { const t = e.target.closest && e.target.closest('[data-tip]'); if (t) showTip(t.dataset.tip, e.clientX, e.clientY); });
  document.addEventListener('pointermove', e => { if (tip.classList.contains('on')) placeTip(e.clientX, e.clientY); }, { passive: true });
  document.addEventListener('pointerout', e => { const t = e.target.closest && e.target.closest('[data-tip]'); if (t && !t.contains(e.relatedTarget)) tip.classList.remove('on'); });
  document.addEventListener('focusin', e => { const t = e.target.closest && e.target.closest('[data-tip]'); if (t) { const r = t.getBoundingClientRect(); showTip(t.dataset.tip, r.right, r.top); } });
  document.addEventListener('focusout', () => tip.classList.remove('on'));
  addEventListener('scroll', () => tip.classList.remove('on'), { passive: true });

  /* ───────── 小工具 ───────── */
  const tween = (from, to, dur, step) => {
    if (RM) { step(to); return; }
    const t0 = performance.now();
    const go = now => {
      const k = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
      step(from.map((a, i) => a + (to[i] - a) * e));
      if (k < 1) requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  };
  // 标签避让：按 y 排序后保证相邻间距 ≥ gap，并收在 [lo, hi] 内
  const spread = (items, gap, lo, hi) => {
    items.sort((a, b) => a.y - b.y);
    items.forEach((it, i) => { it.ly = Math.max(it.y, i ? items[i - 1].ly + gap : lo); });
    for (let i = items.length - 1; i >= 0; i--) {
      const max = i === items.length - 1 ? hi : items[i + 1].ly - gap;
      if (items[i].ly > max) items[i].ly = max;
    }
    return items;
  };
  const tipOf = (title, rows) => `<b>${title}</b>` + rows.map(([k, v]) => `<span><i>${k}</i>${v}</span>`).join('');
  const svgIn = (fig, W, H, cls = '') => mk('svg', { viewBox: `0 0 ${W} ${H}`, class: 'cv ' + cls, role: 'img' }, fig);
  const legendRow = (fig, html, prepend) => {
    const d = document.createElement('div');
    d.className = 'legend-row'; d.innerHTML = html;
    prepend ? fig.prepend(d) : fig.appendChild(d);
    return d;
  };
  // 一组按钮切换指标
  const tabs = (sel, on) => $$(sel + ' button').forEach(b => b.addEventListener('click', () => {
    $$(sel + ' button').forEach(x => x.classList.toggle('on', x === b));
    on(b.dataset.v);
  }));

  /* 全局划分切换：一行筛选，作用于结果段所有图 */
  const subs = [];
  let split = 'held_out';
  tabs('[data-split]', v => { split = v; subs.forEach(f => f(split)); });

  /* ───────── 摘要下的三个数 ───────── */
  (() => {
    const box = $('[data-stats]');
    if (!box) return;
    const m = P.main.held_out, r = P.regimes.held_out;
    const items = [
      { k: 'CR', name: 'Completion rate', sub: 'All 939 held-out references', us: m[OURS].CR, dx: m.Dexify.CR, unit: '%', max: 100 },
      { k: 'CR · in-hand', name: 'Fingers reorient the object', sub: 'In-hand references, wrist fixed (176)', us: r[OURS].in_hand.CR, dx: r.Dexify.in_hand.CR, unit: '%', max: 100 },
      { k: 'CR · no fingers', name: 'Without finger trajectories', sub: `${OURS} without them, Dexify with the full intent (930)`, us: P.nofinger.all.CR[OURS].none, dx: P.nofinger.all.CR.Dexify.full, unit: '%', max: 100, ua: `${OURS}, none`, da: 'Dexify, full' }
    ];
    items.forEach((it, i) => {
      const d = document.createElement('div');
      d.className = 'stat rv'; d.style.setProperty('--i', i + 1);
      const v = x => (x / it.max * 100).toFixed(1);
      d.innerHTML = `<div class="top"><span class="k">${it.k}</span><span class="nm">${it.name}</span></div>
        <div class="big"><span data-count="${it.us}">${f1(it.us)}</span><sup>${it.unit}</sup></div>
        <div class="vs">
          <span class="row us"><i style="--v:${v(it.us)}"></i><b>${it.ua || OURS}</b><em>${f1(it.us)}</em></span>
          <span class="row dx"><i style="--v:${v(it.dx)}"></i><b>${it.da || 'Dexify'}</b><em>${f1(it.dx)}</em></span>
        </div>
        <p>${it.sub}</p>`;
      box.appendChild(d);
    });
  })();

  /* ───────── 图 A：跟踪 → 不掉 → 完成（斜率图） ───────── */
  (() => {
    const fig = $('[data-chart="slope"]');
    if (!fig) return;
    const W = 760, H = 440, L = 86, R = 190, T = 30, B = 72;
    const X = i => L + i * (W - L - R) / (K3.length - 1);
    const Y = v => T + (100 - v) / 100 * (H - T - B);
    const svg = svgIn(fig, W, H);
    [0, 25, 50, 75, 100].forEach(v => {
      mk('line', { class: 'grid', x1: L - 18, x2: X(2) + 8, y1: Y(v), y2: Y(v) }, svg);
      if (v % 50 === 0) mk('text', { class: 'tick', x: L - 58, y: Y(v) + 4, 'text-anchor': 'end' }, svg).textContent = v + (v === 100 ? ' %' : '');
    });
    K3.forEach((k, i) => {
      mk('line', { class: 'axis', x1: X(i), x2: X(i), y1: T - 8, y2: H - B }, svg);
      mk('text', { class: 'stage', x: X(i), y: H - B + 28, 'text-anchor': 'middle' }, svg).textContent = k;
      mk('text', { class: 'stage-s', x: X(i), y: H - B + 46, 'text-anchor': 'middle' }, svg).textContent = METRIC[k];
    });
    const ann = mk('g', { class: 'ann' }, svg);
    const brA = mk('path', { class: 'br neg' }, ann), txA = mk('text', { class: 'bt neg', 'text-anchor': 'start' }, ann);
    const brB = mk('path', { class: 'br pos' }, ann), txB = mk('text', { class: 'bt pos', 'text-anchor': 'end' }, ann);
    const lines = METHODS.map((m, mi) => {
      const g = mk('g', { class: 's k-' + m.cls, style: `--i:${mi}` }, svg);
      const p = mk('path', { class: 'ln', pathLength: 1 }, g);
      const dots = K3.map((_, i) => mk('circle', { class: 'dt', r: m.cls === 'ours' ? 5.5 : 4.5, cx: X(i), style: `--i:${i}`, tabindex: 0 }, g));
      const end = mk('text', { class: 'lab', x: X(2) + 18 }, g);
      const start = m.cls !== 'base' ? mk('text', { class: 'lab num', x: X(0) - 16, 'text-anchor': 'end' }, g) : null;
      return { ...m, p, dots, end, start, cur: [0, 0, 0] };
    });
    const vals = s => lines.map(l => K3.map(k => P.main[s][l.key][k]));
    function draw(v) {
      lines.forEach((l, mi) => {
        l.cur = v.slice(mi * 3, mi * 3 + 3);
        l.p.setAttribute('d', l.cur.map((y, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(y).toFixed(1)).join(''));
        l.dots.forEach((d, i) => d.setAttribute('cy', Y(l.cur[i]).toFixed(1)));
      });
      spread(lines.map(l => ({ l, y: Y(l.cur[2]) })), 18, T, H - B).forEach(({ l, ly }) => {
        l.end.setAttribute('y', (ly + 4).toFixed(1));
        l.end.innerHTML = `<tspan class="v">${f1(l.cur[2])}</tspan><tspan dx="8">${l.short}</tspan>`;
      });
      spread(lines.filter(l => l.start).map(l => ({ l, y: Y(l.cur[0]) })), 17, T, H - B).forEach(({ l, ly }) => {
        l.start.setAttribute('y', (ly + 4).toFixed(1));
        l.start.textContent = f1(l.cur[0]);
      });
      // 两处括注：SR-MT 上我们落后（如实标出），CR 上我们领先
      const us = lines[3].cur, dx = lines[2].cur;
      const ya0 = Y(dx[0]), ya1 = Y(us[0]), xa = X(0) + 12;
      brA.setAttribute('d', `M${xa - 4} ${ya0} H${xa} V${ya1} H${xa - 4}`);
      txA.setAttribute('x', xa - 4); txA.setAttribute('y', (Math.min(ya0, ya1) - 12).toFixed(1));
      txA.textContent = `${sgn(us[0] - dx[0])} tracking`;
      const yb0 = Y(dx[2]), yb1 = Y(us[2]), xb = X(2) - 14;
      brB.setAttribute('d', `M${xb + 4} ${yb0} H${xb} V${yb1} H${xb + 4}`);
      txB.setAttribute('x', xb - 8); txB.setAttribute('y', ((yb0 + yb1) / 2 + 4).toFixed(1));
      txB.textContent = sgn(us[2] - dx[2]);
    }
    function tips(s) {
      lines.forEach(l => l.dots.forEach((d, i) => {
        d.dataset.tip = tipOf(l.key, K3.map(k => [k + ' · ' + METRIC[k], f1(P.main[s][l.key][k]) + '%']));
      }));
    }
    let now = vals(split).flat();
    draw(now); tips(split);
    subs.push(s => { const to = vals(s).flat(); tween(now, to, 700, v => draw(v)); now = to; tips(s); });
    legendRow(fig, METHODS.slice().reverse().map(m => `<span class="k-${m.cls}"><i></i>${m.key}</span>`).join(''), true);
  })();

  /* 图 A 旁注：一句话读法，落后的指标照写 */
  (() => {
    const box = $('[data-notes]');
    if (!box) return;
    const render = s => {
      const m = P.main[s], us = m[OURS], dx = m.Dexify;
      const n = COUNTS[s].all;
      const row = (k, txt) => `<div class="nt${us[k] < dx[k] ? ' behind' : ''}"><span class="k">${k}</span><b>${f1(us[k])} <small>vs ${f1(dx[k])}</small></b><span class="d">${sgn(us[k] - dx[k])}</span><p>${txt}</p></div>`;
      box.innerHTML = `<p class="cap">${OURS} vs Dexify · ${n.toLocaleString('en')} ${s === 'seen' ? 'seen' : 'held-out'} references</p>
        ${row('CR', 'The object ends at its target and stays there far more often.')}
        ${row('ND', 'The object is dropped slightly less often.')}
        ${row('SR-MT', 'Dexify stays inside the coarse 3 cm band more often.')}`;
    };
    render(split); subs.push(render);
  })();

  /* 主表：可读的数字表（图的表格视图），每列最优加粗 */
  (() => {
    const box = $('[data-table="main"]');
    if (!box) return;
    const best = s => Object.fromEntries(K3.map(k => [k, Math.max(...METHODS.map(m => P.main[s][m.key][k]))]));
    const bh = best('held_out'), bs = best('seen');
    const cells = (s, b, key) => K3.map(k => { const v = P.main[s][key][k]; return `<td class="${v === b[k] ? 'best' : ''}">${f1(v)}</td>`; }).join('');
    box.innerHTML = `<table>
      <caption>Tracking and completion on Sharpa Wave (%). Held-out: 939 references; seen: 1,013 training references. ${OURS} and Dexify: mean of three training seeds. Best per column in bold.</caption>
      <thead><tr><th></th><th colspan="3">Held-out</th><th colspan="3">Seen</th></tr>
      <tr><th>Method</th>${K3.map(k => `<th>${k}</th>`).join('')}${K3.map(k => `<th>${k}</th>`).join('')}</tr></thead>
      <tbody>${METHODS.map(m => `<tr class="${m.cls}"><th>${m.key}</th>${cells('held_out', bh, m.key)}${cells('seen', bs, m.key)}</tr>`).join('')}</tbody>
    </table>`;
  })();

  /* 宽窄两套版式：图在 700 px 以下改用窄版，跨过阈值时重画（手机转屏、拖窗口） */
  const responsive = (fig, build) => {
    let wide = null;
    const run = () => { wide = fig.clientWidth >= 700; fig.querySelectorAll('svg').forEach(n => n.remove()); build(wide); };
    run();
    let t = 0;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if ((fig.clientWidth >= 700) !== wide) run(); }, 150); });
  };

  /* ───────── 图 B：判据一级比一级严（横轴阶梯） ─────────
     论文图 ladder：SR-MT（3 cm / 30°，按运动平均）→ 末帧 2 cm / 20° → 保持 1 s = CR。
     每一档判据一行，两条横条从 0 起：CLINCH（实心）与 Dexify（描边）；行与行之间用阶梯虚线连起条尾，
     判据一收紧，条往左退多少一眼可见。下方写未掉落片段的中位物体误差（论文表 accuracy，不含保持段）。 */
  (() => {
    const fig = $('[data-chart="ladder"]');
    if (!fig || !P.ladder) return;
    legendRow(fig, `<span class="k-ours sq"><i></i>${OURS}</span><span class="k-dex ring sq"><i></i>Dexify</span><span class="note">Share of held-out references passing; dashed steps follow each method down</span>`);
    const STEPS = [['SR-MT', 'hand + object'], ['Object', '3 cm / 30°'], ['Object', '2 cm / 20°'], ['Held 1 s', '= CR']];
    const N = STEPS.length;
    const REGS = [['all', 'All'], ['in_hand', 'In-hand'], ['transport', 'Transport']];
    responsive(fig, wide => {
      const LW = wide ? 150 : 118, PW = wide ? 283 : 342, TOP = 46, RG = 54, BH = 10, GAP = 4;
      const PH = TOP + RG * (N - 1) + BH * 2 + GAP + 50;
      const W = wide ? LW + PW * 3 : LW + PW, H = wide ? PH : PH * 3;
      const svg = svgIn(fig, W, H, 'stair');
      const rowY = (oy, i) => oy + TOP + RG * i;
      const labels = (oy, parent) => STEPS.forEach(([a, b], i) => {
        const y = rowY(oy, i) + BH;
        mk('text', { class: 'rk', x: 0, y }, parent).textContent = a;
        mk('text', { class: 'rs', x: 0, y: y + 15 }, parent).textContent = b;
      });
      if (wide) labels(0, svg);
      REGS.forEach(([reg, name], pi) => {
        const ox = wide ? LW + PW * pi : LW, oy = wide ? 0 : PH * pi;
        const x0 = ox + 6, x1 = ox + PW - 64, X = v => x0 + v / 100 * (x1 - x0);
        const g = mk('g', { class: 'pan', style: `--p:${pi}` }, svg);
        if (!wide) labels(oy, g);
        const A = P.accuracy[reg];
        const h = mk('text', { class: 'ph-h', x: x0, y: oy + 18 }, g);
        h.innerHTML = `${name}<tspan class="ph-s" dx="8">${A ? A.n : ''}</tspan>`;
        [0, 50, 100].forEach(v => mk('line', { class: 'grid', x1: X(v), x2: X(v), y1: oy + TOP - 10, y2: rowY(oy, N - 1) + BH * 2 + GAP + 8 }, g));
        [0, 100].forEach(v => mk('text', { class: 'tick', x: X(v), y: rowY(oy, N - 1) + BH * 2 + GAP + 22, 'text-anchor': v ? 'end' : 'start' }, g).textContent = v ? '100 %' : '0');
        const us = P.ladder[reg][OURS], dx = P.ladder[reg].Dexify;
        [[us, 'k-ours', 0], [dx, 'k-dex', BH + GAP]].forEach(([vals, cls, dy]) => {
          // 阶梯：上一行条尾 → 下一行条尾
          let d = '';
          vals.forEach((v, i) => {
            const y = rowY(oy, i) + dy + BH / 2;
            d += i ? ` V${(y - RG / 2).toFixed(1)} H${X(v).toFixed(1)} V${y.toFixed(1)}` : `M${X(v).toFixed(1)} ${y.toFixed(1)}`;
          });
          mk('path', { class: 'step ' + cls, d }, g);
          vals.forEach((v, i) => {
            const y = rowY(oy, i) + dy;
            mk('rect', { class: 'bar ' + cls, x: x0, y, width: Math.max(X(v) - x0, 1), height: BH, style: `--r:${i}` }, g);
            mk('text', { class: 'bv ' + cls, x: X(v) + 8, y: y + BH - 1 }, g).textContent = f1(v);
          });
        });
        STEPS.forEach(([a], i) => {
          const t = tipOf(`${name} · ${a}`, [[OURS, f1(us[i]) + '%'], ['Dexify', f1(dx[i]) + '%']]);
          mk('rect', { class: 'hit', x: x0 - 4, y: rowY(oy, i) - 6, width: x1 - x0 + 60, height: BH * 2 + GAP + 12, tabindex: 0, 'data-tip': t }, g);
        });
        if (A) {
          const f = mk('text', { class: 'foot', x: x0, y: rowY(oy, N - 1) + BH * 2 + GAP + 40 }, g);
          f.innerHTML = `median offset <tspan class="us">${f1(A[OURS].med_mm)}</tspan> / <tspan class="dx">${f1(A.Dexify.med_mm)}</tspan> mm`;
        }
      });
    });
  })();

  /* ───────── 图 B2：物理与感知改变时的完成率（论文表 perturb，表内同一批评测互比） ───────── */
  (() => {
    const fig = $('[data-chart="perturb"]');
    if (!fig || !P.perturb) return;
    legendRow(fig, `<span class="k-ours"><i></i>${OURS}</span><span class="k-ours ring dash"><i></i>${OURS}, touch off</span><span class="k-dex sq"><i></i>Dexify</span><span class="note">CR</span>`);
    const CONDS = ['Nominal', 'Mass ×1.5', 'Friction ×0.5', 'Perception noise'];
    const SER = [[OURS, 'k-ours', ''], [`${OURS}, touch off`, 'k-ours', 'off'], ['Dexify', 'k-dex', 'dx']];
    const get = (who, c, reg) => P.perturb.find(r => r.method === who && r.condition === c)[reg].CR;
    let reg = 'in_hand', draw = () => {};
    responsive(fig, wide => {
      const W = wide ? 1000 : 540, L = wide ? 40 : 34, R = wide ? 190 : 150, T = 18, B = wide ? 44 : 58, H = wide ? 300 : 330;
      const X = i => L + i * (W - L - R) / (CONDS.length - 1);
      const Y = v => T + (70 - v) / 70 * (H - T - B);
      const svg = svgIn(fig, W, H, 'pert');
      const defs = mk('defs', {}, svg);
      const gr = mk('linearGradient', { id: 'pt-g', x1: 0, x2: 0, y1: 0, y2: 1 }, defs);
      mk('stop', { offset: 0, 'stop-color': 'var(--w)', 'stop-opacity': .22 }, gr);
      mk('stop', { offset: 1, 'stop-color': 'var(--w)', 'stop-opacity': .02 }, gr);
      const xs = (X(CONDS.length - 2) + X(CONDS.length - 1)) / 2;
      mk('rect', { class: 'shade', x: xs, y: T - 6, width: X(CONDS.length - 1) - xs + (wide ? 40 : 20), height: H - T - B + 6 }, svg);
      [0, 20, 40, 60].forEach(v => {
        mk('line', { class: 'grid', x1: L, x2: X(CONDS.length - 1), y1: Y(v), y2: Y(v) }, svg);
        mk('text', { class: 'tick', x: L - 10, y: Y(v) + 4, 'text-anchor': 'end' }, svg).textContent = v;
      });
      CONDS.forEach((c, i) => {
        const t = mk('text', { class: 'gl', x: X(i), y: H - B + 22, 'text-anchor': 'middle' }, svg);
        if (wide) t.textContent = c;
        else t.innerHTML = c.split(' ').map((w, k) => `<tspan x="${X(i)}" dy="${k ? 14 : 0}">${w}</tspan>`).join('');
      });
      const gap = mk('path', { class: 'gap' }, svg);
      const lines = SER.map(([who, cls, kind]) => {
        const g = mk('g', { class: `s ${cls} ${kind}` }, svg);
        const p = mk('path', kind === 'off' ? { class: 'ln' } : { class: 'ln', pathLength: 1 }, g);
        const dots = CONDS.map((c, i) => mk(kind === 'dx' ? 'rect' : 'circle', kind === 'dx' ? { class: 'mk', width: 8, height: 8, tabindex: 0 } : { class: 'dt' + (kind === 'off' ? ' ring' : ''), r: 4.5, cx: X(i), tabindex: 0 }, g));
        const lab = mk('text', { class: 'lab', x: X(CONDS.length - 1) + 14 }, g);
        return { who, kind, p, dots, lab };
      });
      draw = () => {
        const vals = lines.map(l => CONDS.map(c => get(l.who, c, reg)));
        lines.forEach((l, k) => {
          const v = vals[k];
          l.p.setAttribute('d', v.map((y, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(y).toFixed(1)).join(''));
          l.dots.forEach((d, i) => {
            if (l.kind === 'dx') { d.setAttribute('x', X(i) - 4); d.setAttribute('y', (Y(v[i]) - 4).toFixed(1)); }
            else d.setAttribute('cy', Y(v[i]).toFixed(1));
            d.dataset.tip = tipOf(`${CONDS[i]} · ${REG[reg]}`, lines.map((m, j) => [m.who, f1(vals[j][i]) + '%']));
          });
        });
        // 领先的那片光：CLINCH 与 Dexify 之间
        const a = vals[0], b = vals[2];
        gap.setAttribute('d', a.map((y, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(y).toFixed(1)).join('') + b.map((y, i) => 'L' + X(b.length - 1 - i) + ' ' + Y(b[b.length - 1 - i]).toFixed(1)).join('') + 'Z');
        spread(lines.map((l, k) => ({ l, y: Y(vals[k][CONDS.length - 1]) })), 16, T, H - B).forEach(({ l, ly }) => {
          l.lab.setAttribute('y', (ly + 4).toFixed(1));
          const v = vals[lines.indexOf(l)];
          l.lab.innerHTML = `<tspan class="v">${f1(v[0])}</tspan><tspan dx="6">→ ${f1(v[v.length - 1])}</tspan><tspan dx="8">${wide ? l.who : l.who.replace(`${OURS}, touch off`, 'no touch')}</tspan>`;
        });
      };
      draw();
    });
    tabs('[data-pt-reg]', v => { reg = v; draw(); });
  })();

  /* ───────── 图 C：掌内与搬运（两联点图） ───────── */
  (() => {
    const fig = $('[data-chart="regimes"]');
    if (!fig) return;
    legendRow(fig, `<span class="k-ours"><i></i>${OURS}</span><span class="k-dex ring"><i></i>Dexify</span><span class="note">PPO and SuperMimic never track an in-hand reference; hover a point for all four methods.</span>`);
    const wrap = document.createElement('div');
    wrap.className = 'pair';
    fig.appendChild(wrap);
    const W = 560, RH = 56, T = 52, L = 132, R = 78;
    const X = v => L + v / 100 * (W - L - R);
    const panels = ['in_hand', 'transport'].map(reg => {
      const box = document.createElement('div');
      wrap.appendChild(box);
      const H = T + RH * K3.length + 26;
      const svg = svgIn(box, W, H);
      const head = mk('text', { class: 'ph-h', x: 0, y: 18 }, svg);
      const headS = mk('text', { class: 'ph-s', x: 0, y: 36 }, svg);
      [0, 50, 100].forEach(v => {
        mk('line', { class: 'grid', x1: X(v), x2: X(v), y1: T - 10, y2: T + RH * K3.length - 12 }, svg);
        mk('text', { class: 'tick', x: X(v), y: T + RH * K3.length + 8, 'text-anchor': 'middle' }, svg).textContent = v;
      });
      const rows = K3.map((k, i) => {
        const y = T + RH * i + 14;
        mk('text', { class: 'rk', x: 0, y: y + 4 }, svg).textContent = k;
        mk('text', { class: 'rn', x: 50, y: y + 4 }, svg).textContent = METRIC[k];
        mk('line', { class: 'track', x1: X(0), x2: X(100), y1: y, y2: y }, svg);
        const link = mk('line', { class: 'link', y1: y, y2: y }, svg);
        const dx = mk('circle', { class: 'dt k-dex ring', r: 5.5, cy: y, tabindex: 0 }, svg);
        const us = mk('circle', { class: 'dt k-ours', r: 6, cy: y, tabindex: 0 }, svg);
        const dl = mk('text', { class: 'dl', x: W, y: y + 4, 'text-anchor': 'end' }, svg);
        return { k, link, dx, us, dl };
      });
      return { reg, head, headS, rows, cur: K3.flatMap(() => [0, 0]) };
    });
    const vals = (s, reg) => K3.flatMap(k => [P.regimes[s][OURS][reg][k], P.regimes[s].Dexify[reg][k]]);
    function draw(p, v) {
      p.cur = v;
      p.rows.forEach((r, i) => {
        const us = v[i * 2], dx = v[i * 2 + 1];
        r.us.setAttribute('cx', X(us).toFixed(1)); r.dx.setAttribute('cx', X(dx).toFixed(1));
        r.link.setAttribute('x1', X(Math.min(us, dx)).toFixed(1)); r.link.setAttribute('x2', X(Math.max(us, dx)).toFixed(1));
        r.link.classList.toggle('up', us >= dx);
        r.dl.textContent = sgn(us - dx);
        r.dl.classList.toggle('neg', us < dx);
      });
    }
    function label(p, s) {
      const n = COUNTS[s][p.reg];
      p.head.textContent = REG[p.reg];
      p.headS.textContent = (p.reg === 'in_hand' ? 'wrist fixed · ' : 'wrist moves · ') + n.toLocaleString('en') + (s === 'seen' ? ' seen' : ' held-out') + ' references';
      p.rows.forEach(r => {
        const us = P.regimes[s][OURS][p.reg][r.k], dx = P.regimes[s].Dexify[p.reg][r.k];
        const t = tipOf(`${p.head.textContent} · ${r.k}`, [[OURS, f1(us) + '%'], ['Dexify', f1(dx) + '%'], ['PPO', f1(P.regimes[s]['PPO (FDR proxy)'][p.reg][r.k]) + '%'], ['SuperMimic', f1(P.regimes[s].SuperMimic[p.reg][r.k]) + '%']]);
        r.us.dataset.tip = t; r.dx.dataset.tip = t;
      });
    }
    panels.forEach(p => { draw(p, vals(split, p.reg)); label(p, split); });
    subs.push(s => panels.forEach(p => { const to = vals(s, p.reg); tween(p.cur, to, 700, v => draw(p, v)); label(p, s); }));
  })();

  /* ───────── 图 D：手指被迫跟随指令（下落箭头） ───────── */
  (() => {
    const fig = $('[data-chart="followcmd"]');
    if (!fig) return;
    legendRow(fig, `<span class="k-ours"><i></i>${OURS}</span><span class="k-alt ring"><i></i>Fingers follow the command</span>`);
    const rows = P.followcmd.map(r => {
      const [sp, reg] = r.refs.split(', ');
      const key = reg === 'in-hand' ? 'in_hand' : reg;
      return { ...r, split: sp, regime: reg, n: COUNTS[sp === 'Seen' ? 'seen' : 'held_out'][key] };
    });
    const W = 560, H = 360, L = 40, R = 8, T = 22, B = 66;
    const svg = svgIn(fig, W, H);
    const gw = (W - L - R) / rows.length;
    const X = i => L + gw * (i + .5);
    const Y = v => T + (100 - v) / 100 * (H - T - B);
    [0, 50, 100].forEach(v => {
      mk('line', { class: 'grid', x1: L - 6, x2: W - R, y1: Y(v), y2: Y(v) }, svg);
      mk('text', { class: 'tick', x: L - 12, y: Y(v) + 4, 'text-anchor': 'end' }, svg).textContent = v;
    });
    const G = rows.map((r, i) => {
      if (i === 3) mk('line', { class: 'sep', x1: L + gw * i, x2: L + gw * i, y1: T - 10, y2: H - B + 48 }, svg);
      const g = mk('g', { style: `--i:${i}` }, svg);
      const ar = mk('line', { class: 'arrow', x1: X(i), x2: X(i) }, g);
      const head = mk('path', { class: 'ahead' }, g);
      const us = mk('circle', { class: 'dt k-ours', r: 6, cx: X(i), tabindex: 0 }, g);
      const fc = mk('circle', { class: 'dt k-alt ring', r: 5.5, cx: X(i), tabindex: 0 }, g);
      const dl = mk('text', { class: 'dl', x: X(i) + 12, 'text-anchor': 'start' }, g);
      mk('text', { class: 'gl', x: X(i), y: H - B + 22, 'text-anchor': 'middle' }, svg).textContent = REG[r.regime === 'in-hand' ? 'in_hand' : r.regime];
      mk('text', { class: 'gs', x: X(i), y: H - B + 40, 'text-anchor': 'middle' }, svg).textContent = `${r.split.toLowerCase()} · ${r.n}`;
      return { r, ar, head, us, fc, dl };
    });
    let metric = 'CR';
    const vals = m => G.flatMap(g => [g.r[m], g.r[m + '_forced']]);
    let cur = vals(metric);
    function draw(v) {
      cur = v;
      G.forEach((g, i) => {
        const a = v[i * 2], b = v[i * 2 + 1], ya = Y(a), yb = Y(b), x = X(i);
        g.us.setAttribute('cy', ya.toFixed(1)); g.fc.setAttribute('cy', yb.toFixed(1));
        const close = Math.abs(yb - ya) < 14;
        g.us.setAttribute('cx', (x - (close ? 7 : 0)).toFixed(1)); g.fc.setAttribute('cx', (x + (close ? 7 : 0)).toFixed(1));
        g.dl.setAttribute('x', (x + (close ? 18 : 12)).toFixed(1));
        const long = yb - ya > 16;
        g.ar.setAttribute('y1', (ya + 8).toFixed(1)); g.ar.setAttribute('y2', (yb - 10).toFixed(1));
        g.ar.style.opacity = long ? 1 : 0; g.head.style.opacity = long ? 1 : 0;
        g.head.setAttribute('d', `M${x - 4} ${yb - 13} L${x} ${yb - 7} L${x + 4} ${yb - 13}`);
        g.dl.setAttribute('y', ((ya + yb) / 2 + 4).toFixed(1));
        g.dl.textContent = sgn(g.r[metric + '_delta']);
        g.dl.classList.toggle('big', a - b > 10);
      });
    }
    function tips(m) {
      G.forEach(g => {
        const t = tipOf(g.r.refs, [[`${m} · ${OURS}`, f1(g.r[m]) + '%'], [`${m} · forced`, f1(g.r[m + '_forced']) + '%']]);
        g.us.dataset.tip = t; g.fc.dataset.tip = t;
      });
    }
    draw(cur); tips(metric);
    tabs('[data-fc-metric]', m => { metric = m; const to = vals(m); tween(cur, to, 600, draw); tips(m); });
  })();

  /* ───────── 图 E：没有手指轨迹（满意图 → 无手指，保留比） ───────── */
  (() => {
    const fig = $('[data-chart="nofinger"]');
    if (!fig) return;
    legendRow(fig, `<span class="k-ours ring"><i></i>Full intent</span><span class="k-ours"><i></i>No finger trajectory</span><span class="note">Right: share retained</span>`);
    const NF = P.nofinger, REGS = ['all', 'in_hand', 'transport'], WHO = [OURS, 'Dexify'];
    const W = 560, L = 84, R = 52, T = 34, HEAD = 22, RH = 24, GAP = 16, BLK = HEAD + RH * 2 + GAP;
    const H = T + REGS.length * BLK + 6;
    const X = v => L + v / 100 * (W - L - R);
    const svg = svgIn(fig, W, H);
    [0, 50, 100].forEach(v => {
      mk('line', { class: 'grid', x1: X(v), x2: X(v), y1: T - 4, y2: H - 22 }, svg);
      mk('text', { class: 'tick', x: X(v), y: H - 6, 'text-anchor': 'middle' }, svg).textContent = v;
    });
    // 参考线：Dexify 拿到完整意图时的总体值，标签放在图顶
    const ref = mk('g', { class: 'refline' }, svg);
    const refL = mk('line', { y1: T - 4, y2: T + HEAD + RH * 2 }, ref);
    const refT = mk('text', { y: T - 12, 'text-anchor': 'middle' }, ref);
    const R_ = [];
    REGS.forEach((reg, gi) => {
      const y0 = T + gi * BLK;
      const h = mk('text', { class: 'gh', x: 0, y: y0 + 12 }, svg);
      h.innerHTML = `${REG[reg]}<tspan class="gs" dx="10">${NF[reg].n} references</tspan>`;
      WHO.forEach((who, wi) => {
        const y = y0 + HEAD + RH * wi + 8;
        const cls = who === OURS ? 'k-ours' : 'k-dex';
        mk('text', { class: 'rn', x: 0, y: y + 4 }, svg).textContent = who;
        mk('line', { class: 'track', x1: X(0), x2: X(100), y1: y, y2: y }, svg);
        const ar = mk('line', { class: 'arrow ' + cls, y1: y, y2: y }, svg);
        const full = mk('circle', { class: `dt ${cls} ring`, r: 5, cy: y, tabindex: 0 }, svg);
        const none = mk('circle', { class: `dt ${cls}`, r: 5.5, cy: y, tabindex: 0 }, svg);
        const rt = mk('text', { class: 'dl ' + cls, x: W, y: y + 4, 'text-anchor': 'end' }, svg);
        R_.push({ reg, who, ar, full, none, rt });
      });
    });
    let metric = 'CR';
    const vals = m => R_.flatMap(r => [NF[r.reg][m][r.who].full, NF[r.reg][m][r.who].none]);
    let cur = vals(metric);
    function draw(v) {
      cur = v;
      R_.forEach((r, i) => {
        const a = v[i * 2], b = v[i * 2 + 1];
        r.full.setAttribute('cx', X(a).toFixed(1)); r.none.setAttribute('cx', X(b).toFixed(1));
        const dir = b < a ? 1 : -1;
        r.ar.setAttribute('x1', (X(a) - 7 * dir).toFixed(1)); r.ar.setAttribute('x2', (X(b) + 8 * dir).toFixed(1));
        r.ar.style.opacity = Math.abs(X(a) - X(b)) > 18 ? 1 : 0;
        r.rt.textContent = a > 0 ? Math.round(b / a * 100) + '%' : '—';
      });
      // 参考线：Dexify 拿到完整意图时的总体值
      const d = v[R_.findIndex(r => r.reg === 'all' && r.who === 'Dexify') * 2];
      refL.setAttribute('x1', X(d)); refL.setAttribute('x2', X(d));
      refT.setAttribute('x', X(d)); refT.textContent = 'Dexify, full intent';
    }
    function tips(m) {
      R_.forEach(r => {
        const e = NF[r.reg][m][r.who];
        const t = tipOf(`${REG[r.reg]} · ${r.who} · ${m}`, [['Full intent', f1(e.full) + '%'], ['No finger trajectory', f1(e.none) + '%'], ...(e.first != null ? [['Frozen at first frame', f1(e.first) + '%']] : [])]);
        r.full.dataset.tip = t; r.none.dataset.tip = t;
      });
    }
    draw(cur); tips(metric);
    tabs('[data-nf-metric]', m => { metric = m; const to = vals(m); tween(cur, to, 600, draw); tips(m); });
  })();

  /* ───────── 图 F：状态陈旧与噪声（2 × 2 矩阵，每格两条） ───────── */
  (() => {
    const fig = $('[data-chart="chunked"]');
    if (!fig) return;
    legendRow(fig, `<span class="k-ours sq"><i></i>${OURS} · trained on a current, exact state</span><span class="k-c sq"><i></i>${OURS_C} · trained on stale, noisy chunks</span>`);
    const C = P.chunked;
    const cols = [[true, 'State every step'], [false, 'State every 16–50 steps']];
    const rowsN = [[false, 'Noise-free'], [true, '1 cm / 10° noise']];
    const bars = [];
    const bar = (svg, x0, y, bw, r, wi, who) => {
      mk('rect', { class: 'trk', x: x0, y: y - 7, width: bw, height: 14 }, svg);
      const b = mk('rect', { class: 'bar ' + (wi ? 'k-c' : 'k-ours'), x: x0, y: y - 7, height: 14, width: 0, tabindex: 0 }, svg);
      const v = mk('text', { class: 'bv', x: x0 + bw + 10, y: y + 4 }, svg);
      bars.push({ r, b, v, x0, bw, who });
    };
    const pick = (who, every, noisy) => C.find(c => c.method === who && c.every_step === every && c.noisy === noisy);
    let wide = null;
    const build = () => {
      wide = fig.clientWidth >= 700;
      bars.length = 0;
      fig.querySelectorAll('svg').forEach(n => n.remove());
      if (wide) {
        // 宽屏：2 × 2 矩阵，列 = 刷新间隔，行 = 噪声
        const W = 1000, L = 150, T = 34, CW = (W - L) / 2, RH = 92, H = T + RH * 2 + 8;
        const svg = svgIn(fig, W, H);
        cols.forEach(([, name], ci) => mk('text', { class: 'colh', x: L + CW * ci + 16, y: 16 }, svg).textContent = name);
        rowsN.forEach(([noisy, rname], ri) => {
          const y0 = T + RH * ri;
          mk('text', { class: 'gh', x: 0, y: y0 + 34 }, svg).textContent = rname;
          mk('line', { class: 'grid', x1: 0, x2: W, y1: y0, y2: y0 }, svg);
          cols.forEach(([every], ci) => [OURS, OURS_C].forEach((who, wi) => bar(svg, L + CW * ci + 16, y0 + 20 + wi * 30, CW - 92, pick(who, every, noisy), wi, who)));
        });
      } else {
        // 窄屏：四种状态上下排，每种两条
        const W = 420, RH = 26, HEAD = 22, GAP = 14, BLK = HEAD + RH * 2 + GAP, H = BLK * 4;
        const svg = svgIn(fig, W, H);
        let k = 0;
        rowsN.forEach(([noisy, rname]) => cols.forEach(([every, cname]) => {
          const y0 = BLK * k++;
          mk('text', { class: 'gh', x: 0, y: y0 + 14 }, svg).textContent = `${cname.replace('State ', '')} · ${rname}`;
          [OURS, OURS_C].forEach((who, wi) => bar(svg, 0, y0 + HEAD + RH * wi + 8, W - 56, pick(who, every, noisy), wi, who));
        }));
      }
    };
    build();
    let metric = 'CR';
    const vals = m => bars.map(b => b.r[m]);
    let cur = vals(metric);
    function draw(v) {
      cur = v;
      bars.forEach((b, i) => { b.b.setAttribute('width', (v[i] / 100 * b.bw).toFixed(1)); b.v.textContent = f1(v[i]); });
    }
    function tips(m) {
      bars.forEach(b => { b.b.dataset.tip = tipOf(`${b.who} · ${b.r.state}`, K3.map(k => [k, f1(b.r[k]) + '%'])); });
    }
    draw(cur); tips(metric);
    tabs('[data-ch-metric]', m => { metric = m; const to = vals(m); tween(cur, to, 600, draw); tips(m); });
    // 宽窄跨过 700 px 时换版式重画（手机转屏、拖窗口）
    let rt = 0;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if ((fig.clientWidth >= 700) !== wide) { build(); draw(vals(metric)); tips(metric); } }, 150); });
  })();

  /* ───────── 图 G：九个来源的占比与采样（丝带图） ───────── */
  (() => {
    const fig = $('[data-chart="sources"]');
    if (!fig) return;
    const S = P.sources;
    const legend = document.createElement('div');
    legend.className = 'legend-row';
    legend.innerHTML = `<span class="k-ours"><i></i>Sampled above its share</span><span class="k-c"><i></i>Sampled below its share</span><span class="note">${S.reduce((a, r) => a + r.clips, 0).toLocaleString('en')} references</span>`;
    fig.appendChild(legend);
    const W = 1000, H = 330, T = 34, HP = 280, GAP = 2, CW = 16;
    const XL = 380, XR = 700;
    const svg = svgIn(fig, W, H);
    mk('text', { class: 'colh', x: XL + CW / 2, y: 18, 'text-anchor': 'middle' }, svg).textContent = 'Share of references';
    mk('text', { class: 'colh', x: XR + CW / 2, y: 18, 'text-anchor': 'middle' }, svg).textContent = 'Share of training samples';
    const avail = HP - GAP * (S.length - 1);
    const col = key => { let y = T; return S.map(r => { const h = r[key] / 100 * avail; const o = { y, h }; y += h + GAP; return o; }); };
    const A = col('share'), B = col('sampling');
    const labL = [], labR = [];
    S.forEach((r, i) => {
      const a = A[i], b = B[i];
      const d = r.sampling - r.share;
      const cls = d > 0.5 ? 'up' : d < -0.5 ? 'down' : 'flat';
      const t = tipOf(r.source, [['References', r.clips.toLocaleString('en')], ['Share', f1(r.share) + '%'], ['Sampling', f1(r.sampling) + '%']]);
      mk('path', {
        class: 'rib ' + cls, tabindex: 0, 'data-tip': t,
        d: `M${XL + CW} ${a.y} C${(XL + XR) / 2 + 30} ${a.y}, ${(XL + XR) / 2 - 30} ${b.y}, ${XR} ${b.y} L${XR} ${b.y + b.h} C${(XL + XR) / 2 - 30} ${b.y + b.h}, ${(XL + XR) / 2 + 30} ${a.y + a.h}, ${XL + CW} ${a.y + a.h} Z`
      }, svg);
      mk('rect', { class: 'seg', x: XL, y: a.y, width: CW, height: Math.max(a.h, .8), 'data-tip': t }, svg);
      mk('rect', { class: 'seg', x: XR, y: b.y, width: CW, height: Math.max(b.h, .8), 'data-tip': t }, svg);
      labL.push({ r, y: a.y + a.h / 2 }); labR.push({ r, y: b.y + b.h / 2, cls, d });
    });
    spread(labL, 16, T + 4, H - 6).forEach(({ r, y, ly }) => {
      if (Math.abs(ly - y) > 2) mk('path', { class: 'lead', d: `M${XL - 4} ${y} L${XL - 14} ${y} L${XL - 22} ${ly}` }, svg);
      const t = mk('text', { class: 'sl', x: XL - 28, y: ly + 4, 'text-anchor': 'end' }, svg);
      t.innerHTML = `<tspan>${r.source}</tspan><tspan class="v" dx="10">${f1(r.share)}</tspan>`;
    });
    spread(labR, 16, T + 4, H - 6).forEach(({ r, y, ly, cls, d }) => {
      if (Math.abs(ly - y) > 2) mk('path', { class: 'lead', d: `M${XR + CW + 4} ${y} L${XR + CW + 14} ${y} L${XR + CW + 22} ${ly}` }, svg);
      const t = mk('text', { class: 'sl', x: XR + CW + 28, y: ly + 4 }, svg);
      t.innerHTML = `<tspan class="v">${f1(r.sampling)}</tspan><tspan class="dd ${cls}" dx="10">${cls === 'flat' ? '' : sgn(d)}</tspan>`;
    });
  })();

  /* 数据划分：训练、seen、held-out 的关系 */
  (() => {
    const box = $('[data-split-map]');
    if (!box) return;
    const c = COUNTS;
    const total = P.sources.reduce((a, r) => a + r.clips, 0);
    box.innerHTML = `
      <div class="nd"><span class="k">Train</span><b>${total.toLocaleString('en')}</b><p>references from ${P.sources.length} sources, retargeted to Sharpa Wave</p></div>
      <div class="ed"><i></i><span>stratified sample</span></div>
      <div class="nd"><span class="k">Seen</span><b>${c.seen.all.toLocaleString('en')}</b><p>${c.seen.in_hand} in-hand · ${c.seen.transport} transport</p></div>
      <div class="gap"></div>
      <div class="nd us"><span class="k">Held-out</span><b>${c.held_out.all.toLocaleString('en')}</b><p>210,867 frames, never trained on</p>
        <div class="bar"><i style="--p:${c.held_out.in_hand / c.held_out.all * 100}%"><em>${c.held_out.in_hand} in-hand · POISE, wrist fixed</em></i><i><em>${c.held_out.transport} transport · wrist moves</em></i></div></div>`;
  })();

})();
