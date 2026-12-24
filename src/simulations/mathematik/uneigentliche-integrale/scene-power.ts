/**
 * Ansicht „Potenzen“: ∫₁^∞ x^(−p) dx. Säulen zeigen, wie viel jeder
 * Zehnerabschnitt [10^k; 10^(k+1)] beiträgt; daneben der Grenzwert 1/(p − 1)
 * über p. So sieht man, warum p = 1 die Grenze ist.
 */
import type { Rect } from '../../../sim-core';
import { areas, column, fitSize, footer, legend, text, titleRow, veilCard, type Key, type Message, type View } from './common';
import { drawChart, niceStep, pow10, sample, type Bar } from './chart';
import { decadeTail, powerIntegral, tailLimit, tailRatio } from './model';
import { drawTable, tableHeight } from './table';
import { drawTiles } from './tiles';

export interface PowerState {
  p: number;
  /** Zahl der Zehnerabschnitte */
  m: number;
}

const isOne = (p: number) => Math.abs(p - 1) < 1e-9;

export function powerMessage(v: Pick<View, 'fmt' | 'say' | 'veiled'>, s: PowerState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Vergleiche die Beiträge benachbarter Abschnitte: Werden sie kleiner, gleich oder größer?', 'Compare the contributions of neighbouring sections: do they shrink, stay the same or grow?') };
  const f = v.fmt.num(tailRatio(s.p), 3);
  if (isOne(s.p)) return { tone: 'no', text: v.say(`p = 1: Jeder Zehnerabschnitt trägt gleich viel bei, ln 10 ≈ 2,3026. Die Summe wächst über alle Grenzen.`, `p = 1: every decade adds the same, ln 10 ≈ 2.3026. The sum grows without bound.`) };
  if (s.p < 1) return { tone: 'no', text: v.say(`p < 1: Jeder Abschnitt trägt ${f}-mal so viel wie der vorige. Die Summe wächst über alle Grenzen.`, `p < 1: each section adds ${f} times as much as the one before. The sum grows without bound.`) };
  const lim = tailLimit(s.p)!;
  const slow = s.p < 1.35;
  return {
    tone: 'ok',
    text: v.say(
      `p > 1: Jeder Abschnitt ist ${f}-mal so groß wie der vorige (geometrische Folge). Grenzwert $\\f{1}{p − 1}$ = ${v.fmt.num(lim, 4)}${slow ? ' – die Summe nähert sich nur sehr langsam.' : '.'}`,
      `p > 1: each section is ${f} times the one before (geometric sequence). Limit $\\f{1}{p − 1}$ = ${v.fmt.num(lim, 4)}${slow ? ' – the sum approaches it only very slowly.' : '.'}`,
    ),
  };
}

export function powerResult(v: Pick<View, 'fmt' | 'say'>, s: PowerState): string {
  const lim = tailLimit(s.p);
  const val = v.fmt.num(powerIntegral(s.p, 1, 10 ** s.m), 4);
  const inf = lim === null ? v.say('divergiert', 'diverges') : `= ${v.fmt.num(lim, 4)}`;
  return v.say(`Integral von 1 bis ${pow10(s.m)} ≈ ${val}; von 1 bis ∞ ${inf}`, `integral from 1 to ${pow10(s.m)} ≈ ${val}; from 1 to ∞ ${inf}`);
}

export function drawPower(v: View, r: Rect, s: PowerState): void {
  titleRow(v, `$f(x) = x^{−p}$, p = ${v.fmt.num(s.p, 2)}`, r.w, v.say('Beitrag je Zehnerabschnitt', 'contribution per decade'));
  const bottom = footer(v, r, powerMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, s.p > 1 ? ['matroschka', 'sanduhr'] : ['buecher', 'schnecke']);

  const c1 = v.th.series[0]!;
  const c2 = v.th.series[1]!;
  const c3 = v.th.series[2]!;
  if (v.veiled) {
    // Nur der Integrand: Säulen und Summen würden den Wert verraten
    const h = Math.round(main.h * 0.6);
    const f = (x: number) => Math.pow(x, -s.p);
    const lh0 = legend(v, main.x, main.y, main.w, [{ label: 'f(x)', color: c1 }]);
    drawChart(v, { x: main.x, y: main.y + lh0, w: main.w, h: h - lh0 }, { x: [0, 10], y: [0, 1.15], xLabel: 'x', yLabel: 'y', fills: [{ pts: sample(f, 1, 10, 200), color: c1 }], series: [{ pts: sample(f, 0.8, 10, 240), color: c1, width: 2.6 }] });
    return veilCard(v, { x: main.x, y: main.y + h + 8, w: main.w, h: main.h - h - 8 });
  }
  const values = Array.from({ length: s.m }, (_, k) => decadeTail(s.p, k));
  const top = Math.max(...values, isOne(s.p) ? 2.6 : 0) * 1.15;
  const bars: Bar[] = values.map((y, k) => ({ x0: k + 0.12, x1: k + 0.88, y, color: c1 }));
  const barH = Math.round(main.h * (v.compact ? 0.34 : 0.5));
  const keys: Key[] = [
    { label: v.say(`Beitrag für p = ${v.fmt.num(s.p, 2)}`, `contribution for p = ${v.fmt.num(s.p, 2)}`), color: c1, dot: true },
    { label: v.say('zum Vergleich: p = 1 (ln 10)', 'for comparison: p = 1 (ln 10)'), color: c2, dash: true },
  ];
  const lh = legend(v, main.x, main.y, main.w, keys);
  drawChart(v, { x: main.x, y: main.y + lh, w: main.w, h: barH - lh }, {
    x: [0, s.m],
    y: [0, Math.max(top, niceStep(top / 4))],
    xLabel: v.say('Abschnitt von … bis …', 'section from … to …'),
    yLabel: v.say('Beitrag', 'contribution'),
    bars,
    series: [],
    hlines: Math.LN10 <= top ? [{ y: Math.LN10, color: c2 }] : [],
    xTicks: Array.from({ length: s.m + 1 }, (_, k) => ({ x: k, label: pow10(k) })),
  });

  const restY = main.y + barH + 8;
  const restH = main.h - barH - 8;
  const side = v.compact ? main.w : Math.min(212, main.w * 0.42);
  const adds = column(v, values.map((y) => (y < 0.00005 ? `< ${v.fmt.num(0.0001, 4)}` : y)));
  const rows: [string, string][] = adds.map((y, k) => [`${pow10(k)} … ${pow10(k + 1)}`, y]);
  const tableH = tableHeight(Math.min(rows.length, v.compact ? 5 : 8));
  const chartBox: Rect = v.compact ? { x: main.x, y: restY, w: main.w, h: restH - tableH - 36 } : { x: main.x, y: restY, w: main.w - side - 10, h: restH };
  const tableBox: Rect = v.compact ? { x: main.x, y: restY + restH - tableH - 32, w: main.w, h: tableH } : { x: main.x + main.w - side, y: restY, w: side, h: restH - 32 };

  // Grenzwert über p
  const lk: Key[] = [{ label: v.say('Grenzwert $\\f{1}{p − 1}$', 'limit $\\f{1}{p − 1}$'), color: c3 }];
  const lh2 = legend(v, chartBox.x, chartBox.y, chartBox.w, lk);
  const lim = tailLimit(s.p);
  drawChart(v, { x: chartBox.x, y: chartBox.y + lh2, w: chartBox.w, h: chartBox.h - lh2 }, {
    x: [0, 3],
    y: [0, 10],
    xLabel: 'p',
    yLabel: v.say('Wert bis ∞', 'value up to ∞'),
    series: [
      { pts: sample((p) => 1 / (p - 1), 1.1, 3), color: c3, width: 2.6 },
      ...(lim !== null && lim <= 10 ? [{ pts: [[s.p, lim] as const], color: c1, dots: 5, noLine: true }] : []),
    ],
    vlines: [
      { x: 1, color: c2 },
      { x: s.p, color: c1 },
    ],
  });

  const used = drawTable(v, { x: tableBox.x, y: tableBox.y, w: tableBox.w, h: tableBox.h }, { head: [v.say('Abschnitt', 'section'), v.say('Beitrag ≈', 'adds ≈')], rows, widths: [1.3, 1] });
  const total = `$\\i{1}{10^{${s.m}}} x^{−p} \\t{d}x$ ≈ ${v.fmt.num(powerIntegral(s.p, 1, 10 ** s.m), 4)}`;
  const limText = lim === null ? '∞' : v.fmt.num(lim, 4);
  const sum = `${total};  b → ∞: ${limText}`;
  const w = tableBox.w - 8;
  text(v, sum, tableBox.x + 4, tableBox.y + used + 24, { size: fitSize(v, sum, w, 12.5, 700), weight: 700 });
}
