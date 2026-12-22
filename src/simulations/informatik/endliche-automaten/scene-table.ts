/**
 * Ansicht „Tabelle und Diagramm“: zum Diagramm die Übergangstabelle ausfüllen
 * oder zur Tabelle die Pfeile zeichnen; Prüfung Zelle für Zelle.
 */
import type { Rect } from '../../../sim-core';
import { stateName, type Dfa, type DfaEditor } from '../../../sim-core/info';
import { paragraph, text, type View } from './common';
import { wrongCells } from './model';
import { banner, buttonRow, drawGraph, drawTable, type Tone } from './scene-parts';
import { drawTile } from './tiles';

export interface TableState {
  nr: number;
  dir: 'tab' | 'graph';
  /** Vorgegebener Automat. */
  want: Dfa;
  /** Lösung als Zellen (`tableOf`). */
  target: string;
  /** Eintrag der Person als Zellen. */
  cells: string;
  selected: { state: number; sym: number } | null;
  checked: boolean;
  editor: DfaEditor;
}

export function tableMessage(v: Pick<View, 'tr'>, s: Pick<TableState, 'dir' | 'want' | 'target' | 'cells' | 'checked'>): { text: string; tone: Tone } {
  const open = [...s.cells].filter((c) => c === '.').length;
  const wrong = wrongCells(s.cells, s.target).length;
  if (s.checked) {
    if (!wrong) return { text: v.tr(s.dir === 'tab' ? 'tOkTab' : 'tOkGraph'), tone: 'ok' };
    return { text: v.tr(wrong === 1 ? 'tWrong1' : 'tWrong', { k: wrong, n: s.target.length }), tone: 'no' };
  }
  if (s.dir === 'tab') return { text: v.tr(open === 1 ? 'tOpen1' : open ? 'tOpen' : 'tReady', { k: open }), tone: 'plain' };
  return { text: v.tr('tDraw'), tone: 'plain' };
}

export function drawTableView(v: View, r: Rect, s: TableState): void {
  const { want } = s;
  const k = want.alphabet.length;
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const tab = s.dir === 'tab';
  const show = (c: string | undefined) => (c === undefined || c === '.' ? null : c === '-' ? '–' : stateName(Number(c)));
  const wrong = new Set(wrongCells(s.cells, s.target));
  const table = {
    cell: (i: number, a: number) => show((tab ? s.cells : s.target)[i * k + a]),
    mark: (i: number, a: number) => (s.checked ? (wrong.has(i * k + a) ? ('no' as const) : ('ok' as const)) : null),
    selected: tab ? s.selected : null,
    hit: true,
  };
  const msg = tableMessage(v, s);
  const targets = [...want.states.map((_, i) => ({ id: `to${i}`, label: stateName(i), aria: v.tr('tPut', { t: stateName(i) }), disabled: !s.selected })), { id: 'to-', label: '–', aria: v.tr('tPutNone'), disabled: !s.selected }];
  const title = v.tr(tab ? 'tTitleTab' : 'tTitleGraph', { n: s.nr });
  const help = v.tr(tab ? 'tHelpTab' : 'tHelpGraph');

  if (v.compact) {
    let y = r.y + 6;
    text(v, title, x, y + 14, { size: 15, weight: 700 });
    y += 21;
    y += paragraph(v, help, x, y, w, { size: 13, maxLines: 3 }) + 4;
    const rowH = 44;
    const tableH = 26 + want.states.length * rowH;
    const foot = (tab ? 54 : 0) + 54;
    const gh = Math.min(tab ? 250 : 380, r.y + r.h - 6 - y - tableH - foot - 6);
    if (tab) drawGraph(v, { x, y, w, h: gh }, want);
    else s.editor.draw(v.g, { x, y, w, h: gh }, v.th, true);
    y += gh + 6;
    y += drawTable(v, x, y, w, want, { ...table, rowH }) + 6;
    if (tab) y += buttonRow(v, x, y, w, targets, 80) + 6;
    banner(v, x, y, w, msg.text, msg.tone, 44);
    return;
  }

  const side = 262;
  const gw = w - side - 14;
  const g: Rect = { x, y: r.y + pad, w: gw, h: r.h - 2 * pad };
  if (tab) drawGraph(v, g, want);
  else s.editor.draw(v.g, g, v.th, false);
  const sx = x + gw + 14;
  let y = r.y + pad;
  text(v, title, sx, y + 15, { size: 16, weight: 700 });
  y += 23;
  y += paragraph(v, help, sx, y, side, { size: 13, maxLines: 5 }) + 8;
  y += drawTable(v, sx, y, side, want, { ...table, rowH: 34 }) + 8;
  if (tab) y += buttonRow(v, sx, y, side, targets, 60) + 8;
  y += banner(v, sx, y, side, msg.text, msg.tone, 44) + 6;
  y += paragraph(v, v.tr('tLegend'), sx, y, side, { size: 12, color: v.th.muted, maxLines: 3 }) + 6;
  const rest = r.y + r.h - pad - y;
  if (rest >= 80) drawTile(v, { x: sx, y, w: Math.min(side, rest * 1.45), h: Math.min(rest, 150) }, 'setzkasten');
}
