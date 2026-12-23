/** Ansicht „Farbstoffe und Quantenpunkte“: Elektronen im langen Molekül, Pauli-Prinzip und gemessene Werte. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, box, chips, dot, energyText, frame, lengthText, line, paragraph, segment, table, text, type Message, type Tv, type View } from './common';
import { CAROTENE, CYANINE_MEASURED, CYANINE_SIZES, DOTS, dye, colorName, seenColor, wavelengthToRgb, type Dye, type SeenColor } from './model';
import { wall } from './parts';
import { photos, type ImageKey } from './tiles';

export type FarbTopic = 'cyanin' | 'carotin' | 'punkte';
export const farbTopic = (s: unknown): FarbTopic => (s === 'carotin' || s === 'punkte' ? s : 'cyanin');

export interface FarbState {
  topic: FarbTopic;
  /** π-Elektronen beim Cyanin. */
  electrons: number;
  /** Ausgewählter Quantenpunkt (1 bis 5). */
  dot: number;
  hidden: boolean;
}

export function farbDye(s: Pick<FarbState, 'topic' | 'electrons'>): Dye {
  return s.topic === 'carotin' ? dye(CAROTENE.electrons, CAROTENE.measuredNm) : dye(s.electrons, CYANINE_MEASURED[s.electrons] ?? null);
}

/** Farben des Farbkreises, in denen ein Stoff erscheint (feste Stofffarben). */
const SEEN_RGB: Record<SeenColor, string | null> = {
  none: null,
  greenyellow: '#c5d93a',
  yellow: '#f0d42c',
  orange: '#f08a1e',
  red: '#d8323c',
  purple: '#a8338f',
  violet: '#7446b8',
  blue: '#2f6fd0',
  bluegreen: '#1f9e93',
};

export function farbMessage(t: Tv, s: FarbState): Message {
  if (s.topic === 'punkte') {
    const d = DOTS[s.dot - 1]!;
    const smallest = DOTS[0].size;
    const largest = DOTS[DOTS.length - 1]!.size;
    return { tone: 'info', text: t.tr('qdMsg', { d: d.size, c: t.tr(`col_${colorName(d.lambdaNm)!}`), a: smallest, b: largest }) };
  }
  const d = farbDye(s);
  if (s.hidden) return { tone: 'info', text: t.tr(s.topic === 'carotin' ? 'carHidden' : 'cyHidden', { n: d.electrons }) };
  if (s.topic === 'carotin') return { tone: 'no', text: t.tr('carMsg', { m: lengthText(t, d.lambdaNm), x: lengthText(t, d.measuredNm!) }) };
  const seen = seenColor(d.measuredNm!);
  return {
    tone: 'info',
    text: t.tr(seen === 'none' ? 'cyMsgNone' : 'cyMsg', { n: d.electrons, m: lengthText(t, d.lambdaNm), x: lengthText(t, d.measuredNm!), c: t.tr(`seen_${seen}`) }),
  };
}

export function drawFarb(v: View, r: Rect, s: FarbState): void {
  const a = frame(v, r, v.tr('tFarb'), farbMessage(v, s));
  const topics: FarbTopic[] = ['cyanin', 'carotin', 'punkte'];
  let y = a.y + chips(
    v,
    a.x,
    a.y,
    a.w,
    topics.map((t) => ({ id: `ft-${t}`, label: v.tr(`ft_${t}`), active: s.topic === t })),
    3,
    28,
  ) + 6;
  if (s.topic === 'cyanin') {
    y += chips(v, a.x, y, a.w, CYANINE_SIZES.map((n) => ({ id: `ne-${n}`, label: `N = ${n}`, aria: v.tr('cyAria', { n }), active: s.electrons === n })), 5, 26) + 6;
  } else if (s.topic === 'punkte') {
    y += chips(v, a.x, y, a.w, DOTS.map((d, i) => ({ id: `qd-${i + 1}`, label: `${d.size} nm`, aria: v.tr('qdAria', { d: d.size }), active: s.dot === i + 1 })), 5, 26) + 6;
  }
  const area: Rect = { x: a.x, y, w: a.w, h: a.bottom - y };
  if (s.topic === 'punkte') drawDots(v, area, s);
  else drawDyeArea(v, area, s);
  const list: ImageKey[] = s.topic === 'punkte' ? ['punkte', 'uvlampe', 'creme', 'monitor', 'kuevetten', 'wafer'] : s.topic === 'carotin' ? ['karotten', 'bete', 'bonbons', 'kuevetten', 'jeans'] : ['methylen', 'jeans', 'marker', 'kuevetten', 'bete', 'bonbons'];
  photos(v, a.x, a.photoY, a.w, a.photoBottom, list);
}

function drawDyeArea(v: View, r: Rect, s: FarbState): void {
  const d = farbDye(s);
  const rowH = 20;
  const rows: string[][] = [
    [v.tr('fN'), v.fmt.num(d.electrons, 0)],
    [v.tr('fL'), `${v.fmt.fixed(d.length * 1e9, 3)} nm`],
    [v.tr('fGap', { a: d.homo, b: d.lumo }), s.hidden ? '?' : energyText(v, d.delta, d.scale)],
    [v.tr('fModel'), s.hidden ? '?' : lengthText(v, d.lambdaNm)],
    [v.tr('fMeas'), s.hidden ? '?' : lengthText(v, d.measuredNm!)],
  ];
  const tableH = rowH * (rows.length + 1) + 3;
  const chainH = v.compact ? 60 : 78;
  const rest = r.h - chainH - tableH - 12;
  drawChain(v, { x: r.x, y: r.y, w: r.w, h: chainH }, s, d);
  let y = r.y + chainH + 4;
  if (v.compact) {
    if (rest > 50) drawOccupancy(v, { x: r.x, y, w: r.w * 0.6, h: rest }, d);
    if (rest > 50 && !s.hidden) drawFlasks(v, { x: r.x + r.w * 0.62, y, w: r.w * 0.38, h: rest }, d);
    y += Math.max(0, rest) + 6;
    table(v, r.x, y, r.w, [v.tr('lQty'), v.tr('lValue')], rows, { widths: [1.5, 1], rowH, mark: 3 });
  } else {
    const h = r.h - chainH - 4;
    drawOccupancy(v, { x: r.x, y, w: r.w * 0.36, h }, d);
    table(v, r.x + r.w * 0.38, y, r.w * 0.62, [v.tr('lQty'), v.tr('lValue')], rows, { widths: [1.5, 1], rowH, mark: 3 });
    if (!s.hidden && h - tableH > 40) drawFlasks(v, { x: r.x + r.w * 0.38, y: y + tableH + 6, w: r.w * 0.62, h: h - tableH - 8 }, d);
  }
}

/** Zickzack-Kette mit abwechselnden Doppelbindungen; darunter der Kasten der Länge L. */
function drawChain(v: View, r: Rect, s: FarbState, d: Dye): void {
  const cyanine = s.topic === 'cyanin';
  // Cyanin: N − 1 Atome (N, C, …, N); Carotin: 22 Kohlenstoffatome der Kette
  const atoms = cyanine ? d.electrons - 1 : d.electrons;
  const side = 26;
  const x0 = r.x + side;
  const x1 = r.x + r.w - side;
  const step = (x1 - x0) / (atoms - 1);
  const mid = r.y + r.h * 0.34;
  const up = Math.min(9, step * 0.5);
  const at = (i: number): [number, number] => [x0 + i * step, mid + (i % 2 ? -up : up)];
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.8;
  g.lineCap = 'round';
  for (let i = 0; i < atoms - 1; i++) {
    const [ax, ay] = at(i);
    const [bx, by] = at(i + 1);
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(bx, by);
    g.stroke();
    const double = cyanine ? i % 2 === 1 : i % 2 === 0;
    if (double) {
      g.beginPath();
      g.moveTo(ax + 1, ay + 4.5);
      g.lineTo(bx - 1, by + 4.5);
      g.stroke();
    }
  }
  g.restore();
  for (let i = 0; i < atoms; i++) {
    const [ax, ay] = at(i);
    dot(v, ax, ay, Math.min(3.6, step * 0.3), v.th.text);
  }
  if (cyanine) {
    text(v, 'N', x0 - 8, mid + up + 4, { size: 14, weight: 700, align: 'right' });
    const [lx, ly] = at(atoms - 1);
    text(v, 'N⁺', lx + 8, ly + 4, { size: 14, weight: 700 });
  }
  const by = r.y + r.h - 24;
  segment(v, x0, by, x1, by, v.th.series[0]!, 2);
  wall(v, x0 - 8, by - 8, by + 8, 8);
  wall(v, x1, by - 8, by + 8, 8);
  line(v, v.tr('fBox', { l: v.fmt.fixed(d.length * 1e9, 3) }), r.x + r.w / 2, r.y + r.h - 3, r.w - 10, { size: 12.5, align: 'center', color: v.th.muted });
}

/** Die obersten besetzten Niveaus mit je zwei Elektronen und das erste freie. */
function drawOccupancy(v: View, r: Rect, d: Dye): void {
  const first = Math.max(1, d.homo - 2);
  const levels = Array.from({ length: d.lumo - first + 1 }, (_, i) => first + i);
  const head = 16;
  const foot = first > 1 ? 16 : 2;
  const slot = (r.h - head - foot) / levels.length;
  text(v, v.tr('fOcc'), r.x, r.y + 12, { size: 12, weight: 700 });
  const x0 = r.x + 44;
  const x1 = r.x + r.w - 40;
  levels.forEach((n, i) => {
    const y = r.y + head + slot * (levels.length - i - 0.5);
    const free = n === d.lumo;
    segment(v, x0, y, x1, y, free ? v.th.muted : v.th.text, 2, free ? [4, 3] : []);
    text(v, `n = ${n}`, r.x, y + 4, { size: 12, color: v.th.muted });
    if (!free && slot >= 9) {
      for (const [k, up] of [
        [0, true],
        [1, false],
      ] as const) {
        const x = (x0 + x1) / 2 - 8 + k * 16;
        const h = Math.min(9, slot * 0.42);
        arrow(v, x, y + (up ? h : -h), x, y + (up ? -h : h), v.th.series[0]!, 1.6);
      }
    }
  });
  const yHomo = r.y + head + slot * (levels.length - (d.homo - first) - 0.5);
  const yLumo = r.y + head + slot * 0.5;
  arrow(v, x1 + 8, yHomo, x1 + 8, yLumo, v.th.series[1]!, 2.4);
  text(v, 'ΔE', x1 + 16, (yHomo + yLumo) / 2 + 4, { size: 12.5, weight: 700, color: v.th.series[1]! });
  if (first > 1) text(v, v.tr('fBelow'), r.x, r.y + r.h - 3, { size: 12, color: v.th.muted });
}

function flask(v: View, x: number, y: number, w: number, h: number, color: string | null): void {
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 7);
  g.fillStyle = withAlpha(v.th.text, 0.06);
  g.fill();
  if (color) {
    roundRect(g, x + 3, y + h * 0.28, w - 6, h * 0.72 - 3, 5);
    g.fillStyle = color;
    g.fill();
  }
  roundRect(g, x, y, w, h, 7);
  g.strokeStyle = withAlpha(v.th.text, 0.55);
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
}

/** Zwei Lösungen: wie sie nach der gemessenen und nach der berechneten Absorption aussehen. */
function drawFlasks(v: View, r: Rect, d: Dye): void {
  const list = [
    { label: v.tr(v.compact ? 'fMeasShort' : 'fSeenMeas'), l: d.measuredNm! },
    { label: v.tr(v.compact ? 'fModelShort' : 'fSeenModel'), l: d.lambdaNm },
  ];
  const cw = r.w / 2;
  list.forEach((it, i) => {
    const seen = seenColor(it.l);
    const cx = r.x + i * cw + cw / 2;
    const fw = Math.min(34, cw - 8);
    const fh = Math.max(18, Math.min(56, r.h - 34));
    flask(v, cx - fw / 2, r.y, fw, fh, SEEN_RGB[seen]);
    line(v, it.label, cx, r.y + fh + 14, cw - 4, { size: 12, align: 'center', color: v.th.muted });
    line(v, v.tr(`seen_${seen}`), cx, r.y + fh + 29, cw - 4, { size: 12, align: 'center', weight: 700 });
  });
}

function drawDots(v: View, r: Rect, s: FarbState): void {
  const n = DOTS.length;
  const cw = r.w / n;
  const rowH = 20;
  const tableH = rowH * 4 + 3;
  const h = Math.max(100, r.h - tableH - 40);
  const bodyH = h - 34;
  DOTS.forEach((d, i) => {
    const cx = r.x + cw * (i + 0.5);
    const rgb = wavelengthToRgb(d.lambdaNm)!;
    const color = `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
    const active = s.dot === i + 1;
    const fw = Math.min(64, cw - 12);
    if (active) box(v, { x: cx - cw / 2 + 2, y: r.y, w: cw - 4, h }, { stroke: v.th.series[0]!, width: 2 });
    // Fläschchen mit Lösung
    flask(v, cx - fw / 2, r.y + 8, fw, bodyH * 0.55, color);
    // Kasten, dessen Breite zum Durchmesser passt, mit halber Welle
    const bw = ((fw - 8) * d.size) / DOTS[n - 1]!.size + 6;
    const by = r.y + 14 + bodyH * 0.55;
    const bh = bodyH * 0.38;
    wall(v, cx - bw / 2 - 4, by, by + bh, 4);
    wall(v, cx + bw / 2, by, by + bh, 4);
    const g = v.g;
    g.save();
    g.strokeStyle = color;
    g.lineWidth = 2.4;
    g.beginPath();
    for (let k = 0; k <= 30; k++) {
      const x = cx - bw / 2 + (bw * k) / 30;
      const y = by + bh - 4 - (bh - 10) * Math.sin((Math.PI * k) / 30);
      if (k) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.stroke();
    g.restore();
    text(v, `${d.size} nm`, cx, r.y + h - 6, { size: 12.5, weight: active ? 800 : 500, align: 'center' });
    v.hit(`qd-${i + 1}`, { x: cx - cw / 2, y: r.y, w: cw, h }, v.tr('qdAria', { d: d.size }));
  });
  let y = r.y + h + 6;
  y += paragraph(v, v.tr('qdScheme'), r.x, y, r.w, { size: 12, color: v.th.muted }) + 4;
  const sel = DOTS[s.dot - 1]!;
  const ref = DOTS[n - 1]!.size;
  const factor = (ref / sel.size) ** 2;
  if (r.y + r.h - y >= tableH - 8)
    table(
      v,
      r.x,
      y,
      r.w,
      [v.tr('lQty'), v.tr('lValue')],
      [
        [v.tr('qdD'), `${sel.size} nm`],
        [v.tr('qdFactor', { d: ref }), `${v.fmt.num(factor, 2)} ×`],
        [v.tr('qdColor'), v.tr(`col_${colorName(sel.lambdaNm)!}`)],
      ],
      { widths: [1.8, 1], rowH },
    );
}
