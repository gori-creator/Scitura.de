/** Ansicht „Vergleichen“: dieselbe Zahl in allen Schriften, Zeichen gezählt. */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, fitSize, footer, panel, sub, text, titleRow, veilCard, type Base, type Message, type View } from './common';
import { babylonDigits, babylonSigns, egyptSigns, mayaDigits, mayaSigns, toBase, toRoman } from './model';
import { big } from './num';
import { babylonPlace, egyptNumber, mayaPlace, romanText } from './signs';
import { drawTiles } from './tiles';

export interface CompareState {
  n: number;
  base: number;
}

export type SystemId = 'dec' | 'basis' | 'rom' | 'aeg' | 'bab' | 'maya';
export interface SystemRow {
  id: SystemId;
  name: { de: string; en: string };
  /** Zahl der Zeichen; null, wenn es die Zahl so nicht gibt */
  signs: number | null;
  /** Schreibweise als Text, soweit möglich */
  code: string;
}

export function systemRows(s: CompareState): SystemRow[] {
  const zero = s.n === 0;
  const roman = toRoman(s.n);
  return [
    { id: 'dec', name: { de: 'Zehnersystem', en: 'Base ten' }, signs: String(s.n).length, code: String(s.n) },
    { id: 'basis', name: { de: `Basis ${s.base}`, en: `Base ${s.base}` }, signs: toBase(s.n, s.base).length, code: toBase(s.n, s.base) },
    { id: 'rom', name: { de: 'Römisch', en: 'Roman' }, signs: roman?.length ?? null, code: roman ?? '' },
    { id: 'aeg', name: { de: 'Ägyptisch', en: 'Egyptian' }, signs: zero ? null : egyptSigns(s.n), code: '' },
    { id: 'bab', name: { de: 'Babylonisch', en: 'Babylonian' }, signs: zero ? null : babylonSigns(s.n), code: '' },
    { id: 'maya', name: { de: 'Maya', en: 'Maya' }, signs: mayaSigns(s.n), code: '' },
  ];
}

export function compareMessage(b: Base, s: CompareState): Message {
  if (b.veiled) return { tone: 'info', text: b.say('Schätze zuerst: Welche Schreibweise braucht die meisten Zeichen?', 'Guess first: which way of writing needs the most signs?') };
  if (s.n === 0) return { tone: 'info', text: b.say('Römisch, ägyptisch und babylonisch gibt es für die Zahl Null kein Zahlzeichen. Ein Stellenwertsystem mit Null schreibt sie wie jede andere Zahl.', 'Roman, Egyptian and Babylonian numerals have no sign for the number zero. A place value system with a zero writes it like any other number.') };
  return { tone: 'info', text: b.say('Die Zahl ist überall dieselbe, nur die Schreibweise ist anders. Im Stellenwertsystem zählt der Platz mit: Je größer die Basis, desto weniger Stellen.', 'The number is the same everywhere, only the writing differs. In a place value system position counts: the larger the base, the fewer places.') };
}

export function compareResult(b: Base, s: CompareState): string {
  return systemRows(s)
    .map((r) => `${b.say(r.name.de, r.name.en)}: ${r.code ? `${r.code}${r.id === 'basis' ? sub(s.base) : ''}, ` : ''}${r.signs === null ? b.say('kein Zeichen', 'no sign') : `${r.signs} ${b.say(r.signs === 1 ? 'Zeichen' : 'Zeichen', r.signs === 1 ? 'sign' : 'signs')}`}`)
    .join('; ');
}

function draw(v: View, r: Rect, row: SystemRow, s: CompareState): void {
  const col = v.th.series[1]!;
  if (row.signs === null) {
    text(v, v.say('kein Zeichen', 'no sign'), r.x + r.w / 2, r.y + r.h / 2 + 5, { size: 13, align: 'center', color: v.th.muted });
    return;
  }
  if (row.id === 'dec' || row.id === 'basis') {
    const code = row.id === 'basis' ? `${row.code}_{${s.base}}` : row.code;
    text(v, code, r.x + r.w / 2, r.y + r.h / 2 + 7, { size: fitSize(v, code, r.w - 6, 21, 800), weight: 800, align: 'center' });
  } else if (row.id === 'rom') romanText(v, r, row.code, v.th.text, 24);
  else if (row.id === 'aeg') egyptNumber(v, r, s.n, col, undefined, 22);
  else {
    const places = row.id === 'bab' ? babylonDigits(s.n) : mayaDigits(s.n);
    const w = Math.min(r.w / places.length, 92);
    places.forEach((_, i) => {
      const box: Rect = { x: r.x + (r.w - w * places.length) / 2 + i * w + 2, y: r.y, w: w - 4, h: r.h };
      if (places.length > 1) panel(v, box, 0.05);
      if (row.id === 'bab') babylonPlace(v, box, babylonDigits(s.n)[i]!, col, false);
      else mayaPlace(v, box, mayaDigits(s.n)[i]!, col);
    });
  }
}

export function drawCompare(v: View, r: Rect, s: CompareState): void {
  titleRow(v, v.say(`Die Zahl ${big(s.n)} in sechs Schreibweisen`, `The number ${big(s.n)} in six ways`), r.w);
  const bottom = footer(v, r, compareMessage(v, s));
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, ['abakus', 'kerbholz']);
  const m = a.main;
  if (v.veiled) {
    veilCard(v, m);
    return;
  }
  const rows = systemRows(s);
  const headH = 20;
  const h = (m.h - headH) / rows.length;
  const nameW = v.compact ? 82 : 110;
  const countW = v.compact ? 56 : 90;
  const max = Math.max(...rows.map((x) => x.signs ?? 0), 1);
  text(v, v.say('Zeichen', 'signs'), m.x + m.w - 4, m.y + 13, { size: 12, weight: 700, align: 'right', color: v.th.muted });
  rows.forEach((row, i) => {
    const y = m.y + headH + i * h;
    panel(v, { x: m.x, y: y + 1, w: m.w, h: h - 3 }, i % 2 ? 0.02 : 0.045);
    const name = row.name[v.lang];
    text(v, name, m.x + 7, y + h / 2 + 4, { size: fitSize(v, name, nameW - 8, 13, 700), weight: 700 });
    draw(v, { x: m.x + nameW, y: y + 4, w: m.w - nameW - countW, h: h - 9 }, row, s);
    const x = m.x + m.w - countW + 6;
    const bar = (countW - 34) * ((row.signs ?? 0) / max);
    v.g.save();
    v.g.fillStyle = withAlpha(v.th.series[0]!, 0.55);
    v.g.fillRect(x, y + h / 2 - 5, Math.max(0, bar), 10);
    v.g.restore();
    text(v, row.signs === null ? '–' : String(row.signs), m.x + m.w - 5, y + h / 2 + 5, { size: 14, weight: 800, align: 'right' });
  });
}
