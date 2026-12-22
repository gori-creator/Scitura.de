/**
 * Ansicht „Wie sicher?“: Schlüsselräume vergleichen, zweimal verschlüsseln,
 * Prinzip von Kerckhoffs.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { caesar, caesarAlphabet, letterIndex, mod } from '../../../sim-core/info';
import { chip, heading, paragraph, text, type View } from './common';
import { bigText, digitsFmt, durationText, KERCKHOFFS, KEY_SPACES, log10Big, superscript, type CipherId, type Knows } from './model';
import { banner, cipherBlock, cipherColor, letterCell, plainColor, type Tone } from './scene-parts';
import { drawTile } from './tiles';

export type Topic = 'raum' | 'doppelt' | 'kerck';

export interface SafeState {
  topic: Topic;
  /** Versuche pro Sekunde als Zehnerpotenz. */
  rate: number;
  k1: number;
  k2: number;
  letter: string;
  cipher: CipherId;
  knows: Knows;
  /** Ergebnisse verdecken (Aufgabenlink). */
  hidden?: boolean;
}

type Tr = Pick<View, 'tr' | 'lang' | 'fmt'>;

export const CIPHERS: readonly CipherId[] = ['caesar', 'tausch', 'modern'];
export const KNOWS: readonly Knows[] = ['nichts', 'verfahren', 'schluessel'];

/** Zeit für alle Schlüssel des Raums Nr. i bei 10^rate Versuchen pro Sekunde. */
export function timeFor(i: number, rate: number, v: Pick<View, 'lang' | 'fmt'>): string {
  return durationText(log10Big(KEY_SPACES[i]!.keys) - rate, v.lang, digitsFmt(v.fmt));
}

export function safeMessage(v: Tr, s: SafeState): { text: string; tone: Tone } {
  if (s.hidden && s.topic !== 'kerck') return { text: v.tr('guess'), tone: 'info' };
  if (s.topic === 'raum') return { text: v.tr('kMsg', { t: timeFor(3, s.rate, v), c: timeFor(0, s.rate, v) }), tone: 'info' };
  if (s.topic === 'doppelt') {
    const k = mod(s.k1 + s.k2);
    return { text: v.tr(k === 0 ? 'xZero' : 'xSum', { a: s.k1, b: s.k2, k }), tone: k === 0 ? 'no' : 'info' };
  }
  const o = KERCKHOFFS[s.cipher][s.knows];
  return { text: o.text[v.lang], tone: o.safe === 'yes' ? 'ok' : o.safe === 'no' ? 'no' : 'info' };
}

export function drawSafe(v: View, r: Rect, s: SafeState): void {
  if (s.topic === 'raum') drawSpaces(v, r, s);
  else if (s.topic === 'doppelt') drawDouble(v, r, s);
  else drawKerckhoffs(v, r, s);
}

function drawSpaces(v: View, r: Rect, s: SafeState): void {
  const x = 8;
  const w = r.w - 16;
  let y = 6;
  y += paragraph(v, v.tr('kTitle'), x, y, w, { size: v.compact ? 14.5 : 16, weight: 700, maxLines: 2 }) + 2;
  y += paragraph(v, v.tr('kAssume', { r: s.rate === 0 ? '1' : s.rate < 6 ? v.fmt.num(10 ** s.rate, 0) : `10${superscript(s.rate)}` }), x, y, w, { size: 13, color: v.th.muted, maxLines: 3 }) + 8;
  const logs = KEY_SPACES.map((k) => log10Big(k.keys));
  const max = Math.max(...logs);
  const fmt = digitsFmt(v.fmt);
  const rowH = v.compact ? 72 : 56;
  KEY_SPACES.forEach((k, i) => {
    const mine = k.id === 'caesar' || k.id === 'tausch';
    const col = mine ? cipherColor(v) : v.th.series[4]!;
    const keys = `${k.how} ${logs[i]! < 6 ? '=' : '≈'} ${bigText(logs[i]!, fmt)}`;
    const t = s.hidden ? '?' : timeFor(i, s.rate, v);
    text(v, k.name[v.lang], x, y + 13, { size: 13.5, weight: 700 });
    let by = y + 20;
    if (v.compact) {
      text(v, v.tr('kKeys', { n: keys }), x, y + 30, { size: 12.5 });
      text(v, v.tr('kTime', { t }), x, y + 47, { size: 12.5, color: v.th.muted });
      by = y + 52;
    } else {
      text(v, v.tr('kKeys', { n: keys }), x + w * 0.36, y + 13, { size: 13 });
      text(v, v.tr('kTime', { t }), x + w, y + 13, { size: 13, align: 'right', color: v.th.muted });
    }
    const g = v.g;
    const bh = v.compact ? 10 : 16;
    g.save();
    roundRect(g, x, by, w, bh, 4);
    g.fillStyle = withAlpha(v.th.text, 0.07);
    g.fill();
    roundRect(g, x, by, Math.max(6, (w * logs[i]!) / max), bh, 4);
    g.fillStyle = withAlpha(col, 0.75);
    g.fill();
    g.restore();
    y += rowH;
  });
  y += paragraph(v, v.tr('kScale'), x, y - 4, w, { size: 12, color: v.th.muted, maxLines: 2 }) + 2;
  const msg = safeMessage(v, s);
  if (v.compact) {
    y += banner(v, x, y, w, msg.text, msg.tone) + 8;
    return;
  }
  const tw = 170;
  drawTile(v, { x, y: y + 2, w: tw, h: r.h - y - 10 }, 'schloss');
  drawTile(v, { x: x + tw + 10, y: y + 2, w: tw, h: r.h - y - 10 }, 'rechner');
  banner(v, x + 2 * (tw + 10) + 4, y + 2, w - 2 * (tw + 10) - 4, msg.text, msg.tone, r.h - y - 10);
}

function drawDouble(v: View, r: Rect, s: SafeState): void {
  const x = 8;
  const w = r.w - 16;
  const k = mod(s.k1 + s.k2);
  let y = 6;
  text(v, v.tr('xTitle'), x, y + 15, { size: v.compact ? 14.5 : 16, weight: 700 });
  y += 24;
  y += paragraph(v, v.tr('xIntro'), x, y, w, { size: 13, color: v.th.muted, maxLines: 3 }) + 10;
  const first = caesarAlphabet(s.k1);
  const both = s.hidden ? '?'.repeat(26) : caesarAlphabet(k);
  const rows: [string, string, string][] = [
    [v.tr('plain'), caesarAlphabet(0), plainColor(v)],
    [v.tr('xAfter1', { k: s.k1 }), first, v.th.series[4]!],
    [v.tr('xAfter2', { k: s.k2 }), both, cipherColor(v)],
  ];
  const cols = v.compact ? 13 : 26;
  const cw = w / cols;
  const ch = v.compact ? 23 : 30;
  const sel = letterIndex(s.letter);
  for (let part = 0; part < 26 / cols; part++) {
    rows.forEach(([label, abc, color]) => {
      heading(v, label, x, y + 12);
      y += 17;
      for (let i = 0; i < cols; i++) {
        const n = part * cols + i;
        letterCell(v, { x: x + i * cw, y, w: cw, h: ch }, abc[n]!, { color, strong: n === sel, size: 14 });
      }
      y += ch + 4;
    });
    // Eine Spalte = ein Buchstabe auf seinem Weg
    const h = rows.length * (ch + 21);
    for (let i = 0; i < cols; i++) {
      const n = part * cols + i;
      v.hit(`way${n}`, { x: x + i * cw, y: y - h, w: cw, h }, v.tr('xCell', { a: rows[0]![1][n]!, b: first[n]!, c: both[n]! }));
    }
    y += 8;
  }
  const way = v.tr('xWay', { a: s.letter, b: first[sel]!, c: both[sel]!, k1: s.k1, k2: s.k2 });
  text(v, way, x + w / 2, y + 16, { size: v.compact ? 15 : 19, weight: 700, mono: true, align: 'center' });
  y += 32;
  const msg = safeMessage(v, s);
  y += banner(v, x, y, w, msg.text, msg.tone) + 10;
  // Dasselbe mit einem ganzen Wort: drei Zettel nebeneinander
  const word = v.tr('xWord');
  const parts: [string, string, string][] = [
    [v.tr('plain'), word, plainColor(v)],
    [v.tr('xAfter1', { k: s.k1 }), caesar(word, s.k1), v.th.series[4]!],
    [v.tr('xAfter2', { k: s.k2 }), s.hidden ? '?' : caesar(word, k), cipherColor(v)],
  ];
  if (r.h - y < 60) return;
  const gap = v.compact ? 8 : 14;
  const bw = (w - 2 * gap) / 3;
  parts.forEach(([label, t, color], i) => {
    const bx = x + i * (bw + gap);
    heading(v, v.compact && i ? `+ ${i === 1 ? s.k1 : s.k2}` : label, bx, y + 12);
    cipherBlock(v, bx, y + 18, bw, t, color, { size: v.compact ? 13 : 19, maxLines: 1 });
  });
  y += v.compact ? 60 : 68;
  if (r.h - y > 60 && !v.compact && !s.hidden) {
    drawTile(v, { x, y, w: 180, h: r.h - y - 6 }, 'zettel');
    paragraph(v, v.tr('xWhy'), x + 198, y + 6, w - 198, { size: 14, maxLines: 5 });
  }
}

function drawKerckhoffs(v: View, r: Rect, s: SafeState): void {
  const x = 8;
  const w = r.w - 16;
  let y = 6;
  text(v, v.tr('pTitle'), x, y + 15, { size: v.compact ? 14.5 : 16, weight: 700 });
  y += 24;
  y += paragraph(v, v.tr('pIntro'), x, y, w, { size: 13, color: v.th.muted, maxLines: 4 }) + 8;
  const first = v.compact ? 86 : 200;
  const cw = (w - first) / 3;
  const hh = v.compact ? 36 : 28;
  KNOWS.forEach((k, j) => {
    const lines = v.tr(`pKnow_${k}`).split('|');
    lines.forEach((ln, i) => text(v, v.compact ? ln : lines.join(' '), x + first + (j + 0.5) * cw, y + 13 + (v.compact ? i * 14 : 0), { size: v.compact ? 11.5 : 13, weight: 700, align: 'center' }));
  });
  text(v, v.tr('pEve'), x, y + 13, { size: v.compact ? 11.5 : 13, weight: 700, color: v.th.muted });
  y += hh;
  const rh = v.compact ? 54 : 48;
  for (const c of CIPHERS) {
    paragraph(v, v.tr(`pName_${c}`), x, y + (v.compact ? 8 : 14), first - 8, { size: v.compact ? 12.5 : 14, weight: 700, maxLines: 2 });
    KNOWS.forEach((k, j) => {
      const o = KERCKHOFFS[c][k];
      const cell: Rect = { x: x + first + j * cw + 3, y, w: cw - 6, h: rh - 6 };
      const label = v.tr(`pSafe_${o.safe}`);
      const accent = o.safe === 'yes' ? v.th.series[2]! : o.safe === 'no' ? v.th.series[1]! : v.th.series[3]!;
      const g = v.g;
      g.save();
      roundRect(g, cell.x, cell.y, cell.w, cell.h, 9);
      g.fillStyle = withAlpha(accent, v.th.dark ? 0.26 : 0.13);
      g.fill();
      g.restore();
      chip(v, cell, label, { active: s.cipher === c && s.knows === k, accent, size: v.compact ? 12 : 13.5 });
      v.hit(`why-${c}-${k}`, cell, `${v.tr(`pName_${c}`)}, ${v.tr(`pKnow_${k}`).replace('|', ' ')}: ${label}`);
    });
    y += rh;
  }
  y += 6;
  const msg = safeMessage(v, s);
  y += banner(v, x, y, w, msg.text, msg.tone, v.compact ? 68 : 0) + 10;
  const tw = v.compact ? 0 : 200;
  if (tw && r.h - y > 80) drawTile(v, { x, y, w: tw, h: r.h - y - 8 }, 'plan', '');
  const px = x + (tw ? tw + 18 : 0);
  heading(v, v.tr('pRuleHead'), px, y + 12);
  y += 20;
  y += paragraph(v, v.tr('pRule'), px, y, w - (tw ? tw + 18 : 0), { size: v.compact ? 13.5 : 15, weight: 600, maxLines: 5 }) + 8;
  y += paragraph(v, v.tr('pNote'), px, y, w - (tw ? tw + 18 : 0), { size: 12.5, color: v.th.muted, maxLines: 4 }) + 8;
  if (v.compact && r.h - y > 90) drawTile(v, { x, y, w, h: Math.min(170, r.h - y - 6) }, 'plan');
}
