/** Ansicht „Vergleich“: vier Strukturen, vier Arbeiten; erst vorhersagen, dann Schritte vergleichen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, wrap, type View } from './common';
import { badColor, footer, mainColor, okColor, titleRow, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';
import { cheapest, cost, STRUCTURES, WORK, type Structure, type Work } from './tree';

export interface CompareView {
  work: Work;
  n: number;
  guesses: Partial<Record<Work, Structure>>;
  hidden: boolean;
}
const CODE: Record<Structure, string> = { feld: 'f', liste: 'l', flach: 'b', kette: 'k' };
/** Vorhersagen als kurzer Text: je Arbeit ein Zeichen, `-` = offen. */
export const encodeGuesses = (g: CompareView['guesses']): string =>
  WORK.map((w) => (g[w] ? CODE[g[w]] : '-'))
    .join('')
    .replace(/-+$/, '');
export function decodeGuesses(raw: string): CompareView['guesses'] {
  const out: CompareView['guesses'] = {};
  WORK.forEach((w, i) => {
    const s = STRUCTURES.find((x) => CODE[x] === raw[i]);
    if (s) out[w] = s;
  });
  return out;
}
export function compareMessage(v: Tv, s: CompareView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const g = s.guesses[s.work];
  const n = v.fmt.num(s.n);
  if (!g) return { text: v.tr('vAsk', { w: v.tr(`w_${s.work}`), n }), tone: 'info' };
  const right = cheapest(s.work, s.n).includes(g);
  const num = (x: Structure) => v.fmt.num(cost(s.work, x, s.n));
  return { text: `${v.tr(right ? 'vYes' : 'vNo')} ${v.tr(`vWhy_${s.work}`, { n, f: num('feld'), l: num('liste'), b: num('flach'), k: num('kette') })}`, tone: right ? 'ok' : 'no' };
}
const TILE: Readonly<Record<Work, ImageKey>> = { suchen: 'schatztruhe', einfuegen: 'buecherregal', kleinster: 'apfel', wechsel: 'karteikasten' };

export function drawCompare(v: View, r: Rect, s: CompareView): void {
  const wide = !v.compact;
  titleRow(v, v.tr('vTitle'), r.w);
  const bottom = footer(v, r, compareMessage(v, s));
  const lw = wide ? 470 : r.w - 16;
  const g = s.guesses[s.work];
  const open = !!g && !s.hidden;
  let y = 32;
  y += paragraph(v, v.tr('vJob', { w: v.tr(`w_${s.work}`), n: v.fmt.num(s.n) }), 8, y, lw, { size: 14, weight: 600, maxLines: 3 }) + 6;
  const rows = STRUCTURES.length;
  const tileH = wide ? 0 : Math.min(130, bottom - y - rows * 74);
  const rh = Math.min(84, (bottom - y - Math.max(0, tileH)) / rows);
  const max = Math.max(...STRUCTURES.map((x) => cost(s.work, x, s.n)));
  const best = cheapest(s.work, s.n);
  STRUCTURES.forEach((id, i) => {
    const b: Rect = { x: 8, y: y + i * rh, w: lw, h: rh - 6 };
    drawRow(v, b, id, { steps: open ? cost(s.work, id, s.n) : null, share: open ? cost(s.work, id, s.n) / max : 0, best: open && best.includes(id), guess: g === id });
    if (!s.hidden) v.hit(`v-${id}`, b, v.tr('vTap', { s: v.tr(`s_${id}`) }));
  });
  if (!wide) {
    if (tileH > 60) drawTile(v, { x: 8, y: bottom - tileH + 4, w: lw, h: tileH - 4 }, TILE[s.work]);
    return;
  }
  const x = lw + 24;
  const w = r.w - x - 8;
  drawTile(v, { x, y: 34, w, h: 150 }, TILE[s.work]);
  let ty = 194;
  heading(v, v.tr('vCount'), x, ty + 9);
  ty += 16;
  ty += paragraph(v, v.tr('vCountText'), x, ty, w, { size: 13, maxLines: 5 }) + 8;
  paragraph(v, v.tr('vStory'), x, ty, w, { size: 13, maxLines: Math.max(1, Math.floor((bottom - ty) / 18)) });
}
function drawRow(v: View, b: Rect, id: Structure, o: { steps: number | null; share: number; best: boolean; guess: boolean }): void {
  const g = v.g;
  const color = o.best ? okColor(v) : o.guess && o.steps !== null ? badColor(v) : mainColor(v);
  g.save();
  roundRect(g, b.x, b.y, b.w, b.h, 9);
  g.fillStyle = withAlpha(v.th.text, 0.03);
  g.fill();
  g.strokeStyle = o.best || o.guess ? color : withAlpha(v.th.text, 0.22);
  g.lineWidth = o.best || o.guess ? 2.2 : 1;
  g.stroke();
  g.restore();
  const icon: Rect = { x: b.x + 8, y: b.y + b.h / 2 - 18, w: 46, h: 36 };
  drawIcon(v, icon, id);
  const lines = wrap(v, v.tr(`s_${id}`), b.w - 172, 13.5, 600).slice(0, 2);
  const barY = b.y + b.h - 14;
  const mid = o.steps === null ? b.y + b.h / 2 : b.y + (b.h - 14) / 2;
  lines.forEach((ln, i) => text(v, ln, b.x + 64, mid + (i - (lines.length - 1) / 2) * 17, { size: 13.5, weight: 600, base: 'middle' }));
  text(v, o.steps === null ? '?' : v.fmt.num(o.steps), b.x + b.w - 12, mid, { size: 16, weight: 700, mono: true, align: 'right', base: 'middle', color: o.steps === null ? v.th.muted : color });
  if (o.steps === null) return;
  const full = b.w - 76;
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.08);
  g.fillRect(b.x + 64, barY, full, 6);
  g.fillStyle = color;
  g.fillRect(b.x + 64, barY, Math.max(2, full * o.share), 6);
  g.restore();
  if (o.best || o.guess) text(v, o.best ? '✓' : '✗', b.x + b.w - 14, b.y + 14, { size: 12, weight: 700, align: 'center', base: 'middle', color });
}
/** Kleines Zeichen je Struktur. */
function drawIcon(v: View, r: Rect, id: Structure): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.fillStyle = withAlpha(mainColor(v), 0.25);
  g.lineWidth = 1.4;
  const my = r.y + r.h / 2;
  const link = (a: number, b: number, c: number, d: number) => {
    g.beginPath();
    g.moveTo(a, b);
    g.lineTo(c, d);
    g.stroke();
  };
  const dot = (x: number, y: number) => {
    g.beginPath();
    g.arc(x, y, 4, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  };
  if (id === 'feld')
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.rect(r.x + i * 11, my - 6, 11, 12);
      g.fill();
      g.stroke();
    }
  else if (id === 'liste')
    for (let i = 0; i < 3; i++) {
      if (i < 2) link(r.x + 10 + i * 17, my, r.x + 17 + i * 17, my);
      g.beginPath();
      g.rect(r.x + i * 17, my - 5, 10, 10);
      g.fill();
      g.stroke();
    }
  else if (id === 'flach') {
    const cx = r.x + 22;
    for (const s of [-1, 1]) {
      link(cx, r.y + 5, cx + s * 11, my);
      for (const q of [-5, 5]) {
        link(cx + s * 11, my, cx + s * 11 + q, r.y + 31);
        dot(cx + s * 11 + q, r.y + 31);
      }
      dot(cx + s * 11, my);
    }
    dot(cx, r.y + 5);
  } else {
    for (let i = 0; i < 3; i++) link(r.x + 7 + i * 10, r.y + 4 + i * 9, r.x + 17 + i * 10, r.y + 13 + i * 9);
    for (let i = 0; i < 4; i++) dot(r.x + 7 + i * 10, r.y + 4 + i * 9);
  }
  g.restore();
}
