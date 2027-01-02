/** „Gleich viele Würfel“: alle Quader aus n Würfeln nebeneinander, im selben Maßstab. */
import { drawCard, roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { Card, Row } from '../../../sim-core/math';
import { cuboidsWith, type Shape } from './model';
import { DX, DY, fitSolid, label, solid, textWidth, tone, type View } from './ui';

const LABEL_H = 36;

export const shapeName = (s: Shape): string => `${s.c} · ${s.b} · ${s.a}`;

interface Layout {
  rects: Rect[];
  s: number;
}

/** Kacheln zeilenweise setzen (mit Maßstab s); `null`, wenn sie nicht in `r` passen. */
function flow(r: Rect, list: Shape[], s: number, minW: number): Layout | null {
  const gap = 8;
  const rows: { items: { w: number; h: number; i: number }[]; w: number; h: number }[] = [];
  for (let i = 0; i < list.length; i++) {
    const q = list[i]!;
    // liegend: längste Kante nach rechts, kürzeste nach hinten
    const w = Math.max(minW, (q.c + DX * q.a) * s + 18);
    const h = (q.b + DY * q.a) * s + LABEL_H + 16;
    if (w > r.w) return null;
    const row = rows[rows.length - 1];
    if (row && row.w + gap + w <= r.w) {
      row.items.push({ w, h, i });
      row.w += gap + w;
      row.h = Math.max(row.h, h);
    } else rows.push({ items: [{ w, h, i }], w, h });
  }
  const total = rows.reduce((a, row) => a + row.h, 0) + gap * (rows.length - 1);
  if (total > r.h) return null;
  const rects: Rect[] = [];
  const extra = Math.min(22, (r.h - total) / (rows.length + 1));
  let y = r.y + (r.h - total - extra * (rows.length - 1)) / 2;
  for (const row of rows) {
    const wide = Math.min(20, (r.w - row.w) / row.items.length);
    let x = r.x + (r.w - row.w - wide * row.items.length) / 2;
    for (const item of row.items) {
      rects[item.i] = { x, y, w: item.w + wide, h: row.h };
      x += item.w + wide + gap;
    }
    y += row.h + gap + extra;
  }
  return { rects, s };
}

/** Zeichnet alle Quader und gibt die Kacheln (zum Antippen) zurück. */
export function drawSame(v: View, r: Rect, n: number, selected: number, hover: number): Rect[] {
  const list = cuboidsWith(n);
  if (r.w < 60 || r.h < 60) return [];
  const minW = v.veiled ? 74 : Math.min(96, textWidth(v, 'O = 194 cm²', 12) + 16);
  let lo = 0.5;
  let hi = 34;
  let best: Layout | null = null;
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    const l = flow(r, list, mid, minW);
    if (l) {
      best = l;
      lo = mid;
    } else hi = mid;
  }
  best ??= flow({ ...r, h: r.h * 3 }, list, 2, 60);
  if (!best) return [];
  const g = v.g;
  const min = Math.min(...list.map((q) => q.surface));
  list.forEach((q, i) => {
    const t = best.rects[i]!;
    const on = i === selected;
    const winner = !v.veiled && q.surface === min;
    const color = winner ? v.th.series[2]! : v.th.series[0]!;
    drawCard(g, t, v.th);
    if (on || i === hover) {
      g.save();
      roundRect(g, t.x + 1.5, t.y + 1.5, t.w - 3, t.h - 3, 11);
      g.fillStyle = withAlpha(v.th.series[3]!, on ? 0.12 : 0.05);
      g.fill();
      g.lineWidth = on ? 2.5 : 1.5;
      g.strokeStyle = v.th.series[3]!;
      g.stroke();
      g.restore();
    }
    const s = best.s;
    const p = fitSolid({ x: t.x + 8, y: t.y + 8, w: t.w - 16, h: t.h - LABEL_H - 12 }, q.c, q.a, q.b, s);
    solid(v, p, on && !winner ? v.th.series[3]! : color, 0, 0, 0, q.c, q.a, q.b, { grid: p.s >= 3.2 });
    label(v, shapeName(q), t.x + t.w / 2, t.y + t.h - LABEL_H + 6, { size: 13, weight: 750, maxW: t.w - 8 });
    label(v, v.veiled ? `${v.say('O', 'S')} = ?` : `${v.say('O', 'S')} = ${v.fmt.num(q.surface)} cm²`, t.x + t.w / 2, t.y + t.h - 13, { size: 12, color: winner ? tone(color, v.th.dark ? 0.2 : -0.25) : v.th.muted, maxW: t.w - 8 });
  });
  return best.rects;
}

export function sameCards(v: View, n: number, selected: number, wide: boolean): Card[] {
  const th = v.th;
  const list = cuboidsWith(n);
  const q = list[Math.min(selected, list.length - 1)]!;
  const min = Math.min(...list.map((x) => x.surface));
  const O = v.say('O', 'S');
  const rows: Row[] = [
    { text: `V = ${q.c} · ${q.b} · ${q.a} = ${n} cm³` },
    { text: v.veiled ? `${O} = ? cm²` : `${O} = 2 · (${q.c * q.b} + ${q.c * q.a} + ${q.b * q.a}) = ${q.surface} cm²`, bold: true },
  ];
  if (!v.veiled && q.surface === min) rows.push({ text: v.say('Dieser Quader braucht am wenigsten Papier.', 'This cuboid needs the least paper.'), color: th.series[2]!, bold: true });
  const cards: Card[] = [];
  if (wide) {
    cards.push({
      title: v.say(`${n} Würfel, ${list.length} Quader`, `${n} cubes, ${list.length} cuboids`),
      color: th.series[0]!,
      rows: [{ text: v.say(`Alle haben dasselbe Volumen: ${n} cm³. Welcher braucht am wenigsten Papier?`, `All have the same volume: ${n} cm³. Which one needs the least paper?`) }],
    });
  }
  cards.push({ title: `${shapeName(q)} cm`, color: th.series[3]!, rows });
  if (!v.veiled && wide) {
    const max = Math.max(...list.map((x) => x.surface));
    cards.push({
      title: v.say('Papier (Oberfläche)', 'Paper (surface area)'),
      color: th.series[2]!,
      optional: true,
      figure: {
        height: () => list.length * 19,
        paint: (r) => {
          const nameW = 74;
          const numW = 34;
          list.forEach((x, i) => {
            const y = r.y + i * 19;
            label(v, shapeName(x), r.x, y + 9, { size: 11.5, align: 'left' });
            const w = Math.max(0, ((r.w - nameW - numW) * x.surface) / max);
            roundRect(v.g, r.x + nameW, y + 3, w, 12, 4);
            v.g.fillStyle = x.surface === min ? th.series[2]! : i === selected ? th.series[3]! : withAlpha(th.series[0]!, 0.55);
            v.g.fill();
            label(v, String(x.surface), r.x + nameW + w + 5, y + 9, { size: 11.5, align: 'left', color: th.muted });
          });
        },
      },
    });
  }
  return cards;
}
