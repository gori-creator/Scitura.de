/** Ansicht „Hamming-Code“: drei Prüfgruppen als Kreise, sieben Stellen, Fehlerstelle ablesen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { CHECKS, covers, DATA_AT, decode, encode, failed, isCheck, type Check, type Decoded } from './hamming';
import { flip, ones } from './parity';
import { badColor, bitTile, deepColor, footer, mainColor, okColor, slots, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export interface HammingView {
  data: number[];
  /** Zusätzliches achtes Bit. */
  extra: boolean;
  sent: number[];
  /** Gekippte Stellen (ab 0). */
  spots: number[];
  got: number[];
  odd: Check[];
  out: Decoded;
  /** Die Daten kommen nach der Reparatur richtig an. */
  right: boolean;
  hidden: boolean;
}
export function hammingView(data: number[], extra: boolean, spots: number[]): Omit<HammingView, 'hidden'> {
  const sent = encode(data, extra);
  const list = spots.filter((i) => i < sent.length);
  const got = flip(sent, list);
  const out = decode(got);
  return { data, extra, sent, spots: list, got, odd: failed(got), out, right: !out.double && out.data.join() === data.join() };
}
/** „1 + 4 = 5“ aus den ungeraden Prüfgruppen. */
export const sumLine = (odd: readonly Check[]): string => (odd.length > 1 ? `${odd.join(' + ')} = ${odd.reduce((s, c) => s + c, 0)}` : String(odd[0] ?? 0));

export function hammingMessage(tv: Tv, s: HammingView): Message {
  const { tr } = tv;
  const n = s.spots.length;
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  const vars = { n, l: sumLine(s.odd), p: s.out.fix, s: s.out.syndrome };
  if (!n) return { text: tr('hStart'), tone: 'info' };
  if (s.out.double) return { text: tr(n === 2 ? 'hDouble' : 'hMany', vars), tone: n === 2 ? 'ok' : 'no' };
  if (!s.out.fix) return { text: tr('hSilent', vars), tone: 'no' };
  if (n === 1) return { text: tr(s.out.fix === 8 ? 'hExtraBit' : 'hFound', vars), tone: 'ok' };
  return { text: tr('hFalse', vars), tone: 'no' };
}
/** Beschriftung einer Stelle: p1, p2, d1, p4, d2, d3, d4, p8. */
export const nameOf = (pos: number): string => (isCheck(pos) ? `p${pos}` : `d${DATA_AT.indexOf(pos as (typeof DATA_AT)[number]) + 1}`);

export function drawHamming(v: View, r: Rect, s: HammingView): void {
  const { tr } = v;
  const wide = !v.compact;
  titleRow(v, tr('hTitle', { n: s.sent.length }), r.w, tr('hErrors', { n: s.spots.length }));
  const bottom = footer(v, r, hammingMessage(v, s));
  const h = wide ? 50 : 46;
  const col: Rect = wide ? { x: 338, y: 34, w: r.w - 346, h: bottom - 34 } : { x: 8, y: 34, w: r.w - 16, h: bottom - 34 };
  let y = col.y;
  heading(v, tr('hData'), col.x, y + 12);
  slots({ x: col.x, y: y + 18, w: col.w }, 4, 4, h, wide ? 47 : 70).forEach((q, i) => {
    bitTile(v, q, s.data[i]!, { sub: `d${i + 1}` });
    v.hit(`d-${i}`, q, tr('hTapData', { n: i + 1, b: s.data[i]! }));
  });
  y += 18 + h + 6;
  const count = s.sent.length;
  const per = !wide && s.extra ? 4 : count;
  heading(v, tr('hGot'), col.x, y + 14);
  slots({ x: col.x, y: y + 20, w: col.w }, count, per, h, wide ? 47 : 70).forEach((q, i) => {
    bitTile(v, q, s.got[i]!, { check: isCheck(i + 1), flipped: s.spots.includes(i), ring: !s.hidden && s.out.fix === i + 1, sub: `${i + 1}: ${nameOf(i + 1)}` });
    v.hit(`e-${i}`, q, tr('hTap', { n: i + 1, b: s.got[i]! }));
  });
  y += 20 + (h + 5) * Math.ceil(count / per) + 4;
  if (wide) {
    drawCircles(v, { x: 4, y: 34, w: 322, h: bottom - 34 }, s);
    y = drawGroups(v, { x: col.x, y, w: col.w, h: 0 }, s) + 6;
    y += paragraph(v, tr('hLegend'), col.x, y, col.w, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 6;
    if (bottom - y > 60) drawTile(v, { x: col.x, y, w: col.w, h: bottom - y }, 'speicher');
    return;
  }
  const lines = 86;
  drawCircles(v, { x: 8, y: y + 2, w: r.w - 16, h: bottom - y - lines - 4 }, s);
  drawGroups(v, { x: 8, y: bottom - lines, w: r.w - 16, h: lines }, s);
}
/** Eine Zeile je Prüfgruppe, darunter die Summe; gibt die Unterkante zurück. */
function drawGroups(v: View, r: Rect, s: HammingView): number {
  const { tr } = v;
  let y = r.y + 16;
  for (const c of CHECKS) {
    const at = covers(c);
    const k = ones(at.map((p) => s.got[p - 1]!));
    const odd = s.odd.includes(c);
    text(v, tr('hGroup', { c, l: at.join(', ') }), r.x, y, { size: 13.5, weight: 600, color: groupColor(v, c) });
    text(v, s.hidden ? '?' : `${tr('hOnes', { k })} ${odd ? '✗' : '✓'}`, r.x + r.w, y, { size: 13.5, weight: 700, align: 'right', color: s.hidden ? v.th.muted : odd ? badColor(v) : okColor(v) });
    y += 21;
  }
  const extra = s.extra && !s.hidden ? ` · ${tr('hAll', { w: tr(ones(s.got) % 2 ? 'ungerade' : 'gerade') })}` : '';
  text(v, (s.hidden ? tr('hSumHidden') : s.odd.length ? tr('hSum', { l: sumLine(s.odd) }) : tr('hSumNone')) + extra, r.x, y + 1, { size: 13.5, weight: 700 });
  return y + 6;
}
const groupColor = (v: View, c: Check): string => (c === 1 ? mainColor(v) : c === 2 ? deepColor(v) : warmColor(v));

/** Mittelpunkt einer Stelle im Kreisbild, gemessen in Kreisradien vom gemeinsamen Schwerpunkt. */
const ANGLE: Record<Check, number> = { 4: -90, 1: 150, 2: 30 };
const SPREAD = 0.6;
export function regionAt(pos: number): { x: number; y: number } {
  const inside = CHECKS.filter((c) => pos & c);
  if (inside.length === 3) return { x: 0, y: 0 };
  const polar = (deg: number, d: number) => ({ x: d * Math.cos((deg * Math.PI) / 180), y: d * Math.sin((deg * Math.PI) / 180) });
  if (inside.length === 1) return polar(ANGLE[inside[0]!], 1.06);
  // Zwei Kreise: genau gegenüber dem dritten
  return polar(ANGLE[CHECKS.find((c) => !(pos & c))!] + 180, 0.78);
}
/** Liegt der Punkt (in Kreisradien) im Kreis der Prüfgruppe? */
export function inCircle(c: Check, x: number, y: number): boolean {
  const a = (ANGLE[c] * Math.PI) / 180;
  return Math.hypot(x - SPREAD * Math.cos(a), y - SPREAD * Math.sin(a)) < 1;
}
function drawCircles(v: View, r: Rect, s: HammingView): void {
  const g = v.g;
  const R = Math.min(r.w / 3.1, (r.h - 12) / 2.95);
  // Beim ersten Zeichnen kann die Bühne noch zu flach sein
  if (R < 20) return;
  const cx = r.x + r.w / 2;
  const cy = r.y + Math.max(0, r.h - 12 - 2.9 * R) / 2 + 1.6 * R;
  for (const c of CHECKS) {
    const a = (ANGLE[c] * Math.PI) / 180;
    const x = cx + SPREAD * R * Math.cos(a);
    const y = cy + SPREAD * R * Math.sin(a);
    const odd = !s.hidden && s.odd.includes(c);
    g.beginPath();
    g.arc(x, y, R, 0, 2 * Math.PI);
    g.fillStyle = withAlpha(odd ? badColor(v) : groupColor(v, c), v.th.dark ? 0.2 : 0.12);
    g.fill();
    g.strokeStyle = odd ? badColor(v) : groupColor(v, c);
    g.lineWidth = odd ? 3.5 : 2;
    g.setLineDash(odd ? [8, 5] : []);
    g.stroke();
    g.setLineDash([]);
    // Nummer der Gruppe außen in der freien Ecke neben dem Kreis
    const [lx, ly, align] = c === 4 ? ([cx + 0.75 * R, cy - 1.35 * R, 'left'] as const) : ([cx + (c === 1 ? -1 : 1) * (1.52 * R + Math.max(0, 85 - R)), cy + 1.36 * R, c === 1 ? 'left' : 'right'] as const);
    text(v, `${v.tr('hCircle', { c })}${s.hidden ? '' : odd ? ' ✗' : ' ✓'}`, lx, ly, { size: 12.5, weight: 700, align, base: 'middle', color: odd ? badColor(v) : groupColor(v, c) });
  }
  const m = Math.max(30, R * 0.42);
  for (let pos = 1; pos <= 7; pos++) {
    const at = regionAt(pos);
    const q: Rect = { x: cx + at.x * R - m / 2, y: cy + at.y * R - m / 2, w: m, h: m };
    bitTile(v, q, s.got[pos - 1]!, { check: isCheck(pos), flipped: s.spots.includes(pos - 1), ring: !s.hidden && s.out.fix === pos, size: 15, shift: m < 36 ? 4 : 0 });
    text(v, String(pos), q.x + 3, q.y + 11, { size: 11, color: v.th.muted });
    v.hit(`e-${pos - 1}`, { x: q.x - 7, y: q.y - 7, w: m + 14, h: m + 14 });
  }
}
