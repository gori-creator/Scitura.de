/**
 * Ansicht „Offene Grenze“: Die obere Grenze b wandert. Oben die Fläche unter
 * f bis b, darunter der Integralwert I(b) und eine Tabelle. Ein Grenzwert wird
 * aus der Stammfunktion bestimmt, nie aus der Tabelle.
 */
import type { Rect } from '../../../sim-core';
import { areas, column, footer, legend, titleRow, veilCard, type Key, type Message, type View } from './common';
import { drawChart, sample, sampleLog, niceStep } from './chart';
import { B_LIST, grenzeValue, GRENZEN, round, TABLE_B, type GrenzeId } from './model';
import { drawTable, tableHeight } from './table';
import { drawTiles, type ImageKey } from './tiles';

export interface LimitState {
  id: GrenzeId;
  /** Index der oberen Grenze in B_LIST */
  k: number;
}

export const FN_NAMES: Record<GrenzeId, string> = {
  invq: '1/x²',
  inv: '1/x',
  wurzel: '1/√x',
  exp: 'e⁻ˣ',
  lor: '1/(1 + x²)',
  xexp: 'x · e⁻ˣ',
};
/** Dieselben Funktionen im Formelsatz. */
export const FN_MATH: Record<GrenzeId, string> = {
  invq: '\\f{1}{x^2}',
  inv: '\\f{1}{x}',
  wurzel: '\\f{1}{\\r{x}}',
  exp: 'e^{−x}',
  lor: '\\f{1}{1 + x^2}',
  xexp: 'x·e^{−x}',
};
const TILES: Record<GrenzeId, [ImageKey, ImageKey]> = {
  invq: ['strasse', 'gleise'],
  inv: ['buecher', 'schnecke'],
  wurzel: ['schnecke', 'gleise'],
  exp: ['sanduhr', 'matroschka'],
  lor: ['glocke', 'strasse'],
  xexp: ['glocke', 'sanduhr'],
};

export const boundOf = (s: LimitState): number => B_LIST[Math.max(0, Math.min(B_LIST.length - 1, s.k))]!;

/** Kurze Zahl für große Grenzen. */
export const bText = (v: Pick<View, 'fmt' | 'say'>, b: number): string => (b >= 1e6 ? '10⁶' : v.fmt.num(b, 0));

export function limitMessage(v: Pick<View, 'fmt' | 'say' | 'veiled' | 'lang'>, s: LimitState): Message {
  const g = GRENZEN[s.id];
  const b = boundOf(s);
  if (v.veiled) return { tone: 'info', text: v.say('Bilde zuerst I(b) mit der Stammfunktion und entscheide dann, ob es für b → ∞ einen Grenzwert gibt.', 'First form I(b) with the antiderivative, then decide whether it has a limit for b → ∞.') };
  if (s.id === 'inv') return { tone: 'no', text: v.say('$\\f{1}{x}$ geht gegen 0, aber I(b) = ln b wächst über alle Grenzen. Gegen 0 zu gehen reicht nicht.', '$\\f{1}{x}$ tends to 0, but I(b) = ln b grows without bound. Tending to 0 is not enough.') };
  if (s.id === 'wurzel') return { tone: 'no', text: v.say('$\\f{1}{\\r{x}}$ geht gegen 0, aber $I(b) = 2·\\r{b} − 2$ wird beliebig groß: divergent.', '$\\f{1}{\\r{x}}$ tends to 0, but $I(b) = 2·\\r{b} − 2$ becomes arbitrarily large: divergent.') };
  const gap = g.limit! - grenzeValue(s.id, b);
  const gapText = gap < 0.00005 ? v.say('weniger als 0,0001', 'less than 0.0001') : `${v.fmt.num(gap, 4)}`;
  const lim = s.id === 'lor' ? '$\\f{π}{2}$' : v.fmt.num(g.limit!, 4);
  return { tone: 'ok', text: v.say(`Grenzwert ${lim}: Bis b = ${bText(v, b)} fehlen noch ${gapText}. Der Grenzwert folgt aus der Formel, nicht aus der Tabelle.`, `Limit ${lim}: up to b = ${bText(v, b)} there is still ${gapText} missing. The limit follows from the formula, not from the table.`) };
}

export function limitResult(v: Pick<View, 'fmt' | 'say'>, s: LimitState): string {
  const g = GRENZEN[s.id];
  const b = boundOf(s);
  const val = v.fmt.num(grenzeValue(s.id, b), 4);
  const lim = g.limit === null ? v.say('divergiert', 'diverges') : v.say(`konvergiert gegen ${v.fmt.num(g.limit, 4)}`, `converges to ${v.fmt.num(g.limit, 4)}`);
  return v.say(`Integral von ${g.a} bis ${bText(v, b)} ≈ ${val}; von ${g.a} bis ∞: ${lim}`, `integral from ${g.a} to ${bText(v, b)} ≈ ${val}; from ${g.a} to ∞: ${lim}`);
}

export function drawLimit(v: View, r: Rect, s: LimitState): void {
  const g = GRENZEN[s.id];
  const b = boundOf(s);
  titleRow(v, `$f(x) = ${FN_MATH[s.id]}$`, r.w, `$\\i{${g.a}}{b} f(x) \\t{d}x$`);
  const bottom = footer(v, r, limitMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, TILES[s.id]);

  const c1 = v.th.series[0]!;
  const c2 = v.th.series[1]!;
  const c3 = v.th.series[2]!;
  const graphH = Math.round(main.h * (v.compact ? 0.35 : 0.46));
  // Ausschnitt: bis b, höchstens 12 Einheiten
  const wide = Math.min(Math.max(6, b), 12);
  const to = Math.min(b, wide);
  const keys: Key[] = [
    { label: `f(x)`, color: c1 },
    { label: v.say(`Fläche von ${g.a} bis b = ${bText(v, b)}`, `area from ${g.a} to b = ${bText(v, b)}`), color: c1, dot: true },
  ];
  if (b > wide) keys.push({ label: v.say('läuft rechts weiter', 'continues to the right'), color: v.th.muted, dash: true });
  const lh = legend(v, main.x, main.y, main.w, keys);
  const yTop = s.id === 'xexp' ? 0.45 : 1.15;
  drawChart(v, { x: main.x, y: main.y + lh, w: main.w, h: graphH - lh }, {
    x: [0, wide],
    y: [0, yTop],
    xLabel: 'x',
    yLabel: 'y',
    fills: [{ pts: sample(g.f, g.a, to), color: c1 }],
    series: [{ pts: sample(g.f, g.a === 1 ? 0.8 : 0, wide), color: c1, width: 2.6 }],
    vlines: b <= wide ? [{ x: b, color: c2 }] : [],
  });

  // I(b) über b (logarithmisch) und Tabelle
  const restY = main.y + graphH + 8;
  const restH = main.h - graphH - 8;
  if (v.veiled) return veilCard(v, { x: main.x, y: restY, w: main.w, h: restH });
  const side = v.compact ? main.w : Math.min(190, main.w * 0.36);
  const tableH = tableHeight(TABLE_B.length + 1, s.id === 'lor' ? 1 : 0);
  const chartBox: Rect = v.compact ? { x: main.x, y: restY, w: main.w, h: restH - tableH - 8 } : { x: main.x, y: restY, w: main.w - side - 10, h: restH };
  const tableBox: Rect = v.compact ? { x: main.x, y: restY + restH - tableH, w: main.w, h: tableH } : { x: main.x + main.w - side, y: restY, w: side, h: restH };

  const top = g.limit !== null ? g.limit * 1.25 : grenzeValue(s.id, 1e6) * 1.1;
  const lk: Key[] = [{ label: 'I(b)', color: c2 }];
  if (g.limit !== null) lk.push({ label: v.say(`Grenzwert ${v.fmt.num(g.limit, 4)}`, `limit ${v.fmt.num(g.limit, 4)}`), color: c3, dash: true });
  const lh2 = legend(v, chartBox.x, chartBox.y, chartBox.w, lk);
  const step = niceStep(top / 4);
  drawChart(v, { x: chartBox.x, y: chartBox.y + lh2, w: chartBox.w, h: chartBox.h - lh2 }, {
    x: [1, 1e6],
    y: [0, Math.max(top, step)],
    logX: true,
    xLabel: v.say('b (logarithmisch)', 'b (logarithmic)'),
    yLabel: 'I(b)',
    series: [
      { pts: sampleLog((x) => grenzeValue(s.id, x), 1, 1e6), color: c2, width: 2.6 },
      { pts: [[b, grenzeValue(s.id, b)]], color: c2, dots: 5, noLine: true },
    ],
    hlines: g.limit !== null ? [{ y: g.limit, color: c3 }] : [],
  });

  const lim: number | string = g.limit === null ? v.say('keiner', 'none') : s.id === 'lor' ? '$\\f{π}{2}$' : g.limit;
  const values = column(v, [...TABLE_B.map((x) => round(grenzeValue(s.id, x), 4)), lim]);
  const rows: [string, string][] = TABLE_B.map((x, i) => [bText(v, x), values[i]!]);
  rows.push(['b → ∞', values[TABLE_B.length]!]);
  drawTable(v, { x: tableBox.x, y: tableBox.y, w: tableBox.w, h: tableBox.h }, {
    head: ['b', 'I(b) ≈'],
    rows,
    widths: [1, 1.2],
    active: TABLE_B.indexOf(b),
  });
}
