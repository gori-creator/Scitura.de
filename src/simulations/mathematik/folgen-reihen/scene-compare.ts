/**
 * Ansicht „Vergleich“: arithmetische und geometrische Folge mit demselben
 * Anfangsglied, als Punkte und in einer Tabelle mit Differenz und Quotient.
 */
import type { Rect } from '../../../sim-core';
import { areas, column, footer, formulaBox, formulaHeight, legend, stack, titleRow, veilCard, type Key, type Message, type View } from './common';
import { drawChart } from './chart';
import { arithTerm, geomTerm, qRatio, round, value, type QId } from './model';
import { drawTable, tableHeight } from './table';
import { drawTiles } from './tiles';

export interface CompareState {
  a: number;
  d: number;
  q: QId;
  n: number;
}

/** q als Bruch oder Zahl in der Sprache der Seite; negative Werte geklammert, wenn `paren`. */
export function qText(v: Pick<View, 'fmt'>, q: string, paren = false): string {
  const r = qRatio(q);
  const s = q.includes('/') ? `\\f{${r.num < 0 ? '−' : ''}${Math.abs(r.num)}}{${r.den}}` : v.fmt.num(value(r), 2);
  const mathed = q.includes('/') ? `$${s}$` : s;
  return paren && r.num < 0 ? `(${mathed})` : mathed;
}
/** Wie `qText`, aber zum Einsetzen innerhalb einer Formel. */
export function qMath(v: Pick<View, 'fmt'>, q: string): string {
  const r = qRatio(q);
  if (q.includes('/')) return r.num < 0 ? `(−\\f{${-r.num}}{${r.den}})` : `(\\f{${r.num}}{${r.den}})`;
  const s = v.fmt.num(value(r), 2);
  return r.num < 0 ? `(${s})` : s;
}

export const par = (v: Pick<View, 'fmt'>, x: number): string => (x < 0 ? `(${v.fmt.num(x, 2)})` : v.fmt.num(x, 2));

export function compareMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: CompareState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Rechne die Glieder selbst: Bei der einen Folge kommt d dazu, bei der anderen wird mit q malgenommen.', 'Work out the terms yourself: in one sequence d is added, in the other you multiply by q.') };
  const q = value(qRatio(s.q));
  if (q > 1 && s.a > 0 && s.d > 0) {
    let k = 2;
    while (k < 1000 && !(geomTerm(s.a, q, k) > arithTerm(s.a, s.d, k))) k++;
    if (k < 1000) return { tone: 'ok', text: v.say(`Spätestens ab n = ${overtake(s)} liegt die geometrische Folge vorn – und der Vorsprung wächst immer weiter.`, `From n = ${overtake(s)} on at the latest, the geometric sequence is ahead – and the gap keeps growing.`) };
  }
  if (q < 0) return { tone: 'info', text: v.say('Negatives q: Die geometrische Folge wechselt bei jedem Glied das Vorzeichen.', 'Negative q: the geometric sequence changes sign with every term.') };
  if (Math.abs(q) < 1) return { tone: 'info', text: v.say('|q| < 1: Die Glieder werden vom Betrag her immer kleiner.', '|q| < 1: the terms get smaller and smaller in magnitude.') };
  return { tone: 'info', text: v.say('Arithmetisch: gleiche Differenz. Geometrisch: gleicher Quotient.', 'Arithmetic: constant difference. Geometric: constant ratio.') };
}

/** Kleinster Index, ab dem die geometrische Folge dauerhaft größer ist (q > 1, a > 0). */
export function overtake(s: CompareState): number {
  const q = value(qRatio(s.q));
  let last = 0;
  for (let k = 1; k <= 400; k++) if (!(geomTerm(s.a, q, k) > arithTerm(s.a, s.d, k))) last = k;
  return last + 1;
}

export function compareResult(v: Pick<View, 'say' | 'fmt'>, s: CompareState): string {
  const q = value(qRatio(s.q));
  return v.say(
    `Glied ${s.n}: arithmetisch ${v.fmt.num(arithTerm(s.a, s.d, s.n), 4)}, geometrisch ${v.fmt.num(geomTerm(s.a, q, s.n), 4)}`,
    `term ${s.n}: arithmetic ${v.fmt.num(arithTerm(s.a, s.d, s.n), 4)}, geometric ${v.fmt.num(geomTerm(s.a, q, s.n), 4)}`,
  );
}

export function drawCompare(v: View, r: Rect, s: CompareState): void {
  const q = value(qRatio(s.q));
  titleRow(v, v.say('Addieren oder multiplizieren', 'Add or multiply'), r.w, `n = 1 … ${s.n}`);
  const bottom = footer(v, r, compareMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, ['treppe', 'petrischale']);
  const c1 = v.th.series[0]!;
  const c2 = v.th.series[1]!;
  const rows = Math.min(s.n, v.compact ? 6 : 7);
  const [upper, table] = stack(main, tableHeight(rows), 0.42);
  const sign = s.d < 0 ? '−' : '+';
  const forms = [
    `$a_n = ${v.fmt.num(s.a, 2)} ${sign} (n − 1)·${v.fmt.num(Math.abs(s.d), 2)}$`,
    `$g_n = ${par(v, s.a)}·${qMath(v, s.q)}^{n−1}$`,
  ];
  const fh = formulaHeight(v, main.w, forms, 15);
  formulaBox(v, main.x, upper.y, main.w, forms, 15);
  const keys: Key[] = [
    { label: v.say('arithmetisch', 'arithmetic'), color: c1, dot: true },
    { label: v.say('geometrisch', 'geometric'), color: c2, dot: true },
  ];
  const ly = upper.y + fh + 6;
  const lh = legend(v, main.x, ly, main.w, keys);
  const chart: Rect = { x: main.x, y: ly + lh, w: main.w, h: upper.y + upper.h - ly - lh };
  const ar = Array.from({ length: s.n }, (_, i) => [i + 1, arithTerm(s.a, s.d, i + 1)] as const);
  const ge = Array.from({ length: s.n }, (_, i) => [i + 1, geomTerm(s.a, q, i + 1)] as const);
  if (v.veiled) veilCard(v, chart);
  else {
    const vals = [...ar, ...ge].map((p) => p[1]);
    const lo = Math.min(0, ...vals);
    const hi = Math.max(1, ...vals);
    const pad = (hi - lo) * 0.08;
    drawChart(v, chart, {
      x: [0, s.n + 1],
      y: [lo < 0 ? lo - pad : 0, hi + pad],
      xLabel: 'n',
      yLabel: v.say('Glied', 'term'),
      series: [
        { pts: ar, color: c1, width: 1.5, dots: 5 },
        { pts: ge, color: c2, width: 1.5, dots: 4 },
      ],
      xTicks: ar.filter(([k]) => s.n <= 8 || k % 2 === 1).map(([k]) => ({ x: k, label: String(k) })),
    });
  }

  // Tabelle: die letzten Glieder bis n
  const first = s.n - rows + 1;
  const ks = Array.from({ length: rows }, (_, i) => first + i);
  const aCol = column(v, ks.map((k) => round(arithTerm(s.a, s.d, k), 4)));
  const gCol = column(v, ks.map((k) => round(geomTerm(s.a, q, k), 4)));
  drawTable(v, table, {
    head: ['n', 'aₙ', v.say('Differenz', 'difference'), 'gₙ', v.say('Quotient', 'ratio')],
    rows: ks.map((k, i) => [
      String(k),
      v.veiled ? '?' : aCol[i]!,
      v.veiled || k === 1 ? '–' : v.fmt.num(s.d, 2),
      v.veiled ? '?' : gCol[i]!,
      v.veiled || k === 1 || s.a === 0 ? '–' : qText(v, s.q),
    ]),
    widths: [0.6, 1.2, 1, 1.4, 1],
    active: rows - 1,
  });
}
