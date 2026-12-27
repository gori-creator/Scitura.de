/**
 * Ansicht „Eigene Maschine“: Regeltabelle bearbeiten (Feld antippen, dann
 * Zeichen, Richtung und Folgezustand wählen), Auftrag mit Prüfung aller
 * kurzen Wörter und ein Testlauf.
 */
import type { Rect } from '../../../sim-core';
import { banner, buttonRow, heading, paragraph, text, type Button, type Tone, type View } from './common';
import { CHECK_LENGTH, CHECK_LIMIT, type Goal, type Verdict } from './judge';
import { columns, MOVES, show, showTape, stateName, type Machine, type Run } from './model';
import { outcome, stepsText } from './scene-learn';
import { inputAlphabet, wordButtons } from './scene-run';
import { drawHistory, drawTable, drawTape } from './tape';
import { drawTile } from './tiles';

export interface EditView {
  m: Machine;
  goal: Goal;
  selected: { q: number; col: number } | null;
  verdict: Verdict;
  word: string;
  run: Run;
  note: string;
  hidden: boolean;
}

/** Bleibt das Prüfergebnis verdeckt? Leere Tabelle und freies Bauen verraten nichts. */
export const veiled = (hidden: boolean, verdict: Verdict): boolean => hidden && verdict.kind !== 'empty' && verdict.kind !== 'free';

export function verdictText(v: Pick<View, 'tr'>, verdict: Verdict, goal: Goal): { text: string; tone: Tone } {
  switch (verdict.kind) {
    case 'empty':
      return { text: v.tr('vEmpty'), tone: 'plain' };
    case 'free':
      return { text: v.tr('vFree'), tone: 'plain' };
    case 'ok':
      return { text: v.tr('vOk', { n: verdict.words, m: CHECK_LENGTH }), tone: 'ok' };
    case 'limit':
      return { text: v.tr('vLimit', { w: verdict.word || 'ε', k: CHECK_LIMIT }), tone: 'no' };
    default: {
      const say = (e: { accept: boolean; tape?: string }) => (goal.kind === 'compute' ? showTape(e.tape ?? '') : v.tr(e.accept ? 'resAccept' : 'resReject'));
      return { text: v.tr('vWrong', { w: verdict.word || 'ε', e: say(verdict.expected), g: say(verdict.got) }), tone: 'no' };
    }
  }
}

/** Knöpfe zum Festlegen der gewählten Regel; gibt die Höhe zurück. */
function ruleEditor(v: View, x: number, y: number, w: number, s: EditView, h: number): number {
  const sel = s.selected;
  if (!sel) return paragraph(v, v.tr('pickCell'), x, y, w, { size: 13, color: v.th.muted, maxLines: 3 });
  const cols = columns(s.m);
  const rule = s.m.rules[sel.q]?.[sel.col] ?? null;
  let cy = y;
  text(v, v.tr('editing', { q: stateName(s.m, sel.q), s: show(cols[sel.col]!) }), x, cy + 13, { size: 14, weight: 700 });
  cy += 20;
  const labelW = v.compact ? 0 : 96;
  const line = (label: string, buttons: Button[], minW: number) => {
    if (labelW) text(v, label, x, cy + h / 2, { size: 12.5, color: v.th.muted, base: 'middle' });
    cy += buttonRow(v, x + labelW, cy, w - labelW, buttons, minW, h) + 5;
  };
  line(
    v.tr('write'),
    cols.map((c, i) => ({ id: `w${i}`, label: v.compact ? `✎ ${show(c)}` : show(c), aria: `${v.tr('write')} ${show(c)}`, active: rule?.write === c })),
    44,
  );
  line(
    v.tr('move'),
    [...MOVES.map((m) => ({ id: `mv${m}`, label: m, aria: `${v.tr('move')} ${m}`, active: rule?.move === m })), { id: 'delrule', label: '✕', aria: v.tr('delRule'), disabled: !rule }],
    44,
  );
  line(
    v.tr('next'),
    s.m.rules.map((_, q) => ({ id: `nx${q}`, label: stateName(s.m, q), aria: `${v.tr('next')} ${stateName(s.m, q)}`, active: rule?.next === q })),
    40,
  );
  return cy - y;
}

export function drawEdit(v: View, r: Rect, s: EditView): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const msg = s.note ? { text: s.note, tone: 'plain' as Tone } : veiled(s.hidden, s.verdict) ? { text: v.tr('vHidden'), tone: 'plain' as Tone } : verdictText(v, s.verdict, s.goal);
  const alphabet = s.goal.id === 'frei' ? inputAlphabet(s.m) : s.goal.input;
  const res = outcome(v, { kind: s.goal.kind }, s.run.result);
  const summary = `${s.word || 'ε'}: ${stepsText(v, s.run.result.count)}, ${s.hidden ? '?' : res.text}`;
  const marks = { selected: s.selected, stateHits: true, cellHits: true };
  const counter = !s.hidden && (s.verdict.kind === 'wrong' || s.verdict.kind === 'limit') ? s.verdict.word : null;

  if (v.compact) {
    let y = r.y + 4;
    text(v, `${v.tr('goal')}: ${s.goal.title[v.lang]}`, x, y + 15, { size: 15, weight: 700 });
    y += 21;
    y += paragraph(v, s.goal.task[v.lang], x, y, w, { size: 13, maxLines: 2 }) + 4;
    const n = s.m.rules.length;
    const chipH = n > 5 ? 36 : 44;
    const rowH = Math.max(28, Math.min(44, 190 / n));
    y += drawTable(v, x, y, w, s.m, { ...marks, rowH }) + 6;
    y += ruleEditor(v, x, y, w, s, chipH) + 6;
    y += banner(v, x, y, w, msg.text, msg.tone, 48) + 6;
    const buttons = [...wordButtons(v, alphabet, s.word), ...(counter !== null ? [{ id: `smp${counter}`, label: `▶ ${counter || 'ε'}`, aria: v.tr('vTry', { w: counter || 'ε' }) }] : [])];
    y += buttonRow(v, x, y, w, buttons, 56) + 6;
    if (r.y + r.h - y >= 20) {
      text(v, summary, x, y + 14, { size: 13, weight: 700 });
      y += 20;
    }
    const rest = r.y + r.h - 4 - y;
    if (rest >= 76) {
      drawTape(v, { x: r.x, y, w: r.w, h: 76 }, s.m, s.run.result.last, { centre: s.run.result.last.head, headAt: s.run.result.last.head, cell: 34, index: false });
      y += 80;
    }
    const free = r.y + r.h - 4 - y;
    if (free >= 60) {
      const history = s.run.steps.map((st) => st.state);
      drawHistory(v, { x, y, w, h: free }, history, history.length - 1);
    }
    return;
  }

  const left = Math.round(w * 0.56);
  let y = r.y + pad;
  text(v, `${v.tr('goal')}: ${s.goal.title[v.lang]}`, x, y + 16, { size: 17, weight: 700 });
  y += 22;
  y += paragraph(v, s.goal.task[v.lang], x, y, left, { size: 13, maxLines: 2 }) + 6;
  const rowH = Math.max(24, Math.min(44, 230 / s.m.rules.length));
  y += drawTable(v, x, y, left, s.m, { ...marks, rowH }) + 10;
  y += ruleEditor(v, x, y, left, s, 30) + 8;
  const history = s.run.steps.map((st) => st.state);
  const free = r.y + r.h - pad - y;
  if (free >= 60) drawHistory(v, { x, y, w: left, h: free }, history, history.length - 1);

  const sx = x + left + 16;
  const sw = w - left - 16;
  let sy = r.y + pad;
  sy += banner(v, sx, sy, sw, msg.text, msg.tone, 62) + 6;
  if (counter !== null) sy += buttonRow(v, sx, sy, sw, [{ id: `smp${counter}`, label: `▶ ${v.tr('vTry', { w: counter || 'ε' })}` }], 120) + 6;
  heading(v, v.tr('testTitle'), sx, sy + 11);
  sy += 18;
  sy += buttonRow(v, sx, sy, sw, wordButtons(v, alphabet, s.word), 46) + 8;
  text(v, summary, sx, sy + 14, { size: 14, weight: 700 });
  sy += 22;
  drawTape(v, { x: sx, y: sy, w: sw, h: 80 }, s.m, s.run.result.last, { centre: s.run.result.last.head, headAt: s.run.result.last.head, cell: 32, index: false });
  sy += 86;
  const rest = r.y + r.h - pad - sy;
  if (rest >= 70) drawTile(v, { x: sx, y: sy, w: sw, h: Math.min(170, rest) }, 'werkbank');
}
