/** Ansicht „Gründer und Zufall“: Insel mit Genpool und Allelhäufigkeit in mehreren Linien. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, chip, clipTo, curve, frame, label, paragraph, veil, type PanelView } from '../../../sim-core/bio';
import { drawSphere } from '../../../sim-core/chem';
import { ell, lin, line, rnd } from './art-util';
import { DRIFT_GENS, DRIFT_SIZES, isFixed, spread } from './model';

export interface DriftState {
  n: number;
  /** Generation (mit Nachkommastellen beim Abspielen) */
  gen: number;
  lines: readonly (readonly number[])[];
  onGen: (gen: number) => void;
}

const yellow = (v: PanelView) => (v.th.dark ? '#f3c63a' : '#f2b90f');
const blue = (v: PanelView) => v.th.series[0]!;

function palm(v: PanelView, x: number, y: number, h: number, lean: number): void {
  const g = v.g;
  const dark = v.th.dark;
  line(g, `M${x} ${y}Q${x + lean * h * 0.1} ${y - h * 0.5} ${x + lean * h * 0.3} ${y - h}`, dark ? '#5d4630' : '#8a6238', Math.max(3, h * 0.09));
  const tx = x + lean * h * 0.3;
  const ty = y - h;
  for (const a of [-2.8, -2.2, -1.5, -0.8, -0.2]) {
    const l = h * 0.55;
    g.beginPath();
    g.moveTo(tx, ty);
    g.quadraticCurveTo(tx + Math.cos(a) * l * 0.6, ty + Math.sin(a) * l * 0.6 - l * 0.2, tx + Math.cos(a) * l, ty + Math.sin(a) * l * 0.5 + l * 0.15);
    g.quadraticCurveTo(tx + Math.cos(a) * l * 0.5, ty + Math.sin(a) * l * 0.3, tx, ty);
    g.fillStyle = dark ? '#2f5c2a' : '#4f9a3a';
    g.fill();
  }
}

function island(v: PanelView, r: Rect, s: DriftState, inner: number): void {
  const g = v.g;
  card(v, r, v.th.series[2]!);
  clipTo(v, r, () => {
    const dark = v.th.dark;
    let y = cardTitle(v, r, v.tr('dr_island'), v.th.series[2]!, v.tr('dr_nGroup', { n: s.n }));
    const foot = 36;
    const sea: Rect = { x: r.x + inner - 4, y: y - 2, w: r.w - 2 * inner + 8, h: r.y + r.h - foot - y };
    g.save();
    roundRect(g, sea.x, sea.y, sea.w, sea.h, 10);
    g.clip();
    g.fillStyle = lin(g, 0, sea.y, 0, sea.y + sea.h, dark ? ['#1c2c45', '#123a52'] : ['#cdeaf8', '#6fb6d8']);
    g.fillRect(sea.x, sea.y, sea.w, sea.h);
    g.strokeStyle = 'rgba(255,255,255,0.4)';
    g.lineWidth = 1.2;
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const x = sea.x + rnd(i, 70) * sea.w;
      const yy = sea.y + sea.h * (0.3 + rnd(i, 71) * 0.7);
      g.moveTo(x, yy);
      g.quadraticCurveTo(x + 6, yy - 3, x + 12, yy);
    }
    g.stroke();
    const cx = sea.x + sea.w / 2;
    const cy = sea.y + sea.h * 0.66;
    const rx = sea.w * 0.44;
    const ry = sea.h * 0.3;
    ell(g, cx, cy + 4, rx + 5, ry + 3, 'rgba(255,255,255,0.45)');
    ell(g, cx, cy, rx, ry, dark ? '#7d6c48' : '#ecd49b');
    ell(g, cx, cy - ry * 0.16, rx * 0.86, ry * 0.72, dark ? '#35522c' : '#8cbc5c');
    const ph = Math.min(sea.h * 0.42, 62);
    palm(v, cx - rx * 0.72, cy - ry * 0.25, ph, -0.6);
    palm(v, cx + rx * 0.7, cy - ry * 0.3, ph * 0.85, 0.7);
    // Genpool: Kugeln im Verhältnis der Allele
    const alleles = 2 * s.n;
    const shown = Math.min(alleles, 60);
    const gen = Math.min(DRIFT_GENS, Math.floor(s.gen));
    const p = s.lines[0]![gen]!;
    const k = Math.round(p * shown);
    const cols = Math.max(4, Math.ceil(Math.sqrt(shown * 2.6)));
    const rows = Math.ceil(shown / cols);
    const rad = Math.max(3, Math.min((rx * 1.45) / cols / 2, (ry * 1.25) / rows / 2, 9));
    // feste Mischung der Plätze
    const order = Array.from({ length: shown }, (_, i) => i).sort((a, b) => rnd(a, 72) - rnd(b, 72));
    order.forEach((slot, i) => {
      const row = Math.floor(slot / cols);
      const inRow = Math.min(cols, shown - row * cols);
      const x = cx + ((slot % cols) - (inRow - 1) / 2) * rad * 2.15;
      const yy = cy - ry * 0.08 + (row - (rows - 1) / 2) * rad * 2.05;
      drawSphere(g, x, yy, rad, i < k ? yellow(v) : blue(v), { dark });
    });
    g.restore();
    const info = alleles > shown ? v.tr('dr_shown', { a: v.fmt.num(alleles, 0), k: shown }) : v.tr('dr_marbles', { a: alleles });
    paragraph(v, `${info}. ${v.tr('dr_main')}`, r.x + inner, r.y + r.h - foot + 3, r.w - 2 * inner, { size: 11.5, color: v.th.muted, maxH: foot - 4 });
  });
}

function graph(v: PanelView, r: Rect, s: DriftState): void {
  const g = v.g;
  const col = yellow(v);
  const a = chart(v, r, {
    title: v.tr('dr_chart'),
    accent: col,
    x1: DRIFT_GENS,
    y1: 1,
    xTicks: [0, 20, 40, 60, 80, 100],
    yTicks: [0, 0.5, 1],
    xLabel: v.tr('dr_gen'),
    yLabel: 'p',
  });
  const gen = Math.min(DRIFT_GENS, Math.floor(s.gen));
  const at = (line0: readonly number[]) => (x: number) => {
    const i = Math.min(DRIFT_GENS, Math.floor(x));
    const j = Math.min(DRIFT_GENS, i + 1);
    return line0[i]! + (line0[j]! - line0[i]!) * (x - i);
  };
  if (gen > 0) {
    for (let i = s.lines.length - 1; i >= 0; i--) curve(v, a, gen, at(s.lines[i]!), i ? withAlpha(v.th.series[i % 6]!, 0.55) : v.th.text, { width: i ? 1.5 : 3 });
  }
  for (let i = 0; i < s.lines.length; i++) {
    g.beginPath();
    g.arc(a.X(gen), a.Y(s.lines[i]![gen]!), i ? 3 : 5, 0, Math.PI * 2);
    g.fillStyle = i ? v.th.series[i % 6]! : v.th.text;
    g.fill();
  }
  g.strokeStyle = withAlpha(v.th.muted, 0.6);
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(a.X(gen), a.top);
  g.lineTo(a.X(gen), a.bottom);
  g.stroke();
  g.setLineDash([]);
  const t = `${v.tr('dr_gen')} ${gen}`;
  label(v, t, Math.min(a.right - 46, Math.max(a.left + 46, a.X(gen))), a.top - 12, { size: 12.5, weight: 700, align: 'center', halo: true });
  v.grab('dg', { x: a.left - 8, y: a.top - 8, w: a.right - a.left + 16, h: a.bottom - a.top + 16 }, (px) => s.onGen(Math.round(Math.max(0, Math.min(DRIFT_GENS, a.invX(px))))));
}

function stats(v: PanelView, r: Rect, s: DriftState, inner: number): void {
  const col = v.th.series[4]!;
  card(v, r, col);
  clipTo(v, r, () => {
    const w = r.w - 2 * inner;
    let y = cardTitle(v, r, v.tr('dr_stats'), col);
    const bottom = r.y + r.h - 6;
    const gen = Math.min(DRIFT_GENS, Math.floor(s.gen));
    if (v.hide) {
      veil(v, { x: r.x + inner, y, w, h: bottom - y - 4 }, v.tr('veil'));
      return;
    }
    const fixed = s.lines.filter((l) => isFixed(l[gen]!)).length;
    const value = `√(0,25 / ${2 * s.n}) ≈ ${v.fmt.num(spread(s.n), s.n >= 500 ? 3 : 2)}`;
    const first = `${v.tr('dr_spread')} ${v.lang === 'de' ? value : value.replace(/0,/g, '0.')}`;
    y += paragraph(v, first, r.x + inner, y, w, { size: 13.5, weight: 650, maxH: bottom - y }) + 4;
    y += paragraph(v, v.tr('dr_fixed', { a: fixed, b: s.lines.length }), r.x + inner, y, w, { size: 13.5, maxH: Math.max(14, bottom - y) }) + 4;
    const noteKey = gen === 0 ? 'dr_note0' : gen === 1 ? 'dr_note1' : s.n >= 500 ? 'dr_noteL' : 'dr_noteS';
    if (bottom - y > 14) y += paragraph(v, v.tr(noteKey), r.x + inner, y, w, { size: 13, maxH: bottom - y }) + 4;
    const model = v.tr('dr_model');
    const h = paragraph(v, model, 0, 0, w, { size: 11.5, draw: false });
    if (bottom - y >= h) paragraph(v, model, r.x + inner, bottom - h, w, { size: 11.5, color: v.th.muted });
  });
}

export function drawDrift(v: PanelView, r: Rect, s: DriftState): void {
  const f = frame(r);
  const { pad, gap, inner, narrow } = f;
  const full = r.w - 2 * pad;
  const chips = (x: number, y: number, w: number) => {
    const cw = (w - 2 * 6) / 3;
    DRIFT_SIZES.forEach((n, i) => {
      const q: Rect = { x: x + i * (cw + 6), y, w: cw, h: 30 };
      const t = v.tr('dr_nGroup', { n });
      chip(v, q, t, n === s.n, v.th.series[4]!);
      v.hit(`n_${n}`, q, t);
    });
  };
  if (narrow) {
    chips(pad, pad, full);
    const top = pad + 30 + gap;
    const rest = r.h - top - pad - 2 * gap;
    const ih = Math.round(rest * 0.32);
    const ch = Math.round(rest * 0.41);
    island(v, { x: pad, y: top, w: full, h: ih }, s, inner);
    graph(v, { x: pad, y: top + ih + gap, w: full, h: ch }, s);
    stats(v, { x: pad, y: top + ih + ch + 2 * gap, w: full, h: rest - ih - ch }, s, inner);
    return;
  }
  const lw = Math.round((full - gap) * 0.62);
  const rw = full - gap - lw;
  chips(pad, pad, lw);
  graph(v, { x: pad, y: pad + 30 + gap, w: lw, h: r.h - 2 * pad - 30 - gap }, s);
  const ih = Math.round((r.h - 2 * pad - gap) * 0.48);
  island(v, { x: pad + lw + gap, y: pad, w: rw, h: ih }, s, inner);
  stats(v, { x: pad + lw + gap, y: pad + ih + gap, w: rw, h: r.h - 2 * pad - gap - ih }, s, inner);
}
