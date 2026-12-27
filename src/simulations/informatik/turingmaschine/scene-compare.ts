/**
 * Ansicht „Vergleichen“: zwei Maschinen für dieselbe Aufgabe laufen im
 * gleichen Takt; darunter die Schrittzahlen für 0 bis 10 Einsen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, card, paragraph, text, type View } from './common';
import type { Pair } from './judge';
import { stateName, type Config, type Machine } from './model';
import { onesText } from './scene-learn';
import { drawTape } from './tape';
import { drawTile } from './tiles';

export interface Side {
  config: Config;
  /** Schritt dieser Maschine und ihr letzter. */
  k: number;
  last: number;
  headAt: number;
}

export interface CompareView {
  pair: Pair;
  n: number;
  a: Side;
  b: Side;
  rows: readonly { n: number; a: number; b: number }[];
  hidden: boolean;
}

function machineRow(v: View, r: Rect, label: string, m: Machine, side: Side, accent: string): void {
  card(v, r, accent);
  const done = side.k >= side.last;
  const state = `${stateName(m, side.config.q)} · ${v.tr(done ? 'cmpDone' : 'cmpRun', { k: done ? side.last : side.k })}`;
  text(v, label, r.x + 12, r.y + 19, { size: v.compact ? 13 : 14, weight: 700 });
  if (v.compact) text(v, state, r.x + 12, r.y + 36, { size: 12.5, mono: true, color: done ? v.th.series[2] : v.th.muted });
  else text(v, (done ? '✓ ' : '') + state, r.x + r.w - 12, r.y + 19, { size: 13, mono: true, align: 'right', color: done ? v.th.series[2] : v.th.muted });
  const top = r.y + (v.compact ? 42 : 26);
  drawTape(v, { x: r.x + 6, y: top, w: r.w - 12, h: r.y + r.h - 4 - top }, m, side.config, { centre: side.headAt, headAt: side.headAt, cell: 32, index: false });
}

/** Zwei Kurven mit Punkten; A mit Kreisen, B mit Quadraten. */
function chart(v: View, r: Rect, s: CompareView): void {
  const g = v.g;
  const th = v.th;
  const left = r.x + 40;
  const bottom = r.y + r.h - 34;
  const w = r.x + r.w - 10 - left;
  const h = bottom - r.y - 18;
  const max = Math.max(10, ...s.rows.map((q) => Math.max(q.a, q.b)));
  const step = [5, 10, 25, 50, 100].find((d) => max / d <= 5) ?? 100;
  const top = Math.ceil(max / step) * step;
  const X = (n: number) => left + (n / (s.rows.length - 1)) * w;
  const Y = (k: number) => bottom - (k / top) * h;
  g.save();
  for (let k = 0; k <= top; k += step) {
    g.fillStyle = withAlpha(th.text, k ? 0.1 : 0.4);
    g.fillRect(left, Y(k), w, 1);
    text(v, String(k), left - 6, Y(k), { size: 11, align: 'right', base: 'middle', color: th.muted });
  }
  g.fillStyle = withAlpha(th.series[0]!, 0.12);
  g.fillRect(X(s.n) - 10, r.y + 14, 20, bottom - r.y - 14);
  for (const q of s.rows) {
    text(v, String(q.n), X(q.n), bottom + 13, { size: 11, align: 'center', color: q.n === s.n ? th.text : th.muted, weight: q.n === s.n ? 700 : 400 });
    v.hit(`num${q.n}`, { x: X(q.n) - w / (s.rows.length - 1) / 2, y: r.y, w: w / (s.rows.length - 1), h: r.h }, v.tr('cmpPick', { n: onesText(v, q.n) }));
  }
  (['a', 'b'] as const).forEach((key, i) => {
    const color = th.series[i ? 3 : 0]!;
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.setLineDash(i ? [6, 4] : []);
    g.beginPath();
    s.rows.forEach((q, j) => (j ? g.lineTo(X(q.n), Y(q[key])) : g.moveTo(X(q.n), Y(q[key]))));
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = color;
    for (const q of s.rows) {
      if (i) g.fillRect(X(q.n) - 3, Y(q[key]) - 3, 6, 6);
      else {
        g.beginPath();
        g.arc(X(q.n), Y(q[key]), 4.5, 0, Math.PI * 2);
        g.fill();
      }
    }
  });
  g.restore();
  text(v, v.tr('cmpAxisY'), r.x + 4, r.y + 10, { size: 11.5, color: th.muted });
  text(v, v.tr('cmpAxisX'), left + w / 2, bottom + 29, { size: 11.5, align: 'center', color: th.muted });
  const now = s.rows[s.n]!;
  if (!s.hidden) text(v, `● A: ${now.a}   ■ B: ${now.b}`, r.x + r.w - 10, r.y + 10, { size: 12.5, weight: 700, align: 'right' });
}

export function drawCompare(v: View, r: Rect, s: CompareView): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const a = v.tr('cmpA', { name: s.pair.a.name[v.lang], s: s.pair.a.machine.rules.length });
  const b = v.tr('cmpB', { name: s.pair.b.name[v.lang], s: s.pair.b.machine.rules.length });
  const done = s.a.k >= s.a.last && s.b.k >= s.b.last;
  const note = s.pair.note[v.lang];
  let y = r.y + 4;
  text(v, v.tr('cmpTitle', { t: s.pair.title[v.lang], n: onesText(v, s.n) }), x, y + 16, { size: v.compact ? 15 : 17, weight: 700 });
  y += 24;
  const mh = v.compact ? 108 : 96;
  machineRow(v, { x, y, w, h: mh }, a, s.pair.a.machine, s.a, v.th.series[0]!);
  y += mh + 8;
  machineRow(v, { x, y, w, h: mh }, b, s.pair.b.machine, s.b, v.th.series[3]!);
  y += mh + 8;
  const noteH = v.compact ? 92 : 0;
  if (v.compact) {
    const ch = Math.max(150, r.y + r.h - y - noteH - 6);
    chart(v, { x, y, w, h: ch }, s);
    y += ch + 6;
    banner(v, x, y, w, note, done ? 'ok' : 'plain', Math.min(noteH, r.y + r.h - 4 - y));
    return;
  }
  const side = 210;
  const ch = r.y + r.h - pad - y;
  chart(v, { x, y, w: w - side - 14, h: ch }, s);
  const sx = x + w - side;
  const used = paragraph(v, note, sx, y, side, { size: 13, maxLines: 6 });
  const rest = ch - used - 8;
  if (rest >= 60) drawTile(v, { x: sx, y: y + used + 8, w: side, h: rest }, s.pair.id === 'double' ? 'double' : 'even');
}
