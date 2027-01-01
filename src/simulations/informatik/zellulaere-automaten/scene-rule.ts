/** Ansicht „Regel“: Nachbarn zählen, Geburt und Überleben einstellen, Wirkung ansehen. */
import type { Rect } from '../../../sim-core';
import { roundRect, withAlpha } from '../../../sim-core';
import { chip, heading, measure, paragraph, text, type View } from './common';
import { alive, digits, MAX_TRY, nextState, RULES, runGrid, tryStart, type Grid, type Rule } from './model';
import { badColor, chips, drawCells, footer, mainColor, okColor, titleRow, type Message, type Tv } from './parts';

export interface RuleState {
  /** Neun Zellen, die mittlere ist die betrachtete. */
  cells: readonly boolean[];
  on: boolean;
  count: number;
  next: boolean;
  rule: Rule;
  /** Bekannte Regel oder `null`. */
  id: (typeof RULES)[number]['id'] | null;
  n: number;
  list: readonly Grid[];
  hidden: boolean;
  /** Verdeckt wurde „Nächster Schritt“ oder „Abspielen“ versucht. */
  held?: boolean;
}
export const START_CELLS = '010110010';
let memo: { key: string; list: Grid[] } = { key: '', list: [] };
export function ruleState(cells: string, birth: string, stay: string, n: number, hidden = false): RuleState {
  const nine = /^[01]{9}$/.test(cells) ? cells : START_CELLS;
  const on = [...nine].map((c) => c === '1');
  const rule: Rule = { birth: digits(birth), stay: digits(stay) };
  const key = `${rule.birth.join('')}/${rule.stay.join('')}`;
  if (memo.key !== key) memo = { key, list: runGrid(tryStart(), MAX_TRY, rule, 'ring') };
  const count = on.filter((c, i) => c && i !== 4).length;
  const id = RULES.find((r) => `${r.birth}/${r.stay}` === key)?.id ?? null;
  return { cells: on, on: on[4]!, count, next: nextState(on[4]!, count, rule), rule, id, n: Math.min(MAX_TRY, Math.max(0, n)), list: memo.list, hidden };
}
/** Kurzschreibweise, z. B. B3/S23. */
export const ruleName = (r: Rule): string => `B${r.birth.join('')}/S${r.stay.join('')}`;
/** Neun Zeichen mit einer umgeschalteten Zelle. */
export const toggleCell = (cells: readonly boolean[], i: number): string => cells.map((c, k) => (c !== (k === i) ? '1' : '0')).join('');
/** Ziffernliste mit einer umgeschalteten Zahl. */
export const toggleDigit = (list: readonly number[], d: number): string => (list.includes(d) ? list.filter((x) => x !== d) : [...list, d].sort((a, b) => a - b)).join('');

export function ruleMessage(v: Tv, s: RuleState): Message {
  const who = v.tr(s.on ? 'rOn' : 'rOff', { n: v.tr(s.count === 1 ? 'rNbOne' : 'rNb', { n: s.count }) });
  if (s.hidden && s.held) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden) return { text: `${who} ${v.tr('rAsk')}`, tone: 'info' };
  return { text: `${who} ${v.tr(s.on ? (s.next ? 'rStay' : 'rDie') : s.next ? 'rBirth' : 'rNone')}`, tone: s.next ? 'ok' : 'info' };
}
function pad(v: View, x: number, y: number, w: number, title: string, list: readonly number[], key: string, now: number | null, pitch = 48): void {
  heading(v, title, x, y + 11, key === 'b' ? okColor(v) : mainColor(v));
  const cw = (w - 8) / 3;
  for (let d = 0; d <= 8; d++) {
    const q: Rect = { x: x + (d % 3) * (cw + 4), y: y + 17 + Math.floor(d / 3) * pitch, w: cw, h: pitch - 4 };
    chip(v, q, String(d), { active: list.includes(d), accent: key === 'b' ? okColor(v) : mainColor(v), size: 15, mark: list.includes(d) ? 'ok' : null });
    if (d === now) {
      v.g.save();
      v.g.strokeStyle = badColor(v);
      v.g.lineWidth = 2;
      v.g.setLineDash([4, 3]);
      roundRect(v.g, q.x + 3.5, q.y + 3.5, q.w - 7, q.h - 7, 6);
      v.g.stroke();
      v.g.restore();
    }
    v.hit(`${key}${d}`, q, `${title} ${d}`);
  }
}
export function drawRule(v: View, r: Rect, s: RuleState): void {
  const wide = !v.compact;
  titleRow(v, v.tr('rTitle'), r.w, ruleName(s.rule));
  const end = footer(v, r, ruleMessage(v, s));
  const h = chips(
    v,
    8,
    30,
    r.w - 16,
    RULES.map((x, i) => ({ id: `r${i}`, label: v.tr(`ru_${x.id}`), active: x.id === s.id })),
    wide ? 4 : 2,
  );
  let y = 30 + h + 10;
  // Neun Zellen
  const c = wide ? 58 : 46;
  heading(v, v.tr('rCells'), 8, y + 11);
  const top = y + 17;
  const g = v.g;
  s.cells.forEach((on, i) => {
    const q: Rect = { x: 8 + (i % 3) * c, y: top + Math.floor(i / 3) * c, w: c - 2, h: c - 2 };
    g.save();
    g.fillStyle = on ? mainColor(v) : withAlpha(v.th.text, v.th.dark ? 0.08 : 0.05);
    g.fillRect(q.x, q.y, q.w, q.h);
    g.strokeStyle = i === 4 ? badColor(v) : withAlpha(v.th.text, 0.3);
    g.lineWidth = i === 4 ? 3 : 1;
    g.strokeRect(q.x + (i === 4 ? 1.5 : 0), q.y + (i === 4 ? 1.5 : 0), q.w - (i === 4 ? 3 : 0), q.h - (i === 4 ? 3 : 0));
    g.restore();
    v.hit(`c${i}`, q, v.tr(i === 4 ? 'rMid' : 'rCell', { n: i + 1, s: v.tr(on ? 'on' : 'off') }));
  });
  const says = (x: number, yy: number, w: number) => {
    const word = s.hidden ? '?' : v.tr(s.next ? 'on' : 'off');
    text(v, v.tr('rNow', { s: v.tr(s.on ? 'on' : 'off') }), x, yy + 12, { size: 13 });
    text(v, v.tr('rCount', { n: s.count }), x, yy + 32, { size: 13 });
    text(v, v.tr('rNext'), x, yy + 52, { size: 13 });
    text(v, word, x + measure(v, `${v.tr('rNext')} `, 13), yy + 52, { size: 14, weight: 700, color: s.hidden ? v.th.text : s.next ? okColor(v) : badColor(v) });
    return paragraph(v, v.tr('rHow'), x, yy + 62, w, { size: 12, color: v.th.muted, maxLines: 5 });
  };
  const bTitle = v.tr('rB');
  const sTitle = v.tr('rS');
  let area: Rect;
  if (wide) {
    says(8, top + 3 * c + 8, 182);
    // Beide Zahlenfelder müssen über der Meldung enden
    const pitch = Math.min(48, Math.floor((end - y - 40) / 6));
    pad(v, 206, y, 158, bTitle, s.rule.birth, 'b', s.on ? null : s.count, pitch);
    pad(v, 206, y + 24 + 3 * pitch, 158, sTitle, s.rule.stay, 's', s.on ? s.count : null, pitch);
    area = { x: 382, y: y + 17, w: r.w - 390, h: end - y - 40 };
  } else {
    says(8 + 3 * c + 10, top, r.w - 3 * c - 26);
    y = top + 3 * c + 10;
    const w = (r.w - 28) / 2;
    pad(v, 8, y, w, bTitle, s.rule.birth, 'b', s.on ? null : s.count);
    pad(v, 20 + w, y, w, sTitle, s.rule.stay, 's', s.on ? s.count : null);
    y += 170;
    area = { x: 8, y: y + 17, w: r.w - 16, h: end - y - 17 };
  }
  const n = s.hidden ? 0 : s.n;
  heading(v, v.tr(alive(s.list[n]!) === 1 ? 'rTry1' : 'rTry', { n, k: alive(s.list[n]!) }), area.x, area.y - 6);
  drawCells(v, area, s.list[n]!);
}
