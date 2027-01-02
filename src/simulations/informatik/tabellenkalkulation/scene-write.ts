/** Ansicht „Selbst schreiben“: Auftrag lesen, Formel eintippen; geprüft wird mit mehreren Datensätzen. */
import type { Rect } from '../../../sim-core';
import { txt, type Txt } from '../../../sim-core/info';
import { paragraph, text, type View } from './common';
import { calculate, readContent, sheetOf, valueText, WRITE_TABLE } from './data';
import { errorText, failed, isFormula, parse, usedCells, type Problem, type Value } from './formula';
import { drawGrid } from './grid';
import { footer, mainColor, okColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

export const TARGET_CELL = 'E4';
export const ORDERS: readonly { ask: Txt; hint: Txt; solution: Txt }[] = [
  { ask: txt('Was kosten alle Hefte zusammen?', 'What do all the notebooks cost together?'), hint: txt('Preis mal Anzahl in Zeile 2.', 'Price times number in row 2.'), solution: txt('=B2*C2', '=B2*C2') },
  { ask: txt('Wie viele Dinge werden insgesamt gekauft?', 'How many things are bought altogether?'), hint: txt('SUMME über den Bereich C2:C4.', 'SUM over the range C2:C4.'), solution: txt('=SUMME(C2:C4)', '=SUM(C2:C4)') },
  { ask: txt('Wie hoch ist der höchste Preis?', 'What is the highest price?'), hint: txt('MAX findet den größten Wert eines Bereichs.', 'MAX finds the largest value of a range.'), solution: txt('=MAX(B2:B4)', '=MAX(B2:B4)') },
  { ask: txt('Wie hoch ist der Preis im Mittel?', 'What is the mean price?'), hint: txt('MITTELWERT über B2:B4.', 'AVERAGE over B2:B4.'), solution: txt('=MITTELWERT(B2:B4)', '=AVERAGE(B2:B4)') },
  {
    ask: txt('Wie viel Rückgeld gibt es, wenn nur die Hefte gekauft werden?', 'How much change is there if only the notebooks are bought?'),
    hint: txt('In E1 steht, was bezahlt wird. Davon geht der Betrag der Hefte ab.', 'E1 holds what is paid. Take away the amount for the notebooks.'),
    solution: txt('=E1-B2*C2', '=E1-B2*C2'),
  },
  {
    ask: txt('Was kostet der ganze Einkauf?', 'What does the whole purchase cost?'),
    hint: txt('Rechne drei Beträge aus und zähle sie zusammen.', 'Work out three amounts and add them up.'),
    solution: txt('=B2*C2+B3*C3+B4*C4', '=B2*C2+B3*C3+B4*C4'),
  },
  {
    ask: txt('Kostet die Mappe mehr als 4? Dann „teuer“, sonst „gut“.', 'Does the folder cost more than 4? Then “expensive”, otherwise “good”.'),
    hint: txt('=WENN(Bedingung;"teuer";"gut")', '=IF(condition,"expensive","good")'),
    solution: txt('=WENN(B3>4;"teuer";"gut")', '=IF(B3>4,"expensive","good")'),
  },
  {
    ask: txt('Wie hoch ist der Preis im Mittel, gerundet auf eine Stelle nach dem Komma?', 'What is the mean price, rounded to one decimal place?'),
    hint: txt('RUNDEN(…;1) um den Mittelwert herum.', 'ROUND(…,1) around the average.'),
    solution: txt('=RUNDEN(MITTELWERT(B2:B4);1)', '=ROUND(AVERAGE(B2:B4),1)'),
  },
];
/** Weitere Datensätze: Eine richtige Formel stimmt auch hier. */
export const OTHER_DATA: readonly Readonly<Record<string, string>>[] = [
  { B2: '7', B3: '3', B4: '4', C2: '2', C3: '9', C4: '5', E1: '100' },
  { B2: '2', B3: '4', B4: '8', C2: '11', C3: '6', C4: '1', E1: '80' },
];
export type WriteState = 'empty' | 'problem' | 'error' | 'wrong' | 'lucky' | 'ok';
export interface WriteView {
  k: number;
  input: string;
  state: WriteState;
  problem: Problem | null;
  word: string;
  value: Value;
  used: readonly string[];
  hidden: boolean;
}
const same = (a: Value, b: Value): boolean => {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-9;
  if (typeof a === 'string' && typeof b === 'string') return a.trim().toLowerCase() === b.toLowerCase();
  return false;
};
function run(input: string, lang: Tv['lang'], data: Readonly<Record<string, string>>): Value {
  const sheet = new Map(sheetOf(WRITE_TABLE, lang, new Map(Object.entries(data))));
  const c = readContent(input, lang);
  if (c !== null) sheet.set(TARGET_CELL, c);
  return calculate(sheet)(TARGET_CELL.charCodeAt(0) - 65, Number(TARGET_CELL[1]));
}
export function writeView(n: number, input: string, lang: Tv['lang']): Omit<WriteView, 'hidden'> {
  const k = Math.max(1, Math.min(ORDERS.length, Math.floor(n) || 1)) - 1;
  const solution = ORDERS[k]!.solution[lang];
  const value = run(input, lang, {});
  const content = readContent(input, lang);
  const used = isFormula(content ?? undefined) && content !== null ? usedCells(content as Parameters<typeof usedCells>[0]) : [];
  const base = { k, input, value, used, problem: null, word: '' };
  if (content === null) return { ...base, state: 'empty' };
  if (input.trim().startsWith('=')) {
    const p = parse(input, lang);
    if (!p.ok) return { ...base, state: 'problem', problem: p.problem, word: p.word };
  }
  if (failed(value)) return { ...base, state: 'error' };
  if (!same(value, run(solution, lang, {}))) return { ...base, state: 'wrong' };
  return { ...base, state: OTHER_DATA.every((d) => same(run(input, lang, d), run(solution, lang, d))) ? 'ok' : 'lucky' };
}
export function writeMessage(v: Tv, s: WriteView): Message {
  const { tr } = v;
  if (s.state === 'empty') return { text: tr('wEmpty'), tone: 'info' };
  if (s.state === 'problem') return { text: tr(`f_${s.problem!}`, { w: s.word }), tone: 'no' };
  if (s.hidden) return { text: tr('wHidden'), tone: 'info' };
  if (failed(s.value)) return { text: tr(`e_${s.value.error}`, { e: errorText(s.value.error, v.lang), z: TARGET_CELL }), tone: 'no' };
  if (s.state === 'wrong') return { text: tr('wWrong', { x: valueText(s.value, v.fmt, v.lang) }), tone: 'no' };
  return s.state === 'ok' ? { text: tr('wOk', { x: valueText(s.value, v.fmt, v.lang) }), tone: 'ok' } : { text: tr('wLucky'), tone: 'no' };
}
export function drawWrite(v: View, r: Rect, s: WriteView): void {
  const { tr } = v;
  titleRow(v, tr('wTitle'), r.w, tr('wCount', { k: s.k + 1, n: ORDERS.length }));
  const bottom = footer(v, r, writeMessage(v, s));
  const wide = !v.compact;
  const w = wide ? Math.min(480, r.w * 0.63) : r.w - 16;
  let y = 34;
  y += paragraph(v, ORDERS[s.k]!.ask[v.lang], 8, y, w, { size: wide ? 16 : 14.5, weight: 700, maxLines: 3 }) + 6;
  const bar: Rect = { x: 8, y, w, h: 38 };
  panel(v, bar);
  v.g.fillStyle = mainColor(v);
  v.g.fillRect(bar.x, bar.y + 5, 3, 28);
  text(v, TARGET_CELL, bar.x + 10, bar.y + 19, { size: 14, weight: 700, base: 'middle' });
  const shown = s.input.trim();
  text(v, shown ? (shown.length > 36 ? `${shown.slice(0, 35)}…` : shown) : tr('wType'), bar.x + 42, bar.y + 19, { size: shown.length > 26 ? 12.5 : 15, weight: 700, mono: !!shown, base: 'middle', color: shown ? v.th.text : v.th.muted });
  y += 48;
  const cell = calculate(sheetOf(WRITE_TABLE, v.lang));
  const rowH = Math.min(wide ? 52 : 44, (bottom - y - 24) / WRITE_TABLE.rows);
  const h = 24 + rowH * WRITE_TABLE.rows;
  drawGrid(
    v,
    { x: 8, y, w, h },
    {
      cols: WRITE_TABLE.cols,
      rows: WRITE_TABLE.rows,
      selected: TARGET_CELL,
      cell: (key) => {
        if (key === TARGET_CELL)
          return { text: s.state === 'empty' ? '' : s.hidden ? '?' : valueText(s.value, v.fmt, v.lang), right: typeof s.value !== 'string', bold: true, frame: s.state === 'ok' && !s.hidden ? okColor(v) : mainColor(v) };
        const x = cell(key.charCodeAt(0) - 65, Number(key[1]));
        return { text: valueText(x, v.fmt, v.lang), right: typeof x === 'number', bold: key.endsWith('1') && typeof x === 'string', frame: s.used.includes(key) ? warmColor(v) : undefined };
      },
    },
  );
  y += h + 14;
  const x = wide ? w + 24 : 8;
  const pw = r.w - x - 8;
  if (wide) y = 34;
  text(v, tr('wHint'), x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
  y += 18;
  y += paragraph(v, ORDERS[s.k]!.hint[v.lang], x, y, pw, { size: 13.5, maxLines: 5 }) + 10;
  if (wide) {
    text(v, tr('wFunctions'), x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
    y += 18;
    y += paragraph(v, tr('wList'), x, y, pw, { size: 12.5, color: v.th.muted, maxLines: 9 }) + 10;
  }
  const room = bottom - y;
  if (room > 64) drawTile(v, { x, y, w: pw, h: room }, 'papier', wide ? tr('cap_papier') : '');
}
