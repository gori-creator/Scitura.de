/**
 * Ansicht „Maschine laufen lassen“: Band mit Kopf, ein Satz zum Schritt,
 * Regeltabelle mit der nächsten Regel; daneben Stand und Eingabewort.
 */
import type { Rect } from '../../../sim-core';
import { banner, buttonRow, heading, paragraph, text, type Button, type Tone, type View } from './common';
import type { Example, ExampleId } from './machines';
import { BLANK, readAt, ruleFor, stateName, type Config, type Machine } from './model';
import { drawHistory, drawTable, drawTape } from './tape';
import { drawTile } from './tiles';

/** Kurze Wörter zum Einsetzen je Beispielmaschine. */
export const SAMPLES: Record<ExampleId, readonly string[]> = {
  inc: ['1011', '111', '1000', ''],
  flip: ['1001', '0000', '10'],
  even: ['1111', '111', '1', ''],
  add: ['111+11', '1+1', '+111'],
  double: ['111', '1', '11111'],
  copy: ['abb', 'ab', 'baab'],
  anbn: ['aaabbb', 'aab', 'abab', ''],
  abc: ['aabbcc', 'abc', 'aabbc', 'acb'],
  pal: ['abba', 'aba', 'abb', 'a'],
  pendel: ['0010', '0000', '1'],
};

export interface RunView {
  m: Machine;
  /** Beispiel oder `null` bei der eigenen Maschine. */
  example: Example | null;
  word: string;
  alphabet: readonly string[];
  config: Config;
  /** Schritt und letzter vorhandener Schritt. */
  k: number;
  last: number;
  message: string;
  tone: Tone;
  /** Hinweis auf eine wiederholte Lage. */
  note: string;
  /** Kopfposition und Bandmitte für die Bewegung. */
  headAt: number;
  centre: number;
  /** Alle Lagen bis zum Ende, für das Band-Zeit-Bild. */
  history: readonly Config[];
  /** Aufgaben-Link: nächste Regel und Aufgabe des Zustands nicht verraten. */
  hidden: boolean;
}

/** Zeichen antippen, um das Wort zu bauen. */
export function wordButtons(v: View, alphabet: readonly string[], word: string): Button[] {
  return [
    ...alphabet.map((c, i) => ({ id: `add${i}`, label: `+ ${c}`, aria: v.tr('addSym', { c }) })),
    { id: 'del', label: '⌫', aria: v.tr('delSym'), disabled: !word },
  ];
}

function table(v: View, x: number, y: number, w: number, s: RunView, rowH: number): number {
  const c = s.config;
  const read = readAt(c, c.head);
  return drawTable(v, x, y, w, s.m, {
    next: !s.hidden && ruleFor(s.m, c.q, read) ? { q: c.q, symbol: read } : null,
    used: c.used ? { q: c.used.q, symbol: c.used.read } : null,
    row: c.q,
    rowH,
  });
}

export function drawRun(v: View, r: Rect, s: RunView): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const title = s.example ? s.example.title[v.lang] : v.tr('ownMachine');
  const task = s.example ? s.example.task[v.lang] : v.tr('ownTask');
  const role = s.example && !s.hidden ? v.tr('nowDoing', { q: stateName(s.m, s.config.q), r: s.example.roles[s.config.q]![v.lang] }) : '';
  const empty = s.m.rules.every((row) => row.every((c) => !c));
  const tape = { centre: s.centre, headAt: s.headAt };
  const status = `${v.tr('state')}: ${stateName(s.m, s.config.q)}   ${v.tr('steps')}: ${s.k}`;

  if (v.compact) {
    let y = r.y + 4;
    text(v, title, x, y + 15, { size: 15, weight: 700 });
    y += 21;
    y += paragraph(v, task, x, y, w, { size: 13, maxLines: 2 }) + 4;
    drawTape(v, { x: r.x, y, w: r.w, h: 90 }, s.m, s.config, { ...tape, cell: 38 });
    y += 96;
    text(v, status, x, y + 12, { size: 14, weight: 700, mono: true });
    y += 18;
    y += banner(v, x, y, w, empty ? v.tr('noRules') : s.message, s.tone, 78) + 6;
    const room = r.y + r.h - y - 56;
    const rowH = Math.max(20, Math.min(30, (room - 22) / s.m.rules.length));
    y += table(v, x, y, w, s, rowH) + 8;
    y += buttonRow(v, x, y, w, wordButtons(v, s.alphabet, s.word), 56) + 6;
    const extra = s.note || role;
    if (extra && r.y + r.h - y >= 36) y += paragraph(v, extra, x, y, w, { size: 13, color: v.th.muted, maxLines: 3 }) + 4;
    const rest = r.y + r.h - 4 - y;
    if (s.example && rest >= 80) drawTile(v, { x, y, w: 130, h: Math.min(110, rest) }, s.example.id);
    if (rest >= 80) drawHistory(v, { x: s.example ? x + 138 : x, y, w: s.example ? w - 138 : w, h: Math.min(150, rest) }, s.history, s.k);
    return;
  }

  const side = 214;
  const main = w - side - 14;
  let y = r.y + pad;
  text(v, title, x, y + 16, { size: 17, weight: 700 });
  y += 22;
  y += paragraph(v, task, x, y, main, { size: 13, maxLines: 2 }) + 6;
  drawTape(v, { x, y, w: main, h: 100 }, s.m, s.config, tape);
  y += 106;
  y += banner(v, x, y, main, empty ? v.tr('noRules') : s.message, s.tone, 58) + 8;
  const room = r.y + r.h - pad - y - 20;
  const rowH = Math.max(20, Math.min(32, (room - 22) / s.m.rules.length));
  y += table(v, x, y, main, s, rowH) + 4;
  text(v, v.tr(s.hidden ? 'legendHidden' : 'legend'), x, Math.min(r.y + r.h - 6, y + 12), { size: 11.5, color: v.th.muted });
  y += 20;
  const free = r.y + r.h - pad - y;
  if (free >= 70) drawHistory(v, { x, y, w: main, h: free }, s.history, s.k);

  const sx = x + main + 14;
  let sy = r.y + pad;
  text(v, `${v.tr('state')}: ${stateName(s.m, s.config.q)}`, sx, sy + 17, { size: 18, weight: 700, mono: true, color: v.th.series[0] });
  text(v, `${v.tr('steps')}: ${s.k}`, sx, sy + 40, { size: 16, weight: 700, mono: true });
  sy += 50;
  if (role) sy += paragraph(v, role, sx, sy, side, { size: 13, maxLines: 4 }) + 4;
  if (s.note) sy += paragraph(v, s.note, sx, sy, side, { size: 12.5, weight: 600, color: v.th.series[3], maxLines: 3 }) + 4;
  sy += 6;
  heading(v, v.tr('input'), sx, sy + 11);
  sy += 18;
  sy += buttonRow(v, sx, sy, side, wordButtons(v, s.alphabet, s.word), 46) + 8;
  if (s.example) {
    const words = SAMPLES[s.example.id].map((word) => ({ id: `smp${word}`, label: word || 'ε', aria: v.tr('sample', { w: word || v.tr('emptyWord') }), active: word === s.word }));
    sy += buttonRow(v, sx, sy, side, words, 90) + 10;
    const rest = r.y + r.h - pad - sy;
    if (rest >= 70) drawTile(v, { x: sx, y: sy, w: side, h: Math.min(150, rest) }, s.example.id);
  } else {
    const rest = r.y + r.h - pad - sy;
    if (rest >= 70) drawTile(v, { x: sx, y: sy, w: side, h: Math.min(150, rest) }, 'rolle');
  }
}

/** Zeichen der Eingabe, die eine eigene Maschine lesen kann. */
export function inputAlphabet(m: Pick<Machine, 'symbols'>): string[] {
  const list = m.symbols.filter((c) => c !== BLANK && !'XYZAB#'.includes(c));
  return list.length ? list : [...m.symbols];
}
