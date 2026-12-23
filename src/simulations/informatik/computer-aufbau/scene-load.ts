/** Ansicht „Reicht der Platz?“: offene Programme im Arbeitsspeicher, Auslagern, Ladezeit vom Massenspeicher. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, measure, text, type View } from './common';
import { DRIVES, loadOf, NEED, PROGRAMS, seconds, SYSTEM, type Load } from './memory';
import { badColor, bars, deepColor, footer, mainColor, okColor, panel, titleRow, valueRows, warmColor, type Bar, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface LoadView extends Load {
  hidden: boolean;
}
export const loadView = (code: string, ram: number, drive: string): Load => loadOf(code, ram, drive);
export const secText = (tv: Pick<Tv, 'fmt'>, s: number): string => `${tv.fmt.num(s, s < 10 ? 1 : 0)} s`;
/** Datenmenge der offenen Programme ohne das System. */
export const openGb = (s: Pick<Load, 'need'>): number => s.need - SYSTEM;

export function loadMessage(tv: Tv, s: LoadView): Message {
  const { tr } = tv;
  if (s.hidden) return { text: tr('pAsk', { r: s.ram }), tone: 'info' };
  if (s.swap > 0) return { text: tr(s.drive === 'hdd' ? 'pSwapHdd' : 'pSwap', { n: s.swap }), tone: 'no' };
  if (s.free === 0) return { text: tr('pFull'), tone: 'info' };
  return { text: tr('pFits', { n: s.free }), tone: 'ok' };
}
export function drawLoad(v: View, r: Rect, s: LoadView): void {
  const { tr } = v;
  const wide = !v.compact;
  titleRow(v, tr('pTitle'), r.w, `${s.ram} GB · ${tr(`drive_${s.drive}`)}`);
  const bottom = footer(v, r, loadMessage(v, s));
  const w = r.w - 16;
  let y = 36;
  heading(v, tr('pOpen'), 8, y + 11);
  y += 18;
  const cols = wide ? 5 : 3;
  const bw = (w - 6 * (cols - 1)) / cols;
  PROGRAMS.forEach((p, i) => {
    const q: Rect = { x: 8 + (i % cols) * (bw + 6), y: y + Math.floor(i / cols) * 54, w: bw, h: 48 };
    const on = s.open.includes(p);
    chip(v, q, '', { active: on, accent: mainColor(v) });
    const mid = q.x + q.w / 2;
    text(v, tr(`prog_${p}`), mid, q.y + 18, { size: wide ? 13.5 : 12.5, weight: 600, align: 'center', base: 'middle' });
    text(v, `${on ? '✓ ' : ''}${NEED[p]} GB`, mid, q.y + 35, { size: 12, align: 'center', base: 'middle', color: v.th.muted });
    v.hit(`o${p}`, q, tr('labProgram', { n: tr(`prog_${p}`), g: NEED[p] }));
  });
  y += Math.ceil(PROGRAMS.length / cols) * 54 + (wide ? 14 : 4);
  heading(v, tr('pRam'), 8, y + 11);
  y += 18;
  const barH = wide ? 58 : 44;
  drawStack(v, { x: 8, y, w, h: barH }, s);
  y += barH + (wide ? 30 : 22);
  const half = wide ? 330 : w;
  const rows: [string, string][] = [
    [tr('pNeed'), s.hidden ? '?' : `${s.need} GB`],
    [tr('pFree'), s.hidden ? '?' : `${s.free} GB`],
    [tr('pMoved'), s.hidden ? '?' : `${s.swap} GB`],
  ];
  const rh = wide ? 26 : 19;
  heading(v, tr('pCount'), 8, y + 11);
  valueRows(v, { x: 8, y: y + 18, w: half, h: 0 }, rows, rh);
  const gb = openGb(s);
  const by = wide ? y : y + 18 + rows.length * rh + 6;
  const bx = wide ? half + 50 : 8;
  heading(v, tr('pTime', { n: s.hidden ? '?' : gb }), bx, by + 11);
  const list: Bar[] = DRIVES.map((d) => {
    const t = seconds(gb, d);
    return { name: `${d === s.drive ? '▸ ' : ''}${tr(`drive_${d}`)}`, value: s.hidden ? null : t, label: secText(v, t), color: d === s.drive ? deepColor(v) : v.th.muted };
  });
  const barsH = Math.max(30, Math.min(wide ? 84 : 72, bottom - by - 20));
  bars(v, { x: bx, y: by + 18, w: r.w - 8 - bx, h: barsH }, list);
  // Unten ist Platz für die beiden Bauteile, um die es geht
  const ty = by + 18 + barsH + 10;
  if (bottom - ty < 60) return;
  const tw = wide ? half : (w - 8) / 2;
  drawTile(v, { x: 8, y: ty, w: tw, h: bottom - ty }, 'riegel', tr('pRam'));
  drawTile(v, { x: wide ? bx : 16 + tw, y: ty, w: wide ? r.w - 8 - bx : tw, h: bottom - ty }, 'ssd', tr('pDisk'));
}
/** Balken: ein Stück je Programm; die Grenze zeigt die Größe des Arbeitsspeichers. */
function drawStack(v: View, r: Rect, s: LoadView): void {
  const g = v.g;
  panel(v, r);
  const total = Math.max(s.ram, s.need);
  const unit = r.w / total;
  const edge = r.x + s.ram * unit;
  const colors = [v.th.muted, mainColor(v), warmColor(v), deepColor(v), okColor(v), badColor(v)];
  let x = r.x;
  const labels: [string, number, number][] = [];
  const piece = (label: string, gb: number, color: string) => {
    const w = gb * unit;
    g.save();
    g.fillStyle = withAlpha(color, 0.35);
    g.fillRect(x, r.y, w, r.h);
    g.strokeStyle = v.th.bg;
    g.lineWidth = 2;
    g.strokeRect(x, r.y, w, r.h);
    g.restore();
    labels.push([label, x, w]);
    x += w;
  };
  // Verdeckt nur die Größe des Arbeitsspeichers zeigen: Die Summe soll man selbst bilden
  if (s.hidden) {
    text(v, '?', r.x + r.w / 2, r.y + r.h / 2, { size: 26, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
    text(v, limitText(v, s.ram), r.x + r.w, r.y + r.h + 15, { size: 12, weight: 700, align: 'right' });
    return;
  }
  piece(v.tr('pSystem'), SYSTEM, colors[0]!);
  s.open.forEach((p) => piece(v.tr(`prog_${p}`), NEED[p], colors[PROGRAMS.indexOf(p) + 1]!));
  if (s.swap > 0) {
    // Was nicht mehr passt, ist schraffiert
    g.save();
    g.beginPath();
    g.rect(edge, r.y, r.x + r.w - edge, r.h);
    g.clip();
    g.strokeStyle = badColor(v);
    g.lineWidth = 1.5;
    for (let k = edge - r.h; k < r.x + r.w; k += 9) {
      g.beginPath();
      g.moveTo(k, r.y + r.h);
      g.lineTo(k + r.h, r.y);
      g.stroke();
    }
    g.restore();
  }
  g.fillStyle = s.swap > 0 ? badColor(v) : v.th.text;
  g.fillRect(Math.min(edge, r.x + r.w - 1) - 1.5, r.y - 5, 3, r.h + 10);
  // Namen zuletzt und auf hellem Grund, damit sie auf der Schraffur lesbar bleiben
  for (const [label, lx, w] of labels) {
    const full = measure(v, label, 12, 600);
    const s1 = full < w - 10 ? label : w > 16 ? label[0]! : '';
    if (!s1) continue;
    const tw = measure(v, s1, 12, 600) + 8;
    g.save();
    roundRect(g, lx + (w - tw) / 2, r.y + r.h / 2 - 9, tw, 18, 4);
    g.fillStyle = withAlpha(v.th.bg, 0.8);
    g.fill();
    g.restore();
    text(v, s1, lx + w / 2, r.y + r.h / 2, { size: 12, weight: 600, align: 'center', base: 'middle' });
  }
  const left = edge < r.x + 90;
  text(v, limitText(v, s.ram), left ? edge : Math.min(edge, r.x + r.w), r.y + r.h + 15, { size: 12, weight: 700, align: left ? 'left' : 'right' });
}
const limitText = (v: View, ram: number): string => v.tr('pLimit', { n: ram });
