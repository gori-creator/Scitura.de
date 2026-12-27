/** Ansicht „Was Quantencomputer können“: Amplituden, Suche, Störungen und Eignung. */
import { groupThousands, withAlpha, type Rect } from '../../../sim-core';
import { badColor, banner, card, chips, line, mainColor, okColor, oneColor, paragraph, pct, table, text, title, zeroColor, type Chip, type Message, type Tv, type View } from './common';
import { amplitudeBytes, amplitudeCount, classicalAverage, cleanShare, groverCalls, halfLife, inUnits } from './model';
import { bitBox } from './parts';
import { photos, type Photo } from './tiles';

export type Topic = 'amp' | 'such' | 'stoer' | 'eignung';
export const TOPICS: readonly Topic[] = ['amp', 'such', 'stoer', 'eignung'];
/** Fehlerwahrscheinlichkeiten je Gatter in Prozent. */
export const ERRORS = ['0.1', '1', '5'] as const;

export interface CanState {
  topic: Topic;
  qubits: number;
  /** N = 10^exp Einträge. */
  exp: number;
  /** Fehlerwahrscheinlichkeit je Gatter in Prozent. */
  error: number;
  gates: number;
  hidden: boolean;
}

export const superscript = (n: number): string => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);

/** 2ⁿ als Zahl mit Trennstellen, ab 16 Stellen als „≈ 1,27·10³⁰“. */
export function countText(v: Tv, n: number): string {
  const c = amplitudeCount(n).toString();
  if (c.length <= 15) return groupThousands(c);
  const m = Number(`${c[0]}.${c.slice(1, 4)}`);
  return `≈ ${v.fmt.num(m, 2)}·10${superscript(c.length - 1)}`;
}

export const digitsOf = (n: number): number => amplitudeCount(n).toString().length;

/** Speicher für die Nachrechnung in gebräuchlichen Einheiten. */
export function memoryText(v: Tv, n: number): string {
  const size = inUnits(amplitudeBytes(n));
  if (size.value >= 1e6) return v.tr('kMemHuge', { m: v.fmt.num(1000000, 0), u: size.unit });
  return `${groupThousands(String(Math.round(size.value)))} ${size.unit}`;
}

export function searchNumbers(exp: number): { n: number; average: number; worst: number; grover: number } {
  const n = 10 ** Math.max(1, Math.min(12, Math.trunc(exp)));
  return { n, average: classicalAverage(n), worst: n, grover: groverCalls(n) };
}

/** „Nach 100 Gattern: 36,6 % der Durchläufe ohne Fehler.“ */
export const noiseLine = (v: Tv, s: CanState): string => v.tr('kNoiseAt', { m: s.gates, s: pct(v, cleanShare(s.error / 100, s.gates)) });

export function canMessage(v: Tv, s: CanState): Message {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (s.topic === 'amp') return { text: `${v.tr('kAmpText', { c: countText(v, s.qubits) })} ${v.tr('kBitText', { n: s.qubits })}`, tone: 'info' };
  if (s.topic === 'such') return { text: v.tr('kSearchNote'), tone: 'info' };
  if (s.topic === 'stoer') return { text: v.tr('kNoiseText'), tone: 'info' };
  return { text: v.tr('kWhy'), tone: 'info' };
}

const PHOTOS: Record<Topic, Photo[]> = {
  amp: [{ key: 'laptop', caption: 'pLaptop' }, { key: 'server', caption: 'pRack' }, { key: 'chip', caption: 'pChipQ' }],
  such: [{ key: 'labyrinth', caption: 'pMaze' }, { key: 'lupe', caption: 'pLupe' }, { key: 'schloss', caption: 'pTry' }],
  stoer: [{ key: 'kryostat', caption: 'pCryo' }, { key: 'kuehlschrank', caption: 'pFridge' }, { key: 'quantenchip', caption: 'pChipQ' }],
  eignung: [{ key: 'laptop', caption: 'pLaptop' }, { key: 'server', caption: 'pRack' }, { key: 'kryostat', caption: 'pCryo' }],
};

function drawAmp(v: View, r: Rect, y: number, s: CanState): number {
  const bw = r.w - 16;
  line(v, v.tr('kQubits', { n: s.qubits }), 10, y + 20, bw, { size: 18, weight: 800, color: mainColor(v) });
  y += 30;
  // n Messbits: je Qubit genau eines
  const size = 22;
  const perRow = Math.max(1, Math.floor((bw + 3) / (size + 3)));
  const max = perRow * 2;
  const shown = Math.min(s.qubits, max);
  for (let i = 0; i < shown; i++) {
    const last = i === shown - 1 && s.qubits > max;
    const cell = { x: 8 + (i % perRow) * (size + 3), y: y + Math.floor(i / perRow) * (size + 4), w: size, h: size };
    if (last) text(v, '…', cell.x + size / 2, cell.y + size - 5, { size: 16, weight: 700, align: 'center' });
    else bitBox(v, cell, null);
  }
  y += Math.ceil(shown / perRow) * (size + 4) + 4;
  if (s.hidden) return y;
  y += paragraph(v, v.tr('kAmpText', { c: countText(v, s.qubits) }), 10, y, bw - 4, { size: 14, weight: 700 }) + 2;
  if (digitsOf(s.qubits) > 15) y += paragraph(v, v.tr('kDigits', { d: digitsOf(s.qubits) }), 10, y, bw - 4, { size: 12.5, color: v.th.muted });
  y += paragraph(v, v.tr('kMemory', { m: memoryText(v, s.qubits) }), 10, y, bw - 4, { size: 13 }) + 6;
  const list = [1, 10, 20, 30, 50];
  const rows = list.map((n) => [String(n), countText(v, n), memoryText(v, n)]);
  y += table(v, 8, y, Math.min(bw, 520), [v.tr('kTableN'), v.tr('kTableC'), v.tr('kTableM')], rows, { widths: [0.6, 1.8, 1], rowH: 21, mark: list.indexOf(s.qubits) }) + 6;
  y += paragraph(v, v.tr('kFitLaptop'), 10, y, bw - 4, { size: 12.5, color: v.th.muted }) + 6;
  return y;
}

function drawSearch(v: View, r: Rect, y: number, s: CanState): number {
  const bw = r.w - 16;
  const num = searchNumbers(s.exp);
  y += paragraph(v, v.tr('kSearchHead'), 10, y, bw - 4, { size: 14, weight: 700 }) + 4;
  line(v, `N = ${groupThousands(String(num.n))}`, 10, y + 16, bw, { size: 17, weight: 800, color: mainColor(v) });
  y += 26;
  const rows: [string, number, string][] = [
    [v.tr('kAverage'), num.average, zeroColor(v)],
    [v.tr('kWorst'), num.worst, badColor(v)],
    [v.tr('kGrover'), num.grover, okColor(v)],
  ];
  const max = Math.log10(num.worst + 1);
  const full = Math.min(bw, 560);
  for (const [label, value, color] of rows) {
    const shown = s.hidden ? '?' : groupThousands(String(Math.ceil(value)));
    line(v, `${label}: ${shown}`, 10, y + 13, full, { size: 13, weight: 700 });
    y += 19;
    const g = v.g;
    g.save();
    g.fillStyle = withAlpha(v.th.text, 0.08);
    g.fillRect(8, y, full, 14);
    if (!s.hidden) {
      g.fillStyle = withAlpha(color, 0.8);
      g.fillRect(8, y, Math.max(3, (full * Math.log10(value + 1)) / max), 14);
    }
    g.restore();
    y += 22;
  }
  text(v, v.tr('kLog'), 10, y + 10, { size: 12, color: v.th.muted });
  return y + 20;
}

function drawNoise(v: View, r: Rect, y: number, s: CanState): number {
  const bw = r.w - 16;
  const p = s.error / 100;
  y += paragraph(v, v.tr('kNoiseHead', { p: pct(v, p) }), 10, y, bw - 4, { size: 14, weight: 700 }) + 6;
  const g = v.g;
  const h = v.compact ? 180 : Math.min(230, r.h - y - 220);
  const left = 58;
  const right = Math.min(r.w - 16, 600);
  const top = y + 4;
  const bottom = y + h - 34;
  const px = (m: number) => left + (m / 1000) * (right - left);
  const py = (q: number) => bottom - q * (bottom - top);
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.18);
  for (const q of [0, 0.5, 1]) {
    g.beginPath();
    g.moveTo(left, py(q));
    g.lineTo(right, py(q));
    g.stroke();
  }
  g.restore();
  for (const q of [0, 0.5, 1]) text(v, pct(v, q), left - 6, py(q) + 4, { size: 12, color: v.th.muted, align: 'right' });
  for (const m of [0, 500, 1000]) text(v, v.fmt.num(m, 0), px(m), bottom + 17, { size: 12, color: v.th.muted, align: m === 0 ? 'left' : m === 1000 ? 'right' : 'center' });
  line(v, v.tr('kNoiseX'), (left + right) / 2, bottom + 33, right - left, { size: 12, color: v.th.muted, align: 'center' });
  if (!s.hidden) {
    g.save();
    g.strokeStyle = oneColor(v);
    g.lineWidth = 2.4;
    g.beginPath();
    for (let m = 0; m <= 1000; m += 5) {
      if (m) g.lineTo(px(m), py(cleanShare(p, m)));
      else g.moveTo(px(m), py(1));
    }
    g.stroke();
    const x = px(s.gates);
    const yy = py(cleanShare(p, s.gates));
    g.strokeStyle = v.th.text;
    g.setLineDash([4, 3]);
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x, bottom);
    g.lineTo(x, yy);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = v.th.text;
    g.beginPath();
    g.arc(x, yy, 5, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  y += h + 6;
  if (!s.hidden) {
    y += paragraph(v, noiseLine(v, s), 10, y, bw - 4, { size: 14, weight: 700 });
    y += paragraph(v, v.tr('kNoiseHalf', { h: v.fmt.num(halfLife(p), 0) }), 10, y, bw - 4, { size: 13 }) + 6;
  }
  return y;
}

export const taskRows = (v: Tv, hidden: boolean): string[][] => [1, 2, 3, 4, 5, 6].map((i) => [v.tr(`kRow${i}`), hidden ? '?' : v.tr(`kRow${i}b`)]);

function drawSuit(v: View, r: Rect, y: number, s: CanState): number {
  const w = Math.min(r.w - 16, 560);
  y += table(v, 8, y, w, [v.tr('kColTask'), v.tr('kColHelp')], taskRows(v, s.hidden), { widths: [1.6, 1], rowH: v.compact ? 30 : 32 }) + 8;
  return y;
}

export function canChips(v: Tv, s: Pick<CanState, 'topic'>): Chip[] {
  return TOPICS.map((t) => ({ id: `kt-${t}`, label: v.tr(`k_${t}`), active: t === s.topic }));
}

export function drawCan(v: View, r: Rect, s: CanState): void {
  title(v, v.tr('kTitle'), r.w);
  const bw = r.w - 16;
  const bottom = r.h - 8;
  let y = 32;
  y += chips(v, 8, y, bw, canChips(v, s), v.compact ? 2 : 4, 34) + 10;
  if (s.topic === 'amp') y = drawAmp(v, r, y, s);
  else if (s.topic === 'such') y = drawSearch(v, r, y, s);
  else if (s.topic === 'stoer') y = drawNoise(v, r, y, s);
  else y = drawSuit(v, r, y, s);
  const m = canMessage(v, s);
  if (s.topic !== 'amp') y += banner(v, 8, y, bw, m) + 8;
  if (bottom - y > 70) {
    card(v, { x: 8, y: y, w: bw, h: Math.min(bottom - y, 190) });
    photos(v, 14, y + 6, bw - 12, y + Math.min(bottom - y, 190) - 6, PHOTOS[s.topic], 140);
  }
}
