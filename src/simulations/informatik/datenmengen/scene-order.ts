/** Ansicht „Ordnen“: sechs Dateien von klein nach groß antippen, danach auf der Zehnerleiter ansehen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { heading, measure, text, wrap, type View } from './common';
import { badColor, footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { sizeText } from './size';
import { ROUND, roundOf, sorted, type Thing } from './things';

export interface OrderView {
  round: number;
  list: Thing[];
  /** Schon richtig angetippte Dateien, kleinste zuerst. */
  done: Thing[];
  /** Zuletzt falsch angetippt. */
  wrong: Thing | null;
  hidden: boolean;
}
export function orderView(round: number, count: number, wrong: string): Omit<OrderView, 'hidden'> {
  const list = roundOf(round);
  const done = sorted(list).slice(0, Math.min(Math.max(0, count), ROUND));
  return { round, list, done, wrong: list.find((t) => t.key === wrong && !done.includes(t)) ?? null };
}
export const nextThing = (s: Pick<OrderView, 'list' | 'done'>): Thing | null => sorted(s.list)[s.done.length] ?? null;
export function orderMessage(tv: Tv, s: OrderView): Message {
  const { tr, lang } = tv;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (!nextThing(s)) return { text: tr('oDone', { f: timesText(s.list, tv) }), tone: 'ok' };
  if (s.wrong) return { text: tr('oNo', { a: s.wrong.name[lang], s: sizeText(s.wrong.bytes, lang) }), tone: 'no' };
  const last = s.done.at(-1);
  if (last) return { text: tr('oNext', { a: last.name[lang], s: sizeText(last.bytes, lang) }), tone: 'ok' };
  return { text: tr('oStart'), tone: 'info' };
}
/** So viele Mal passt die kleinste Datei in die größte, als Zehnerpotenz in Worten gerundet. */
function timesText(list: readonly Thing[], tv: Tv): string {
  const all = sorted(list);
  const f = all.at(-1)!.bytes / all[0]!.bytes;
  const names = ['', 'thousand', 'million', 'billion', 'trillion'];
  const k = Math.min(4, Math.floor(Math.log10(f) / 3));
  const x = Number((f / 1000 ** k).toPrecision(2));
  const n = tv.fmt.num(x, 1);
  return k ? tv.tr(`t_${names[k]}`, { x: n, n: x }) : n;
}
export function drawOrder(v: View, r: Rect, s: OrderView): void {
  const wide = !v.compact;
  titleRow(v, v.tr('oTitle', { n: s.round }), r.w, v.tr('oCount', { n: s.done.length, m: ROUND }));
  const bottom = footer(v, r, orderMessage(v, s));
  const w = r.w - 16;
  const top = wide ? 40 : 36;
  const per = wide ? 3 : 2;
  const gap = 8;
  const cw = (w - gap * (per - 1)) / per;
  const h = wide ? 58 : 54;
  s.list.forEach((t, i) => {
    const q: Rect = { x: 8 + (i % per) * (cw + gap), y: top + Math.floor(i / per) * (h + gap), w: cw, h };
    const place = s.done.indexOf(t);
    const col = place >= 0 ? okColor(v) : t === s.wrong ? badColor(v) : mainColor(v);
    const g = v.g;
    g.save();
    roundRect(g, q.x, q.y, q.w, q.h, 9);
    g.fillStyle = withAlpha(col, (place >= 0 || t === s.wrong ? 0.16 : 0.07) * (v.th.dark ? 1.5 : 1));
    g.fill();
    g.strokeStyle = withAlpha(col, 0.8);
    g.lineWidth = t === s.wrong ? 2.4 : 1.2;
    g.setLineDash(t === s.wrong ? [5, 3] : []);
    g.stroke();
    g.restore();
    const lines = wrap(v, t.name[v.lang], cw - 16, 14, 600).slice(0, 2);
    const known = place >= 0 || t === s.wrong;
    const all = known ? [...lines.slice(0, 1), `${place >= 0 ? `${place + 1}. ` : '✗ '}${s.hidden ? '?' : sizeText(t.bytes, v.lang)}`] : lines;
    all.forEach((ln, k) => text(v, ln, q.x + cw / 2, q.y + h / 2 + (k - (all.length - 1) / 2) * 19 + 1, { size: k && known ? 13 : 14, weight: 600, align: 'center', base: 'middle' }));
    if (place < 0 && !s.hidden) v.hit(`o-${t.key}`, q, t.name[v.lang]);
  });
  const y = top + (ROUND / per) * (h + gap) + 6;
  drawLadder(v, { x: 8, y, w, h: bottom - y }, s);
}
/** Achse mit Zehnerpotenzen: Jeder Strich ist zehnmal so groß wie der davor. */
function drawLadder(v: View, r: Rect, s: OrderView): void {
  const wide = !v.compact;
  heading(v, v.tr('oAxis'), r.x, r.y + 10);
  const g = v.g;
  const span = 12.6;
  const marks = [1, 1e3, 1e6, 1e9, 1e12];
  const pos = (b: number) => Math.log10(b) / span;
  if (wide) {
    // Waagrecht: Namen abwechselnd in drei Höhen
    const y = r.y + r.h - 24;
    const at = (b: number) => r.x + 14 + pos(b) * (r.w - 60);
    g.fillStyle = v.th.muted;
    g.fillRect(r.x, y, r.w, 2);
    for (let e = 0; e <= 12; e++) g.fillRect(at(10 ** e), y - (e % 3 ? 3 : 7), 1.5, e % 3 ? 8 : 16);
    for (const m of marks) text(v, sizeText(m, v.lang), at(m), y + 22, { size: 12, align: m === 1 ? 'left' : 'center', color: v.th.muted });
    s.done.forEach((t, i) => {
      const x = at(t.bytes);
      const ty = r.y + 34 + (i % 3) * 30;
      g.fillStyle = warmColor(v);
      g.fillRect(x - 0.75, ty + 6, 1.5, y - ty - 6);
      g.beginPath();
      g.arc(x, y + 1, 5, 0, 2 * Math.PI);
      g.fill();
      // Hintergrund, damit keine fremde Linie durch die Schrift läuft
      const tw = measure(v, t.name[v.lang], 13, 600);
      const tx = x < 90 ? x : x > r.w - 90 ? x - tw : x - tw / 2;
      g.fillStyle = v.th.bg;
      g.fillRect(tx - 2, ty - 12, tw + 4, 16);
      text(v, t.name[v.lang], x, ty, { size: 13, weight: 600, align: x < 90 ? 'left' : x > r.w - 90 ? 'right' : 'center' });
    });
    return;
  }
  // Schmal: senkrecht, klein unten
  const x = r.x + 62;
  const y0 = r.y + r.h - 12;
  const at = (b: number) => y0 - pos(b) * (r.h - 40);
  g.fillStyle = v.th.muted;
  g.fillRect(x, r.y + 18, 2, r.h - 24);
  for (let e = 0; e <= 12; e++) g.fillRect(x - (e % 3 ? 3 : 6), at(10 ** e), e % 3 ? 8 : 14, 1.5);
  for (const m of marks) text(v, sizeText(m, v.lang), x - 10, at(m) + 4, { size: 12, align: 'right', color: v.th.muted });
  let last = Infinity;
  for (const t of s.done) {
    const y = at(t.bytes);
    // Beschriftungen halten Abstand, der Punkt sitzt genau
    const ty = Math.min(y, last - 16);
    last = ty;
    g.fillStyle = warmColor(v);
    g.beginPath();
    g.arc(x + 1, y, 5, 0, 2 * Math.PI);
    g.fill();
    g.strokeStyle = warmColor(v);
    g.beginPath();
    g.moveTo(x + 7, y);
    g.lineTo(x + 24, ty);
    g.stroke();
    text(v, t.name[v.lang], x + 28, ty + 4, { size: 13, weight: 600 });
  }
}
