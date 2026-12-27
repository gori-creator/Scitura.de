/** Ansicht „Speichern“: Was steht im Arbeitsspeicher, was auf dem Massenspeicher, was bleibt ohne Strom? */
import type { Rect } from '../../../sim-core';
import { chip, heading, measure, paragraph, text, type View } from './common';
import { can, DOC_MAX, MAX_ACTIONS, readRun, unsaved, type Action, type Machine } from './memory';
import { box, deepColor, footer, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface SaveView {
  run: readonly Action[];
  state: Machine;
  before: Machine;
  hidden: boolean;
}
export const saveView = (code: string): Omit<SaveView, 'hidden'> => readRun(code);
/** Anfang des Textes mit `n` Wörtern. */
export const docText = (tv: Pick<Tv, 'tr'>, n: number): string[] => tv.tr('doc').split(' ').slice(0, n);

export function saveMessage(tv: Tv, s: SaveView): Message {
  const { tr } = tv;
  const { state: m, run } = s;
  const last = run.at(-1);
  // Verdeckt: Nach dem Ausschalten soll man selbst überlegen, was noch da ist
  if (s.hidden) return { text: tr('sAsk'), tone: 'info' };
  if (!last) return { text: tr('sStart', { n: m.disk }), tone: 'info' };
  if (last === 'o') return { text: tr('sOpen', { n: m.ram! }), tone: 'info' };
  if (last === 't') return { text: tr('sType', { n: unsaved(m) }), tone: 'info' };
  if (last === 's') return { text: tr('sSave', { n: m.disk }), tone: 'ok' };
  if (last === 'e') return { text: tr('sOn', { n: m.disk }), tone: 'info' };
  return m.lost > 0 ? { text: tr('sLost', { n: m.lost, d: m.disk }), tone: 'no' } : { text: tr('sOff', { n: m.disk }), tone: 'ok' };
}
const BUTTONS: readonly Action[] = ['o', 't', 's', 'x', 'e'];
export function drawSave(v: View, r: Rect, s: SaveView): void {
  const { tr } = v;
  const wide = !v.compact;
  const { state: m } = s;
  titleRow(v, tr('sTitle'), r.w, tr(m.on ? 'sPowerOn' : 'sPowerOff'));
  const bottom = footer(v, r, saveMessage(v, s));
  const rows = wide ? 1 : 2;
  const cols = wide ? 5 : 3;
  const bh = 48;
  const left = wide ? 510 : r.w - 16;
  const top = 38;
  const stage = Math.max(60, bottom - top - rows * (bh + 6) - 8);
  const gap = wide ? 16 : 12;
  const a: Rect = wide ? { x: 8, y: top, w: (left - gap) / 2, h: stage } : { x: 8, y: top, w: left, h: (stage - gap) / 2 };
  const b: Rect = wide ? { ...a, x: a.x + a.w + gap } : { ...a, y: a.y + a.h + gap };
  const veil = s.hidden && s.run.includes('x');
  drawStore(v, a, warmColor(v), tr('sRam'), tr('sRamSub'), !m.on ? tr('sEmpty') : m.ram === null ? tr('sClosed') : null, m.ram ?? 0, m.disk, veil);
  drawStore(v, b, deepColor(v), tr('sDisk'), tr('sDiskSub'), null, m.disk, m.disk, veil);
  const y = top + stage + 8;
  const bw = (left - 6 * (cols - 1)) / cols;
  BUTTONS.forEach((k, i) => {
    const q: Rect = { x: 8 + (i % cols) * (bw + 6), y: y + Math.floor(i / cols) * (bh + 6), w: bw, h: bh };
    const on = s.run.length < MAX_ACTIONS && can(m, k);
    chip(v, q, tr(`act_${k}`), { disabled: !on, size: wide ? 13.5 : 12.5 });
    if (on) v.hit(`a${k}`, q, tr(`act_${k}`));
  });
  if (!wide) return;
  const x = left + 28;
  const w = r.w - 8 - x;
  heading(v, tr('sLike'), x, top + 11);
  const h = (bottom - top - 24) / 2;
  drawTile(v, { x, y: top + 18, w, h }, 'schreibtisch', tr('capDesk'));
  drawTile(v, { x, y: top + 24 + h, w, h }, 'regal', tr('capShelf'));
}
/** Ein Speicher mit seinem Text; Wörter, die nur hier stehen, sind markiert. */
function drawStore(v: View, r: Rect, color: string, title: string, sub: string, note: string | null, n: number, saved: number, veil: boolean): void {
  const g = v.g;
  box(v, r, color, { fill: 0.08, dash: note !== null });
  text(v, title, r.x + 12, r.y + 21, { size: 14, weight: 700 });
  if (!veil && !note) text(v, v.tr('sWords', { n, m: DOC_MAX }), r.x + r.w - 12, r.y + 21, { size: 12.5, weight: 700, align: 'right' });
  let y = r.y + 28;
  y += paragraph(v, sub, r.x + 12, y, r.w - 24, { size: 12, color: v.th.muted, maxLines: 2 }) + 4;
  if (veil || note) {
    text(v, veil ? '?' : note!, r.x + r.w / 2, (y + r.y + r.h) / 2, { size: veil ? 34 : 14, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
    return;
  }
  const size = v.compact ? 14 : 16;
  const lh = size * 1.55;
  let x = r.x + 12;
  y += size + 2;
  docText(v, n).forEach((word, i) => {
    const fresh = i >= saved;
    const w = measure(v, word, size, fresh ? 700 : 500);
    if (x + w > r.x + r.w - 12) {
      x = r.x + 12;
      y += lh;
    }
    text(v, word, x, y, { size, weight: fresh ? 700 : 500 });
    if (fresh) {
      // Noch nicht gespeichert: fett und unterstrichen
      g.fillStyle = color;
      g.fillRect(x, y + 4, w, 2.5);
    }
    x += w + size * 0.32;
  });
  if (n > saved) text(v, v.tr('sFresh'), r.x + 12, r.y + r.h - 10, { size: 11.5, color: v.th.muted });
}
