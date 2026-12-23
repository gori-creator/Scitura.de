/**
 * Ansicht „Warum hybrid?“: Zeitmodell als drei Balken und als Diagramm mit
 * zwei logarithmischen Achsen (Legende als Tabelle, keine Schrift auf Linien),
 * dazu die Zahl der Schlüssel bei n Personen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, fitted, heading, measure, paragraph, table, text, title, type Cell, type Tone, type View } from './common';
import { asymmetricKeys, crossover, durationParts, round3, sizeLabel, SIZES, symmetricKeys, times, type Factor } from './model';
import { drawTiles } from './tiles';

export interface WhyState {
  part: 'zeit' | 'anzahl';
  bytes: number;
  factor: Factor;
  persons: number;
  hidden: boolean;
}

export const duration = (v: Pick<View, 'fmt'>, seconds: number): string => {
  const d = durationParts(seconds);
  return `${v.fmt.num(round3(d.value))} ${d.unit}`;
};

export function whyMessage(v: Pick<View, 'tr' | 'fmt'>, s: WhyState): { text: string; tone: Tone } {
  if (s.part === 'anzahl') return { text: v.tr('kAsym'), tone: 'info' };
  if (s.hidden) return { text: v.tr('wHidden'), tone: 'info' };
  const t = times(s.bytes, s.factor);
  const x = t.asym / t.hybrid;
  return x >= 1.5 ? { text: v.tr('wFaster', { x: v.fmt.num(round3(x)) }), tone: 'ok' } : { text: v.tr('wSlower'), tone: 'info' };
}

function bars(v: View, x: number, y: number, w: number, s: WhyState): number {
  const t = times(s.bytes, s.factor);
  const max = Math.max(t.asym, t.sym, t.hybrid);
  const items: { label: string; value: number; col: string; note?: string }[] = [
    { label: v.tr('barAsym'), value: t.asym, col: v.th.series[1]! },
    { label: v.tr('barSym'), value: t.sym, col: v.th.series[0]!, note: v.tr('barSymNote') },
    { label: v.tr('barHybrid'), value: t.hybrid, col: v.th.series[2]! },
  ];
  let yy = y;
  for (const it of items) {
    const value = s.hidden ? '?' : duration(v, it.value);
    fitted(v, it.label, x, yy + 13, w - measure(v, value, 14, 700) - 8, { size: 13.5, weight: 700 });
    text(v, value, x + w, yy + 13, { size: 14, weight: 700, align: 'right' });
    box(v, { x, y: yy + 19, w, h: 16 }, { radius: 5 });
    const len = s.hidden ? 0 : Math.max(3, (w * it.value) / max);
    if (len) box(v, { x, y: yy + 19, w: len, h: 16 }, { fill: withAlpha(it.col, 0.7), stroke: it.col, radius: 5 });
    yy += 39;
    if (it.note) yy += paragraph(v, it.note, x, yy - 2, w, { size: 12, color: v.th.muted });
    yy += 5;
  }
  return yy - y;
}

const Y_TICKS: [number, string][] = [
  [1e-6, '1 µs'],
  [1e-3, '1 ms'],
  [1, '1 s'],
  [1000, '17 min'],
  [1e5, '28 h'],
];

function plot(v: View, x: number, y: number, w: number, h: number, s: WhyState): number {
  const g = v.g;
  heading(v, v.tr('plotTitle'), x, y + 12);
  const left = 52;
  const gx = x + left;
  const gw = w - left - 14;
  const gy = y + 24;
  const gh = h - 24 - 22 - 60;
  const lx = Math.log10(SIZES[0]!);
  const hx = Math.log10(SIZES[SIZES.length - 1]!);
  const ly = -6;
  const hy = 5;
  const px = (b: number) => gx + ((Math.log10(b) - lx) / (hx - lx)) * gw;
  const py = (sec: number) => gy + gh - ((Math.max(ly, Math.min(hy, Math.log10(sec))) - ly) / (hy - ly)) * gh;
  g.save();
  g.lineWidth = 1;
  g.strokeStyle = withAlpha(v.th.text, 0.16);
  for (const [sec, label] of Y_TICKS) {
    const yy = py(sec);
    g.beginPath();
    g.moveTo(gx, yy);
    g.lineTo(gx + gw, yy);
    g.stroke();
    text(v, label, gx - 6, yy, { size: 12, align: 'right', base: 'middle', color: v.th.muted });
  }
  const ticks = [100, 10_000, 1_000_000, 100_000_000];
  for (const b of ticks) {
    g.beginPath();
    g.moveTo(px(b), gy);
    g.lineTo(px(b), gy + gh);
    g.stroke();
    text(v, sizeLabel(b), px(b), gy + gh + 16, { size: 12, align: 'center', color: v.th.muted });
  }
  g.restore();
  if (!s.hidden) {
    const curve = (f: (b: number) => number, col: string, dash: number[], width: number) => {
      g.save();
      g.strokeStyle = col;
      g.lineWidth = width;
      g.setLineDash(dash);
      g.beginPath();
      for (let i = 0; i <= 70; i++) {
        const b = 10 ** (lx + ((hx - lx) * i) / 70);
        if (i) g.lineTo(px(b), py(f(b)));
        else g.moveTo(px(b), py(f(b)));
      }
      g.stroke();
      g.restore();
    };
    curve((b) => times(b, s.factor).asym, v.th.series[1]!, [], 3);
    curve((b) => times(b, s.factor).sym, v.th.series[0]!, [6, 4], 2.5);
    curve((b) => times(b, s.factor).hybrid, v.th.series[2]!, [], 3);
    const c = crossover(s.factor);
    if (c >= SIZES[0]!) {
      g.save();
      g.strokeStyle = withAlpha(v.th.text, 0.6);
      g.setLineDash([2, 3]);
      g.beginPath();
      g.moveTo(px(c), gy);
      g.lineTo(px(c), gy + gh);
      g.stroke();
      g.restore();
    }
    const t = times(s.bytes, s.factor);
    for (const [sec, col] of [[t.asym, v.th.series[1]!], [t.hybrid, v.th.series[2]!]] as const) {
      g.beginPath();
      g.arc(px(s.bytes), py(sec), 4.5, 0, Math.PI * 2);
      g.fillStyle = col;
      g.fill();
    }
  }
  /* Legende unter dem Diagramm */
  const ly0 = gy + gh + 26;
  const items: [string, string, number[]][] = [
    [v.tr('legAsym'), v.th.series[1]!, []],
    [v.tr('legSym'), v.th.series[0]!, [6, 4]],
    [v.tr('legHybrid'), v.th.series[2]!, []],
    [v.tr('legCross', { s: s.hidden ? '?' : `${v.fmt.num(Math.round(crossover(s.factor)))} B` }), withAlpha(v.th.text, 0.7), [2, 3]],
  ];
  const colW = w / 2;
  items.forEach(([label, col, dash], i) => {
    const cx = x + (i % 2) * colW;
    const cy = ly0 + 10 + Math.floor(i / 2) * 20;
    g.save();
    g.strokeStyle = col;
    g.lineWidth = 3;
    g.setLineDash(dash);
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + 22, cy);
    g.stroke();
    g.restore();
    fitted(v, label, cx + 28, cy, colW - 32, { size: 12.5, base: 'middle' });
  });
  return h;
}

/** Zeichnung aller Paare (symmetrisch) bzw. eines Schlüsselpaars je Person. */
function network(v: View, r: Rect, n: number, pairs: boolean): void {
  const g = v.g;
  const rad = Math.min(r.w, r.h) / 2 - 9;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)] as const;
  });
  g.save();
  if (pairs) {
    g.strokeStyle = withAlpha(v.th.series[1]!, n > 12 ? 0.25 : 0.6);
    g.lineWidth = 1;
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        g.beginPath();
        g.moveTo(...pts[i]!);
        g.lineTo(...pts[j]!);
        g.stroke();
      }
  }
  for (const [px, py] of pts) {
    g.beginPath();
    g.arc(px, py, n > 16 ? 4 : 6, 0, Math.PI * 2);
    g.fillStyle = v.th.series[pairs ? 1 : 2]!;
    g.fill();
    if (!pairs) {
      g.strokeStyle = v.th.text;
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(px, py, n > 16 ? 6 : 9, 0, Math.PI * 2);
      g.stroke();
    }
  }
  g.restore();
}

function keys(v: View, x: number, y: number, w: number, bottom: number, s: WhyState): number {
  const n = s.persons;
  text(v, v.tr('kPersons', { n }), x, y + 14, { size: 14, weight: 700 });
  y += 22;
  const gap = 10;
  const cw = (w - gap) / 2;
  const netH = v.compact ? 150 : 170;
  const panels: [string, string, boolean][] = [
    [v.tr('kSym'), s.hidden ? v.tr('kHidden') : v.tr('kSymCount', { k: symmetricKeys(n) }), true],
    [v.tr('kAsym'), s.hidden ? v.tr('kHidden2') : v.tr('kAsymCount', { k: asymmetricKeys(n) }), false],
  ];
  let used = 0;
  panels.forEach(([label, count, pairs], i) => {
    const px = x + i * (cw + gap);
    const th = paragraph(v, label, px, y, cw, { size: 12.5 });
    used = Math.max(used, th);
    network(v, { x: px, y: y + (v.compact ? 80 : 40), w: cw, h: netH }, n, pairs);
    fitted(v, count, px + cw / 2, y + (v.compact ? 80 : 40) + netH + 18, cw - 4, { size: 14, weight: 700, align: 'center' });
  });
  y += (v.compact ? 80 : 40) + netH + 28;
  const cols = [
    { title: v.tr('kPersonsCol'), share: 1 },
    { title: v.tr('kSymCol'), share: 2 },
    { title: v.tr('kAsymCol'), share: 2 },
  ];
  const list = [2, 5, 10, 30];
  if (!list.includes(n)) list.push(n);
  list.sort((a, b) => a - b);
  const rows: Cell[][] = list.map((k) => {
    const hi = k === n ? withAlpha(v.th.series[0]!, 0.18) : undefined;
    const hide = s.hidden && k === n;
    return [String(k), hide ? '?' : String(symmetricKeys(k)), hide ? '?' : String(asymmetricKeys(k))].map((t) => ({ s: t, mono: true, fill: hi, weight: hi ? 700 : 400 }));
  });
  y += table(v, x, y, Math.min(w, 460), cols, rows, 20) + 8;
  y += paragraph(v, v.tr('kNote'), x, y, w, { size: 12.5, color: v.th.muted }) + 6;
  if (bottom - y > 56) drawTiles(v, { x, y, w, h: bottom - y }, ['bund', 'schloesser', 'handy', 'laptop'], 120);
  return y;
}

export function drawWhy(v: View, r: Rect, s: WhyState): void {
  const x = 8;
  const w = r.w - 16;
  const bottom = r.h - 8;
  let y = title(v, v.tr(s.part === 'zeit' ? 'wTitle' : 'kTitle'), x, w);
  if (s.part === 'anzahl') {
    keys(v, x, y, w, bottom, s);
    return;
  }
  y += paragraph(v, v.tr('assume', { f: v.fmt.num(s.factor) }), x, y - 4, w, { size: 12.5, color: v.th.muted }) + 2;
  const wide = w >= 560;
  const bw = wide ? Math.round(w * 0.42) : w;
  text(v, v.tr('wSize', { s: sizeLabel(s.bytes) }), x, y + 14, { size: 14, weight: 700 });
  y += 22;
  const used = bars(v, x, y, bw, s);
  const msg = whyMessage(v, s);
  if (wide) {
    const h = Math.min(330, bottom - y + 20);
    plot(v, x + bw + 18, y - 22, w - bw - 18, h, s);
    const my = y + used;
    const bh = banner(v, x, my, bw, msg.text, msg.tone);
    drawTiles(v, { x, y: my + bh + 8, w: bw, h: bottom - my - bh - 8 }, ['stoppuhr', 'tresor'], 120);
  } else {
    let yy = y + used;
    yy += banner(v, x, yy, w, msg.text, msg.tone) + 8;
    const h = Math.min(280, bottom - yy);
    plot(v, x, yy, w, h, s);
    yy += h + 4;
    if (bottom - yy > 56) drawTiles(v, { x, y: yy, w, h: bottom - yy }, ['stoppuhr', 'tresor'], 110);
  }
}
