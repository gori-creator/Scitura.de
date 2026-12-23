/**
 * Ansicht „Gesicherte Verbindung“: die Schritte als Karten mit Richtungsangabe
 * (keine beschrifteten Pfeile), daneben das Browserfenster.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, card, drawLock, fitted, paragraph, paragraphHeight, text, title, type View } from './common';
import { FLOW_STEPS, SHOP, type Exchange } from './model';
import { drawTiles } from './tiles';

export interface FlowState {
  step: number;
  ke: Exchange;
}

export interface FlowCard {
  head: string;
  dir: string;
  body: string;
}

export function flowCards(v: Pick<View, 'tr'>, s: FlowState): FlowCard[] {
  const t = (k: string) => v.tr(k, { host: SHOP });
  return [
    { head: t('f1h'), dir: t('fToServer'), body: t('f1') },
    { head: t('f2h'), dir: t('fToBrowser'), body: t('f2') },
    { head: t('f3h'), dir: t('fLocal'), body: t('f3') },
    { head: t('f4h'), dir: s.ke === 'dh' ? t('fBoth') : t('fToServer'), body: t(s.ke === 'dh' ? 'f4dh' : 'f4rsa') },
    { head: t('f5h'), dir: t('fLocalBoth'), body: t(s.ke === 'dh' ? 'f5' : 'f5rsa') },
    { head: t('f6h'), dir: t('fBoth'), body: t('f6') },
  ];
}

export function flowMessage(v: Pick<View, 'tr'>, s: FlowState): string {
  const c = flowCards(v, s)[s.step - 1]!;
  return `${c.head}: ${c.body}`;
}

function browserBar(v: View, r: Rect, s: FlowState): void {
  box(v, r, { radius: 8 });
  const done = s.step >= FLOW_STEPS;
  const col = done ? v.th.series[2]! : v.th.muted;
  drawLock(v, r.x + 18, r.y + r.h / 2 + 2, 24, col, !done);
  fitted(v, `${done ? 'https://' : ''}${SHOP}`, r.x + 36, r.y + r.h / 2, r.w - 44, { size: 13.5, mono: true, weight: 700, base: 'middle' });
}

export function drawFlow(v: View, r: Rect, s: FlowState): void {
  const x = 8;
  const w = r.w - 16;
  const bottom = r.h - 8;
  let y = title(v, v.tr('fTitle'), x, w, v.tr('stepOf', { i: s.step, n: FLOW_STEPS }));
  const wide = w >= 560;
  const lw = wide ? Math.round(w * 0.62) : w;
  const cards = flowCards(v, s);
  const note = v.tr(s.ke === 'dh' ? 'fNoteDh' : 'fNoteRsa');
  if (!wide) {
    browserBar(v, { x, y, w, h: 32 }, s);
    y += 40;
  }
  const top = y;
  cards.forEach((c, i) => {
    const k = i + 1;
    const current = k === s.step;
    const shown = k < s.step;
    const col = k === 6 ? v.th.series[2]! : k <= 2 ? v.th.series[4]! : v.th.series[0]!;
    // Schmal: nur der aktuelle Schritt zeigt seinen Text
    const open = current || (wide && shown);
    const size = v.compact ? 12.5 : 13;
    const h = open ? 26 + paragraphHeight(v, c.body, lw - 22, size) + 4 : 24;
    if (current) card(v, { x, y, w: lw, h }, col);
    else box(v, { x, y, w: lw, h }, { fill: withAlpha(col, shown ? 0.07 : 0.02), radius: 8 });
    const dimmed = k > s.step ? v.th.muted : v.th.text;
    fitted(v, c.head, x + 10, y + 12, lw * 0.6, { size: 13, weight: 700, base: 'middle', color: dimmed });
    fitted(v, c.dir, x + lw - 10, y + 12, lw * 0.4 - 12, { size: 12, align: 'right', base: 'middle', color: v.th.muted });
    if (open) paragraph(v, c.body, x + 10, y + 23, lw - 22, { size });
    y += h + 4;
  });
  if (wide) {
    const rx = x + lw + 12;
    const rw = w - lw - 12;
    let ry = top;
    browserBar(v, { x: rx, y: ry, w: rw, h: 34 }, s);
    ry += 40;
    ry += paragraph(v, v.tr(s.step >= FLOW_STEPS ? 'fLockYes' : 'fLockWait'), rx, ry, rw, { size: 12.5, weight: 700 }) + 6;
    ry += banner(v, rx, ry, rw, note, 'info') + 8;
    ry += paragraph(v, v.tr('fMore'), rx, ry, rw, { size: 12.5, color: v.th.muted }) + 8;
    drawTiles(v, { x: rx, y: ry, w: rw, h: bottom - ry }, ['laptop', 'server'], 110);
  } else {
    y += banner(v, x, y + 2, w, note, 'info') + 8;
    text(v, v.tr('fMore'), x, y + 10, { size: 12, color: v.th.muted });
    y += 18;
    if (bottom - y > 56) drawTiles(v, { x, y, w, h: bottom - y }, ['laptop', 'server', 'ausweis'], 170);
  }
}
