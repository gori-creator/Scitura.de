/** Ansicht „Genschalter“: zwei Schaltergene hemmen einander. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { L, T, card, cardTitle, chart, chipRow, fit, frame, label, loc, meter, split, veil, type PanelView } from '../../../sim-core/bio';
import { blob, palette, shadow, TAU } from './draw';
import { course, fate, HEMM, startOf, unstable, type Fate, type Genes } from './model';
import { block } from './ui';

export interface SchalterState {
  onA: boolean;
  onB: boolean;
  sig: number;
  /** Fortschritt der Zeit 0 bis 1 */
  run: number;
}

const OUT: Record<Fate, ReturnType<typeof L>> = {
  A: L('Zelltyp A', 'cell type A'),
  B: L('Zelltyp B', 'cell type B'),
  offen: L('unentschieden', 'undecided'),
};

const tint = (v: PanelView, x: Genes): string => {
  const p = palette(v);
  const mixed = mixColor(p.geneA, p.geneB, x.a + x.b > 0 ? x.b / (x.a + x.b) : 0.5);
  return mixColor(mixed, p.base, 1 - Math.max(0.16, Math.min(0.5, Math.abs(x.a - x.b) * 0.6)));
};

/** große Zelle mit Kern, beiden Genen und den Hemmpfeilen; die Punkte sind die Genprodukte */
export function geneCell(v: PanelView, cx: number, cy: number, rx: number, ry: number, x: Genes, onA: boolean, onB: boolean): void {
  const g = v.g;
  const p = palette(v);
  shadow(v, cx, cy + ry * 0.97, rx * 0.8, ry * 0.08);
  blob(v, cx, cy, rx, ry, tint(v, x));
  // Genprodukte im Zellplasma
  const dots = (n: number, side: -1 | 1, color: string) => {
    for (let i = 0; i < n; i++) {
      const a = ((i * 0.618) % 1) * 2.4 - 1.2;
      const d = 0.72 + ((i * 0.37) % 1) * 0.18;
      blob(v, cx + side * Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, rx * 0.032, rx * 0.032, color);
    }
  };
  dots(Math.round(x.a * 16), -1, p.geneA);
  dots(Math.round(x.b * 16), 1, p.geneB);
  const kx = rx * 0.64;
  const ky = ry * 0.52;
  blob(v, cx, cy, kx, ky, mixColor(p.nucleus, p.base, 0.72));
  const gw = kx * 0.56;
  const gh = Math.max(20, Math.min(34, ky * 0.46));
  const gene = (side: -1 | 1, name: string, act: number, on: boolean, color: string) => {
    const gx = cx + side * kx * 0.46;
    if (on && act > 0.1) {
      g.beginPath();
      g.ellipse(gx, cy, gw * 0.75, gh * 1.15, 0, 0, TAU);
      g.fillStyle = withAlpha(color, act * 0.45);
      g.fill();
    }
    roundRect(g, gx - gw / 2, cy - gh / 2, gw, gh, 7);
    g.fillStyle = on ? mixColor(color, p.base, 0.75 - Math.min(0.75, act * 0.8)) : mixColor(v.th.muted, p.base, 0.7);
    g.fill();
    g.strokeStyle = on ? color : v.th.muted;
    g.lineWidth = 2;
    g.stroke();
    label(v, name, gx, cy + 0.5, { size: fit(v, name, 13, gw - 6, 700), weight: 700, align: 'center', halo: true });
    if (!on) {
      g.beginPath();
      g.moveTo(gx - gw / 2, cy + gh / 2);
      g.lineTo(gx + gw / 2, cy - gh / 2);
      g.stroke();
    }
  };
  // Hemmung: Bogen mit Querstrich
  const arc = (dir: 1 | -1, act: number, color: string) => {
    const x0 = cx - dir * kx * 0.46;
    const x1 = cx + dir * kx * 0.4;
    const y0 = cy - dir * (gh / 2 + 4);
    const y1 = cy - dir * (gh / 2 + 10);
    g.strokeStyle = withAlpha(color, 0.25 + 0.75 * Math.min(1, act));
    g.lineWidth = 1.5 + 3.5 * Math.min(1, act);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo(cx, cy - dir * ky * 0.98, x1, y1);
    g.stroke();
    g.beginPath();
    g.moveTo(x1 - 9, y1);
    g.lineTo(x1 + 9, y1);
    g.stroke();
  };
  arc(1, x.a, p.geneA);
  arc(-1, x.b, p.geneB);
  gene(-1, 'Gen A', x.a, onA, p.geneA);
  gene(1, 'Gen B', x.b, onB, p.geneB);
}

function plane(v: PanelView, r: Rect, s: SchalterState, line: readonly Genes[], now: Genes): void {
  const g = v.g;
  const p = palette(v);
  const ax = chart(v, r, {
    title: T(v, 'Wie stark sind A und B?', 'How active are A and B?'),
    short: T(v, 'A gegen B', 'A against B'),
    accent: v.th.series[4]!,
    x1: 1,
    y1: 1,
    xTicks: [0, 0.5, 1],
    yTicks: [0, 0.5, 1],
    xLabel: T(v, 'Aktivität von A', 'activity of A'),
    yLabel: T(v, 'von B', 'of B'),
  });
  if (v.hide) {
    veil(v, { x: ax.left, y: ax.top, w: ax.right - ax.left, h: ax.bottom - ax.top }, T(v, 'Wo endet die Zelle?', 'Where does the cell end up?'));
    return;
  }
  const both = s.onA && s.onB;
  const nul = (color: string, f: (k: number) => [number, number]) => {
    g.beginPath();
    for (let i = 0; i <= 80; i++) {
      const [a, b] = f(i / 80);
      g[i ? 'lineTo' : 'moveTo'](ax.X(a), ax.Y(b));
    }
    g.strokeStyle = withAlpha(color, 0.65);
    g.lineWidth = 2;
    g.setLineDash([5, 4]);
    g.stroke();
    g.setLineDash([]);
  };
  nul(p.geneA, (b) => [s.onA ? 1 / (1 + HEMM * b * b) : 0, b]);
  nul(p.geneB, (a) => [a, s.onB ? 1 / (1 + HEMM * a * a) : 0]);
  g.beginPath();
  line.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](ax.X(q.a), ax.Y(q.b)));
  g.strokeStyle = v.th.series[4]!;
  g.lineWidth = 3;
  g.stroke();
  const dot = (a: number, b: number, full: boolean, rad: number, color: string) => {
    g.beginPath();
    g.arc(ax.X(a), ax.Y(b), rad, 0, TAU);
    g.fillStyle = full ? color : p.base;
    g.fill();
    g.strokeStyle = full ? p.base : color;
    g.lineWidth = 2.2;
    g.stroke();
  };
  if (both) {
    const hi = course(startOf(10)).at(-1)!;
    dot(hi.a, hi.b, true, 6, p.geneA);
    dot(hi.b, hi.a, true, 6, p.geneB);
    const u = unstable();
    dot(u, u, false, 6, v.th.text);
    label(v, T(v, 'stabil: A', 'stable: A'), ax.X(hi.a) - 4, ax.Y(hi.b) - 13, { size: 11.5, align: 'center', halo: true });
    label(v, T(v, 'stabil: B', 'stable: B'), ax.X(hi.b) + 12, ax.Y(hi.a), { size: 11.5, halo: true });
    label(v, T(v, 'labil', 'unstable'), ax.X(u) + 10, ax.Y(u) - 9, { size: 11.5, halo: true });
  } else {
    const e = course({ a: 0.5, b: 0.5 }, s.onA, s.onB).at(-1)!;
    dot(e.a, e.b, true, 6, e.a > e.b ? p.geneA : p.geneB);
  }
  dot(now.a, now.b, true, 8, v.th.series[4]!);
}

export function drawSwitch(v: PanelView, r: Rect, s: SchalterState): void {
  const f = frame(r);
  const [main, side] = split(r, f, 0.56, 0.66);
  const line = course(startOf(s.sig), s.onA, s.onB);
  // die ersten Zeiteinheiten entscheiden: die Zeit läuft quadratisch, damit man den Start sieht
  const k = Math.round(s.run * s.run * (line.length - 1));
  const now = v.hide ? line[0]! : line[k]!;
  const end = line.at(-1)!;
  const p = palette(v);

  card(v, main, v.th.series[0]);
  const top = cardTitle(v, main, T(v, 'Genschalter in einer Zelle', 'A gene switch in one cell'), v.th.series[0], T(v, 'Genschalter', 'Gene switch'));
  const w = main.w - 24;
  const x = main.x + 12;
  const bottom = main.y + main.h - 10;
  const low = f.narrow ? 176 : 154;
  const rx = Math.min(w / 2 - 4, 190);
  const ry = Math.min((bottom - low - top) / 2 - 12, rx * 0.8);
  geneCell(v, main.x + main.w / 2, top + ry + 4, rx, ry, now, s.onA, s.onB);
  let y = top + 2 * ry + 16;
  const half = (w - 14) / 2;
  meter(v, x, y, half, T(v, 'A aktiv', 'A active'), v.fmt.num(now.a, 2), v.hide ? null : now.a, p.geneA);
  meter(v, x + half + 14, y, half, T(v, 'B aktiv', 'B active'), v.fmt.num(now.b, 2), v.hide ? null : now.b, p.geneB);
  y += 40;
  const result = v.hide ? '?' : s.run < 1 ? T(v, 'Die Zelle stellt sich ein …', 'The cell is settling …') : `${T(v, 'Ergebnis', 'Result')}: ${loc(v, OUT[fate(end)])}`;
  label(v, result, main.x + main.w / 2, y + 8, { size: fit(v, result, 15.5, w, 700), weight: 700, align: 'center' });
  y += 22;
  const ph = Math.round(f.narrow ? side.h : side.h - 132);
  plane(v, { x: side.x, y: side.y, w: side.w, h: ph }, s, v.hide ? line.slice(0, 1) : line.slice(0, k + 1), now);
  const signals = [
    { id: 'sig--10', name: L('nach B', 'towards B'), on: s.sig < 0, color: p.geneB },
    { id: 'sig-0', name: L('keines', 'none'), on: s.sig === 0, color: v.th.series[4]! },
    { id: 'sig-10', name: L('nach A', 'towards A'), on: s.sig > 0, color: p.geneA },
  ];
  const genes = [
    { id: 'gen-a', name: s.onA ? L('Gen A: an', 'gene A: on') : L('Gen A: aus', 'gene A: off'), on: s.onA, color: p.geneA },
    { id: 'gen-b', name: s.onB ? L('Gen B: an', 'gene B: on') : L('Gen B: aus', 'gene B: off'), on: s.onB, color: p.geneB },
  ];
  const hint = T(v, 'Beide Zelltypen besitzen Gen A und Gen B. Verschieden ist nur, welches abgelesen wird.', 'Both cell types have gene A and gene B. The only difference is which one is read.');
  if (f.narrow) {
    // am Handy stehen die Tasten unter der Zelle, das Diagramm bekommt die zweite Karte
    label(v, T(v, 'Signal an die Ausgangszelle:', 'Signal to the starting cell:'), x, y + 6, { size: 12, color: v.th.muted });
    chipRow(v, x, y + 16, w, signals, 3);
    chipRow(v, x, y + 56, w, genes, 2);
    return;
  }
  block(v, hint, x, y, w, bottom, { size: 12.5, color: v.th.muted });
  const foot: Rect = { x: side.x, y: side.y + ph + f.gap, w: side.w, h: side.h - ph - f.gap };
  card(v, foot);
  const fx = foot.x + f.inner;
  const fw = foot.w - 2 * f.inner;
  const head = T(v, 'Gleiche Ausgangszelle, anderes Signal:', 'Same starting cell, different signal:');
  label(v, head, fx, foot.y + 16, { size: fit(v, head, 12.5, fw), color: v.th.muted });
  chipRow(v, fx, foot.y + 28, fw, signals, 3);
  chipRow(v, fx, foot.y + 68, fw, genes, 2);
}
