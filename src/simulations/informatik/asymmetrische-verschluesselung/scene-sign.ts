/**
 * Ansicht „Digitale Signatur“: Alice unterschreibt mit ihrem privaten Schlüssel,
 * alle prüfen mit dem öffentlichen. Eve kann den Text ändern oder selbst
 * unterschreiben – beides fällt auf.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, measure, paragraph, text, type View } from './common';
import { NAMES, SIGN_KEYS, signCase, type Attack, type Person, type SignCase } from './model';
import { arrow, banner, drawFace, drawKey, drawLock, drawNote, drawSeal, ownerColor, type Tone } from './scene-parts';
import { drawTile } from './tiles';

export const SIGN_STEPS = 6;

export interface SignState {
  note: number;
  attack: Attack;
  /** Schritt 1 … SIGN_STEPS. */
  step: number;
  hidden: boolean;
}

type Tr = Pick<View, 'tr' | 'lang'>;

const caseOf = (v: Tr, s: SignState): SignCase => signCase(s.note, s.attack, v.lang);

/** Rechnungen der Schritte 3 und 5 mit eingesetzten Zahlen. */
export function signSums(c: SignCase): { sign: string; open: string } {
  const own = SIGN_KEYS[c.signer];
  const a = SIGN_KEYS.alice;
  return { sign: `${c.hash}^${own.d} mod ${own.n} = ${c.signature}`, open: `${c.signature}^${a.e} mod ${a.n} = ${c.opened}` };
}

export function signMessage(v: Tr, s: SignState): { text: string; tone: Tone } {
  const c = caseOf(v, s);
  const p = NAMES[c.signer];
  const sums = signSums(c);
  const vars = { p, m: c.sent[v.lang], g: c.got[v.lang], h: c.hash, s: c.signature, o: c.opened, k: c.check, sign: sums.sign, open: sums.open };
  // Ab Schritt 5 rechnet Bob: Im Aufgabenlink erst nach dem Aufdecken zeigen
  if (s.hidden && s.step >= 5) return { text: v.tr('guess'), tone: 'info' };
  if (s.step < SIGN_STEPS) return { text: v.tr(s.step === 4 ? `sStep4_${s.attack}` : s.step === 1 && s.attack === 'falsch' ? 'sStep1_falsch' : `sStep${s.step}`, vars), tone: s.step === 4 && s.attack !== 'keiner' ? 'no' : 'info' };
  return { text: v.tr(c.valid ? 'sValid' : s.attack === 'falsch' ? 'sForged' : 'sChanged', vars), tone: c.valid ? 'ok' : 'no' };
}

/** Potenz mit Hochzahl zeichnen: `base^exp mod n = r`; gibt die Breite zurück. */
export function drawPower(v: View, sum: string, x: number, y: number, size: number, color?: string): number {
  const m = /^(\S+?)\^(\S+)( .*)$/.exec(sum);
  if (!m) {
    text(v, sum, x, y, { size, weight: 700, mono: true, color });
    return measure(v, sum, size, 700, true);
  }
  let cx = x;
  for (const [part, sz, dy] of [
    [m[1]!, size, 0],
    [m[2]!, Math.max(11, size * 0.72), -size * 0.42],
    [m[3]!, size, 0],
  ] as const) {
    text(v, part, cx, y + dy, { size: sz, weight: 700, mono: true, color });
    cx += measure(v, part, sz, 700, true) + 0.5;
  }
  return cx - x;
}

/** Zeile mit Symbol, kleiner Überschrift und Wert. */
function line(v: View, x: number, y: number, w: number, icon: (cx: number, cy: number) => void, label: string, value: string | null, o: { power?: boolean; color?: string; size?: number } = {}): void {
  const shown = value !== null;
  icon(x + 13, y + 19);
  text(v, label, x + 31, y + 13, { size: 11.5, color: v.th.muted });
  const size = o.size ?? 14;
  if (!shown) text(v, '…', x + 31, y + 31, { size, color: v.th.muted });
  else if (o.power) drawPower(v, value, x + 31, y + 32, size, o.color);
  else paragraph(v, value, x + 31, y + 17, w - 34, { size, weight: 700, color: o.color, maxLines: 1 });
}

export function drawSign(v: View, r: Rect, s: SignState): void {
  const c = caseOf(v, s);
  const sums = signSums(c);
  const lang = v.lang;
  const x = 8;
  const w = r.w - 16;
  const signer: Person = c.signer;
  const col = ownerColor(v, signer);
  const alice = ownerColor(v, 'alice');
  text(v, v.tr('sTitle'), x, 21, { size: v.compact ? 14 : 16, weight: 700 });
  text(v, v.tr(v.compact ? 'stepShort' : 'stepOf', { i: s.step, n: SIGN_STEPS }), x + w, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
  let y = 32;
  const cardH = 162;
  const cw = v.compact ? w : 276;
  const left: Rect = { x, y, w: cw, h: cardH };
  const right: Rect = v.compact ? { x, y: y + cardH + 70, w: cw, h: cardH } : { x: x + w - cw, y, w: cw, h: cardH };
  const at = (n: number) => s.step >= n;

  // Links: wer unterschreibt
  card(v, left, col);
  drawFace(v, signer, left.x + 20, left.y + 17, 24);
  text(v, v.tr(signer === 'eve' ? 'sEveAsAlice' : 'sSigner', { p: NAMES[signer] }), left.x + 38, left.y + 22, { size: 14, weight: 700 });
  const lx = left.x + 6;
  line(v, lx, left.y + 32, cw - 12, (a, b) => drawNote(v, a, b, 22), v.tr('sMsg'), c.sent[lang]);
  line(v, lx, left.y + 74, cw - 12, (a, b) => text(v, '#', a, b, { size: 19, weight: 700, align: 'center', base: 'middle', color: v.th.muted }), v.tr('sHash'), at(2) ? String(c.hash) : null, { size: 15 });
  line(v, lx, left.y + 116, cw - 12, (a, b) => drawKey(v, a, b, 22, col), v.tr('sWithPriv', { p: NAMES[signer] }), at(3) ? sums.sign : null, { power: true });

  // Rechts: Bob prüft
  card(v, right, ownerColor(v, 'bob'));
  drawFace(v, 'bob', right.x + 20, right.y + 17, 24);
  text(v, v.tr('sChecker'), right.x + 38, right.y + 22, { size: 14, weight: 700 });
  const rx = right.x + 6;
  const changed = s.attack === 'text';
  line(v, rx, right.y + 32, cw - 12, (a, b) => drawNote(v, a, b, 22), v.tr('sGot'), at(4) ? c.got[lang] : null, { color: changed && at(4) ? v.th.series[1]! : undefined });
  line(v, rx, right.y + 74, cw - 12, (a, b) => text(v, '#', a, b, { size: 19, weight: 700, align: 'center', base: 'middle', color: v.th.muted }), v.tr('sHashGot'), at(5) ? (s.hidden ? '?' : String(c.check)) : null, { size: 15 });
  line(v, rx, right.y + 116, cw - 12, (a, b) => drawLock(v, a, b, 22, alice, true), v.tr('sWithPub'), at(5) && !s.hidden ? sums.open : null, { power: true });

  // Leitung mit Eve
  const wire = at(4);
  const mid = v.compact ? { x: x + w / 2, y: left.y + cardH + 35 } : { x: r.w / 2, y: y + 70 };
  const [ax, ay, bx, by] = v.compact ? [mid.x, left.y + cardH + 2, mid.x, right.y - 2] : [left.x + cw + 4, mid.y, right.x - 4, mid.y];
  arrow(v, ax, ay, bx, by, wire ? (s.attack === 'keiner' ? v.th.text : v.th.series[1]!) : withAlpha(v.th.text, 0.25), { width: 3, dash: !wire });
  if (wire) {
    const g = v.g;
    g.save();
    g.beginPath();
    g.arc(mid.x, mid.y, 23, 0, Math.PI * 2);
    g.fillStyle = v.th.bg;
    g.fill();
    g.strokeStyle = s.attack === 'keiner' ? v.th.muted : v.th.series[1]!;
    g.lineWidth = 2;
    g.stroke();
    g.restore();
    drawSeal(v, mid.x, mid.y - 2, 30, col, String(c.signature));
  }
  const cap = wire || s.attack === 'keiner' ? v.tr(`sLine_${s.attack}`) : '';
  if (v.compact) {
    paragraph(v, cap, x + 4, mid.y - 16, w / 2 - 40, { size: 12, color: v.th.muted, maxLines: 3 });
    paragraph(v, wire ? v.tr('sSends', { s: c.signature }) : v.tr('line'), mid.x + 36, mid.y - 16, w / 2 - 40, { size: 12, color: v.th.muted, maxLines: 3 });
  } else {
    const mw = right.x - left.x - cw - 12;
    const px = left.x + cw + 6;
    paragraph(v, wire ? v.tr('sSends', { s: c.signature }) : v.tr('line'), px, y + 2, mw, { size: 12, color: v.th.muted, maxLines: 3 });
    paragraph(v, cap, px, mid.y + 32, mw, { size: 12, color: s.attack === 'keiner' ? v.th.muted : v.th.series[1]!, weight: 600, maxLines: 4 });
  }

  // Vergleich
  y = right.y + cardH + 8;
  const g = v.g;
  const done = at(6) && !s.hidden;
  const tone = done ? v.th.series[c.valid ? 2 : 1]! : v.th.muted;
  g.save();
  roundRect(g, x, y, w, 38, 9);
  g.fillStyle = withAlpha(tone, done ? 0.16 : 0.06);
  g.fill();
  g.strokeStyle = done ? tone : withAlpha(v.th.text, 0.2);
  g.lineWidth = done ? 2 : 1;
  g.stroke();
  g.restore();
  const cmp = done ? v.tr(c.valid ? 'sEqual' : 'sUnequal', { o: c.opened, k: c.check }) : v.tr('sCompare');
  text(v, cmp, x + w / 2, y + 20, { size: v.compact ? 13 : 15, weight: 700, align: 'center', base: 'middle', color: done ? v.th.text : v.th.muted });
  y += 46;
  const msg = signMessage(v, s);
  const tw = v.compact ? 0 : 232;
  const bw = w - (tw ? tw + 14 : 0);
  if (tw) drawTile(v, { x, y, w: tw, h: r.h - y - 4 }, 'siegel', v.tr('tileSeal'));
  y += banner(v, x + w - bw, y, bw, msg.text, msg.tone, v.compact ? 0 : 66) + 8;
  if (r.h - y > (v.compact ? 14 : 30)) paragraph(v, v.tr('sNote'), x + w - bw, y, bw, { size: 12, color: v.th.muted, maxLines: Math.max(1, Math.floor((r.h - y) / 17)) });
}
