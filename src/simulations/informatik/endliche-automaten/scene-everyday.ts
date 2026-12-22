/**
 * Ansicht „Alltagsautomat“: Gerät, das seinen Zustand zeigt, dazu das
 * Zustandsdiagramm, Knöpfe für die Ereignisse und der Verlauf.
 */
import type { Rect } from '../../../sim-core';
import { run, stateName } from '../../../sim-core/info';
import { heading, paragraph, text, type View } from './common';
import type { Everyday } from './model';
import { banner, buttonRow, drawGraph } from './scene-parts';
import { drawDevice, drawTile } from './tiles';

export interface EverydayState {
  e: Everyday;
  /** Bisherige Ereignisse als Zeichen. */
  word: string;
}

/** Letztes Ereignis als Satz. */
export function everydayText(v: Pick<View, 'tr' | 'lang'>, s: EverydayState): string {
  const { e, word } = s;
  const p = run(e.dfa, word).path;
  const now = p[p.length - 1]!;
  if (!word) return v.tr('eStart', { s: e.states[now]![v.lang] });
  const before = p[p.length - 2]!;
  const ev = e.events[e.dfa.alphabet.indexOf(word[word.length - 1]!)]![v.lang];
  return v.tr(before === now ? 'eSame' : 'eMove', { e: ev, a: e.states[before]![v.lang], b: e.states[now]![v.lang] });
}

export function drawEveryday(v: View, r: Rect, s: EverydayState): void {
  const { e, word } = s;
  const pad = 8;
  const p = run(e.dfa, word).path;
  const now = p[p.length - 1]!;
  const last = word ? { from: p[p.length - 2]!, sym: e.dfa.alphabet.indexOf(word[word.length - 1]!) } : null;
  const graph = { current: now, active: last, names: e.states.map((q) => q[v.lang]), events: e.events.map((q) => q[v.lang]) };
  const buttons = e.events.map((q, i) => ({ id: `ev${i}`, label: q[v.lang], aria: v.tr('eButton', { e: q[v.lang] }) }));
  const x = r.x + pad;
  const w = r.w - 2 * pad;

  if (v.compact) {
    let y = r.y + 6;
    text(v, e.title[v.lang], x, y + 14, { size: 15, weight: 700 });
    y += 21;
    y += paragraph(v, e.story[v.lang], x, y, w, { size: 13, maxLines: 3 }) + 5;
    drawDevice(v, { x, y, w: 128, h: 96 }, e.id, now);
    text(v, v.tr('eNow'), x + 142, y + 20, { size: 12.5, color: v.th.muted });
    paragraph(v, `${stateName(now)}: ${e.states[now]![v.lang]}`, x + 142, y + 27, w - 142, { size: 16, weight: 700, maxLines: 2 });
    text(v, v.tr(word.length === 1 ? 'eCount1' : 'eCount', { n: word.length }), x + 142, y + 88, { size: 12.5, color: v.th.muted });
    y += 104;
    y += buttonRow(v, x, y, w, buttons, 170) + 7;
    y += banner(v, x, y, w, everydayText(v, s), 'plain', 46) + 7;
    const h = Math.min(290, r.y + r.h - 6 - y);
    drawGraph(v, { x, y, w, h }, e.dfa, graph);
    return;
  }

  const side = 226;
  const gx = x + side + 12;
  const gw = w - side - 12;
  let y = r.y + pad;
  paragraph(v, e.title[v.lang], x, y, side, { size: 16, weight: 700, maxLines: 1 });
  y += 24;
  y += paragraph(v, e.story[v.lang], x, y, side, { size: 13, maxLines: 4 }) + 6;
  const photo = v.image(e.id) !== null;
  const dh = photo ? 150 : 200;
  drawDevice(v, { x, y, w: side, h: dh }, e.id, now);
  y += dh + 6;
  text(v, v.tr('eNow'), x, y + 12, { size: 12.5, color: v.th.muted });
  text(v, `${stateName(now)}: ${e.states[now]![v.lang]}`, x, y + 33, { size: 17, weight: 700 });
  y += 44;
  const rest = r.y + r.h - pad - y;
  if (photo && rest >= 90) drawTile(v, { x, y, w: Math.min(side, 200), h: Math.min(rest, 148) }, e.id);
  else paragraph(v, v.tr('eLimit', { t: e.limit[v.lang] }), x, y + 4, side, { size: 12.5, color: v.th.muted, maxLines: 5 });

  let gy = r.y + pad;
  const gh = r.h - 2 * pad - 36 - 40 - 74;
  drawGraph(v, { x: gx, y: gy, w: gw, h: gh }, e.dfa, graph);
  gy += gh + 8;
  gy += buttonRow(v, gx, gy, gw, buttons, 150) + 8;
  gy += banner(v, gx, gy, gw, everydayText(v, s), 'plain') + 6;
  // Verlauf: die letzten Ereignisse, die in die Zeile passen
  heading(v, v.tr('eLog'), gx, gy + 11);
  const words = [...word].map((c, i) => `${e.events[e.dfa.alphabet.indexOf(c)]![v.lang]} → ${stateName(p[i + 1]!)}`);
  let from = 0;
  const line = () => (from ? '… ' : '') + words.slice(from).join('  ·  ');
  v.g.save();
  v.g.font = `400 12.5px ${v.th.font}`;
  while (from < words.length - 1 && v.g.measureText(line()).width > gw - 6) from++;
  v.g.restore();
  text(v, words.length ? line() : v.tr('eNone'), gx, gy + 29, { size: 12.5, color: words.length ? v.th.text : v.th.muted });
}
