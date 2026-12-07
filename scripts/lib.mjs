// Shared design system + SVG toolkit for the profile README.
// Every asset is rendered twice (light / dark) from the same layout code,
// with fonts subset to the exact glyphs used and embedded as WOFF2.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import subsetFont from 'subset-font';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const W = 880; // canvas width; GitHub's profile column renders at ~830px

// ---------------------------------------------------------------- tokens
export const THEMES = {
  light: {
    name: 'light',
    fg: '#0B1210',
    sub: '#3F4A44',
    mute: '#66716B', // 5.1:1 on #fff
    line: '#0B1210', lineOp: 0.12,
    panel: '#0B1210', panelOp: 0.022,
    acc: '#007F47', // text accent, 5.1:1 on #fff
    accShape: '#00B060', // fills, bars, dots
    cellEmpty: 0.07,
    onPrimary: '#FFFFFF', primary: '#0B1210', primaryArrow: '#3DFFA2',
  },
  dark: {
    name: 'dark',
    fg: '#ECF2EE',
    sub: '#A9B5AE',
    mute: '#808C85', // ~5:1 on #0d1117
    line: '#ECF2EE', lineOp: 0.11,
    panel: '#ECF2EE', panelOp: 0.025,
    acc: '#3DFFA2',
    accShape: '#3DFFA2',
    cellEmpty: 0.07,
    onPrimary: '#03140B', primary: '#3DFFA2', primaryArrow: '#03140B',
  },
};

// ---------------------------------------------------------------- fonts
const FAM = {
  sg: { pkg: 'schibsted-grotesk', css: 'SG', fallback: "'Segoe UI',-apple-system,Helvetica,Arial,sans-serif" },
  mm: { pkg: 'martian-mono', css: 'MM', fallback: "ui-monospace,SFMono-Regular,Consolas,monospace" },
};
const fam = (key) => FAM[key.slice(0, 2)];
const weight = (key) => key.slice(2);
const fontFile = (key, ext) => {
  const p = fam(key).pkg;
  return path.join(ROOT, 'node_modules', '@fontsource', p, 'files', `${p}-latin-${weight(key)}-normal.${ext}`);
};
const otCache = {};
function ot(key) {
  if (!otCache[key]) {
    const b = fs.readFileSync(fontFile(key, 'woff'));
    otCache[key] = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  }
  return otCache[key];
}
export function measure(str, f, size, ls = 0) {
  return ot(f).getAdvanceWidth(str, size, { kerning: true }) + ls * [...str].length;
}

// ---------------------------------------------------------------- helpers
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const r = (n) => Math.round(n * 100) / 100;

const BASE_CSS = `
text{text-rendering:geometricPrecision}
.blink{animation:blink 1.1s steps(1) infinite}
@keyframes blink{0%,55%{opacity:1}56%,100%{opacity:0}}
.ring{transform-box:fill-box;transform-origin:center;animation:ring 2.6s cubic-bezier(.2,.6,.3,1) infinite}
@keyframes ring{from{transform:scale(1);opacity:.6}to{transform:scale(3.4);opacity:0}}
@media (prefers-reduced-motion:reduce){.blink,.ring{animation:none}.ring{opacity:0}.pkt{display:none}}
`;

export class Doc {
  constructor(t, w, h) {
    Object.assign(this, { t, w, h, parts: [], used: {}, defs: [], css: [] });
  }
  add(...s) { this.parts.push(...s); return this; }
  use(f, str) { (this.used[f] ??= new Set()); for (const ch of str) this.used[f].add(ch); }

  /** Single-run text. o: f, size, fill, ls, anchor, op, cls */
  text(x, y, str, o = {}) {
    const { f = 'sg400', size = 14, fill = this.t.fg, ls = 0, anchor, op, cls } = o;
    this.use(f, str);
    return `<text x="${r(x)}" y="${r(y)}" class="${f}${cls ? ' ' + cls : ''}" font-size="${size}"` +
      (ls ? ` letter-spacing="${ls}"` : '') + ` fill="${fill}"` +
      (anchor ? ` text-anchor="${anchor}"` : '') + (op != null ? ` fill-opacity="${op}"` : '') +
      `>${esc(str)}</text>`;
  }
  T(x, y, str, o) { return this.add(this.text(x, y, str, o)); }

  /** Multi-run text on one baseline. runs: [[str, {f, fill}]...] */
  runs(x, y, runs, o = {}) {
    const { size = 14, ls = 0, anchor } = o;
    let inner = '';
    for (const [str, ro = {}] of runs) {
      const f = ro.f ?? o.f ?? 'sg400';
      this.use(f, str);
      inner += `<tspan class="${f}" fill="${ro.fill ?? o.fill ?? this.t.fg}">${esc(str)}</tspan>`;
    }
    return this.add(`<text x="${r(x)}" y="${r(y)}" font-size="${size}"${ls ? ` letter-spacing="${ls}"` : ''}${anchor ? ` text-anchor="${anchor}"` : ''}>${inner}</text>`);
  }

  wrap(str, f, size, maxW, ls = 0) {
    const words = str.split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const next = cur ? cur + ' ' + w : w;
      if (cur && measure(next, f, size, ls) > maxW) { lines.push(cur); cur = w; } else cur = next;
    }
    if (cur) lines.push(cur);
    return lines;
  }
  /** Wrapped paragraph; returns height consumed (lines * lh). */
  para(x, y, str, o) {
    const { f = 'sg400', size = 14, ls = 0, maxW, lh } = o;
    const lines = this.wrap(str, f, size, maxW, ls);
    lines.forEach((l, i) => this.T(x, y + i * lh, l, o));
    return lines.length * lh;
  }

  hline(x1, x2, y, o = {}) {
    return this.add(`<line x1="${r(x1)}" y1="${r(y)}" x2="${r(x2)}" y2="${r(y)}" stroke="${o.stroke ?? this.t.line}" stroke-opacity="${o.op ?? this.t.lineOp}" stroke-width="${o.w ?? 1}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`);
  }
  vline(x, y1, y2, o = {}) {
    return this.add(`<line x1="${r(x)}" y1="${r(y1)}" x2="${r(x)}" y2="${r(y2)}" stroke="${o.stroke ?? this.t.line}" stroke-opacity="${o.op ?? this.t.lineOp}" stroke-width="${o.w ?? 1}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`);
  }
  /** Registration mark: a small "+" used at grid intersections. */
  cross(x, y, s = 4) {
    const t = this.t;
    return this.add(`<path d="M${r(x - s)} ${r(y)}H${r(x + s)}M${r(x)} ${r(y - s)}V${r(y + s)}" stroke="${t.fg}" stroke-opacity="${Math.min(0.5, t.lineOp * 3.2)}" stroke-width="1"/>`);
  }
  box(x, y, w, h, o = {}) {
    const t = this.t;
    return this.add(`<rect x="${r(x + 0.5)}" y="${r(y + 0.5)}" width="${r(w - 1)}" height="${r(h - 1)}" rx="${o.rx ?? 6}"` +
      ` fill="${o.fill ?? t.panel}" fill-opacity="${o.fillOp ?? t.panelOp}"` +
      ` stroke="${o.stroke ?? t.line}" stroke-opacity="${o.strokeOp ?? t.lineOp * 1.4}" stroke-width="1"/>`);
  }

  async render(title, desc) {
    let fonts = '';
    let classes = '';
    for (const [f, set] of Object.entries(this.used)) {
      const sub = await subsetFont(fs.readFileSync(fontFile(f, 'woff2')), [...set].join(''), { targetFormat: 'woff2' });
      fonts += `@font-face{font-family:${fam(f).css};font-weight:${weight(f)};src:url(data:font/woff2;base64,${sub.toString('base64')}) format('woff2')}`;
      classes += `.${f}{font-family:${fam(f).css},${fam(f).fallback};font-weight:${weight(f)}}`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}" fill="none" role="img" aria-labelledby="t d">` +
      `<title id="t">${esc(title)}</title><desc id="d">${esc(desc)}</desc>` +
      `<style>${fonts}${classes}${BASE_CSS}${this.css.join('')}</style>` +
      (this.defs.length ? `<defs>${this.defs.join('')}</defs>` : '') +
      this.parts.join('') + `</svg>`;
  }
}

// ---------------------------------------------------------------- shared pieces
/**
 * Section header: hairline with accent tick, index + label, right-hand meta, title.
 * Returns the y where content can begin.
 */
export function sectionHead(d, { top = 64, num, label, meta, title }) {
  const t = d.t;
  d.hline(0, W, top + 0.5);
  d.add(`<rect x="0" y="${top - 0.5}" width="32" height="2" fill="${t.accShape}"/>`);
  const y = top + 32;
  d.T(0, y, num, { f: 'mm500', size: 11, fill: t.acc, ls: 1 });
  d.T(measure(num, 'mm500', 11, 1) + 10, y, '/  ' + label, { f: 'mm400', size: 11, fill: t.mute, ls: 1.2 });
  if (meta) d.T(W, y, meta, { f: 'mm400', size: 11, fill: t.mute, ls: 1.2, anchor: 'end' });
  if (title) {
    d.T(-1.5, y + 54, title, { f: 'sg600', size: 32, ls: -0.9 });
    return y + 92;
  }
  return y + 34;
}

/** A row of KPI cells divided by hairlines. items: [{value, suffix, label}] */
export function kpiBand(d, y, items, { valueSize = 36, h = 104 } = {}) {
  const t = d.t;
  const n = items.length;
  const cw = W / n;
  d.hline(0, W, y + 0.5);
  items.forEach((it, i) => {
    const x = i * cw;
    if (i) { d.vline(x + 0.5, y + 1, y + h); d.cross(x + 0.5, y + 0.5); }
    const tx = x + (i ? 24 : 0);
    d.runs(tx, y + 52, [[it.value, { f: 'mm300', fill: t.fg }], [it.suffix ?? '', { f: 'mm300', fill: t.acc }]], { size: valueSize, ls: -1 });
    const lines = it.label.includes('|') ? it.label.split('|') : d.wrap(it.label, 'mm400', 10, cw - 44, 1);
    lines.forEach((l, j) => d.T(tx, y + 76 + j * 15, l, { f: 'mm400', size: 10, fill: t.mute, ls: 1 }));
  });
  return y + h;
}

export async function write(name, build, title, desc) {
  for (const t of Object.values(THEMES)) {
    const d = await build(t);
    const svg = await d.render(title, desc);
    const out = path.join(ROOT, 'assets', t.name === 'dark' ? 'dark' : '', `${name}.svg`);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, svg);
    console.log(`${t.name.padEnd(5)} ${name}.svg  ${(svg.length / 1024).toFixed(1)} KB`);
  }
}

export const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
