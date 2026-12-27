/**
 * Ansicht „Mann in der Mitte“: Mallory fängt beide Zahlen ab und setzt eigene
 * ein. Die Nachrichten stehen als Liste, nicht als Beschriftung an Pfeilen.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, card, nameTag, paragraph, text, whoColor, type Tone, type View, type Who } from './common';
import { power, type Middle } from './model';
import { drawTiles } from './tiles';

export const MITM_STEPS = 6;

export interface MitmState {
  m: Middle;
  step: number;
  /** Vergleichen Alice und Bob am Ende über einen sicheren Kanal? */
  check: boolean;
  hidden: boolean;
}

export function mitmMessage(v: Pick<View, 'tr'>, s: MitmState): { text: string; tone: Tone } {
  const { m, step } = s;
  if (s.hidden && step >= 5) return { text: v.tr('mitmHidden'), tone: 'info' };
  const q = (n: number) => (s.hidden ? '?' : n);
  const vars = { A: q(m.A), B: q(m.B), x: q(step === 2 ? m.toBob : m.toAlice), ka: m.alice, kb: m.bob, y: m.toBob };
  if (step === 5) return { text: v.tr(m.alice === m.bob ? 'mitm5same' : 'mitm5', vars), tone: 'no' };
  if (step === 6) {
    if (!s.check) return { text: v.tr('mitm6', vars), tone: 'no' };
    // Am Telefon vergleichen: Stimmt „erhalten“ mit „gesendet“ überein?
    const same = m.A === m.toBob && m.B === m.toAlice;
    return { text: v.tr(same ? 'check6same' : 'check6', { A: m.A, B: m.B, x: m.toAlice, y: m.toBob }), tone: same ? 'no' : 'ok' };
  }
  return { text: v.tr(`mitm${step}`, vars), tone: 'info' };
}

interface Row {
  s: string;
  strong?: boolean;
}

export function mitmRows(v: Pick<View, 'tr'>, s: MitmState, who: 'alice' | 'mallory' | 'bob'): Row[] {
  const { m, step } = s;
  const q = (n: number) => (s.hidden ? '?' : String(n));
  const dash = '–';
  if (who === 'alice')
    return [
      { s: `a = ${m.a}` },
      { s: `${v.tr('sends')} A = ${q(m.A)}`, strong: step === 1 },
      { s: step >= 4 ? `${v.tr('gets')} ${q(m.toAlice)}` : `${v.tr('gets')} ${dash}`, strong: step === 4 },
      { s: step >= 5 ? (s.hidden ? 'K = ?' : `K = ${power(m.toAlice, m.a, m.p)}`) : dash },
      { s: step >= 5 ? `K = ${q(m.alice)}` : '', strong: true },
    ];
  if (who === 'bob')
    return [
      { s: `b = ${m.b}` },
      { s: step >= 2 ? `${v.tr('gets')} ${q(m.toBob)}` : `${v.tr('gets')} ${dash}`, strong: step === 2 },
      { s: step >= 3 ? `${v.tr('sends')} B = ${q(m.B)}` : `${v.tr('sends')} ${dash}`, strong: step === 3 },
      { s: step >= 5 ? (s.hidden ? 'K = ?' : `K = ${power(m.toBob, m.b, m.p)}`) : dash },
      { s: step >= 5 ? `K = ${q(m.bob)}` : '', strong: true },
    ];
  return [
    { s: v.tr('secretTwo', { c: m.c, d: m.d }) },
    { s: step >= 4 ? `M1 = ${q(m.toAlice)}` : `M1 = ${dash}`, strong: step === 4 },
    { s: step >= 2 ? `M2 = ${q(m.toBob)}` : `M2 = ${dash}`, strong: step === 2 },
    { s: step >= 5 ? v.tr('kWith', { p: 'Alice', k: q(m.malloryAlice) }) : dash, strong: true },
    { s: step >= 5 ? v.tr('kWith', { p: 'Bob', k: q(m.malloryBob) }) : '', strong: true },
  ];
}

/** Zeilen der Nachrichtenliste bis zum aktuellen Schritt. */
export function mitmLog(v: Pick<View, 'tr'>, s: MitmState): string[] {
  const { m, step } = s;
  const q = (n: number) => (s.hidden ? '?' : String(n));
  const row = (n: number, from: string, to: string, what: string) => v.tr('mRow', { n, from, to, what });
  const list = [
    row(1, 'Alice', 'Mallory', `A = ${q(m.A)}`),
    row(2, 'Mallory', 'Bob', `M2 = ${q(m.toBob)}`),
    row(3, 'Bob', 'Mallory', `B = ${q(m.B)}`),
    row(4, 'Mallory', 'Alice', `M1 = ${q(m.toAlice)}`),
  ].slice(0, Math.min(step, 4));
  if (step >= 6) {
    if (s.check) list.push(v.tr('phoneRow', { n: 5, p: 'Alice', s: q(m.A), q: 'Bob', r: q(m.toBob) }), v.tr('phoneRow', { n: 6, p: 'Bob', s: q(m.B), q: 'Alice', r: q(m.toAlice) }));
    else
      list.push(
        row(5, 'Alice', 'Mallory', `${v.tr('msgSend')} (K = ${q(m.alice)})`),
        row(6, 'Mallory', 'Bob', `${v.tr('msgChanged')} (K = ${q(m.bob)})`),
      );
  }
  return list;
}

export function drawMitm(v: View, r: Rect, s: MitmState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  let y = r.y + pad;
  const bottom = r.y + r.h - pad;
  const msg = mitmMessage(v, s);
  y += banner(v, x, y, w, msg.text, msg.tone, v.compact ? 0 : 40) + 8;

  const gap = 6;
  const cw = (w - 2 * gap) / 3;
  const lh = 20;
  const cardH = 36 + 5 * lh + 8;
  (['alice', 'mallory', 'bob'] as Who[] as ('alice' | 'mallory' | 'bob')[]).forEach((who, i) => {
    const rr = { x: x + i * (cw + gap), y, w: cw, h: cardH };
    card(v, rr, whoColor(v, who));
    nameTag(v, { x: rr.x + 6, y: rr.y + 6, w: cw - 12, h: 26 }, who);
    mitmRows(v, s, who).forEach((row, k) => {
      text(v, row.s, rr.x + 8, rr.y + 36 + k * lh + 14, { size: row.strong ? 13.5 : 13, weight: row.strong ? 700 : 400, max: cw - 12 });
    });
  });
  y += cardH + 10;

  const log = mitmLog(v, s);
  const logH = 26 + 6 * lh + 6;
  const logW = v.compact ? w : Math.min(w, 480);
  card(v, { x, y, w: logW, h: logH }, v.th.text);
  text(v, v.tr('log'), x + 10, y + 19, { size: 13, weight: 700 });
  log.forEach((ln, i) => {
    if (i === log.length - 1) {
      v.g.fillStyle = withAlpha(v.th.series[3]!, 0.14);
      v.g.fillRect(x + 6, y + 26 + i * lh, logW - 12, lh);
    }
    text(v, ln, x + 10, y + 40 + i * lh, { size: 13, max: logW - 18 });
  });
  const note = v.tr(s.check ? 'checkNote' : 'noCheckNote');
  const keys = s.check ? (['telefon', 'siegel'] as const) : (['laptop', 'handy'] as const);
  if (v.compact) {
    y += logH + 8;
    y += paragraph(v, note, x, y, w, { size: 13, color: v.th.muted });
    drawTiles(v, { x, y: y + 6, w, h: bottom - y - 6 }, keys);
  } else {
    const rx = x + logW + 12;
    const used = paragraph(v, note, rx, y + 4, w - logW - 12, { size: 13, color: v.th.muted });
    drawTiles(v, { x: rx, y: y + used + 10, w: w - logW - 12, h: Math.min(bottom - y - used - 10, logH - used - 10) }, keys);
  }
}
