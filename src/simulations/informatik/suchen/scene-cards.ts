/**
 * Ansicht „Karten aufdecken“: verdeckte Karten, sortiert oder gemischt. Wer
 * sortierte Karten in der Mitte aufdeckt, kommt mit wenigen aus.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chip, paragraph, text, type View } from './common';
import { drawTile } from './tiles';
import { deckBest, possiblePlaces, type CardDeck } from './model';

export interface CardsState {
  deck: CardDeck;
  open: number[];
  /** „Ist nicht dabei“ gewählt. */
  gaveUp: boolean;
  /** Karten, die nicht mehr infrage kommen, markieren. */
  help: boolean;
  mayMiss: boolean;
}

export type CardsPhase = 'start' | 'open' | 'found' | 'absentOk' | 'absentEarly' | 'absentWrong';

export function cardsPhase(s: CardsState): CardsPhase {
  if (s.open.some((i) => i === s.deck.place)) return 'found';
  if (s.gaveUp) {
    if (s.deck.place >= 0) return 'absentWrong';
    return possiblePlaces(s.deck, s.open).length === 0 ? 'absentOk' : 'absentEarly';
  }
  return s.open.length ? 'open' : 'start';
}

export function cardsDone(s: CardsState): boolean {
  const p = cardsPhase(s);
  return p === 'found' || p === 'absentOk' || p === 'absentEarly' || p === 'absentWrong';
}

export function cardsMessage(v: Pick<View, 'tr'>, s: CardsState): { text: string; tone: 'info' | 'ok' | 'no' } {
  const { deck } = s;
  const k = s.open.length;
  const cards = v.tr(k === 1 ? 'cCard1' : 'cCards', { k });
  const best = deckBest(deck);
  const ref = v.tr(deck.sorted ? 'cRefSorted' : 'cRefMixed', { b: best.worst });
  switch (cardsPhase(s)) {
    case 'found':
      return { text: `${v.tr('cFound', { x: deck.target, cards })} ${ref}`, tone: 'ok' };
    case 'absentOk':
      return { text: `${v.tr('cAbsentOk', { x: deck.target, cards })} ${ref}`, tone: 'ok' };
    case 'absentEarly':
      return { text: v.tr('cAbsentEarly', { x: deck.target, n: possiblePlaces(deck, s.open).length }), tone: 'no' };
    case 'absentWrong':
      return { text: v.tr('cAbsentWrong', { x: deck.target, i: deck.place }), tone: 'no' };
    case 'start':
      return { text: v.tr(!deck.sorted ? 'cStartMixed' : Number.isNaN(Number(deck.labels[0])) ? 'cStartAZ' : 'cStartSorted'), tone: 'info' };
    default: {
      const last = s.open[k - 1]!;
      const label = deck.labels[last]!;
      if (!deck.sorted) return { text: v.tr('cNotIt', { c: label, x: deck.target }), tone: 'info' };
      const left = possiblePlaces(deck, s.open).length;
      if (left === 0) return { text: v.tr('cNoneLeft'), tone: 'info' };
      return { text: v.tr(deck.keys[last]! < deck.targetKey ? 'cRight' : 'cLeft', { c: label, x: deck.target }), tone: 'info' };
    }
  }
}

function drawCardBack(v: View, r: Rect, color: string): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 7);
  g.fillStyle = withAlpha(color, v.th.dark ? 0.42 : 0.24);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = 1.5;
  g.stroke();
  roundRect(g, r.x + 5, r.y + 5, r.w - 10, r.h - 10, 4);
  g.strokeStyle = withAlpha(color, 0.5);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
}

export function drawCards(v: View, r: Rect, s: CardsState): void {
  const wide = !v.compact && r.w >= 600;
  const pad = wide ? 14 : 8;
  const { deck } = s;
  const n = deck.labels.length;
  const done = cardsDone(s);
  const sideW = wide ? 206 : 0;
  const x = r.x + pad;
  const w = r.w - 2 * pad - (wide ? sideW + 18 : 0);
  let y = r.y + pad;
  text(v, v.tr('cTitle', { x: deck.target }), x, y + 16, { size: wide ? 18 : 16, weight: 700 });
  if (!wide) text(v, v.tr('cCount', { k: s.open.length }), x + w, y + 16, { size: 13, weight: 700, align: 'right' });
  y += 28;
  const msg = cardsMessage(v, s);
  const tone = msg.tone === 'ok' ? v.th.series[2]! : msg.tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
  const msgH = wide ? 60 : 82;
  card(v, { x, y, w, h: msgH }, tone);
  paragraph(v, (msg.tone === 'ok' ? '✓ ' : '') + msg.text, x + 12, y + 9, w - 22, { size: wide ? 14.5 : 13.5, weight: 500, maxLines: wide ? 2 : 4 });
  y += msgH + 14;

  // Karten im Raster, Reihenfolge zeilenweise
  const absentH = s.mayMiss && !done ? 54 : 0;
  const areaH = r.y + r.h - pad - y - absentH;
  const cols = wide ? Math.min(8, Math.max(4, n <= 7 ? n : n <= 15 ? 5 : 8)) : n <= 8 ? 4 : 5;
  const rows = Math.ceil(n / cols);
  const gap = 6;
  const cw = Math.min(100, (w - gap * (cols - 1)) / cols);
  const rowPitch = Math.min(104, areaH / rows);
  const ch = rowPitch - 17;
  const possible = new Set(possiblePlaces(deck, s.open));
  const x0 = x + (w - cols * cw - (cols - 1) * gap) / 2;
  for (let i = 0; i < n; i++) {
    const c: Rect = { x: x0 + (i % cols) * (cw + gap), y: y + Math.floor(i / cols) * rowPitch, w: cw, h: ch };
    const isOpen = s.open.includes(i);
    const reveal = done && i === deck.place;
    const g = v.g;
    if (isOpen || reveal) {
      const hit = i === deck.place;
      const color = hit ? v.th.series[2]! : withAlpha(v.th.text, 0.5);
      g.save();
      roundRect(g, c.x, c.y, c.w, c.h, 7);
      g.fillStyle = hit ? withAlpha(v.th.series[2]!, v.th.dark ? 0.3 : 0.16) : v.th.bg;
      g.fill();
      g.strokeStyle = color;
      g.lineWidth = hit ? 3 : 1.5;
      g.stroke();
      g.restore();
      const label = deck.labels[i]!;
      text(v, label, c.x + c.w / 2, c.y + c.h / 2 + 1, { size: label.length > 3 ? (wide ? 14 : 12.5) : 18, weight: 700, align: 'center', base: 'middle' });
      const k = s.open.indexOf(i);
      if (k >= 0 && c.h >= 40) text(v, `${k + 1}.`, c.x + 5, c.y + 12, { size: 11, color: v.th.muted });
      if (hit) text(v, '✓', c.x + c.w - 6, c.y + 13, { size: 13, weight: 700, align: 'right', color: v.th.series[2]! });
    } else {
      const out = s.help && s.open.length > 0 && !possible.has(i);
      drawCardBack(v, c, out ? withAlpha(v.th.text, 0.28) : v.th.series[0]!);
      if (out) {
        g.save();
        g.strokeStyle = withAlpha(v.th.text, 0.45);
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(c.x + 8, c.y + c.h - 8);
        g.lineTo(c.x + c.w - 8, c.y + 8);
        g.stroke();
        g.restore();
      }
      if (!done) v.hit(`card${i}`, { x: c.x, y: c.y, w: c.w, h: c.h }, v.tr('cBack', { i }));
    }
    text(v, String(i), c.x + c.w / 2, c.y + c.h + 12, { size: 11, color: v.th.muted, align: 'center' });
  }
  if (absentH) {
    const b: Rect = { x: x + w / 2 - 110, y: r.y + r.h - pad - 46, w: 220, h: 46 };
    chip(v, b, v.tr('cAbsent', { x: deck.target }), { size: 14 });
    v.hit('absent', b, v.tr('cAbsent', { x: deck.target }));
  }

  if (wide) {
    const sx = r.x + r.w - pad - sideW;
    drawTile(v, { x: sx, y: r.y + pad, w: sideW, h: 206 }, deck.sorted ? 'regal' : 'karten', v.tr(deck.sorted ? 'tileRegal' : 'tileKarten'));
    let sy = r.y + pad + 224;
    text(v, v.tr('cOpened'), sx, sy + 14, { size: 13, color: v.th.muted });
    text(v, String(s.open.length), sx + sideW, sy + 16, { size: 20, weight: 700, mono: true, align: 'right' });
    sy += 30;
    if (deck.sorted && s.help) {
      text(v, v.tr('cPossible'), sx, sy + 14, { size: 13, color: v.th.muted });
      text(v, String(done ? 0 : possible.size), sx + sideW, sy + 16, { size: 20, weight: 700, mono: true, align: 'right' });
      sy += 30;
    }
    if (done) paragraph(v, v.tr(deck.sorted ? 'cWhySorted' : 'cWhyMixed'), sx, sy + 6, sideW, { size: 12.5, color: v.th.muted, maxLines: 7 });
  }
}
