/** Ansicht „Drei Darstellungen“: Pseudocode, Struktogramm und Programmablaufplan nebeneinander. */
import type { Rect } from '../../../sim-core';
import { chip, heading, text, type View } from './common';
import { drawCode, drawDiagram, type Diagram } from './draw';
import { footer, titleRow, type Message, type Tv } from './parts';
import { nassiLayout } from './nassi';
import { sourceOf, type Algo } from './programs';
import { kindOf, labelOf, readParts, walkParts, type Kind, type Part } from './struct';
import { drawTile, type ImageKey } from './tiles';

export interface FormsView {
  algo: Algo;
  source: string;
  parts: Part[];
  /** Angetippter Teil (Zeile im Pseudocode) oder 0. */
  pick: number;
  diagram: Diagram;
  hidden: boolean;
}
export const formsView = (algo: Algo, lang: 'de' | 'en', pick: number, diagram: Diagram): Omit<FormsView, 'hidden'> => {
  const source = sourceOf(algo, lang);
  const parts = readParts(source);
  return { algo, source, parts, pick: [...walkParts(parts)].some((p) => p.id === pick) ? pick : 0, diagram };
};
const KIND_KEY: Record<Kind, string> = { input: 'kInput', output: 'kOutput', act: 'kAct', if: 'kIf', while: 'kWhile', for: 'kFor' };

export function formsMessage(v: Tv, s: FormsView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const p = [...walkParts(s.parts)].find((q) => q.id === s.pick);
  if (!p) return { text: v.tr('fStart'), tone: 'info' };
  const kind = kindOf(p);
  const key = kind === 'if' && p.k === 'if' && !p.no.length ? 'kIfOnly' : KIND_KEY[kind];
  return { text: v.tr(key, { t: labelOf(p) }), tone: 'info' };
}
/** Zahl der Bausteine je Art (Ergebnis dieser Ansicht). */
export function countKinds(parts: readonly Part[]): { acts: number; ifs: number; loops: number } {
  const all = [...walkParts(parts)];
  return { acts: all.filter((p) => p.k === 'act' || p.k === 'io').length, ifs: all.filter((p) => p.k === 'if').length, loops: all.filter((p) => p.k === 'loop').length };
}
/** Foto passend zum Algorithmus. */
export const ALGO_TILE: Record<string, ImageKey> = {
  rechteck: 'zollstock',
  fahrkarte: 'fahrkarten',
  heizung: 'heizung',
  countdown: 'rakete',
  summe: 'abakus',
  vielfache: 'eierkarton',
  euclid: 'fliesen',
  collatz: 'spielwuerfel',
};

export function drawForms(v: View, r: Rect, s: FormsView): void {
  const wide = !v.compact;
  titleRow(v, `${s.algo.name[v.lang]}`, r.w, wide ? s.algo.about[v.lang] : '');
  const bottom = footer(v, r, formsMessage(v, s));
  const active = s.hidden ? 0 : s.pick;
  const label = (id: number) => labelOf([...walkParts(s.parts)].find((p) => p.id === id)!);
  const tap = s.hidden ? undefined : label;
  const known = new Set([...walkParts(s.parts)].map((p) => p.id));
  if (wide) {
    heading(v, v.tr('fCode'), 8, 46);
    const h = drawCode(v, { x: 8, y: 54, w: 218, h: bottom - 54 }, s.source, active, s.hidden ? undefined : (n) => (known.has(n) ? label(n) : null));
    const free = bottom - 54 - h - 12;
    if (free > 70) drawTile(v, { x: 8, y: 54 + h + 12, w: 218, h: Math.min(170, free) }, ALGO_TILE[s.algo.key]!);
    heading(v, v.tr('fNassi'), 240, 46);
    drawDiagram(v, 'struktogramm', s.parts, { x: 240, y: 54, w: 228, h: bottom - 54 }, { active }, tap);
    heading(v, v.tr('fFlow'), 484, 46);
    drawDiagram(v, 'pap', s.parts, { x: 484, y: 54, w: 268, h: bottom - 54 }, { active }, tap);
    return;
  }
  const cw = (r.w - 22) / 2;
  (['struktogramm', 'pap'] as const).forEach((d, i) => {
    const box: Rect = { x: 8 + i * (cw + 6), y: 30, w: cw, h: 46 };
    const name = v.tr(d === 'pap' ? 'fFlowS' : 'fNassi');
    chip(v, box, name, { active: s.diagram === d });
    v.hit(`d-${d}`, box, name);
  });
  // Lange Algorithmen: Die Diagramme brauchen große Tippflächen, der Pseudocode zeigt dann einen Ausschnitt
  const lines = s.source.split('\n');
  const big = Math.min(bottom - 84 - (s.diagram === 'pap' ? 262 : nassiLayout(s.parts, 0, 0, r.w - 16, { measure: () => 0, rowH: 46, max: 11 }).h) - 24, lines.length * 18 + 12);
  const count = Math.max(3, Math.min(lines.length, Math.floor((big - 12) / 16)));
  const at = active ? active - 1 : 0;
  const from = Math.min(Math.max(0, at - Math.floor(count / 2)), lines.length - count);
  const ch = Math.max(big, count * 16 + 12);
  text(v, v.tr(count < lines.length ? 'fCodePart' : 'fCode', { a: from + 1, b: from + count }), 8, bottom - ch - 6, { size: 12, weight: 700, color: v.th.muted });
  drawCode(v, { x: 8, y: bottom - ch, w: r.w - 16, h: ch }, lines.slice(from, from + count).join('\n'), active ? active - from : 0);
  drawDiagram(v, s.diagram, s.parts, { x: 8, y: 84, w: r.w - 16, h: bottom - ch - 24 - 84 }, { active }, tap);
}
