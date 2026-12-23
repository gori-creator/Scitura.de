/** Ansicht „Vergleich“: offen, verschlüsselt, versteckt oder beides – was erfahren andere, was kommt an? */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, type View } from './common';
import { COVER, NOTE, NOTE_EN } from './data';
import { caesar, compress, embed, EVENTS, messageBits, outcome, picture, SHIFT, WAYS, type Event, type Outcome, type Pixels, type Way } from './model';
import { badColor, drawPixels, fitImage, footer, mainColor, okColor, titleRow, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface CompareState {
  way: Way;
  event: Event;
  message: string;
  /** Was verschickt wird: Text oder Bild. */
  sent: string;
  image: Pixels | null;
  result: Outcome;
  hidden: boolean;
}
export function compareState(way: Way, event: Event, lang: 'de' | 'en'): Omit<CompareState, 'hidden'> {
  const message = lang === 'de' ? NOTE : NOTE_EN;
  const cover = picture(COVER);
  const sent = way === 'krypt' || way === 'beides' ? caesar(message, SHIFT) : message;
  const img = way === 'steg' || way === 'beides' ? embed(cover, messageBits(sent), 1) : null;
  return { way, event, message, sent, image: img && event === 'komprimiert' ? compress(img) : img, result: outcome(message, way, event, cover) };
}
export function compareMessage(v: Tv, s: CompareState): Message {
  if (s.hidden) return { text: v.tr('cAsk'), tone: 'info' };
  const q = s.result;
  if (q.received === null) return { text: v.tr('cLost'), tone: 'no' };
  if (q.readable) return { text: v.tr(s.way === 'steg' ? 'cFoundPlain' : 'cPlain'), tone: 'no' };
  if (q.noticed) return { text: v.tr(s.way === 'beides' ? 'cFoundSecret' : 'cSecret'), tone: 'info' };
  return { text: v.tr('cUnnoticed'), tone: 'ok' };
}
export function drawCompare(v: View, r: Rect, s: CompareState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('cTitle'), r.w);
  const end = footer(v, r, compareMessage(v, s));
  const cols = wide ? 4 : 2;
  const w = (r.w - 16 - 6 * (cols - 1)) / cols;
  heading(v, v.tr('cWay'), 8, 42);
  WAYS.forEach((k, i) => {
    const q: Rect = { x: 8 + (i % cols) * (w + 6), y: 48 + Math.floor(i / cols) * 50, w, h: 44 };
    chip(v, q, v.tr(`way_${k}`), { active: k === s.way, size: wide ? 13 : 12.5 });
    v.hit(`w${i}`, q, v.tr(`way_${k}`));
  });
  let y = 48 + (4 / cols) * 50 + 4;
  heading(v, v.tr('cEvent'), 8, y + 10);
  y += 16;
  const ew = wide ? (r.w - 28) / 3 : r.w - 16;
  const eh = wide ? 44 : 44;
  EVENTS.forEach((k, i) => {
    const q: Rect = wide ? { x: 8 + i * (ew + 6), y, w: ew, h: eh } : { x: 8, y: y + i * (eh + 5), w: ew, h: eh };
    chip(v, q, v.tr(`event_${k}`), { active: k === s.event, size: wide ? 13 : 12.5 });
    v.hit(`e${i}`, q, v.tr(`event_${k}`));
  });
  y += wide ? eh + 12 : (eh + 5) * 3 + 6;
  if (wide) {
    drawSent(v, { x: 8, y, w: 236, h: end - y }, s);
    drawSide(v, { x: 258, y, w: 238, h: end - y }, s, 'other');
    drawSide(v, { x: 508, y, w: r.w - 516, h: end - y }, s, 'receiver');
    return;
  }
  drawSent(v, { x: 8, y, w: r.w - 16, h: 104 }, s);
  y += 112;
  const half = (r.w - 24) / 2;
  drawSide(v, { x: 8, y, w: half, h: end - y }, s, 'other');
  drawSide(v, { x: 16 + half, y, w: half, h: end - y }, s, 'receiver');
}
function frame(v: View, r: Rect, color: string): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(color, v.th.dark ? 0.12 : 0.06);
  g.fill();
  g.strokeStyle = withAlpha(color, 0.6);
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
}
/** Was unterwegs zu sehen ist: Zettel mit Text oder Bild. */
function drawSent(v: View, r: Rect, s: CompareState): void {
  heading(v, v.tr('cSent'), r.x, r.y + 12);
  const box: Rect = { x: r.x, y: r.y + 20, w: r.w, h: Math.max(30, r.h - 20) };
  if (s.image) {
    const img = fitImage({ x: box.x, y: box.y, w: box.w, h: box.h });
    drawPixels(v, { ...img, x: box.x + (v.compact ? 0 : (box.w - img.w) / 2) }, s.image);
    if (!v.compact) {
      if (box.h - img.h > 40) paragraph(v, v.tr('cInside'), box.x, box.y + img.h + 10, box.w, { size: 12.5, color: v.th.muted, maxLines: 3 });
    } else paragraph(v, v.tr('cInside'), box.x + img.w + 12, box.y, box.w - img.w - 12, { size: 12.5, color: v.th.muted, maxLines: 5 });
    return;
  }
  frame(v, box, mainColor(v));
  const small = box.h < 120;
  text(v, s.sent, box.x + box.w / 2, box.y + (small ? box.h / 2 : 28), { size: 16, weight: 700, align: 'center', base: 'middle', mono: true });
  if (!small) drawTile(v, { x: box.x + 10, y: box.y + 50, w: box.w - 20, h: Math.min(130, box.h - 60) }, s.way === 'krypt' ? 'scheibe' : 'zettel');
}
/** Kasten für die fremde Person oder für die Person, die die Nachricht bekommen soll. */
function drawSide(v: View, r: Rect, s: CompareState, who: 'other' | 'receiver'): void {
  const q = s.result;
  const good = who === 'other' ? !q.readable : q.received !== null;
  const col = s.hidden ? v.th.muted : good ? okColor(v) : badColor(v);
  heading(v, v.tr(who === 'other' ? 'cOther' : 'cReceiver'), r.x, r.y + 12);
  const box: Rect = { x: r.x, y: r.y + 20, w: r.w, h: Math.max(40, r.h - 20) };
  frame(v, box, col);
  if (s.hidden) {
    text(v, '?', box.x + box.w / 2, box.y + box.h / 2, { size: 30, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
    return;
  }
  const value = who === 'other' ? q.seen : q.received;
  const key = who === 'receiver' ? (value === null ? 'cGetNothing' : s.way === 'krypt' || s.way === 'beides' ? 'cGetDecrypt' : 'cGet') : value === null ? 'cSeeNothing' : q.readable ? 'cSeeAll' : 'cSeeSecret';
  let y = box.y + 10;
  y += paragraph(v, `${good ? '✓' : '✗'} ${v.tr(key)}`, box.x + 10, y, box.w - 20, { size: v.compact ? 12.5 : 13.5, weight: 600, maxLines: 5 }) + 8;
  if (value !== null) {
    text(v, value, box.x + 10, y + 14, { size: v.compact ? 13 : 16, weight: 700, mono: true });
    y += 26;
  }
  const left = box.y + box.h - y;
  if (left > 66) drawTile(v, { x: box.x + 8, y, w: box.w - 16, h: Math.min(120, left - 8) }, who === 'other' ? 'lupe' : value === null ? 'papierkorb' : 'umschlag');
}
