/**
 * Zuordnen: ein großes Foto mit Merkmalen und Knöpfen für die Gruppen, daneben alle
 * Dinge als Kacheln. Der Stand ist ein Text mit einem Zeichen je Ding (für den Link).
 */
import { roundRect, withAlpha } from '../draw';
import type { Rect } from '../surface';
import { fit, frame, type PanelView } from './panel';
import { chipRow, photo, split } from './parts';
import { card, cardTitle, label, loc, paragraph, type BiText } from './view';

export interface SortGroup {
  /** ein Zeichen */
  key: string;
  name: BiText;
  color: string;
}
export interface SortItem {
  /** Schlüssel des Fotos */
  pic: string;
  name: BiText;
  clue: BiText;
  /** Zeichen der richtigen Gruppe */
  group: string;
}

export const sortAnswer = (state: string, i: number): string | null => (state[i] && state[i] !== '-' ? state[i]! : null);
export function withSortAnswer(state: string, i: number, key: string): string {
  const a = Array.from({ length: Math.max(state.length, i + 1) }, (_, j) => sortAnswer(state, j) ?? '-');
  a[i] = key;
  return a.join('').replace(/-+$/, '');
}
export const sortRight = (items: readonly SortItem[], state: string): number => items.filter((x, i) => sortAnswer(state, i) === x.group).length;
/** nächstes Ding: im Aufgabenmodus das nächste ohne Antwort, sonst das nächste nicht richtige */
export function sortNext(items: readonly SortItem[], state: string, i: number, hidden: boolean): number {
  for (let k = 1; k <= items.length; k++) {
    const j = (i + k) % items.length;
    const now = sortAnswer(state, j);
    if (hidden ? now === null : now !== items[j]!.group) return j;
  }
  return (i + 1) % items.length;
}

/** Tippflächen: `zu-<Zeichen>` für Gruppen, `ding-<Nummer ab 1>` für Kacheln */
export function drawSorter(v: PanelView, r: Rect, items: readonly SortItem[], groups: readonly SortGroup[], i: number, state: string, text: { all: string; right: string; ok: string; no: string; think: string }): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.56);
  const it = items[i]!;
  const got = sortAnswer(state, i);
  const ok = got === it.group;
  const color = (k: string) => groups.find((q) => q.key === k)?.color ?? v.th.muted;
  const chips = groups.map((q) => ({ id: `zu-${q.key}`, name: q.name, on: got === q.key, color: q.color }));
  card(v, a, v.th.series[3]!);
  const y0 = cardTitle(v, a, loc(v, it.name), v.th.series[3]!);
  const ch = chipRow(v, 0, 0, 0, chips, 3, false);
  const cy = a.y + a.h - 12 - ch;
  chipRow(v, a.x + 12, cy, a.w - 24, chips, 3);
  const ty = cy - (f.narrow ? 68 : 82);
  photo(v, it.pic, { x: a.x + 20, y: y0, w: a.w - 40, h: ty - y0 - 8 });
  const h = paragraph(v, loc(v, it.clue), a.x + 14, ty, a.w - 28, { size: 14.5, weight: 600, maxH: 44 });
  if (got) label(v, v.hide ? text.think : ok ? text.ok : text.no, a.x + 14, ty + h + 12, { size: 14, weight: 650, color: v.hide ? v.th.muted : ok ? v.th.series[2]! : v.th.series[1]! });

  card(v, b);
  const y1 = cardTitle(v, b, v.hide ? text.all : text.right, v.th.series[4]!);
  const nc = f.narrow ? 4 : 3;
  const rows = Math.ceil(items.length / nc);
  const gap = f.narrow ? 5 : 7;
  const pad = f.narrow ? 7 : 10;
  const w = (b.w - 2 * pad - (nc - 1) * gap) / nc;
  const rh = (b.y + b.h - 10 - y1 - (rows - 1) * 7) / rows;
  items.forEach((x, j) => {
    const z: Rect = { x: b.x + pad + (j % nc) * (w + gap), y: y1 + Math.floor(j / nc) * (rh + 7), w, h: rh };
    const o = sortAnswer(state, j);
    roundRect(g, z.x, z.y, z.w, z.h, 9);
    g.fillStyle = o ? withAlpha(color(o), v.th.dark ? 0.28 : 0.15) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = j === i ? v.th.series[0]! : o ? withAlpha(color(o), 0.7) : withAlpha(v.th.text, 0.15);
    g.lineWidth = j === i ? 2.5 : 1.2;
    g.stroke();
    photo(v, x.pic, { x: z.x + 6, y: z.y + 4, w: z.w - 12, h: z.h - 26 });
    const t = o ? loc(v, groups.find((q) => q.key === o)?.name ?? x.name) : '?';
    if (o && !v.hide) label(v, o === x.group ? '✓' : '✗', z.x + z.w - 7, z.y + 12, { size: 15, weight: 700, align: 'right', color: o === x.group ? v.th.series[2]! : v.th.series[1]! });
    label(v, t, z.x + z.w / 2, z.y + z.h - 11, { size: fit(v, t, 13, z.w - 4, 550), weight: 550, align: 'center' });
    v.hit(`ding-${j + 1}`, z, loc(v, x.name));
  });
}
