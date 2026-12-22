/**
 * Ansicht „Eigene Regeln“: Baukasten für Regeln, Endzustände, Liste der Regeln,
 * Prüfung gegen eine Aufgabe mit kürzestem Gegenbeispiel und Diagramm.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, buttonRow, chip, heading, paragraph, text, type Button, type Tone, type View } from './common';
import { drawDiagram } from './diagram';
import type { Verdict } from './judge';
import type { Goal } from './machines';
import { MAX_RULES, MAX_STATES, ownPda, ruleText, stateName, sym, type OwnRules, type Rule } from './model';
import { drawTile } from './tiles';

export const OPS = ['pushA', 'pushB', 'pushAA', 'pop', 'keep'] as const;
export type Op = (typeof OPS)[number];

export interface Draft {
  q: number;
  a: string;
  X: string;
  p: number;
  op: Op;
}

/** Entwurf als Regel. */
export function draftRule(d: Draft): Rule {
  const push = d.op === 'pop' ? '' : d.op === 'keep' ? d.X : `${d.op === 'pushA' ? 'A' : d.op === 'pushB' ? 'B' : 'AA'}${d.X}`;
  return { q: d.q, a: d.a, X: d.X, p: d.p, push };
}

/** Lage der Zustände im Diagramm: auf einem Kreis, Start links. */
export const ringSpots = (n: number): [number, number][] =>
  Array.from({ length: n }, (_, i) => (n === 1 ? [12, 9] : n === 2 ? [i ? 18 : 6, 9] : [12 - 8 * Math.cos((2 * Math.PI * i) / n), 8 - 6 * Math.sin((2 * Math.PI * i) / n)]) as [number, number]);

export interface BuildView {
  own: OwnRules;
  goal: Goal;
  draft: Draft;
  verdict: Verdict;
  note: string;
  hidden: boolean;
  /** Handy: Baukasten oder Prüfung mit Regelliste. */
  pane: 'build' | 'check';
}

export function verdictText(v: Pick<View, 'tr'>, verdict: Verdict, goal: Goal): { text: string; tone: Tone } {
  const say = (ok: boolean) => v.tr(ok ? 'accepted' : 'rejected');
  switch (verdict.kind) {
    case 'empty':
      return { text: v.tr('vEmpty', { n: goal.length }), tone: 'plain' };
    case 'free':
      return { text: v.tr('vFree'), tone: 'plain' };
    case 'ok':
      return { text: v.tr('vOk', { n: verdict.words }), tone: 'ok' };
    case 'limit':
      return { text: v.tr('vLimit', { w: verdict.word || 'ε' }), tone: 'no' };
    default:
      return { text: v.tr('vWrong', { w: verdict.word || 'ε', a: say(!verdict.expected), r: say(verdict.expected) }), tone: 'no' };
  }
}

function group(v: View, x: number, y: number, w: number, label: string, buttons: Button[], minW: number, labelW: number): number {
  const h = v.compact ? 44 : 30;
  if (v.compact) {
    paragraph(v, label, x, y + h / 2 - 16, labelW - 4, { size: 11.5, weight: 700, color: v.th.muted, maxLines: 2 });
    return buttonRow(v, x + labelW, y, w - labelW, buttons, Math.min(minW, 70), h) + 4;
  }
  text(v, label, x, y + h / 2, { size: 12.5, weight: 700, color: v.th.muted, base: 'middle' });
  return buttonRow(v, x + labelW, y, w - labelW, buttons, minW, h) + 6;
}

function builder(v: View, x: number, y: number, w: number, s: BuildView): number {
  const states = Array.from({ length: MAX_STATES }, (_, i) => i);
  const inputs = [...s.goal.inputs, ''];
  const lw = v.compact ? 58 : 92;
  const top = y;
  y += group(v, x, y, w, v.tr('buildState'), states.map((q) => ({ id: `bq${q}`, label: stateName(q), active: s.draft.q === q })), 36, lw);
  y += group(v, x, y, w, v.tr('buildRead'), inputs.map((c) => ({ id: `br${c || '_'}`, label: sym(c, v.lang), active: s.draft.a === c })), 36, lw);
  y += group(v, x, y, w, v.tr('buildTop'), ['#', 'A', 'B'].map((c) => ({ id: `bx${c}`, label: c, active: s.draft.X === c })), 44, lw);
  y += group(v, x, y, w, v.tr('buildNext'), states.map((q) => ({ id: `bp${q}`, label: stateName(q), active: s.draft.p === q })), 36, lw);
  const names: Record<Op, string> = { pushA: 'opPushA', pushB: 'opPushB', pushAA: 'opPushAA', pop: 'opPop', keep: 'opKeep' };
  y += group(v, x, y, w, v.tr('buildOp'), OPS.map((op) => ({ id: `bo${op}`, label: v.tr(names[op]), active: s.draft.op === op })), 92, lw);
  y += paragraph(v, v.tr('buildDraft', { r: ruleText(draftRule(s.draft), v.lang) }), x, y, w, { size: 13.5, weight: 700, mono: true, maxLines: 2 }) + 4;
  const h = v.compact ? 44 : 32;
  const r: Rect = { x, y, w: Math.min(220, w), h };
  chip(v, r, v.tr('buildAdd'), { active: true });
  v.hit('badd', r, v.tr('buildAdd'));
  y += h + 8;
  y += group(v, x, y, w, v.tr(v.compact ? 'buildFinalShort' : 'buildFinal'), states.map((q) => ({ id: `bf${q}`, label: stateName(q), aria: v.tr('finalOf', { q: stateName(q) }), active: s.own.finals.includes(q) })), 36, lw);
  return y - top;
}

/** Regelliste mit Löschknopf je Zeile; gibt die Höhe zurück. */
function ruleList(v: View, x: number, y: number, w: number, h: number, s: BuildView): number {
  const g = v.g;
  heading(v, v.tr('buildList', { n: s.own.rules.length, m: MAX_RULES }), x, y + 11);
  y += 17;
  if (!s.own.rules.length) return 17 + paragraph(v, v.tr('buildEmpty'), x, y, w, { size: 13, color: v.th.muted, maxLines: 3 });
  const cols = (w >= 420 || v.compact) && s.own.rules.length > 5 ? 2 : 1;
  const rows = Math.ceil(s.own.rules.length / cols);
  const rowH = Math.max(18, Math.min(v.compact ? 30 : 26, (h - 17) / rows));
  const colW = w / cols;
  s.own.rules.forEach((rule, i) => {
    const cx = x + Math.floor(i / rows) * colW;
    const cy = y + (i % rows) * rowH;
    g.save();
    roundRect(g, cx, cy + 1, colW - 6, rowH - 3, 5);
    g.fillStyle = withAlpha(v.th.text, 0.05);
    g.fill();
    g.restore();
    text(v, ruleText(rule, v.lang), cx + 6, cy + rowH / 2, { size: Math.min(13, rowH * 0.6), mono: true, base: 'middle' });
    const del: Rect = { x: cx + colW - 34, y: cy + 1, w: 28, h: rowH - 3 };
    text(v, '✕', del.x + del.w / 2, del.y + del.h / 2, { size: 13, weight: 700, color: v.th.series[1], align: 'center', base: 'middle' });
    v.hit(`bdel${i}`, del, v.tr('delRule', { r: ruleText(rule, v.lang) }));
  });
  return 17 + rows * rowH;
}

export function drawBuild(v: View, r: Rect, s: BuildView): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const compact = v.compact;
  const verdict = s.hidden ? { text: v.tr('vHidden'), tone: 'plain' as Tone } : verdictText(v, s.verdict, s.goal);
  const m = ownPda(s.own, s.goal.inputs);
  let y = r.y + (compact ? 4 : pad);
  y += paragraph(v, `${s.goal.title[v.lang]}: ${s.goal.text[v.lang]}`, x, y, w, { size: compact ? 14 : 16, weight: 700, maxLines: 2 }) + 8;
  if (compact) {
    const tabs: Button[] = [
      { id: 'panebuild', label: v.tr('paneBuild'), active: s.pane === 'build' },
      { id: 'panecheck', label: v.tr('paneCheck', { n: s.own.rules.length }), active: s.pane === 'check' },
    ];
    y += buttonRow(v, x, y, w, tabs, 130) + 8;
  }
  const left = compact ? w : Math.min(430, w * 0.56);
  const build = !compact || s.pane === 'build';
  const bh = build ? builder(v, x, y, left, s) : 0;
  const rx = compact ? x : x + left + 14;
  const rw = compact ? w : w - left - 14;
  let ry = compact ? y + bh + (build ? 2 : 0) : y;
  if (build && compact) {
    const free = r.y + r.h - 4 - ry;
    if (free >= 34) banner(v, rx, ry, rw, s.note || verdict.text, s.note ? 'no' : verdict.tone, Math.min(56, free));
    return;
  }
  ry += banner(v, rx, ry, rw, s.note || verdict.text, s.note ? 'no' : verdict.tone, compact ? 62 : 56) + 6;
  const counter = !s.hidden && (s.verdict.kind === 'wrong' || s.verdict.kind === 'limit') ? s.verdict.word : null;
  if (s.own.rules.length) ry += buttonRow(v, rx, ry, rw, [{ id: 'bwatch', label: counter === null ? v.tr('watch') : `${v.tr('watch')}: ${counter || 'ε'}` }], 150) + 6;
  const listRoom = compact ? Math.min(Math.max(80, r.y + r.h - ry - 150), s.own.rules.length * 26 + 20) : Math.min(230, r.y + r.h - ry - 150);
  ry += ruleList(v, rx, ry, rw, listRoom, s) + 8;
  const rest = r.y + r.h - pad - ry;
  if (s.own.rules.length && rest >= 120) {
    drawDiagram(v, { x: rx, y: ry, w: rw, h: Math.min(260, rest) }, m, ringSpots(m.states));
  } else if (rest >= 70) {
    const tw = (rw - 8) / 2;
    drawTile(v, { x: rx, y: ry, w: tw, h: Math.min(170, rest) }, 'baukasten');
    drawTile(v, { x: rx + tw + 8, y: ry, w: tw, h: Math.min(170, rest) }, 'ringe');
  }
  // Freier Platz unter dem Baukasten
  if (!compact && r.y + r.h - pad - (y + bh) >= 70) {
    const tw = (left - 16) / 3;
    (['klotz', 'kartons', 'stuehle'] as const).forEach((key, i) => drawTile(v, { x: x + i * (tw + 8), y: y + bh + 4, w: tw, h: Math.min(120, r.y + r.h - pad - y - bh - 4) }, key));
  }
}
