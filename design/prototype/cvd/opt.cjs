const { M, hex2, oklab, sim, dE } = require('./cvd.cjs');
function oklch2rgb(L, C, h) {
  const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
  const l = (L + 0.3963377774*a + 0.2158037573*b) ** 3, m = (L - 0.1055613458*a - 0.0638541728*b) ** 3, s = (L - 0.0894841775*a - 1.2914855480*b) ** 3;
  return [4.0767416621*l - 3.3077115913*m + 0.2309699292*s, -1.2684380046*l + 2.6097574011*m - 0.3413193965*s, -0.0041960863*l - 0.7034186147*m + 1.7076147010*s];
}
const toHex = (rgb) => '#' + rgb.map((c) => { c = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; return Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, '0'); }).join('');
const modes = Object.keys(M);
function cand(Lr, Cr, hr) {
  const out = [];
  for (let L = Lr[0]; L <= Lr[1] + 1e-9; L += 0.025) for (let C = Cr[0]; C <= Cr[1] + 1e-9; C += 0.02) for (let h = hr[0]; h < hr[1]; h += 6) {
    const rgb = oklch2rgb(L, C, h); if (rgb.some((v) => v < -0.0005 || v > 1.0005)) continue;
    const hex = toHex(rgb), lin = hex2(hex);
    out.push({ hex, h, labs: modes.map((k) => oklab(sim(lin, k))) });
  }
  return out;
}
const fixedLabs = (hexes) => hexes.map((h) => ({ hex: h, labs: modes.map((k) => oklab(sim(hex2(h), k))) }));
function minDist(c, set) { let m = 9; for (const s of set) for (let q = 0; q < modes.length; q++) m = Math.min(m, dE(c.labs[q], s.labs[q]) * (q === 0 ? 0.7 : 1)); return m; }
function score(chosen, fixed) { let m = 9; for (let i = 0; i < chosen.length; i++) m = Math.min(m, minDist(chosen[i], [...chosen.slice(i + 1), ...fixed])); return m; }
function optimize(pool, n, fixed) {
  let chosen = [pool[Math.floor(pool.length / 2)]];
  while (chosen.length < n) { let best = null, bs = -1; for (const c of pool) { const d = minDist(c, [...chosen, ...fixed]); if (d > bs) { bs = d; best = c; } } chosen.push(best); }
  for (let it = 0; it < 6; it++) for (let i = 0; i < n; i++) {
    const others = chosen.filter((_, j) => j !== i); let best = chosen[i], bs = score(chosen, fixed);
    for (const c of pool) { const s = score([...others, c], fixed); if (s > bs) { bs = s; best = c; } }
    chosen[i] = best;
  }
  return chosen;
}
function per(chosen) { return modes.map((k, q) => { let m = 9; for (let i = 0; i < chosen.length; i++) for (let j = i + 1; j < chosen.length; j++) m = Math.min(m, dE(chosen[i].labs[q], chosen[j].labs[q])); return `${k} ${m.toFixed(3)}`; }).join(' · '); }
// species, top 8
for (const [name, Lr, Cr, fixed] of [['dark', [0.7, 0.93], [0.08, 0.2], ['#14283f', '#6f86a0']], ['light', [0.42, 0.74], [0.08, 0.2], ['#f4efe3', '#b9b2a0']]]) {
  const ch = optimize(cand(Lr, Cr, [0, 360]), 8, fixedLabs(fixed));
  ch.sort((a, b) => a.h - b.h);
  console.log(`species ${name}: ${JSON.stringify(ch.map((c) => c.hex))}\n   ${per(ch)}`);
}
// resource wheel: keep the hue name, free lightness/chroma
const HUES = { green: [135, 155], blue: [235, 260], purple: [290, 320], red: [15, 32], orange: [45, 65], yellow: [90, 108] };
for (const [name, Lr, fixed] of [['dark', [0.6, 0.95], ['#14283f']], ['light', [0.4, 0.85], ['#f4efe3']]]) {
  const pools = Object.values(HUES).map((hr) => cand(Lr, [0.14, 0.26], hr));
  let chosen = pools.map((p) => p[Math.floor(p.length / 2)]);
  const fx = fixedLabs(fixed);
  for (let it = 0; it < 8; it++) for (let i = 0; i < 6; i++) { let best = chosen[i], bs = score(chosen, fx); for (const c of pools[i]) { const t = chosen.slice(); t[i] = c; const s = score(t, fx); if (s > bs) { bs = s; best = c; } } chosen[i] = best; }
  console.log(`wheel ${name}: ${JSON.stringify(chosen.map((c) => c.hex))}\n   ${per(chosen)}`);
}
