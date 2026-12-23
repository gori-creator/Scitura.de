/** Das kleine Web als Bild: Seiten als Kästen, Links als Pfeile. */
import type { Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { arrow, box } from './parts';
import { NETS, type NetId } from './web';

export interface NodeLook {
  color: string;
  active?: boolean;
  dash?: boolean;
  fill?: number;
  /** Zweite Zeile im Kasten. */
  note?: string;
}
export interface GraphLook {
  net: NetId;
  lists: readonly (readonly number[])[];
  node: (n: number) => NodeLook;
  /** Farbe und Stärke eines Links; null = blass. */
  link: (a: number, b: number) => { color: string; strong: boolean } | null;
  label: (n: number) => string;
}
/** Rand eines Kastens in Richtung eines Punkts. */
function edge(b: Rect, to: readonly [number, number], gap: number): [number, number] {
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const dx = to[0] - cx;
  const dy = to[1] - cy;
  const s = Math.min((b.w / 2 + gap) / Math.max(0.01, Math.abs(dx)), (b.h / 2 + gap) / Math.max(0.01, Math.abs(dy)));
  return [cx + dx * Math.min(1, s), cy + dy * Math.min(1, s)];
}
/** Kästen aller Seiten im Rechteck `r`. */
export function nodeBoxes(v: View, net: NetId, r: Rect, note: boolean): Rect[] {
  const w = v.compact ? 92 : 122;
  const h = note ? 52 : 44;
  return NETS[net].pages.map((p) => {
    const at = (v.compact && p.phone) || p.at;
    return { x: r.x + at[0] * Math.max(0, r.w - w), y: r.y + at[1] * Math.max(0, r.h - h), w, h };
  });
}
export function drawGraph(v: View, r: Rect, o: GraphLook): void {
  const pages = NETS[o.net].pages;
  const looks = pages.map((_, i) => o.node(i + 1));
  const boxes = nodeBoxes(
    v,
    o.net,
    r,
    looks.some((l) => l.note),
  );
  const mid = (b: Rect): [number, number] => [b.x + b.w / 2, b.y + b.h / 2];
  const pairs: { a: number; b: number; both: boolean; look: ReturnType<GraphLook['link']> }[] = [];
  o.lists.forEach((out, i) =>
    out.forEach((b) => {
      const a = i + 1;
      const back = o.lists[b - 1]!.includes(a);
      const look = o.link(a, b);
      const other = back ? o.link(b, a) : null;
      // Hin- und Rückweg zusammen als ein Doppelpfeil, außer einer ist hervorgehoben
      if (back && !look && (other || a > b)) return;
      pairs.push({ a, b, both: back && !look && !other, look });
    }),
  );
  // Hervorgehobene Links zuletzt, damit sie oben liegen
  pairs.sort((p, q) => Number(!!p.look) - Number(!!q.look));
  for (const { a, b, both, look } of pairs) {
    const from = boxes[a - 1]!;
    const to = boxes[b - 1]!;
    arrow(v, edge(from, mid(to), 3), edge(to, mid(from), 3), look?.color ?? v.th.muted, look?.strong ?? false, both);
  }
  pages.forEach((p, i) => {
    const b = boxes[i]!;
    const l = looks[i]!;
    box(v, b, l.color, { active: l.active, dash: l.dash, fill: l.fill });
    const name = `${i + 1} ${p.title[v.lang]}`;
    let size = 13;
    while (size > 11 && measure(v, name, size, 600) > b.w - 8) size -= 0.5;
    text(v, name, b.x + b.w / 2, b.y + (l.note ? 19 : b.h / 2), { size, weight: 600, align: 'center', base: 'middle' });
    if (l.note) text(v, l.note, b.x + b.w / 2, b.y + 37, { size: 12, align: 'center', base: 'middle', color: v.th.text });
    v.hit(`n${i + 1}`, b, o.label(i + 1));
  });
}
