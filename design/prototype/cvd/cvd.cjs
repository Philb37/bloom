// Machado et al. 2009, severity 1.0, applied in linear sRGB; distances in OKLab.
const M = {
  normal: [[1,0,0],[0,1,0],[0,0,1]],
  protan: [[0.152286,1.052583,-0.204868],[0.114503,0.786281,0.099216],[-0.003882,-0.048116,1.051998]],
  deutan: [[0.367322,0.860646,-0.227968],[0.280085,0.672501,0.047413],[-0.011820,0.042940,0.968881]],
  tritan: [[1.255528,-0.076749,-0.178779],[-0.078411,0.930809,0.147602],[0.004733,0.691367,0.303900]],
};
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const hex2 = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(lin); };
function oklab([r, g, b]) {
  const l = Math.cbrt(0.4122214708*r + 0.5363325363*g + 0.0514459929*b), m = Math.cbrt(0.2119034982*r + 0.6806995451*g + 0.1073969566*b), s = Math.cbrt(0.0883024619*r + 0.2817188376*g + 0.6299787005*b);
  return [0.2104542553*l + 0.7936177850*m - 0.0040720468*s, 1.9779984951*l - 2.4285922050*m + 0.4505937099*s, 0.0259040371*l + 0.7827717662*m - 0.8086757660*s];
}
const sim = (rgb, k) => { const m = M[k]; return m.map((row) => Math.min(1, Math.max(0, row[0]*rgb[0] + row[1]*rgb[1] + row[2]*rgb[2]))); };
const dE = (a, b) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);
function report(name, pal, bg) {
  const out = [];
  for (const k of Object.keys(M)) {
    const labs = pal.map((h) => oklab(sim(hex2(h), k)));
    let min = 9, pair = '';
    for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) { const d = dE(labs[i], labs[j]); if (d < min) { min = d; pair = `${pal[i]}~${pal[j]}`; } }
    const Ls = labs.map((x) => x[0]); 
    out.push(`${k}: min ΔE ${min.toFixed(3)} (${pair})`);
  }
  console.log(`== ${name}\n  ` + out.join('\n  '));
}
module.exports = { M, hex2, oklab, sim, dE, report };
// Usage: node design/prototype/cvd/cvd.cjs [path/to/tokens.css]
// Reads the species and resource palettes of both modes from tokens.css and prints the
// closest pair under each simulation. Keep every min ΔE at about 0.09 or more.
if (require.main === module) {
  const path = require('path'), fs = require('fs');
  const file = process.argv[2] || path.join(__dirname, '../../../web/src/lib/styles/tokens.css');
  const css = fs.readFileSync(file, 'utf8');
  const blocks = { dark: css.slice(0, css.indexOf("[data-theme='light']")), light: css.slice(css.indexOf("[data-theme='light']")) };
  const pick = (block, re) => [...block.matchAll(re)].map((m) => m[1]);
  let worst = 9;
  for (const [mode, block] of Object.entries(blocks)) {
    const species = pick(block, /--species-[1-8]:\s*(#[0-9a-fA-F]{6})/g);
    const wheel = pick(block, /--res-(?:green|blue|purple|red|orange|yellow):\s*(#[0-9a-fA-F]{6})/g);
    report(`${mode}: species (top 8)`, species);
    report(`${mode}: resources`, wheel);
    for (const pal of [species, wheel]) for (const k of Object.keys(M)) {
      const labs = pal.map((h) => oklab(sim(hex2(h), k)));
      for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) worst = Math.min(worst, dE(labs[i], labs[j]));
    }
  }
  console.log(`\nWorst pair overall: ${worst.toFixed(3)} ${worst >= 0.09 ? '(ok)' : '(below 0.09: pick new colours with opt.cjs)'}`);
  process.exitCode = worst >= 0.09 ? 0 : 1;
}
