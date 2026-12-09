/* Лёгкий 3D-рендер автомобиля на canvas без внешних библиотек.
   Кузов строится «лофтингом» по сечениям вдоль боковой линии силуэта выбранного типа кузова,
   красится в цвет автомобиля; решётка и фары зависят от марки. Фон — чёрный с оранжевой подсветкой пола. */
(function (g) {
  'use strict';
  const AH = (g.AH = g.AH || {});

  const clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  const lerp = function (a, b, t) { return a + (b - a) * t; };
  const dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
  const norm = function (a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const sub = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; };
  const cross = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };

  function hexToRgb(h) {
    h = String(h || '#b9bdc3').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h, 16);
    if (isNaN(n)) return [185, 189, 195];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /* ---------- Описание кузовов ----------
     P — верхняя линия силуэта [s, высота], s: 0 — передний бампер, 1 — задний.
     T — зона каждого сегмента: hood, ws (лобовое), roof, bl (заднее стекло), trunk, bed (кузов пикапа). */
  const T8 = ['hood', 'hood', 'hood', 'ws', 'roof', 'bl', 'trunk', 'trunk'];
  const SPECS = {
    sedan: { L: 4.75, W: 1.86, clear: 0.17, belt: [0.90, 0.95], wr: 0.33, ww: 0.225, ax: [0.205, 0.795], pillar: 0.53,
      P: [[0, .66], [.03, .74], [.12, .84], [.28, .95], [.43, 1.42], [.63, 1.42], [.78, 1.02], [.94, 1.0], [1, .88]], T: T8, seams: [.40, .53, .66] },
    liftback: { L: 4.70, W: 1.84, clear: 0.17, belt: [0.90, 0.95], wr: 0.33, ww: 0.225, ax: [0.205, 0.795], pillar: 0.53,
      P: [[0, .64], [.03, .72], [.12, .82], [.28, .93], [.43, 1.42], [.60, 1.43], [.90, .99], [.96, .96], [1, .86]], T: T8, seams: [.40, .53, .66] },
    hatch: { L: 4.05, W: 1.79, clear: 0.16, belt: [0.88, 0.92], wr: 0.31, ww: 0.205, ax: [0.20, 0.80], pillar: 0.52,
      P: [[0, .62], [.03, .70], [.12, .80], [.30, .90], [.45, 1.46], [.70, 1.47], [.93, .98], [.97, .92], [1, .82]], T: T8, seams: [.42, .53, .66] },
    wagon: { L: 4.78, W: 1.84, clear: 0.17, belt: [0.90, 0.95], wr: 0.33, ww: 0.225, ax: [0.205, 0.795], pillar: 0.50,
      P: [[0, .66], [.03, .74], [.12, .84], [.27, .95], [.41, 1.46], [.80, 1.47], [.955, 1.12], [.97, 1.05], [1, .93]], T: T8, seams: [.38, .50, .64] },
    crossover: { L: 4.45, W: 1.85, clear: 0.21, belt: [0.98, 1.02], wr: 0.35, ww: 0.225, ax: [0.205, 0.795], pillar: 0.53, util: true,
      P: [[0, .74], [.03, .82], [.12, .92], [.28, 1.02], [.43, 1.62], [.74, 1.64], [.92, 1.12], [.97, 1.04], [1, .92]], T: T8, seams: [.40, .54, .68] },
    suv: { L: 4.85, W: 1.95, clear: 0.26, belt: [1.05, 1.08], wr: 0.38, ww: 0.255, ax: [0.20, 0.80], pillar: 0.55, util: true,
      P: [[0, .82], [.03, .90], [.10, 1.0], [.26, 1.12], [.38, 1.78], [.88, 1.80], [.935, 1.2], [.97, 1.1], [1, .98]], T: T8, seams: [.40, .55, .70] },
    coupe: { L: 4.45, W: 1.86, clear: 0.13, belt: [0.86, 0.90], wr: 0.33, ww: 0.235, ax: [0.215, 0.79], pillar: 0.57,
      P: [[0, .60], [.03, .67], [.14, .76], [.36, .86], [.50, 1.28], [.64, 1.28], [.82, .96], [.94, .95], [1, .86]], T: T8, seams: [.45, .66] },
    pickup: { L: 5.30, W: 1.96, clear: 0.27, belt: [1.10, 1.10], wr: 0.39, ww: 0.26, ax: [0.19, 0.82], pillar: 0.45, util: true,
      P: [[0, .84], [.03, .92], [.10, 1.02], [.22, 1.14], [.34, 1.80], [.52, 1.82], [.57, 1.16], [.97, 1.12], [1, 1.02]],
      T: ['hood', 'hood', 'hood', 'ws', 'roof', 'bl', 'bed', 'bed'], seams: [.33, .46, .58] },
    boxy: { L: 4.5, W: 1.85, clear: 0.24, belt: [1.05, 1.07], wr: 0.37, ww: 0.25, ax: [0.19, 0.81], pillar: 0.50, util: true,
      P: [[0, .86], [.02, .93], [.10, 1.0], [.26, 1.04], [.33, 1.80], [.90, 1.82], [.93, 1.40], [.97, 1.0], [1, .95]], T: T8, seams: [.38, .50, .64] },
    van: { L: 4.95, W: 1.96, clear: 0.20, belt: [1.0, 1.02], wr: 0.34, ww: 0.215, ax: [0.18, 0.80], pillar: 0.50,
      P: [[0, .70], [.03, .86], [.08, 1.04], [.20, 1.12], [.34, 1.92], [.90, 1.94], [.965, 1.5], [.98, 1.2], [1, 1.0]], T: T8, seams: [.34, .50, .70] }
  };

  /* ---------- Материалы: amb — подсветка, spec — блик, shin — резкость блика, sky — отражение неба, rim — оранжевый контур ---------- */
  const MATS = {
    paint: { amb: 0.30, spec: 0.70, shin: 40, sky: 0.16, rim: 0.55, env: 1 },
    glass: { amb: 0.10, spec: 1.0, shin: 60, sky: 0.55, rim: 0.30, env: 1, base: [14, 20, 28] },
    trim: { amb: 0.22, spec: 0.20, shin: 14, sky: 0.12, rim: 0.20, env: 0.8, base: [24, 24, 26] },
    clad: { amb: 0.24, spec: 0.12, shin: 10, sky: 0.08, rim: 0.15, env: 0.8, base: [38, 38, 40] },
    under: { amb: 0.10, spec: 0, shin: 4, sky: 0, rim: 0, env: 0.6, base: [8, 8, 9] },
    tire: { amb: 0.26, spec: 0.08, shin: 6, sky: 0.05, rim: 0.25, env: 0.8, base: [20, 20, 21] },
    rim: { amb: 0.35, spec: 0.9, shin: 30, sky: 0.3, rim: 0.2, env: 1, base: [176, 182, 190] },
    chrome: { amb: 0.35, spec: 1, shin: 40, sky: 0.4, rim: 0.2, env: 1, base: [196, 202, 208] },
    disc: { amb: 0.3, spec: 0.1, shin: 8, sky: 0, rim: 0, env: 0.8, base: [46, 48, 52] },
    caliper: { amb: 0.65, spec: 0.4, shin: 16, sky: 0.1, rim: 0, env: 1, base: [255, 106, 0] },
    head: { amb: 1.0, spec: 0.5, shin: 20, sky: 0, rim: 0, env: 1, base: [232, 238, 250], emit: true },
    lamp: { amb: 0.95, spec: 0.3, shin: 20, sky: 0, rim: 0, env: 1, base: [196, 22, 34], emit: true },
    plate: { amb: 0.75, spec: 0.1, shin: 8, sky: 0.1, rim: 0, env: 1, base: [236, 236, 230] },
    arch: { amb: 0.12, spec: 0, shin: 4, sky: 0, rim: 0, env: 0.6, base: [4, 4, 5] },
    line: { line: true, col: 'rgba(0,0,0,0.55)', w: 1.1 },
    rail: { line: true, col: 'rgba(52,54,58,0.95)', w: 2.6 },
    handle: { line: true, col: 'rgba(205,210,216,0.8)', w: 2 }
  };

  const L1 = norm([-0.45, 0.75, 0.55]), L2 = norm([0.85, 0.15, 0.45]);

  /* Подгоняет базовый тип кузова под реальные габариты модели: d = {L, W, H, wb, flags}. */
  function derive(base, d) {
    if (!d || !d.L) return base;
    const key = [d.L, d.W, d.H, d.wb, d.flags && d.flags.hi, d.flags && d.flags.lo].join('|');
    base._d = base._d || {};
    if (base._d[key]) return base._d[key];
    const hmax = Math.max.apply(null, base.P.map(function (p) { return p[1]; }));
    const k = (d.H || hmax) / hmax, s = Object.assign({}, base), fl = d.flags || {};
    s.L = d.L; s.W = d.W || base.W;
    s.P = base.P.map(function (p) { return [p[0], p[1] * k]; });
    s.belt = [base.belt[0] * k, base.belt[1] * k];
    s.clear = clamp(base.clear * Math.sqrt(k) * (fl.hi ? 1.18 : 1) * (fl.lo ? 0.82 : 1), 0.11, 0.34);
    s.wr = clamp(base.wr * Math.pow(k, 0.5) * Math.pow(d.L / base.L, 0.25), 0.28, 0.42);
    s.ww = base.ww * (s.W / base.W);
    const wb0 = (base.ax[1] - base.ax[0]) * base.L, ov = (base.ax[0] * base.L) / (base.L - wb0);
    const wb = d.wb || wb0 * (d.L / base.L), fo = (d.L - wb) * ov;
    s.ax = [fo / d.L, (fo + wb) / d.L];
    s._top = null; s._d = null; s.hmax = null;
    buildTop(s);
    base._d[key] = s;
    return s;
  }

  /* ---------- Профиль ---------- */
  function buildTop(spec) {
    const n = 600, arr = new Array(n + 1), P = spec.P;
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      let k = 0;
      while (k < P.length - 2 && s > P[k + 1][0]) k++;
      const t = clamp((s - P[k][0]) / (P[k + 1][0] - P[k][0]), 0, 1);
      arr[i] = lerp(P[k][1], P[k + 1][1], t);
    }
    for (let pass = 0; pass < 3; pass++) {
      const cp = arr.slice(), w = 9;
      for (let i = 0; i <= n; i++) {
        let sum = 0, c = 0;
        for (let d = -w; d <= w; d++) { const j = i + d; if (j >= 0 && j <= n) { sum += cp[j]; c++; } }
        arr[i] = sum / c;
      }
    }
    spec._top = arr;
  }
  function topAt(spec, s) {
    const a = spec._top, f = clamp(s, 0, 1) * (a.length - 1), i = Math.floor(f), t = f - i;
    return lerp(a[i], a[Math.min(i + 1, a.length - 1)], t);
  }
  function tagAt(spec, s) {
    const P = spec.P;
    let k = 0;
    while (k < P.length - 2 && s > P[k + 1][0]) k++;
    return { tag: spec.T[k], u: clamp((s - P[k][0]) / (P[k + 1][0] - P[k][0]), 0, 1) };
  }
  function botAt(spec, s) {
    return spec.clear + 0.14 * Math.pow(Math.max(0, 1 - s / 0.09), 1.6) + 0.17 * Math.pow(Math.max(0, 1 - (1 - s) / 0.09), 1.6);
  }
  function widthAt(s) {
    const f = s < 0.10 ? 0.82 + 0.18 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - s / 0.10, 2))) : 1;
    const r = 1 - s, b = r < 0.09 ? 0.84 + 0.16 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - r / 0.09, 2))) : 1;
    return Math.min(f, b);
  }

  /* Сечение кузова: 18 вершин по контуру (правая половина R0..R9 и зеркальная левая). */
  function ring(spec, s) {
    const x = spec.L / 2 - s * spec.L;
    const hw = (spec.W / 2) * widthAt(s);
    const yb = botAt(spec, s), yt = topAt(spec, s), belt = lerp(spec.belt[0], spec.belt[1], s);
    const gh = clamp((yt - belt - 0.03) / 0.16, 0, 1);
    const shY = Math.min(belt, yt - 0.07);
    const H = yt - yb;
    const y3 = yb + Math.min(0.20, 0.35 * H);
    const y4 = clamp(Math.max(y3 + 0.02, shY - 0.10), y3 + 0.01, Math.max(shY - 0.02, y3 + 0.01));
    const r = [
      [0, yb], [0.78, yb], [0.96, yb + Math.min(0.06, 0.15 * H)], [1, y3], [1, y4], [0.985, Math.max(shY, y4 + 0.01)],
      [lerp(0.94, 0.90, gh), lerp(yt - 0.025, belt + 0.03, gh)],
      [lerp(0.80, 0.74, gh), lerp(yt - 0.006, yt - 0.05, gh)],
      [lerp(0.45, 0.60, gh), lerp(yt, yt - 0.004, gh)],
      [0, yt]
    ];
    for (let i = 6; i < 10; i++) r[i][1] = Math.max(r[i][1], r[i - 1][1] + 0.001);
    const out = [];
    for (let i = 0; i < 10; i++) out.push([x, r[i][1], r[i][0] * hw]);
    for (let i = 8; i >= 1; i--) out.push([x, r[i][1], -r[i][0] * hw]);
    return out;
  }

  /* ---------- Построение меша ---------- */
  function mkPoly(v, mat, outFrom, fixedN) {
    let n = fixedN;
    const c = [0, 0, 0];
    for (let i = 0; i < v.length; i++) { c[0] += v[i][0]; c[1] += v[i][1]; c[2] += v[i][2]; }
    c[0] /= v.length; c[1] /= v.length; c[2] /= v.length;
    if (!n) {
      // нормаль по двум диагоналям четырёхугольника / первым трём вершинам
      const a = v.length >= 4 ? sub(v[2], v[0]) : sub(v[1], v[0]);
      const b = v.length >= 4 ? sub(v[3], v[1]) : sub(v[2], v[0]);
      n = cross(a, b);
      const l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-9) return null;
      n = [n[0] / l, n[1] / l, n[2] / l];
      if (outFrom && dot(n, sub(c, outFrom)) < 0) n = [-n[0], -n[1], -n[2]];
    }
    return { v: v, n: n, c: c, mat: mat };
  }
  function item(polys, bias, cen) {
    polys = polys.filter(Boolean);
    if (!polys.length) return null;
    return { polys: polys, c: cen || polys[0].c, bias: bias || 0 };
  }

  function sideMat(spec, j, tg, s) {
    if (j === 0) return 'under';
    if (j <= 2) return spec.util ? 'clad' : 'paint';
    if (j <= 5) return 'paint';
    const tag = tg.tag, u = tg.u;
    if (j === 6) {
      if (tag === 'roof') {
        if (Math.abs(s - spec.pillar) < 0.011) return 'paint';
        const z = spec.P[3][0], e = spec.P[5][0];
        if (s < z + 0.01 || s > e - 0.01) return 'paint';
        return 'glass';
      }
      if (tag === 'ws') return u > 0.42 ? 'glass' : 'paint';
      if (tag === 'bl') return u < 0.58 ? 'glass' : 'paint';
      return 'paint';
    }
    if (tag === 'ws' || tag === 'bl') return 'glass';
    if (tag === 'bed') return 'trim';
    return 'paint';
  }

  function buildMesh(opt) {
    const spec = derive(SPECS[opt.body] || SPECS.sedan, opt.dims);
    if (!spec._top) buildTop(spec);
    const fl = opt.flags || {};
    const style = opt.style || { grille: 'trap', lights: 'slim' };
    const items = [];
    const N = opt.n || 54, S = [];
    for (let i = 0; i <= N; i++) S.push((1 - Math.cos(Math.PI * i / N)) / 2);
    const rings = S.map(function (s) { return ring(spec, s); });

    // --- кузов ---
    for (let i = 0; i < N; i++) {
      const sm = (S[i] + S[i + 1]) / 2, tg = tagAt(spec, sm);
      const ra = rings[i], rb = rings[i + 1];
      const cen = [(ra[0][0] + rb[0][0]) / 2, (ra[0][1] + ra[9][1]) / 2, 0];
      for (let e = 0; e < 18; e++) {
        const j = e <= 8 ? e : 17 - e, e2 = (e + 1) % 18;
        const p = mkPoly([ra[e], ra[e2], rb[e2], rb[e]], sideMat(spec, j, tg, sm), cen);
        const it = item([p], 0);
        if (it) items.push(it);
      }
    }

    // --- торцевые панели с деталями (бампер, решётка, фары, номер) ---
    [0, N].forEach(function (idx) {
      const front = idx === 0, rg = rings[idx], x0 = rg[0][0], dir = front ? 1 : -1;
      const yb = rg[0][1], yt = rg[9][1], h = yt - yb, w = rg[3][2];
      const polys = [mkPoly(rg, 'paint', null, [dir, 0, 0])];
      const X = x0 + dir * 0.006;
      const q = function (y0, y1, z0, z1, mat, off) {
        const x = X + dir * (off || 0);
        return mkPoly([[x, yb + y0 * h, z0 * w], [x, yb + y0 * h, z1 * w], [x, yb + y1 * h, z1 * w], [x, yb + y1 * h, z0 * w]], mat, null, [dir, 0, 0]);
      };
      const tq = function (y0, y1, za0, za1, zb0, zb1, mat, off) { // трапеция
        const x = X + dir * (off || 0);
        return mkPoly([[x, yb + y0 * h, za0 * w], [x, yb + y0 * h, za1 * w], [x, yb + y1 * h, zb1 * w], [x, yb + y1 * h, zb0 * w]], mat, null, [dir, 0, 0]);
      };
      const circle = function (cy, cz, r, mat, off, n) {
        const x = X + dir * (off || 0), pts = [];
        for (let k = 0; k < (n || 12); k++) { const a = (k / (n || 12)) * Math.PI * 2; pts.push([x, yb + cy * h + Math.sin(a) * r * h, (cz + Math.cos(a) * r * 1.6) * w]); }
        return mkPoly(pts, mat, null, [dir, 0, 0]);
      };
      const pg = function (pts, mat, off) {
        const x = X + dir * (off || 0);
        return mkPoly(pts.map(function (p) { return [x, yb + p[0] * h, p[1] * w]; }), mat, null, [dir, 0, 0]);
      };
      if (front) {
        const g = style.grille;
        if (g !== 'blank') {
          if (g === 'kidney') {
            polys.push(tq(.40, .70, -.36, -.04, -.40, -.05, 'trim', .002), tq(.40, .70, .04, .36, .05, .40, 'trim', .002));
          } else if (g === 'hex') {
            polys.push(mkPoly([[X + .002 * dir, yb + .38 * h, -.30 * w], [X + .002 * dir, yb + .38 * h, .30 * w], [X + .002 * dir, yb + .52 * h, .46 * w], [X + .002 * dir, yb + .72 * h, .40 * w], [X + .002 * dir, yb + .72 * h, -.40 * w], [X + .002 * dir, yb + .52 * h, -.46 * w]], 'trim', null, [dir, 0, 0]));
          } else if (g === 'slots') {
            for (let k = 0; k < 7; k++) polys.push(q(.34, .72, -.46 + k * .134, -.46 + k * .134 + .085, 'trim', .002));
          } else if (g === 'slats') {
            polys.push(tq(.38, .72, -.42, .42, -.46, .46, 'trim', .002), q(.52, .56, -.40, .40, 'chrome', .004), q(.62, .66, -.42, .42, 'chrome', .004));
          } else if (g === 'tiger') {
            polys.push(pg([[.38, -.30], [.38, .30], [.46, .40], [.70, .34], [.70, -.34], [.46, -.40]], 'trim', .002), q(.545, .565, -.34, .34, 'chrome', .004));
          } else if (g === 'spindle') {
            polys.push(pg([[.32, -.34], [.32, .34], [.52, .14], [.72, .40], [.72, -.40], [.52, -.14]], 'trim', .002));
          } else if (g === 'cascade') {
            polys.push(tq(.30, .72, -.42, .42, -.48, .48, 'trim', .002));
            for (let k = -3; k <= 3; k++) polys.push(q(.32, .70, k * .12 - .008, k * .12 + .008, 'chrome', .004));
          } else if (g === 'diag') {
            polys.push(tq(.38, .70, -.40, .40, -.46, .46, 'trim', .002), pg([[.40, -.38], [.44, -.38], [.68, .38], [.64, .38]], 'chrome', .004));
          } else if (g === 'vw') {
            polys.push(tq(.40, .70, -.40, .40, -.46, .46, 'trim', .002), q(.52, .545, -.42, .42, 'chrome', .004), q(.58, .595, -.43, .43, 'chrome', .004));
          } else if (g === 'xface') {
            polys.push(tq(.38, .72, -.44, .44, -.48, .48, 'trim', .002), pg([[.40, -.36], [.46, -.36], [.70, .36], [.64, .36]], 'chrome', .004), pg([[.40, .36], [.46, .36], [.70, -.36], [.64, -.36]], 'chrome', .004));
          } else {
            polys.push(tq(.40, .70, -.40, .40, -.46, .46, 'trim', .002));
          }
          const em = style.emblem || 'ring';
          if (em === 'star') polys.push(circle(.58, 0, .07, 'chrome', .006, 14), circle(.58, 0, .048, 'trim', .007, 14));
          else if (em === 'diamond') polys.push(pg([[.50, 0], [.58, -.11], [.66, 0], [.58, .11]], 'chrome', .006));
          else if (em === 'roundel') polys.push(circle(.56, 0, .05, 'trim', .006, 14), circle(.56, 0, .036, 'chrome', .007, 14));
          else polys.push(circle(.56, 0, .045, 'chrome', .006, 10));
        } else {
          polys.push(tq(.46, .62, -.30, .30, -.34, .34, 'trim', .002));
        }
        polys.push(tq(.08, .30, -.58, .58, -.72, .72, 'trim', .002));
        polys.push(q(.10, .22, -.15, .15, 'plate', .004));
        const L = style.lights;
        [-1, 1].forEach(function (sd) {
          if (L === 'round') polys.push(circle(.72, sd * .70 / 1.6, .12, 'head', .003, 14));
          else if (L === 'wide') polys.push(tq(.60, .88, sd * .52, sd * .94, sd * .52, sd * .92, 'head', .003));
          else polys.push(tq(.66, .84, sd * .50, sd * .95, sd * .52, sd * .90, 'head', .003));
        });
      } else {
        polys.push(q(.12, .30, -.60, .60, 'trim', .002));
        polys.push(q(.18, .34, -.17, .17, 'plate', .004));
        [-1, 1].forEach(function (sd) {
          polys.push(tq(.56, .86, sd * .58, sd * .96, sd * .56, sd * .90, 'lamp', .003));
        });
        polys.push(q(.62, .64, -.58, .58, 'lamp', .004));
      }
      const it = item(polys.filter(Boolean), 0, [x0, (yb + yt) / 2, 0]);
      if (it) items.push(it);
    });

    // --- стыки дверей ---
    const sx = function (s) { return spec.L / 2 - s * spec.L; };
    (spec.seams || []).forEach(function (s) {
      const r = ring(spec, s), hw = r[3][2], y0 = r[2][1], y1 = r[5][1] - 0.02;
      [-1, 1].forEach(function (sd) {
        const z = sd * (hw + 0.004);
        const poly = { v: [[sx(s), y0 + 0.03, z], [sx(s), y1, z]], n: [0, 0, sd], c: [sx(s), (y0 + y1) / 2, z], mat: 'line' };
        items.push({ polys: [poly], c: poly.c, bias: 0.25 });
      });
    });

    // --- колёса ---
    const wheelR = spec.wr, wheelW = spec.ww, W2 = spec.W / 2;
    spec.ax.forEach(function (as) {
      const xw = sx(as);
      [-1, 1].forEach(function (sd) {
        const zo = sd * (W2 + 0.014), zc = zo - sd * wheelW / 2, zi = zo - sd * wheelW;
        // арка
        const ra = wheelR * 1.17, ap = [];
        for (let k = 0; k < 28; k++) {
          const a = (k / 28) * Math.PI * 2;
          ap.push([xw + Math.cos(a) * ra, Math.max(wheelR + Math.sin(a) * ra, spec.clear + 0.03), sd * (W2 + 0.004)]);
        }
        items.push(item([mkPoly(ap, 'arch', null, [0, 0, sd])], 0.2, [xw, wheelR, sd * (W2 + 0.004)]));
        // протектор
        const seg = 20, tread = [];
        for (let k = 0; k < seg; k++) {
          const a0 = (k / seg) * Math.PI * 2, a1 = ((k + 1) / seg) * Math.PI * 2;
          const A = [xw + Math.cos(a0) * wheelR, wheelR + Math.sin(a0) * wheelR];
          const B = [xw + Math.cos(a1) * wheelR, wheelR + Math.sin(a1) * wheelR];
          const nm = norm([Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2), 0]);
          tread.push({ v: [[A[0], A[1], zi], [B[0], B[1], zi], [B[0], B[1], zo], [A[0], A[1], zo]], n: nm, c: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, zc], mat: 'tire' });
        }
        items.push({ polys: tread, c: [xw, wheelR, zc], bias: 0.3 });
        // боковина, диск, суппорт, спицы
        const disc = function (r, mat, dz, n) {
          const pts = [];
          for (let k = 0; k < (n || 22); k++) { const a = (k / (n || 22)) * Math.PI * 2; pts.push([xw + Math.cos(a) * r * wheelR, wheelR + Math.sin(a) * r * wheelR, zo + sd * dz]); }
          return mkPoly(pts, mat, null, [0, 0, sd]);
        };
        const wp = [disc(1, 'tire', 0), disc(.74, 'rim', .001), disc(.62, 'disc', .002)];
        // суппорт — оранжевая дуга
        const cal = [];
        for (let k = 0; k <= 8; k++) { const a = (0.2 + k * 0.1) * Math.PI; cal.push([xw + Math.cos(a) * .56 * wheelR, wheelR + Math.sin(a) * .56 * wheelR, zo + sd * .003]); }
        for (let k = 8; k >= 0; k--) { const a = (0.2 + k * 0.1) * Math.PI; cal.push([xw + Math.cos(a) * .34 * wheelR, wheelR + Math.sin(a) * .34 * wheelR, zo + sd * .003]); }
        wp.push(mkPoly(cal, 'caliper', null, [0, 0, sd]));
        const spokes = spec.util ? 6 : 5;
        for (let k = 0; k < spokes; k++) {
          const a = (k / spokes) * Math.PI * 2 + 0.3, da = 0.17;
          const pt = function (r, aa) { return [xw + Math.cos(aa) * r * wheelR, wheelR + Math.sin(aa) * r * wheelR, zo + sd * .005]; };
          wp.push(mkPoly([pt(.12, a - da * .6), pt(.66, a - da * .45), pt(.66, a + da * .45), pt(.12, a + da * .6)], 'rim', null, [0, 0, sd]));
        }
        wp.push(disc(.14, 'chrome', .007, 12));
        items.push({ polys: wp.filter(Boolean), c: [xw, wheelR, zo], bias: 0.45 });
      });
    });

    // --- зеркала ---
    const ws0 = spec.P[3][0], xm = sx(ws0 + 0.03);
    const rm = ring(spec, ws0 + 0.03), ym = Math.min(rm[5][1] + 0.10, rm[6][1]);
    [-1, 1].forEach(function (sd) {
      const bx = [xm - 0.07, xm + 0.07], by = [ym - 0.045, ym + 0.045], bz = [sd * (W2 * 0.90), sd * (W2 + 0.13)];
      const V = function (a, b, c) { return [bx[a], by[b], bz[c]]; };
      const faces = [
        [[V(0, 0, 0), V(1, 0, 0), V(1, 1, 0), V(0, 1, 0)], [0, 0, -sd]], [[V(0, 0, 1), V(1, 0, 1), V(1, 1, 1), V(0, 1, 1)], [0, 0, sd]],
        [[V(0, 1, 0), V(1, 1, 0), V(1, 1, 1), V(0, 1, 1)], [0, 1, 0]], [[V(0, 0, 0), V(0, 0, 1), V(0, 1, 1), V(0, 1, 0)], [-1, 0, 0]],
        [[V(1, 0, 0), V(1, 0, 1), V(1, 1, 1), V(1, 1, 0)], [1, 0, 0]]
      ];
      items.push(item(faces.map(function (f) { return mkPoly(f[0], 'paint', null, f[1]); }), 0.35, [xm, ym, sd * (W2 + 0.05)]));
    });

    const addBox = function (x0, x1, y0, y1, z0, z1, mat, bias) {
      const V = function (a, b, c) { return [a ? x1 : x0, b ? y1 : y0, c ? z1 : z0]; };
      const fs = [[[V(0, 0, 0), V(1, 0, 0), V(1, 1, 0), V(0, 1, 0)], [0, 0, -1]], [[V(0, 0, 1), V(1, 0, 1), V(1, 1, 1), V(0, 1, 1)], [0, 0, 1]],
        [[V(0, 1, 0), V(1, 1, 0), V(1, 1, 1), V(0, 1, 1)], [0, 1, 0]], [[V(0, 0, 0), V(0, 0, 1), V(0, 1, 1), V(0, 1, 0)], [-1, 0, 0]], [[V(1, 0, 0), V(1, 0, 1), V(1, 1, 1), V(1, 1, 0)], [1, 0, 0]]];
      const it = item(fs.map(function (f) { return mkPoly(f[0], mat, null, f[1]); }), bias || 0.3, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
      if (it) items.push(it);
    };
    const roofS = [spec.P[4][0], spec.P[5][0]];
    // рейлинги на крыше
    if (fl.rails !== undefined ? fl.rails : (opt.body === 'wagon' || opt.body === 'suv')) {
      const sa = roofS[0] + 0.03, sb = roofS[1] - 0.03, sm = (sa + sb) / 2, zr = (spec.W / 2) * widthAt(sm) * 0.50;
      [-1, 1].forEach(function (sd) {
        const poly = { v: [[sx(sa), topAt(spec, sa) + 0.012, sd * zr], [sx(sb), topAt(spec, sb) + 0.012, sd * zr]], n: [0, 1, 0], c: [sx(sm), topAt(spec, sm) + 0.012, sd * zr], mat: 'rail' };
        items.push({ polys: [poly], c: poly.c, bias: 0.3 });
      });
    }
    // спойлер на крышке багажника
    if (fl.spoiler) {
      const s0 = 0.915, y0 = topAt(spec, s0) + 0.015;
      addBox(sx(0.975), sx(0.905), y0, y0 + 0.055, -spec.W * 0.34, spec.W * 0.34, 'paint', 0.3);
    }
    // двери: ручки
    const hs = [spec.seams[0] + 0.045, (spec.seams[1] || spec.seams[0] + 0.14) + 0.045];
    hs.forEach(function (hsx) {
      const hr = ring(spec, hsx), hy = hr[5][1] - 0.075, hz = hr[3][2] + 0.006;
      [-1, 1].forEach(function (sd) {
        const poly = { v: [[sx(hsx), hy, sd * hz], [sx(hsx - 0.035), hy, sd * hz]], n: [0, 0, sd], c: [sx(hsx - 0.017), hy, sd * hz], mat: 'handle' };
        items.push({ polys: [poly], c: poly.c, bias: 0.3 });
      });
    });
    // задняя часть: запаска и выхлоп
    const rr = rings[N], rx = rr[0][0] - 0.012, ryb = rr[0][1], ryt = rr[9][1];
    const rdisc = function (r, mat, off, n) {
      const yc = (ryb + ryt) / 2 + 0.08, pts = [];
      for (let k = 0; k < (n || 20); k++) { const a = (k / (n || 20)) * Math.PI * 2; pts.push([rx - off, yc + Math.sin(a) * r, Math.cos(a) * r]); }
      return mkPoly(pts, mat, null, [-1, 0, 0]);
    };
    if (fl.spare !== undefined ? fl.spare : opt.body === 'boxy') {
      const r = Math.min(0.34, (ryt - ryb) * 0.42);
      items.push(item([rdisc(r, 'tire', 0), rdisc(r * 0.62, 'rim', 0.004), rdisc(r * 0.18, 'chrome', 0.007, 10)], 0.4, [rx, (ryb + ryt) / 2 + 0.08, 0]));
    }
    if (!style.ev) {
      [-1, 1].forEach(function (sd) {
        const pts = [], yc = ryb + 0.055;
        [[0.034, 'chrome'], [0.022, 'trim']].forEach(function (rm, idx) {
          const ps = [];
          for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; ps.push([rx - 0.004 - idx * 0.003, yc + Math.sin(a) * rm[0], sd * spec.W * 0.2 + Math.cos(a) * rm[0] * 1.4]); }
          pts.push(mkPoly(ps, rm[1], null, [-1, 0, 0]));
        });
        items.push(item(pts, 0.4, [rx, yc, sd * spec.W * 0.2]));
      });
    }
    return { items: items, spec: spec, paint: hexToRgb(opt.color) };
  }

  /* ---------- Подготовка данных для быстрого рендера ---------- */
  const MAT_KEYS = Object.keys(MATS), MIDX = {};
  MAT_KEYS.forEach(function (k, i) { MIDX[k] = i; });
  const MP = MAT_KEYS.map(function (k) { return MATS[k]; });
  const HH = norm([L1[0], L1[1], L1[2] + 1]);

  function flatten(mesh) {
    const its = mesh.items, nI = its.length;
    let nP = 0, nV = 0;
    its.forEach(function (it) { nP += it.polys.length; it.polys.forEach(function (p) { nV += p.v.length; }); });
    const F = {
      nI: nI, nP: nP, V: new Float32Array(nV * 3), vs: new Int32Array(nP + 1), N: new Float32Array(nP * 3), mat: new Uint8Array(nP),
      ip0: new Int32Array(nI), ipn: new Int32Array(nI), ic: new Float32Array(nI * 3), ib: new Float32Array(nI),
      keys: new Float32Array(nI), vis: new Uint8Array(nP), tn: new Float32Array(nP * 3)
    };
    let pi = 0, vi = 0;
    its.forEach(function (it, ii) {
      F.ip0[ii] = pi; F.ipn[ii] = it.polys.length; F.ib[ii] = it.bias;
      F.ic[ii * 3] = it.c[0]; F.ic[ii * 3 + 1] = it.c[1]; F.ic[ii * 3 + 2] = it.c[2];
      it.polys.forEach(function (p) {
        F.vs[pi] = vi; F.mat[pi] = MIDX[p.mat];
        F.N[pi * 3] = p.n[0]; F.N[pi * 3 + 1] = p.n[1]; F.N[pi * 3 + 2] = p.n[2];
        p.v.forEach(function (v) { F.V[vi * 3] = v[0]; F.V[vi * 3 + 1] = v[1]; F.V[vi * 3 + 2] = v[2]; vi++; });
        pi++;
      });
    });
    F.vs[nP] = vi;
    mesh.F = F;
    const pc = mesh.paint;
    mesh.lum = (0.3 * pc[0] + 0.59 * pc[1] + 0.11 * pc[2]) / 255;
    return mesh;
  }

  const clamp255 = function (v) { return v < 0 ? 0 : v > 255 ? 255 : (v + 0.5) | 0; };
  const PX = new Float32Array(64), PY = new Float32Array(64);

  /* Освещение: источник ключевого света сверху-слева, заполняющий справа, оранжевая контровая подсветка по краям. */
  function shadeStr(mi, nx, ny, nz, paint, lum) {
    const m = MP[mi], base = m.base || paint;
    if (m.emit) return 'rgb(' + ((base[0] * 0.9) | 0) + ',' + ((base[1] * 0.9) | 0) + ',' + ((base[2] * 0.9) | 0) + ')';
    const d1 = Math.max(0, nx * L1[0] + ny * L1[1] + nz * L1[2]), d2 = Math.max(0, nx * L2[0] + ny * L2[1] + nz * L2[2]);
    const env = m.env * (0.86 + 0.18 * ny);
    const dark = mi === 0 ? clamp((0.30 - lum) / 0.30, 0, 1) : 0;
    const k = (m.amb + 0.66 * d1 + 0.28 * d2) * env;
    const dh = Math.max(0, nx * HH[0] + ny * HH[1] + nz * HH[2]);
    const sp = Math.pow(dh, m.shin) * m.spec * (1 + dark * 0.9) * 255;
    const sky = ny > 0 ? ny * ny * m.sky * (1 + dark * 2.4) * 255 : 0;
    const rim = Math.pow(1 - Math.max(0, nz), 3) * m.rim * (1 + dark * 1.2) * (1 - clamp(ny * 1.4, 0, 1)) * 255;
    return 'rgb(' + clamp255(base[0] * k + sp + sky * 0.80 + rim + dark * 14) + ',' + clamp255(base[1] * k + sp + sky * 0.82 + rim * 0.44 + dark * 14) + ',' + clamp255(base[2] * k + sp + sky * 0.88 + rim * 0.05 + dark * 16) + ')';
  }

  function drawScene(ctx, W, H, mesh, yaw, pitch, dpr) {
    const spec = mesh.spec, F = mesh.F;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    const D = 10, cx = W / 2, cy = H * 0.60;
    if (!spec.hmax) spec.hmax = Math.max.apply(null, spec.P.map(function (p) { return p[1]; }));
    const f = Math.min((0.72 * W * D) / spec.L, (0.64 * H * D) / spec.hmax);
    const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), TY = 0.62;

    // пол: оранжевое свечение, кольцо-подиум, тень
    const flY = cy + (TY * cp) * f / (D + TY * sp), kx = f / (D + TY * sp);
    const ratio = Math.max(0.12, sp + 0.04);
    ctx.save();
    ctx.translate(cx, flY);
    ctx.scale(1, ratio);
    const gR = W * 0.5;
    let gr = ctx.createRadialGradient(0, 0, 0, 0, 0, gR);
    gr.addColorStop(0, 'rgba(255,106,0,0.42)'); gr.addColorStop(0.5, 'rgba(255,106,0,0.15)'); gr.addColorStop(1, 'rgba(255,106,0,0)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(0, 0, gR, 0, 6.2832); ctx.fill();
    ctx.lineWidth = 1.0 / ratio * dpr;
    ctx.strokeStyle = 'rgba(255,122,0,0.85)';
    ctx.shadowColor = 'rgba(255,106,0,0.9)'; ctx.shadowBlur = 14 * dpr;
    ctx.beginPath(); ctx.arc(0, 0, W * 0.43, 0, 6.2832); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 0.55 / ratio * dpr;
    ctx.strokeStyle = 'rgba(255,122,0,0.28)';
    ctx.beginPath(); ctx.arc(0, 0, W * 0.485, 0, 6.2832); ctx.stroke();
    gr = ctx.createRadialGradient(0, 0, 0, 0, 0, kx * spec.L * 0.58);
    gr.addColorStop(0, 'rgba(0,0,0,0.92)'); gr.addColorStop(0.75, 'rgba(0,0,0,0.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.ellipse(0, 0, kx * spec.L * 0.58, kx * spec.W * 0.62, 0, 0, 6.2832); ctx.fill();
    ctx.restore();

    // проход 1: поворот нормалей, отсечение нелицевых граней, сортировка по глубине
    const V = F.V, N = F.N, TN = F.tn, vis = F.vis, vs = F.vs;
    for (let pi = 0; pi < F.nP; pi++) {
      const nx = N[pi * 3], ny = N[pi * 3 + 1], nz = N[pi * 3 + 2];
      const nx1 = nx * cyw + nz * syw, nz1 = -nx * syw + nz * cyw;
      const nyy = ny * cp - nz1 * sp, nzz = ny * sp + nz1 * cp;
      TN[pi * 3] = nx1; TN[pi * 3 + 1] = nyy; TN[pi * 3 + 2] = nzz;
      const o = vs[pi] * 3, x = V[o], y = V[o + 1] - TY, z = V[o + 2];
      const x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw;
      vis[pi] = (-nx1 * x1 - nyy * (y * cp - z1 * sp) + nzz * (D - (y * sp + z1 * cp))) > 0 ? 1 : 0;
    }
    const keys = F.keys, order = [];
    for (let i = 0; i < F.nI; i++) {
      if (F.ipn[i] === 1 && !vis[F.ip0[i]]) continue;
      const x = F.ic[i * 3], y = F.ic[i * 3 + 1] - TY, z = F.ic[i * 3 + 2];
      keys[i] = (D - (y * sp + (-x * syw + z * cyw) * cp)) - F.ib[i];
      order.push(i);
    }
    order.sort(function (a, b) { return keys[b] - keys[a]; });

    // проход 2: рисование
    ctx.lineJoin = 'round';
    const paint = mesh.paint, lum = mesh.lum, grow = 0.75 * dpr;
    for (let oi = 0; oi < order.length; oi++) {
      const it = order[oi], p0 = F.ip0[it], pn = p0 + F.ipn[it];
      for (let pi = p0; pi < pn; pi++) {
        if (!vis[pi]) continue;
        const a = vs[pi], b = vs[pi + 1], cntv = b - a;
        for (let k = 0; k < cntv; k++) {
          const o = (a + k) * 3, x = V[o], y = V[o + 1] - TY, z = V[o + 2];
          const x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw;
          const dz = D - (y * sp + z1 * cp), kk = f / dz;
          PX[k] = cx + x1 * kk; PY[k] = cy - (y * cp - z1 * sp) * kk;
        }
        const mi = F.mat[pi], m = MP[mi];
        if (m.line) {
          ctx.beginPath();
          ctx.moveTo(PX[0], PY[0]);
          for (let k = 1; k < cntv; k++) ctx.lineTo(PX[k], PY[k]);
          ctx.strokeStyle = m.col; ctx.lineWidth = Math.max(1, m.w * dpr * 0.8);
          ctx.stroke();
          continue;
        }
        // вместо обводки (дорогой) слегка раздвигаем вершины от центра: соседние грани перекрываются, швов нет
        let mx = 0, my = 0;
        for (let k = 0; k < cntv; k++) { mx += PX[k]; my += PY[k]; }
        mx /= cntv; my /= cntv;
        ctx.beginPath();
        for (let k = 0; k < cntv; k++) {
          const dx = PX[k] - mx, dy = PY[k] - my, d = Math.sqrt(dx * dx + dy * dy) || 1;
          const qx = PX[k] + dx / d * grow, qy = PY[k] + dy / d * grow;
          if (k === 0) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy);
        }
        ctx.closePath();
        ctx.fillStyle = shadeStr(mi, TN[pi * 3], TN[pi * 3 + 1], TN[pi * 3 + 2], paint, lum);
        ctx.fill();
      }
    }
  }

  /* ---------- Кэш и контроллер ---------- */
  const meshCache = {};
  function getMesh(opt, low) {
    const d = opt.dims;
    const key = [opt.body, opt.color, (opt.style && opt.style.grille) || '', (opt.style && opt.style.lights) || '', (opt.style && opt.style.emblem) || '',
      d ? [d.L, d.W, d.H, d.wb].join(',') : '', opt.flags ? JSON.stringify(opt.flags) : '', low ? 'l' : 'h'].join('|');
    if (!meshCache[key]) {
      const keys = Object.keys(meshCache);
      if (keys.length > 10) delete meshCache[keys[0]];
      meshCache[key] = flatten(buildMesh(Object.assign({}, opt, { n: low ? 34 : 54 })));
    }
    return meshCache[key];
  }

  function Viewer(canvas, opt) {
    const self = this;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.opt = opt || {};
    this.yaw = -0.62; this.pitch = 0.2; this.vel = 0;
    this.auto = this.opt.auto !== false;
    this.dragging = false; this.idleAt = 0; this.visible = true; this.dead = false;
    this.last = 0; this.lastRender = 0; this.mesh = null; this.dirty = true;
    this.low = false; this.ema = 0; this.frames = 0;
    this.resize();
    if (this.opt.interactive !== false) {
      let lastX = 0;
      canvas.style.touchAction = 'pan-y';
      canvas.addEventListener('pointerdown', function (e) {
        self.dragging = true; lastX = e.clientX; self.vel = 0;
        try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
      });
      canvas.addEventListener('pointermove', function (e) {
        if (!self.dragging) return;
        const dx = e.clientX - lastX; lastX = e.clientX;
        self.yaw += dx * 0.011; self.vel = dx * 0.011; self.dirty = true;
      });
      const up = function () { self.dragging = false; self.idleAt = performance.now() + 2200; };
      canvas.addEventListener('pointerup', up);
      canvas.addEventListener('pointercancel', up);
    }
    if (typeof ResizeObserver !== 'undefined') { this.ro = new ResizeObserver(function () { self.resize(); }); this.ro.observe(canvas); }
    if (typeof IntersectionObserver !== 'undefined') {
      this.io = new IntersectionObserver(function (en) { self.visible = en[0].isIntersecting; if (self.visible) self.dirty = true; });
      this.io.observe(canvas);
    }
    this.tick = function (t) {
      if (self.dead) return;
      if (!canvas.isConnected) { self.destroy(); return; }
      const dt = Math.min(0.05, (t - (self.last || t)) / 1000);
      self.last = t;
      if (self.visible && !document.hidden) {
        if (!self.dragging) {
          if (Math.abs(self.vel) > 0.0004) { self.yaw += self.vel; self.vel *= 0.94; self.dirty = true; }
          else if (self.auto && t > self.idleAt) { self.yaw += dt * 0.42; self.dirty = true; }
        }
        // в покое — не чаще ~30 кадров/с, чтобы экономить батарею
        if (self.dirty && (self.dragging || t - self.lastRender >= 30)) {
          self.dirty = false; self.lastRender = t;
          const t0 = performance.now();
          self.render();
          self.adapt(performance.now() - t0);
        }
      }
      requestAnimationFrame(self.tick);
    };
    requestAnimationFrame(this.tick);
    this.setCar(opt);
  }
  /* Адаптивное качество: на слабых устройствах упрощаем модель, затем останавливаем автовращение. */
  Viewer.prototype.adapt = function (ms) {
    this.frames++;
    this.ema = this.frames < 4 ? ms : this.ema * 0.9 + ms * 0.1;
    if (this.frames < 12) return;
    if (!this.low && this.ema > 17) { this.low = true; this.frames = 0; this.setCar({}); this.resize(); }
    else if (this.low && this.ema > 28 && this.auto) { this.auto = false; }
  };
  Viewer.prototype.resize = function () {
    const r = this.canvas.getBoundingClientRect();
    const dpr = Math.min(this.low ? 1.5 : 2, g.devicePixelRatio || 1);
    const w = Math.max(10, Math.round(r.width * dpr)), h = Math.max(10, Math.round(r.height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    this.dpr = dpr; this.dirty = true;
  };
  Viewer.prototype.setCar = function (opt) {
    this.opt = Object.assign({}, this.opt, opt || {});
    this.mesh = getMesh({ body: this.opt.body || 'sedan', color: this.opt.color || '#b9bdc3', style: this.opt.style, dims: this.opt.dims, flags: this.opt.flags }, this.low);
    this.dirty = true;
  };
  Viewer.prototype.render = function () {
    if (this.mesh) drawScene(this.ctx, this.canvas.width, this.canvas.height, this.mesh, this.yaw, this.pitch, this.dpr);
  };
  Viewer.prototype.destroy = function () {
    this.dead = true;
    if (this.ro) this.ro.disconnect();
    if (this.io) this.io.disconnect();
  };

  const snaps = {};
  AH.Car3D = {
    mount: function (canvas, opt) { return new Viewer(canvas, opt); },
    /** Статичный снимок авто (PNG data URL) для миниатюр. */
    snapshot: function (opt, w, h, yaw) {
      const d = opt.dims;
      const key = [opt.body, opt.color, opt.style && opt.style.grille, opt.style && opt.style.emblem, d ? [d.L, d.W, d.H, d.wb].join(',') : '', w, h, yaw].join('|');
      if (snaps[key]) return snaps[key];
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const mesh = getMesh({ body: opt.body || 'sedan', color: opt.color || '#b9bdc3', style: opt.style, dims: opt.dims, flags: opt.flags }, true);
      drawScene(c.getContext('2d'), w, h, mesh, yaw == null ? -0.62 : yaw, 0.2, 1);
      return (snaps[key] = c.toDataURL('image/png'));
    },
    /** Геометрия силуэта для чертежа: габариты, колёсная база, профиль крыши и днища. */
    profile: function (opt) {
      const spec = derive(SPECS[opt.body] || SPECS.sedan, opt.dims);
      if (!spec._top) buildTop(spec);
      const hmax = Math.max.apply(null, spec.P.map(function (p) { return p[1]; }));
      const pts = [];
      for (let i = 0; i <= 80; i++) {
        const s = i / 80;
        pts.push({ s: s, x: spec.L / 2 - s * spec.L, top: topAt(spec, s), bot: botAt(spec, s), belt: lerp(spec.belt[0], spec.belt[1], s), w: spec.W / 2 * widthAt(s) });
      }
      return {
        L: spec.L, W: spec.W, H: hmax, wb: (spec.ax[1] - spec.ax[0]) * spec.L, clear: spec.clear, wr: spec.wr,
        ax: spec.ax.map(function (a) { return spec.L / 2 - a * spec.L; }), pts: pts,
        glass: { ws: [spec.P[3][0], spec.P[4][0]], roof: [spec.P[4][0], spec.P[5][0]], bl: [spec.P[5][0], spec.P[6][0]] }
      };
    }
  };
})(window);
