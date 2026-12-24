// ==== BLOOM GARDEN: toy world + three map looks (night, paper, dots) ====
const BloomGarden = (() => {
  const GW = 160, GH = 90, NC = 6, N = GW * GH, MW = 1440, MH = 810, CELL = 9;
  const HW = 720, HH = 405, HS = HW / GW; // territory layer: half the map resolution
  const N8 = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
  const LIGHT_GAIN = 1.25, SHADE = 0.5, DEATH = 0.003, TAKE = 2.2;
  const NAMES = ['mossbyte', 'null_petal', 'rootkit', 'lambda_lily', 'git_sprout', 'fernkernel', 'async_ivy', 'heap_clover', 'segfault_sage', 'tidy_thyme', 'cache_cactus', 'regex_reed', 'byte_basil', 'mutex_mint'];
  const COLOUR_NAMES = ['Green', 'Blue', 'Purple', 'Red', 'Orange', 'Yellow', 'Light'];
  const GLYPHS = [
    'M10 3a7 7 0 1 0 0.001 0Z', 'M4 4h12v12H4Z', 'M10 3l8 14H2Z', 'M10 2l8 8-8 8-8-8Z',
    'M6 3h8l4 7-4 7H6l-4-7Z', 'M10 2l2.4 5.2 5.6.6-4.2 3.8 1.2 5.6L10 14.4 5 17.2l1.2-5.6L2 7.8l5.6-.6Z',
    'M10 6.5a3.5 3.5 0 1 0 0.001 0Z M10 1v2.5 M10 16.5V19 M1 10h2.5 M16.5 10H19 M3.6 3.6l1.8 1.8 M14.6 14.6l1.8 1.8 M3.6 16.4l1.8-1.8 M14.6 5.4l1.8-1.8',
  ];

  const LOOKS = {
    dark: {
      bg: '#14283f', fillDots: true, foodGlyphs: true,
      palette: ['#96c0fe', '#e58212', '#b6f8d6', '#bf7ee6', '#ffe939', '#86ab7a', '#f5b1b8', '#bdc83a'],
      muted: '#61788f', bot: '#71808f',
      wheel: ['#88f1a9', '#3cbbf9', '#806fcd', '#f07e8a', '#bd6710', '#cbb80f', '#f6f1c9'],
      fillA: 0.12, edgeA: 0.95, foodMode: null,
      labelBg: 'rgba(9,20,34,0.88)', labelText: '#f2f7f4', labelFont: '700 15px "Atkinson Hyperlegible Next", system-ui, sans-serif',
      ring: '#ffffff', glow: true,
    },
    light: {
      bg: '#f4efe3', fillDots: true, foodGlyphs: true,
      palette: ['#0f3bb7', '#f87f02', '#03b4e9', '#870168', '#695016', '#737ef9', '#ad6d42', '#7c6495'],
      muted: '#bdb6a4', bot: '#cbc6b8',
      wheel: ['#447b19', '#0e4391', '#953cd1', '#82182e', '#e57f4f', '#d0c047', '#b59a3c'],
      fillA: 0.14, edgeA: 0.42, ink: [44, 56, 46, 0.85], foodMode: null,
      labelBg: 'rgba(252,250,244,0.95)', labelText: '#1f2a23', labelFont: '700 15px "Atkinson Hyperlegible Next", system-ui, sans-serif',
      ring: '#2c382e',
    },
    dark2: {
      bg: '#14283f', foodGlyphs: true, foodOnGround: true, glow: true,
      palette: ['#96c0fe', '#e58212', '#b6f8d6', '#bf7ee6', '#ffe939', '#86ab7a', '#f5b1b8', '#bdc83a'],
      muted: '#61788f', bot: '#71808f',
      wheel: ['#88f1a9', '#3cbbf9', '#806fcd', '#f07e8a', '#bd6710', '#cbb80f', '#f6f1c9'],
      fillA: 0.3, edgeA: 0.95, foodMode: null,
      labelBg: 'rgba(9,20,34,0.88)', labelText: '#f2f7f4', labelFont: '16px "Young Serif", Georgia, serif',
      ring: '#ffffff',
    },
    light2: {
      bg: '#f4efe3', foodGlyphs: true, foodOnGround: true,
      palette: ['#0f3bb7', '#f87f02', '#03b4e9', '#870168', '#695016', '#737ef9', '#ad6d42', '#7c6495'],
      muted: '#bdb6a4', bot: '#cbc6b8',
      wheel: ['#447b19', '#0e4391', '#953cd1', '#82182e', '#e57f4f', '#d0c047', '#b59a3c'],
      fillA: 0.36, edgeA: 0.62, ink: [44, 56, 46, 0.85], foodMode: null,
      labelBg: 'rgba(252,250,244,0.95)', labelText: '#1f2a23', labelFont: '16px "Young Serif", Georgia, serif',
      ring: '#2c382e',
    },
    dark3: {
      bg: '#14283f', foodGlyphs: true, foodOnGround: true, glow: true, glowA: 0.7, innerGlow: true, foodGlow: true, additive: true,
      avoidVents: true, ventDisc: 0.62, ventGlow: true,
      palette: ['#96c0fe', '#e58212', '#b6f8d6', '#bf7ee6', '#ffe939', '#86ab7a', '#f5b1b8', '#bdc83a'],
      muted: '#61788f', bot: '#71808f',
      wheel: ['#88f1a9', '#3cbbf9', '#806fcd', '#f07e8a', '#bd6710', '#cbb80f', '#f6f1c9'],
      fillA: 0.3, edgeA: 0.95, foodMode: 'lighter', foodA: 0.34, foodUnder: 0.08,
      labelBg: 'rgba(9,20,34,0.88)', labelText: '#f2f7f4', labelFont: '16px "Young Serif", Georgia, serif',
      ring: '#dfe9f3',
    },
    dark4: {
      bg: '#14283f', foodGlyphs: true, foodOnGround: true, glow: true, glowA: 0.7, innerGlow: true, foodGlow: true, additive: true,
      avoidVents: true, ventDisc: 0.62, ventGlow: true,
      palette: ['#96c0fe', '#e58212', '#b6f8d6', '#bf7ee6', '#ffe939', '#86ab7a', '#f5b1b8', '#bdc83a'],
      muted: '#61788f', bot: '#71808f',
      wheel: ['#88f1a9', '#3cbbf9', '#806fcd', '#f07e8a', '#bd6710', '#cbb80f', '#f6f1c9'],
      fillA: 0.3, edgeA: 0.95, foodMode: 'lighter', foodA: 0.34, foodUnder: 0.08,
      labelBg: 'rgba(9,20,34,0.9)', labelEdge: 'rgba(223,233,243,0.6)', labelText: '#f2f7f4', labelFont: '16px "Young Serif", Georgia, serif',
      ring: '#dfe9f3',
    },
    light3: {
      bg: '#f4efe3', foodGlyphs: true, foodOnGround: true, avoidVents: true, ventDisc: 0.7,
      palette: ['#0f3bb7', '#f87f02', '#03b4e9', '#870168', '#695016', '#737ef9', '#ad6d42', '#7c6495'],
      muted: '#bdb6a4', bot: '#cbc6b8',
      wheel: ['#447b19', '#0e4391', '#953cd1', '#82182e', '#e57f4f', '#d0c047', '#b59a3c'],
      fillA: 0.36, edgeA: 0.62, ink: [44, 56, 46, 0.85], foodMode: null,
      labelBg: 'rgba(252,250,244,0.95)', labelText: '#1f2a23', labelFont: '16px "Young Serif", Georgia, serif',
      ring: '#2c382e',
    },
    light4: {
      bg: '#f4efe3', foodGlyphs: true, foodOnGround: true, avoidVents: true, ventDisc: 0.7,
      palette: ['#0f3bb7', '#f87f02', '#03b4e9', '#870168', '#695016', '#737ef9', '#ad6d42', '#7c6495'],
      muted: '#bdb6a4', bot: '#cbc6b8',
      wheel: ['#447b19', '#0e4391', '#953cd1', '#82182e', '#e57f4f', '#d0c047', '#b59a3c'],
      fillA: 0.36, edgeA: 0.62, ink: [44, 56, 46, 0.85], foodMode: null,
      labelBg: '#ffffff', labelEdge: 'rgba(31,42,35,0.8)', labelShadow: 'rgba(31,42,35,0.28)', labelText: '#1f2a23', labelFont: '16px "Young Serif", Georgia, serif',
      ring: '#2c382e',
    },
    night: {
      bg: '#14283f',
      palette: ['#7cf2a8', '#5fe3e0', '#7ab8ff', '#b79cff', '#ff8fc8', '#ff8a6b', '#ffc96b', '#c8f56a', '#ff6f8f', '#4fd1a5', '#8e9dff', '#ffb38a'],
      muted: '#6f86a0', bot: '#7f8c9a',
      wheel: ['#6dff8a', '#4db5ff', '#c08cff', '#ff5c78', '#ffa04d', '#ffe066', '#f6f1c9'],
      fillA: 0.3, edgeA: 0.95, foodMode: 'lighter', foodA: 0.8, foodUnder: 0.2,
      labelBg: 'rgba(9,20,34,0.84)', labelText: '#f2f7f4', labelFont: '600 15px "Space Grotesk", system-ui, sans-serif',
      ring: '#ffffff',
    },
    paper: {
      bg: '#f4efe3',
      palette: ['#5aa05a', '#3a9a95', '#4a8fd0', '#7d6bc9', '#d0608f', '#e0664a', '#d9a23a', '#9aa83a', '#a0508a', '#6f8f3f', '#ea8a6a', '#5f7fb0'],
      muted: '#b9b2a0', bot: '#aaa697',
      wheel: ['#7fc46a', '#6fa8e0', '#a58ad8', '#e8737f', '#f0a060', '#e8c950', '#d8c27a'],
      fillA: 0.4, edgeA: 0.68, ink: [44, 56, 46, 0.85], foodMode: 'multiply', foodA: 0.85, foodUnder: 0.15,
      labelBg: 'rgba(250,247,238,0.92)', labelText: '#24302a', labelFont: 'italic 600 17px Fraunces, Georgia, serif',
      ring: '#2c382e',
    },
    dots: {
      bg: '#f3f5f0',
      palette: ['#2fa36b', '#1e9bb0', '#3c7ae0', '#7a5ae0', '#d6458a', '#ef5d47', '#e89a1c', '#7fb52a', '#b9472f', '#3c4f9f', '#e0709a', '#2f8f8f'],
      muted: '#c3cbc3', bot: '#d3d8d3',
      wheel: ['#8fd282', '#93c2f2', '#bfaaf0', '#f29aa2', '#f6b984', '#ecd477', '#e6dcae'],
      fillA: 0.12, edgeA: 0.3, emptyDot: '#d4dad1',
      labelBg: 'rgba(255,255,255,0.94)', labelText: '#1d2620', labelFont: '600 15px "DM Sans", system-ui, sans-serif',
      ring: '#1d2620',
    },
  };

  // ---------- small helpers ----------
  function mulberry(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(x, y) {
    let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vnoise(x, y, s) {
    const gx = Math.floor(x / s), gy = Math.floor(y / s), fx = x / s - gx, fy = y / s - gy;
    const a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function tint(hex, t) { const [r, g, b] = rgb(hex); const m = (v) => Math.round(v + (255 - v) * t); return `rgb(${m(r)},${m(g)},${m(b)})`; }
  function rgba(hex, a) { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; }

  // ---------- toy world (a rough stand-in for the server) ----------
  function plant(w, k, x, y) {
    for (let tries = 0; tries < 60; tries++) {
      const cx = x != null ? x + Math.floor(w.rnd() * 9) - 4 : Math.floor(w.rnd() * GW);
      const cy = y != null ? y + Math.floor(w.rnd() * 9) - 4 : Math.floor(w.rnd() * GH);
      if (cx < 1 || cy < 1 || cx >= GW - 1 || cy >= GH - 1 || w.sp[cy * GW + cx] >= 0) continue;
      for (const [dx, dy] of [[0, 0], ...N8]) {
        const j = (cy + dy) * GW + cx + dx;
        if (w.sp[j] < 0) { w.sp[j] = k; w.en[j] = 14; w.age[j] = 0; }
      }
      w.events.push({ cell: cy * GW + cx, k, kind: 'plant' });
      return;
    }
  }
  function makeWorld(seed) {
    const rnd = mulberry(seed);
    const w = {
      rnd, t: 0, sp: new Int16Array(N).fill(-1), en: new Float32Array(N), age: new Uint16Array(N),
      res: Array.from({ length: NC }, () => new Float32Array(N)), tmp: new Float32Array(N),
      species: [], vents: [], counts: new Int32Array(20), events: [],
    };
    NAMES.forEach((name, k) => w.species.push({
      name, colorIdx: k % 12, bot: false, diet: k % 5 === 0 ? 6 : Math.floor(rnd() * NC),
      vig: 1 + rnd(), life: 90 + Math.floor(rnd() * 200), app: 1 + Math.floor(rnd() * 4), fert: 7 + rnd() * 8,
    }));
    for (let c = 0; c < NC; c++) w.species.push({ name: 'bot', colorIdx: 0, bot: true, diet: c, vig: 1 + rnd() * 0.5, life: 110 + Math.floor(rnd() * 120), app: 2, fert: 10 });
    for (let c = 0; c < NC; c++) {
      w.vents.push({ x: 12 + Math.floor(((c % 3) + rnd() * 0.6) * (GW - 24) / 3), y: 14 + Math.floor((Math.floor(c / 3) + rnd() * 0.5) * (GH - 28) / 2), c });
    }
    w.species.forEach((s, k) => {
      const v = s.diet < NC ? w.vents[s.diet] : null;
      for (let m = 0; m < (s.bot ? 1 : 3); m++) plant(w, k, v && m === 0 ? v.x : null, v && m === 0 ? v.y : null);
    });
    for (let i = 0; i < 900; i++) step(w);
    w.events.length = 0;
    return w;
  }
  function step(w) {
    const rnd = w.rnd, ns = w.species.length, counts = new Int32Array(ns);
    const start = Math.floor(rnd() * N), stride = 7919;
    for (let q = 0; q < N; q++) {
      const i = (start + q * stride) % N, k = w.sp[i];
      if (k < 0) continue;
      const s = w.species[k];
      let gain, crowd = 0;
      const cx0 = i % GW, cy0 = (i / GW) | 0;
      for (const [dx, dy] of N8) { const x = cx0 + dx, y = cy0 + dy; if (x >= 0 && y >= 0 && x < GW && y < GH && w.sp[y * GW + x] >= 0) crowd++; }
      if (s.diet === 6) { gain = LIGHT_GAIN; w.res[0][i] += 0.5; }
      else { const r = w.res[s.diet], e = Math.min(s.app, r[i]); r[i] -= e; gain = e * 2.4; w.res[(s.diet + 1) % NC][i] += e * 0.9; }
      w.en[i] += gain - (crowd >= 7 ? SHADE : 0) - (0.55 + 0.08 * s.app + 0.12 * s.vig);
      w.age[i]++;
      if (w.en[i] <= 0 || w.age[i] > s.life || rnd() < DEATH) { w.sp[i] = -1; w.res[s.diet === 6 ? 0 : (s.diet + 1) % NC][i] += 1.5; continue; }
      counts[k]++;
      if (w.en[i] > s.fert) {
        const d = N8[Math.floor(rnd() * 8)], x = cx0 + d[0], y = cy0 + d[1];
        if (x < 0 || y < 0 || x >= GW || y >= GH) continue;
        const j = y * GW + x, o = w.sp[j];
        if (o < 0) { w.sp[j] = k; w.en[i] *= 0.5; w.en[j] = w.en[i]; w.age[j] = 0; }
        else if (o !== k) {
          if (w.en[i] * s.vig > w.en[j] * w.species[o].vig * TAKE) {
            w.sp[j] = k; w.en[i] *= 0.5; w.en[j] = w.en[i]; w.age[j] = 0;
            if (w.events.length < 200) w.events.push({ cell: j, k, kind: 'take' });
          } else w.en[i] -= 1;
        }
      }
    }
    for (const v of w.vents) w.res[v.c][v.y * GW + v.x] += 220;
    for (let c = 0; c < NC; c++) {
      const r = w.res[c], t = w.tmp;
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        const i = y * GW + x;
        const sum = (x > 0 ? r[i - 1] : r[i]) + (x < GW - 1 ? r[i + 1] : r[i]) + (y > 0 ? r[i - GW] : r[i]) + (y < GH - 1 ? r[i + GW] : r[i]);
        t[i] = Math.min(160, (r[i] * 0.6 + sum * 0.1) * 0.985);
      }
      w.res[c] = t; w.tmp = r;
    }
    w.t++;
    if (w.t % 15 === 0) for (let k = 0; k < ns; k++) if (counts[k] === 0) { const s = w.species[k]; const v = s.bot ? w.vents[s.diet] : null; plant(w, k, v ? v.x : null, v ? v.y : null); }
    w.counts = counts;
  }

  // ---------- territory kernel: smooth regions instead of cells ----------
  const KR = 1.75;
  const AX = new Int16Array(HW), AY = new Int16Array(HH), KW = new Float32Array(81 * 16);
  for (let x = 0; x < HW; x++) AX[x] = Math.floor((x + 0.5) / HS - 0.5);
  for (let y = 0; y < HH; y++) AY[y] = Math.floor((y + 0.5) / HS - 0.5);
  for (let ym = 0; ym < 9; ym++) for (let xm = 0; xm < 9; xm++) {
    const cx = (xm + 0.5) / HS - 0.5, cy = (ym + 0.5) / HS - 0.5, ix = Math.floor(cx), iy = Math.floor(cy);
    for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) {
      const d = Math.hypot(ix - 1 + a - cx, iy - 1 + b - cy);
      const v = Math.max(0, 1 - d / KR);
      KW[(ym * 9 + xm) * 16 + b * 4 + a] = v * v;
    }
  }

  function createRenderer(canvas, lookName, opts) {
    const L = LOOKS[lookName] || LOOKS.night;
    const reduce = () => opts.reducedMotion && opts.reducedMotion();
    const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
    canvas.width = MW * dpr; canvas.height = MH * dpr;
    const ctx = canvas.getContext('2d');
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const S = mk(MW * dpr, MH * dpr), sctx = S.getContext('2d'); let FL = null;
    const T = mk(HW, HH), tctx = T.getContext('2d'), timg = tctx.createImageData(HW, HH);
    const G = mk(HW / 4, Math.round(HH / 4)), gctx = G.getContext('2d');
    const F = mk(GW, GH), fctx = F.getContext('2d'), fimg = fctx.createImageData(GW, GH);
    const hasFilter = 'filter' in sctx;
    const nz = new Float32Array(HW * HH);
    if (lookName === 'paper') for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) nz[y * HW + x] = vnoise(x, y, 7) * 0.7 + vnoise(x, y, 2.5) * 0.3;
    let grain = null;
    if (lookName === 'paper') {
      grain = mk(512, 512); const g = grain.getContext('2d'), gi = g.createImageData(512, 512);
      for (let p = 0; p < 512 * 512; p++) { const v = hash(p % 512, (p / 512) | 0); gi.data[p * 4] = 90; gi.data[p * 4 + 1] = 80; gi.data[p * 4 + 2] = 60; gi.data[p * 4 + 3] = v < 0.5 ? v * 34 : 0; }
      g.putImageData(gi, 0, 0);
    }
    const glyphs = GLYPHS.map((d) => new Path2D(d));
    const wheelRgb = L.wheel.map(rgb);
    let w = null, colors = [], vivid = new Set(), slots = new Map(), labels = [], anims = [], niche = null, stats = null;

    function rank() {
      const order = w.species.map((s, k) => k).filter((k) => !w.species[k].bot).sort((a, b) => w.counts[b] - w.counts[a]);
      vivid = new Set(order.slice(0, 8));
      for (const [k] of slots) if (!vivid.has(k)) slots.delete(k);
      for (const k of vivid) if (!slots.has(k)) { const used = new Set(slots.values()); let f = 0; while (used.has(f)) f++; slots.set(k, f); }
      colors = w.species.map((s, k) => (s.bot ? L.bot : vivid.has(k) ? L.palette[slots.get(k) % L.palette.length] : L.muted));
      stats = {
        rows: order.slice(0, 5).map((k, i) => {
          const s = w.species[k];
          return { rank: i + 1, name: s.name, color: colors[k], diet: COLOUR_NAMES[s.diet], glyph: GLYPHS[s.diet], dietColor: L.wheel[s.diet], share: (w.counts[k] / N * 100).toFixed(1) + '%' };
        }),
      };
    }
    function ventBox(v) { const x = v.x * CELL + 4.5, y = v.y * CELL + 4.5; return { x: x - 22, y: y - 22, w: 44, h: 44 }; }
    function findLabels() {
      const seen = new Int8Array(N), out = [], queue = new Int32Array(N);
      const boxes = niche ? [niche.box, { x: niche.x - 34, y: niche.y - 34, w: 68, h: 68 }] : [];
      if (L.avoidVents) for (const v of w.vents) boxes.push(ventBox(v));
      const comps = [];
      for (const k of vivid) {
        seen.fill(0); let best = null;
        for (let i = 0; i < N; i++) {
          if (w.sp[i] !== k || seen[i]) continue;
          let h = 0, t = 0, sx = 0, sy = 0; queue[t++] = i; seen[i] = 1;
          while (h < t) {
            const c = queue[h++], x = c % GW, y = (c / GW) | 0; sx += x; sy += y;
            if (x > 0 && w.sp[c - 1] === k && !seen[c - 1]) { seen[c - 1] = 1; queue[t++] = c - 1; }
            if (x < GW - 1 && w.sp[c + 1] === k && !seen[c + 1]) { seen[c + 1] = 1; queue[t++] = c + 1; }
            if (y > 0 && w.sp[c - GW] === k && !seen[c - GW]) { seen[c - GW] = 1; queue[t++] = c - GW; }
            if (y < GH - 1 && w.sp[c + GW] === k && !seen[c + GW]) { seen[c + GW] = 1; queue[t++] = c + GW; }
          }
          if (!best || t > best.n) {
            const mx = sx / t, my = sy / t; let bc = i, bd = 1e9;
            for (let q = 0; q < t; q++) { const c = queue[q], d = (c % GW - mx) ** 2 + (((c / GW) | 0) - my) ** 2; if (d < bd) { bd = d; bc = c; } }
            best = { n: t, cell: bc };
          }
        }
        if (best && best.n >= 25) comps.push({ k, ...best });
      }
      comps.sort((a, b) => b.n - a.n);
      sctx.font = L.labelFont;
      for (const c of comps) {
        const name = w.species[c.k].name, tw = sctx.measureText(name).width + 34, th = 28;
        let x = (c.cell % GW) * CELL + CELL / 2 - tw / 2, y = ((c.cell / GW) | 0) * CELL + CELL / 2 - th / 2;
        const hit = (x, y) => boxes.some((b) => x < b.x + b.w + 8 && x + tw + 8 > b.x && y < b.y + b.h + 6 && y + th + 6 > b.y);
        const tries = L.avoidVents ? [[0, 0], [0, -40], [0, 40], [-tw / 2 - 30, 0], [tw / 2 + 30, 0], [0, -76], [0, 76]] : [[0, 0]];
        let ok = false;
        for (const [dx, dy] of tries) {
          const nx = Math.max(6, Math.min(MW - tw - 6, x + dx)), ny = Math.max(6, Math.min(MH - th - 6, y + dy));
          if (!hit(nx, ny)) { x = nx; y = ny; ok = true; break; }
        }
        if (!ok) continue;
        boxes.push({ x, y, w: tw, h: th }); out.push({ x, y, w: tw, h: th, name, color: colors[c.k] });
      }
      labels = out;
    }
    function findNiche() {
      const tot = new Float64Array(NC), eaters = new Float64Array(NC);
      for (let i = 0; i < N; i++) if (w.sp[i] < 0) for (let c = 0; c < NC; c++) tot[c] += w.res[c][i];
      w.species.forEach((s, k) => { if (s.diet < NC) eaters[s.diet] += w.counts[k]; });
      let bc = 0, bs = -1;
      for (let c = 0; c < NC; c++) { const sc = tot[c] / (1 + eaters[c] * 0.2); if (sc > bs) { bs = sc; bc = c; } }
      let cell = 0, bv = -1;
      for (let i = 0; i < N; i++) if (w.sp[i] < 0 && w.res[bc][i] > bv) { bv = w.res[bc][i]; cell = i; }
      const x = cell % GW, y = (cell / GW) | 0;
      const ns = y < GH / 3 ? 'north' : y > (2 * GH) / 3 ? 'south' : '';
      const ew = x < GW / 3 ? 'west' : x > (2 * GW) / 3 ? 'east' : '';
      const where = ns && ew ? `${ns}-${ew}` : ns || ew || 'centre';
      niche = { c: bc, x: x * CELL + CELL / 2, y: y * CELL + CELL / 2 };
      sctx.font = L.labelFont;
      const txt = 'Niche: ' + COLOUR_NAMES[bc].toLowerCase(), tw = sctx.measureText(txt).width + 34, r = 30;
      let lx = Math.max(6, Math.min(MW - tw - 6, niche.x - tw / 2)), ly = niche.y - r - 34 < 6 ? niche.y + r + 6 : niche.y - r - 34;
      if (L.avoidVents) {
        const vb = w.vents.map(ventBox), cl = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
        const cand = [[niche.x - tw / 2, niche.y - r - 34], [niche.x - tw / 2, niche.y + r + 6], [niche.x + r + 8, niche.y - 14], [niche.x - r - 8 - tw, niche.y - 14]]
          .map(([a, b]) => [cl(a, 6, MW - tw - 6), cl(b, 6, MH - 34)]);
        const free = cand.find(([a, b]) => !vb.some((q) => a < q.x + q.w && a + tw > q.x && b < q.y + q.h && b + 28 > q.y));
        if (free) [lx, ly] = free;
      }
      niche.box = { x: lx, y: ly, w: tw, h: 28, txt };
      stats.niche = { text: `${COLOUR_NAMES[bc]} is piling up in the ${where}. ${eaters[bc] < 40 ? 'Nobody eats it yet.' : 'Few species eat it.'}`, color: L.wheel[bc], glyph: GLYPHS[bc], name: COLOUR_NAMES[bc] };
    }

    const LG = new Int16Array(N), LG2 = new Int16Array(N);
    function labelGrid() {
      for (let i = 0; i < N; i++) { const k = w.sp[i]; LG[i] = k < 0 ? -1 : w.species[k].bot ? -3 : vivid.has(k) ? k : -2; }
      const ll = new Int16Array(9), cc = new Int8Array(9);
      for (let pass = 0; pass < 2; pass++) {
        for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
          let n = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= GW || yy >= GH) continue;
            const l = LG[yy * GW + xx]; let m = 0; while (m < n && ll[m] !== l) m++;
            if (m === n) { ll[n] = l; cc[n] = 0; n++; } cc[m]++;
          }
          const own = LG[y * GW + x]; let best = own, bc = 0;
          for (let m = 0; m < n; m++) if (ll[m] === own) bc = cc[m];
          for (let m = 0; m < n; m++) if (cc[m] > bc) { bc = cc[m]; best = ll[m]; }
          LG2[y * GW + x] = best;
        }
        LG.set(LG2);
      }
    }
    function territories() {
      labelGrid();
      const d = timg.data, lab = new Int16Array(16), wt = new Float32Array(16);
      const colOf = (l) => rgb(l === -2 ? L.muted : l === -3 ? L.bot : colors[l]);
      const col = new Map();
      const fill = L.fillA, edge = L.edgeA, ink = L.ink;
      for (let y = 0; y < HH; y++) {
        const iy = AY[y], ym = y % 9;
        for (let x = 0; x < HW; x++) {
          const ix = AX[x], base = (ym * 9 + (x % 9)) * 16;
          let n = 0, tot = 0;
          for (let b = 0; b < 4; b++) {
            const cy = Math.min(GH - 1, Math.max(0, iy - 1 + b)) * GW;
            for (let a = 0; a < 4; a++) {
              const kw = KW[base + b * 4 + a]; if (kw === 0) continue;
              const l = LG[cy + Math.min(GW - 1, Math.max(0, ix - 1 + a))];
              tot += kw; let m = 0; while (m < n && lab[m] !== l) m++;
              if (m === n) { lab[n] = l; wt[n] = 0; n++; }
              wt[m] += kw;
            }
          }
          let bl = -1, bw = -1; for (let m = 0; m < n; m++) if (wt[m] > bw) { bw = wt[m]; bl = lab[m]; }
          const p = (y * HW + x) * 4;
          if (bl < 0) { d[p + 3] = 0; continue; }
          let s = bw / tot;
          if (ink) s += (nz[y * HW + x] - 0.5) * 0.14;
          let c = col.get(bl); if (!c) { c = colOf(bl); col.set(bl, c); }
          if (ink && s < 0.515) { d[p] = ink[0]; d[p + 1] = ink[1]; d[p + 2] = ink[2]; d[p + 3] = ink[3] * 255; continue; }
          d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2];
          const soft = Math.min(1, 0.35 + (s - 0.5) * 11) * (L.fillDots && bl < 0 && s >= 0.6 ? 2.4 : 1);
          d[p + 3] = 255 * soft * (s < (ink ? 0.7 : 0.6) ? edge : fill + (lookName === 'night' || L.innerGlow ? (1 - s) * 0.25 : 0));
        }
      }
      tctx.putImageData(timg, 0, 0);
    }
    function food() {
      const d = fimg.data;
      for (let i = 0; i < N; i++) {
        let rm = 0, rc = 0;
        for (let c = 0; c < NC; c++) { const v = w.res[c][i]; if (v > rm) { rm = v; rc = c; } }
        const a = Math.pow(Math.min(1, Math.max(0, (rm - 1) / 28)), 0.7) * (w.sp[i] < 0 ? 1 : L.foodUnder);
        const c = wheelRgb[rc], p = i * 4;
        d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = a * 255;
      }
      fctx.putImageData(fimg, 0, 0);
    }
    function glyph(c, k, x, y, size, fill, stroke, lw) {
      c.save(); c.translate(x - size / 2, y - size / 2); c.scale(size / 20, size / 20);
      c.fillStyle = fill; c.fill(glyphs[k]);
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = (lw || 1.5) * 20 / size; c.lineJoin = 'round'; c.stroke(glyphs[k]); }
      c.restore();
    }
    function compose() {
      const c = sctx;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      c.fillStyle = L.bg; c.fillRect(0, 0, MW, MH);
      if (grain) { c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, MW, MH); }
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      if (L.foodMode) {
        food();
        c.globalCompositeOperation = L.foodMode; c.globalAlpha = L.foodA;
        if (hasFilter) c.filter = 'blur(7px)';
        c.drawImage(F, 0, 0, MW, MH);
        if (hasFilter) c.filter = 'none';
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      }
      territories();
      c.drawImage(T, 0, 0, MW, MH);
      if (lookName === 'night' || L.glow) {
        gctx.clearRect(0, 0, G.width, G.height); gctx.imageSmoothingQuality = 'high';
        gctx.drawImage(T, 0, 0, G.width, G.height);
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = L.glowA || 0.5;
        if (hasFilter) c.filter = 'blur(6px)';
        c.drawImage(G, 0, 0, MW, MH);
        if (hasFilter) c.filter = 'none';
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      }
      if (lookName === 'dots') drawDots(c);
      if (L.fillDots) drawColonyDots(c);
      if (L.foodGlyphs && L.foodGlow) {
        FL = FL || mk(MW * dpr, MH * dpr); const f = FL.getContext('2d');
        f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, FL.width, FL.height); f.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawFoodGlyphs(f);
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.85;
        if (hasFilter) c.filter = `blur(${5 * dpr}px)`;
        c.drawImage(FL, 0, 0); c.filter = 'none'; c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
        c.drawImage(FL, 0, 0); c.restore();
      } else if (L.foodGlyphs) drawFoodGlyphs(c);
      if (lookName === 'paper') drawSprigs(c);
      drawVents(c);
      drawLabels(c);
    }
    function drawDots(c) {
      const groups = new Map();
      const add = (color, x, y, r) => { let p = groups.get(color); if (!p) { p = new Path2D(); groups.set(color, p); } p.moveTo(x + r, y); p.arc(x, y, r, 0, Math.PI * 2); };
      for (let i = 0; i < N; i++) {
        const x = (i % GW) * CELL + CELL / 2, y = ((i / GW) | 0) * CELL + CELL / 2, k = w.sp[i];
        if (k >= 0) { const minor = w.species[k].bot || !vivid.has(k); add(colors[k], x, y, (minor ? 0.75 : 1) * (1.6 + 2.3 * Math.min(1, w.en[i] / 14))); continue; }
        let rm = 0, rc = 0; for (let q = 0; q < NC; q++) { const v = w.res[q][i]; if (v > rm) { rm = v; rc = q; } }
        if (rm > 2.5) add(L.wheel[rc], x, y, 1.1 + 2.6 * Math.min(1, (rm - 2.5) / 30));
        else add(L.emptyDot, x, y, 0.9);
      }
      for (const [color, p] of groups) { c.fillStyle = color; c.fill(p); }
    }
    function drawColonyDots(c) {
      const groups = new Map();
      for (let i = 0; i < N; i++) {
        const k = w.sp[i]; if (k < 0) continue;
        const x = (i % GW) * CELL + CELL / 2, y = ((i / GW) | 0) * CELL + CELL / 2;
        if (w.species[k].bot || !vivid.has(k)) continue;
        const r = 1.3 + 2.2 * Math.min(1, w.en[i] / 14);
        let p = groups.get(colors[k]); if (!p) { p = new Path2D(); groups.set(colors[k], p); }
        p.moveTo(x + r, y); p.arc(x, y, r, 0, Math.PI * 2);
      }
      for (const [color, p] of groups) { c.fillStyle = color; c.fill(p); }
    }
    function drawFoodGlyphs(c) {
      const dark = !L.ink;
      for (let by = 0; by < GH / 2; by++) for (let bx = 0; bx < GW / 2; bx++) {
        let empty = 0; const tot = new Float32Array(NC);
        for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
          const i = (by * 2 + dy) * GW + bx * 2 + dx;
          if (L.foodOnGround ? LG[i] === -1 : w.sp[i] < 0) empty++;
          for (let q = 0; q < NC; q++) tot[q] += w.res[q][i] / 4;
        }
        if (empty < 3) continue;
        let rc = 0; for (let q = 1; q < NC; q++) if (tot[q] > tot[rc]) rc = q;
        const a = tot[rc]; if (a < 5) continue;
        const size = 7 + 8 * Math.min(1, (a - 5) / 40);
        const x = bx * 18 + 9 + (hash(bx, by) - 0.5) * 5, y = by * 18 + 9 + (hash(by + 3, bx) - 0.5) * 5;
        glyph(c, rc, x, y, size, L.wheel[rc], dark ? null : 'rgba(31,42,35,0.7)', 0.8);
      }
    }
    function drawSprigs(c) {
      c.lineCap = 'round';
      for (let gy = 0; gy < GH; gy += 5) for (let gx = 0; gx < GW; gx += 6) {
        const x = gx + Math.floor(hash(gx, gy) * 5), y = gy + Math.floor(hash(gy, gx + 7) * 4);
        if (x >= GW || y >= GH) continue;
        const k = w.sp[y * GW + x];
        if (k < 0 || !vivid.has(k)) continue;
        let same = 0; for (const [dx, dy] of N8) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < GW && yy < GH && w.sp[yy * GW + xx] === k) same++; }
        if (same < 7) continue;
        const px = x * CELL + 4.5, py = y * CELL + 4.5, lean = (hash(x, y) - 0.5) * 6;
        c.strokeStyle = 'rgba(44,56,46,0.75)'; c.lineWidth = 1.3;
        c.beginPath(); c.moveTo(px, py + 7); c.quadraticCurveTo(px + lean, py, px + lean * 0.6, py - 7); c.stroke();
        c.fillStyle = rgba(colors[k], 0.9);
        for (const sgn of [-1, 1]) {
          c.beginPath(); c.ellipse(px + lean * 0.4 + sgn * 3.2, py - 1 + sgn, 3.4, 1.6, sgn * 0.6, 0, Math.PI * 2); c.fill();
          c.stroke();
        }
      }
    }
    function drawVents(c) {
      for (const v of w.vents) {
        const x = v.x * CELL + 4.5, y = v.y * CELL + 4.5, col = L.wheel[v.c];
        if (lookName === 'night') {
          const g = c.createRadialGradient(x, y, 0, x, y, 34);
          g.addColorStop(0, rgba(col, 0.75)); g.addColorStop(1, rgba(col, 0));
          c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.arc(x, y, 34, 0, Math.PI * 2); c.fill();
          c.globalCompositeOperation = 'source-over';
          glyph(c, v.c, x, y, 22, col, '#ffffff', 1.6);
        } else if (lookName === 'paper') {
          c.strokeStyle = 'rgba(44,56,46,0.55)'; c.lineWidth = 1.2;
          for (const r of [13, 19]) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke(); }
          glyph(c, v.c, x, y, 20, col, '#2c382e', 1.4);
        } else {
          if (L.ventGlow) {
            const g = c.createRadialGradient(x, y, 0, x, y, 58);
            g.addColorStop(0, rgba(col, 0.8)); g.addColorStop(0.4, rgba(col, 0.3)); g.addColorStop(1, rgba(col, 0));
            c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.beginPath(); c.arc(x, y, 58, 0, Math.PI * 2); c.fill();
            c.globalCompositeOperation = 'source-over';
          }
          c.fillStyle = L.ventDisc ? tint(col, L.ventDisc) : '#ffffff'; c.beginPath(); c.arc(x, y, 15, 0, Math.PI * 2); c.fill();
          c.strokeStyle = col; c.lineWidth = 3; c.stroke();
          glyph(c, v.c, x, y, 18, col, '#1d2620', 1.2);
        }
      }
    }
    function pill(c, x, y, w, h) {
      c.beginPath(); c.roundRect(x, y, w, h, h / 2);
      if (L.labelShadow) { c.save(); c.shadowColor = L.labelShadow; c.shadowBlur = 6; c.shadowOffsetY = 1.5; }
      c.fillStyle = L.labelBg; c.fill();
      if (L.labelShadow) c.restore();
      if (L.labelEdge) { c.strokeStyle = L.labelEdge; c.lineWidth = 1.5; c.stroke(); }
      else if (lookName !== 'night') { c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 1; c.stroke(); }
    }
    function drawLabels(c) {
      c.font = L.labelFont; c.textBaseline = 'middle';
      for (const l of labels) {
        pill(c, l.x, l.y, l.w, l.h);
        c.fillStyle = l.color; c.beginPath(); c.arc(l.x + 14, l.y + l.h / 2, 5.5, 0, Math.PI * 2); c.fill();
        c.fillStyle = L.labelText; c.fillText(l.name, l.x + 25, l.y + l.h / 2 + 1);
      }
    }
    function overlays(now) {
      const c = ctx, still = reduce();
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.drawImage(S, 0, 0, MW, MH);
      c.globalCompositeOperation = lookName === 'night' || L.additive ? 'lighter' : 'source-over';
      // vents breathe
      if (!still) w.vents.forEach((v, i) => {
        const p = (now / 2600 + i / 6) % 1, x = v.x * CELL + 4.5, y = v.y * CELL + 4.5;
        c.strokeStyle = rgba(L.wheel[v.c], 0.7 * (1 - p)); c.lineWidth = 2;
        c.beginPath(); c.arc(x, y, 16 + p * 26, 0, Math.PI * 2); c.stroke();
      });
      // takeovers flash, new plantings ripple
      anims = anims.filter((a) => now - a.t0 < a.dur);
      if (!still) for (const a of anims) {
        const p = Math.max(0, Math.min(1, (now - a.t0) / a.dur)), x = (a.cell % GW) * CELL + 4.5, y = ((a.cell / GW) | 0) * CELL + 4.5;
        const big = a.kind === 'plant';
        c.strokeStyle = rgba(a.color, (big ? 0.9 : 0.8) * (1 - p)); c.lineWidth = big ? 3 : 2;
        c.beginPath(); c.arc(x, y, big ? 6 + p * 48 : 2 + p * 14, 0, Math.PI * 2); c.stroke();
      }
      c.globalCompositeOperation = 'source-over';
      // niche of the moment
      if (niche) {
        const r = 30 + (still ? 0 : Math.sin(now / 500) * 3);
        c.setLineDash([6, 6]); c.lineDashOffset = still ? 0 : -now / 60;
        c.strokeStyle = lookName === 'night' ? '#ffffff' : L.ring; c.lineWidth = 2;
        c.beginPath(); c.arc(niche.x, niche.y, r, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
        c.font = L.labelFont; c.textBaseline = 'middle';
        const { x: lx, y: ly, w: tw, txt } = niche.box;
        pill(c, lx, ly, tw, 28);
        glyph(c, niche.c, lx + 14, ly + 14, 13, L.wheel[niche.c], lookName === 'night' ? null : '#1d2620', 1);
        c.fillStyle = L.labelText; c.fillText(txt, lx + 25, ly + 15);
      }
    }

    let tick = 0;
    function advance(n) {
      for (let i = 0; i < n; i++) step(w);
      const now = performance.now();
      const evs = w.events.splice(0);
      for (const e of evs) {
        if (e.kind === 'take' && Math.random() > 0.15) continue;
        anims.push({ ...e, t0: now - Math.random() * 300, dur: e.kind === 'plant' ? 2400 : 1000, color: colors[e.k] || L.muted });
      }
      if (anims.length > 80) anims = anims.slice(-80);
      tick++;
      if (tick % 10 === 1) rank();
      if (tick % 5 === 1) findNiche();
      if (tick % 3 === 1) findLabels();
      compose();
    }
    function reset(seed) { w = makeWorld(seed); tick = 0; anims = []; slots = new Map(); advance(1); }
    return { reset, advance, frame: overlays, stats: () => stats };
  }

  return { createRenderer, LOOKS, GLYPHS, COLOUR_NAMES };
})();
// ==== END BLOOM GARDEN ====
