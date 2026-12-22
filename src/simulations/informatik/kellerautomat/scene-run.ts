/**
 * Ansicht „Schritt für Schritt“: Eingabewort, Keller (groß), ein Satz zum
 * Schritt, Zustandsdiagramm und Regeltabelle mit der nächsten Regel.
 */
import type { Rect } from '../../../sim-core';
import { banner, buttonRow, heading, measure, paragraph, rowHeight, text, type Button, type Tone, type View } from './common';
import { drawDiagram, drawRules, tableHeight, tableLayout } from './diagram';
import { nextRule, stepText } from './describe';
import type { Example, ExampleId } from './machines';
import { bracketLegend, stateName, sym, type Config, type Lang, type Pda } from './model';
import { drawStack, drawWord, type StackAnim } from './stack';
import { drawTile, type ImageKey } from './tiles';

export interface RunView {
  m: Pda;
  at: readonly (readonly [number, number])[];
  example: Example | null;
  word: string;
  config: Config;
  /** Schritt und letzter vorhandener Schritt. */
  k: number;
  last: number;
  message: string;
  tone: Tone;
  anim: StackAnim | null;
  /** Ergebnis verdeckt? */
  hidden: boolean;
}

/** Fotos je Beispiel: eines zur Sprache, eines zum Stapel. */
const TILES: Record<ExampleId | 'eigen', readonly [ImageKey, ImageKey]> = {
  klammer: ['puppen', 'teller'],
  zwei: ['stapelbecher', 'kartons'],
  anbn: ['muenzen', 'roehre'],
  spiegel: ['spiegel', 'pfannkuchen'],
  gleich: ['waage', 'spiess'],
  eigen: ['baukasten', 'buecher'],
};

export function wordButtons(v: View, alphabet: readonly string[], word: string): Button[] {
  return [...alphabet.map((c, i) => ({ id: `add${i}`, label: `+ ${c}`, aria: v.tr('addSym', { c }) })), { id: 'del', label: '⌫', aria: v.tr('delSym'), disabled: !word }];
}

export function sampleButtons(v: View, samples: readonly string[], word: string): Button[] {
  return samples.map((s) => ({ id: `smp${s}`, label: s || 'ε', aria: v.tr('sample', { w: s || v.tr('emptyWord') }), active: s === word }));
}

/** Zählung der Zeichen der schon gelesenen Eingabe. */
function counts(s: RunView, lang: Lang): string {
  return s.m.inputs.map((c) => `${sym(c, lang)} ${[...s.word.slice(0, s.config.pos)].filter((x) => x === c).length}×`).join('   ');
}

/** Wort mit gleich vielen öffnenden und schließenden Klammern, das trotzdem falsch ist? */
export function equalButWrong(e: Example | null, word: string): boolean {
  if (!e || (e.id !== 'klammer' && e.id !== 'zwei') || !word) return false;
  const n = (c: string) => [...word].filter((x) => x === c).length;
  return n('(') === n(')') && n('[') === n(']') && !e.reference(word);
}

export function drawRun(v: View, r: Rect, s: RunView): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const title = s.example ? s.example.title[v.lang] : v.tr('ownMachine');
  const language = s.example ? s.example.language[v.lang] : v.tr('ownLanguage');
  const next = nextRule(s.m, s.word, s.config);
  const empty = !s.m.rules.length;
  const message = empty ? v.tr('noRules') : s.message;
  const status = `${v.tr('state')}: ${stateName(s.config.q)}   ${v.tr('steps')}: ${s.k}`;
  const role = s.example ? v.tr('inState', { q: stateName(s.config.q), r: s.example.roles[s.config.q]![v.lang] }) : '';
  const warn = !s.hidden && s.k === s.last && equalButWrong(s.example, s.word) ? v.tr('equalCount') : '';
  const [tileA, tileB] = TILES[s.example?.id ?? 'eigen'];
  const legend = s.example ? bracketLegend(s.m.inputs, v.lang) : '';

  if (v.compact) {
    let y = r.y + 4;
    text(v, title, x, y + 15, { size: 15, weight: 700 });
    y += 21;
    y += paragraph(v, language, x, y, w, { size: 12.5, maxLines: 2, color: v.th.muted }) + 4;
    if (legend) y += paragraph(v, legend, x, y - 2, w, { size: 12, weight: 700, maxLines: 1 }) + 2;
    const stackW = 100;
    const top = 180;
    drawStack(v, { x, y, w: stackW, h: top }, s.config.stack, { anim: s.anim });
    const cx = x + stackW + 8;
    const cw = w - stackW - 8;
    let cy = y + drawWord(v, cx, y, cw, s.word, s.config.pos, 30);
    text(v, status, cx, cy + 12, { size: 12, weight: 700, mono: true });
    cy += 18;
    banner(v, cx, cy, cw, message, s.tone, y + top - cy);
    y += top + 4;
    if (warn) y += paragraph(v, warn, x, y, w, { size: 12.5, weight: 700, color: v.th.series[3], maxLines: 2 }) + 2;
    // Handy: nur die Regeln, die zum Zustand und zum obersten Zeichen passen
    const top1 = s.config.stack[0] ?? '';
    const here = s.m.rules.filter((q) => q.q === s.config.q && q.X === top1);
    const buttons = wordButtons(v, s.m.inputs, s.word);
    // Regeln und Knöpfe darunter müssen ganz auf die Fläche passen, das Diagramm gibt dafür Höhe ab
    const below = (here.length ? 22 + tableHeight(here.length, 1, 18) : 0) + rowHeight(v, w, buttons.length, 52) + 8;
    const diagramH = Math.max(130, Math.min(186, r.y + r.h - y - 4 - below));
    if (!empty) drawDiagram(v, { x, y, w, h: diagramH }, s.m, s.at, { current: s.config.q, used: s.config.used });
    y += empty ? 0 : diagramH + 4;
    if (here.length) {
      heading(v, v.tr('rulesHere', { q: stateName(s.config.q), x: top1 }), x, y + 11);
      y += 16;
      y += drawRules(v, x, y, w, tableHeight(here.length, 2, 18), here, { next, used: s.config.used }) + 6;
    }
    y += buttonRow(v, x, y, w, buttons, 52) + 6;
    if (s.example && r.y + r.h - y >= rowHeight(v, w, s.example.samples.length, 46)) y += buttonRow(v, x, y, w, sampleButtons(v, s.example.samples, s.word), 46) + 6;
    const rest = r.y + r.h - 4 - y;
    if (rest >= 74) {
      const tw = (w - 8) / 2;
      drawTile(v, { x, y, w: tw, h: Math.min(130, rest) }, tileA);
      drawTile(v, { x: x + tw + 8, y, w: tw, h: Math.min(130, rest) }, tileB);
    }
    return;
  }

  const stackW = 118;
  const side = 184;
  const main = w - stackW - side - 20;
  let y = r.y + pad;
  text(v, title, x, y + 16, { size: 17, weight: 700 });
  const lx = x + Math.max(stackW + 10, measure(v, title, 17, 700) + 14);
  paragraph(v, language, lx, y + 3, x + w - lx, { size: 12.5, color: v.th.muted, maxLines: 1 });
  y += 26;
  const stackH = r.y + r.h - pad - y;
  drawStack(v, { x, y, w: stackW, h: stackH }, s.config.stack, { anim: s.anim });

  const mx = x + stackW + 10;
  let my = y;
  my += drawWord(v, mx, my, main, s.word, s.config.pos, 32);
  my += banner(v, mx, my, main, message, s.tone, 52) + 6;
  if (warn) my += paragraph(v, warn, mx, my, main, { size: 12.5, weight: 700, color: v.th.series[3], maxLines: 2 }) + 4;
  const room = r.y + r.h - pad - my;
  const wanted = tableLayout(v, s.m.rules, main, 150);
  const tableH = Math.min(150, tableHeight(s.m.rules.length, wanted.cols, 22));
  const diagram = Math.max(130, Math.min(280, room - tableH - 24));
  if (!empty) drawDiagram(v, { x: mx, y: my, w: main, h: diagram }, s.m, s.at, { current: s.config.q, used: s.config.used });
  my += diagram + 4;
  my += drawRules(v, mx, my, main, Math.max(40, r.y + r.h - pad - my - 16), s.m.rules, { next, used: s.config.used }) + 4;
  if (!empty && r.y + r.h - pad - my >= 12) text(v, v.tr('legend'), mx, my + 10, { size: 11, color: v.th.muted });

  const sx = mx + main + 10;
  let sy = y;
  text(v, `${v.tr('state')}: ${stateName(s.config.q)}`, sx, sy + 16, { size: 17, weight: 700, mono: true, color: v.th.series[0] });
  text(v, `${v.tr('steps')}: ${s.k}`, sx, sy + 36, { size: 14, weight: 700, mono: true });
  sy += 44;
  sy += paragraph(v, v.tr('counts', { s: counts(s, v.lang) }), sx, sy, side, { size: 12.5, mono: true, maxLines: 2 }) + 2;
  if (legend) sy += paragraph(v, legend, sx, sy, side, { size: 12.5, weight: 700, maxLines: 3 }) + 4;
  if (role) sy += paragraph(v, role, sx, sy, side, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 4;
  heading(v, v.tr('input'), sx, sy + 11);
  sy += 16;
  sy += buttonRow(v, sx, sy, side, wordButtons(v, s.m.inputs, s.word), 40) + 6;
  if (s.example) sy += buttonRow(v, sx, sy, side, sampleButtons(v, s.example.samples, s.word), 80) + 8;
  const rest = r.y + r.h - pad - sy;
  if (rest >= 190) {
    const h = Math.min(130, (rest - 8) / 2);
    drawTile(v, { x: sx, y: sy, w: side, h }, tileA);
    drawTile(v, { x: sx, y: sy + h + 8, w: side, h }, tileB);
  } else if (rest >= 56) {
    const tw = (side - 6) / 2;
    drawTile(v, { x: sx, y: sy, w: tw, h: Math.min(120, rest) }, tileA);
    drawTile(v, { x: sx + tw + 6, y: sy, w: tw, h: Math.min(120, rest) }, tileB);
  }
}
