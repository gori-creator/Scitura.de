/** Ansicht „Gatter“: Schaltung aus bis zu vier Gattern, Pfeil nach jedem Schritt und Münzvergleich. */
import type { Rect } from '../../../sim-core';
import { amp, banner, box, card, chips, line, mainColor, paragraph, pct, table, title, wrap, type Chip, type Message, type Tv, type View } from './common';
import { coinProbability, fromAngle, GATES, MAX_GATES, probabilities, runCircuit, type Gate, type Qubit } from './model';
import { circle, circleSize, wire } from './parts';
import { photos } from './tiles';

export interface GateState {
  /** Winkel des Startzustands. */
  start: number;
  gates: readonly Gate[];
  /** Hervorgehobener Schritt (0 = Start). */
  at: number;
  hidden: boolean;
}

export const gateStates = (s: Pick<GateState, 'start' | 'gates'>): Qubit[] => runCircuit(fromAngle(s.start), s.gates);

/** Liegen zwei H direkt hintereinander? */
export const hasDoubleH = (gates: readonly Gate[]): boolean => gates.some((g, i) => g === 'H' && gates[i + 1] === 'H');

export function gateMessage(v: Tv, s: GateState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (!s.gates.length) return { text: v.tr('gNone'), tone: 'info' };
  if (hasDoubleH(s.gates)) return { text: v.tr('gInterf'), tone: 'ok' };
  const g = s.gates[Math.max(1, s.at) - 1]!;
  return { text: v.tr(`g${g}`), tone: 'info' };
}

/** Rechenzeile zum hervorgehobenen Schritt. */
export function calcLine(v: Tv, s: GateState): string {
  if (s.at < 1 || s.at > s.gates.length) return '';
  const g = s.gates[s.at - 1]!;
  const next = gateStates(s)[s.at]!;
  return v.tr(g === 'H' ? 'gCalc' : g === 'X' ? 'gCalcX' : 'gCalcZ', { a: amp(v, next[0]), b: amp(v, next[1]) });
}

export function coinLine(v: Tv, s: GateState): string {
  const states = gateStates(s);
  const coin = coinProbability(probabilities(states[0]!)[1], s.gates);
  const q = probabilities(states[states.length - 1]!)[1];
  return v.tr('gCoinLine', { c: pct(v, coin), q: pct(v, q) });
}

export function gateChips(v: Tv, s: Pick<GateState, 'gates'>): Chip[] {
  return [
    ...GATES.map((g) => ({ id: `add-${g}`, label: v.tr('gAdd', { g }) })),
    { id: 'del', label: v.tr('gRemove') },
    { id: 'clear', label: v.tr('gClear') },
  ].map((c) => ({ ...c, active: false, aria: s.gates.length >= MAX_GATES && c.id.startsWith('add') ? `${c.label}: ${v.tr('gFull')}` : c.label }));
}

export function drawGates(v: View, r: Rect, s: GateState): void {
  title(v, v.tr('gTitle'), r.w, v.compact ? '' : v.tr('model'));
  const bw = r.w - 16;
  const bottom = r.h - 8;
  let y = 32;
  y += chips(v, 8, y, bw, gateChips(v, s), 5, v.compact ? 38 : 34) + 6;
  const states = gateStates(s);
  wire(v, { x: 12, y, w: Math.min(bw - 8, 520), h: 36 }, '|ψ⟩', s.gates, s.at, MAX_GATES);
  y += 44;

  const count = states.length;
  const cols = v.compact ? 3 : 5;
  const cw = (bw - (cols - 1) * 6) / cols;
  const R = Math.max(26, Math.min(v.compact ? 29 : 50, (cw - 34) / 2));
  const size = circleSize(R, true);
  const ch = size.h + (v.compact ? 36 : 40);
  states.forEach((q, i) => {
    const x = 8 + (i % cols) * (cw + 6);
    const top = y + Math.floor(i / cols) * (ch + 6);
    const cell: Rect = { x, y: top, w: cw, h: ch };
    box(v, cell, i === s.at ? { stroke: v.th.series[4]!, width: 2.4 } : {});
    line(v, i ? v.tr('gAfter', { g: s.gates[i - 1]! }) : v.tr('gStart'), x + cw / 2, top + 15, cw - 6, { size: 12.5, weight: 700, align: 'center' });
    const veil = s.hidden && i > 0;
    circle(v, x + cw / 2 - 12, top + 20 + R + 18, R, q, { small: true, mirror: i === s.at && i > 0 ? s.gates[i - 1]! : null, ghost: i === s.at && i > 0 && !veil ? states[i - 1]! : null, veiled: veil });
    line(v, v.tr('gP1', { p: veil ? '?' : pct(v, probabilities(q)[1]) }), x + cw / 2, top + ch - 7, cw - 6, { size: 12.5, align: 'center', weight: 600 });
    v.hit(`at-${i}`, cell, `${v.tr('gStep')} ${i}`);
  });
  y += Math.ceil(count / cols) * (ch + 6) + 2;

  const calc = s.hidden ? '' : calcLine(v, s);
  if (calc) y += paragraph(v, calc, 10, y, bw - 4, { size: 13, weight: 600 }) + 6;
  y += banner(v, 8, y, bw, gateMessage(v, s)) + 8;

  const rows = states.map((q, i) => {
    const p = probabilities(q);
    const veil = s.hidden && i > 0;
    return [i ? `${i} (${s.gates[i - 1]})` : '0', veil ? '?' : amp(v, q[0]), veil ? '?' : amp(v, q[1]), veil ? '?' : pct(v, p[0]), veil ? '?' : pct(v, p[1])];
  });
  const rowH = v.compact ? 20 : 22;
  const tableH = rowH * (rows.length + 1);
  const tw = v.compact ? bw : Math.min(440, bw * 0.6);
  const tableFits = bottom - y >= tableH;
  if (tableFits) table(v, 8, y, tw, [v.tr('gStep'), 'a', 'b', 'P(0)', 'P(1)'], rows, { mark: s.at, rowH });
  if (!v.compact) {
    const cx = 16 + tw;
    const cw2 = r.w - 8 - cx;
    // Höhe des Vergleichstextes vorab messen, damit er in der Karte bleibt
    const lines = (str: string, size: number, weight = 400) => wrap(v, str, cw2 - 20, size, weight).length * 18;
    const need = 22 + lines(v.tr('gReverse'), 12.5) + (s.hidden ? 0 : lines(v.tr('gCoin'), 13, 700) + lines(coinLine(v, s), 13) + 10);
    const rr: Rect = { x: cx, y, w: cw2, h: Math.max(tableH, 130, Math.min(need, bottom - y)) };
    card(v, rr, mainColor(v));
    let cy = rr.y + 8;
    if (!s.hidden) {
      cy += paragraph(v, v.tr('gCoin'), rr.x + 10, cy, rr.w - 20, { size: 13, weight: 700 }) + 4;
      cy += paragraph(v, coinLine(v, s), rr.x + 10, cy, rr.w - 20, { size: 13 }) + 6;
    }
    paragraph(v, v.tr('gReverse'), rr.x + 10, cy, rr.w - 20, { size: 12.5, color: v.th.muted });
    y += rr.h + 8;
  } else {
    if (tableFits) y += tableH + 8;
    if (bottom - y > 50) {
      if (!s.hidden) {
        y += paragraph(v, v.tr('gCoin'), 10, y, bw - 4, { size: 13, weight: 700 });
        y += paragraph(v, coinLine(v, s), 10, y, bw - 4, { size: 13 }) + 6;
      }
    }
    if (bottom - y > 34) y += paragraph(v, v.tr('gReverse'), 10, y, bw - 4, { size: 12.5, color: v.th.muted }) + 8;
  }
  photos(v, 8, y, bw, bottom, [{ key: 'wellen', caption: 'pWaves' }, { key: 'filter', caption: 'pFilters' }, { key: 'luft', caption: 'pAir' }], 130);
}
