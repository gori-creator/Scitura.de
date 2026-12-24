/**
 * Ansicht „Unendlich“: Wann hat eine unendliche Summe einen Wert? Die
 * geometrische Reihe, die harmonische Reihe in Blöcken und zwei weitere Reihen.
 */
import { type Rect } from '../../../sim-core';
import { areas, footer, formulaBox, formulaHeight, legend, stack, titleRow, veilCard, type Message, type View } from './common';
import { drawChart, ticks, type Pt } from './chart';
import { geomLimit, harmonic, harmonicBlock, qRatio, round, seriesPartial, seriesTerm, seriesValue, teleSum, value, type QId, type SeriesId } from './model';
import { drawTable, tableHeight } from './table';
import { drawTiles, type ImageKey } from './tiles';
import { par, qMath } from './scene-compare';

export interface InfiniteState {
  kind: SeriesId;
  a: number;
  q: QId;
  /** Zahl der Glieder (bei der harmonischen Reihe 2^k) */
  n: number;
}

export const NAMES: Record<SeriesId, [string, string]> = {
  geom: ['Geometrische Reihe', 'Geometric series'],
  harm: ['Harmonische Reihe', 'Harmonic series'],
  quad: ['Reihe der Kehrquadrate', 'Sum of inverse squares'],
  tele: ['Teleskopreihe', 'Telescoping series'],
};

const TILES: Record<SeriesId, [ImageKey, ImageKey]> = {
  geom: ['schokolade', 'kuchen'],
  harm: ['buecher', 'karten'],
  quad: ['fliesen', 'sandkorn'],
  tele: ['perlen', 'rechner'],
};

const valueOf = (s: InfiniteState): number | null => seriesValue(s.kind, s.a, value(qRatio(s.q)));
export const partial = (s: InfiniteState): number => seriesPartial(s.kind, s.n, s.a, value(qRatio(s.q)));

const subN = (n: number): string => [...String(n)].map((c) => '₀₁₂₃₄₅₆₇₈₉'[Number(c)]).join('');

export function infiniteMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: InfiniteState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Untersuche die Teilsummen: Nähern sie sich einer Zahl? Begründe deine Antwort.', 'Examine the partial sums: do they approach a number? Give a reason.') };
  const q = value(qRatio(s.q));
  if (s.kind === 'geom') {
    const lim = geomLimit(s.a, q);
    if (lim === null) return { tone: 'no', text: v.say('|q| ≥ 1: Die Glieder gehen nicht gegen 0, also haben die Teilsummen keinen Grenzwert.', '|q| ≥ 1: the terms do not tend to 0, so the partial sums have no limit.') };
    return { tone: 'ok', text: v.say(`|q| < 1: qⁿ geht gegen 0, die Teilsummen gegen ${v.fmt.num(round(lim, 4), 4)}. Nach ${s.n} Gliedern fehlen noch ${v.fmt.num(Math.abs(round(lim - partial(s), 6)), 6)}.`, `|q| < 1: qⁿ tends to 0, the partial sums to ${v.fmt.num(round(lim, 4), 4)}. After ${s.n} terms ${v.fmt.num(Math.abs(round(lim - partial(s), 6)), 6)} is still missing.`) };
  }
  if (s.kind === 'harm') return { tone: 'no', text: v.say('Die Glieder 1/n gehen gegen 0, die Summe wächst trotzdem über jede Grenze. Jeder Block bringt mindestens ½ dazu.', 'The terms 1/n tend to 0, yet the sum grows beyond every bound. Each block adds at least ½.') };
  if (s.kind === 'quad') return { tone: 'ok', text: v.say('Diese Reihe konvergiert, obwohl die Glieder viel langsamer klein werden als bei der geometrischen. Ihr Wert ist π²/6 ≈ 1,6449 (Euler; hier ohne Beweis).', 'This series converges although the terms shrink much more slowly than geometric ones. Its value is π²/6 ≈ 1.6449 (Euler; not proved here).') };
  return { tone: 'ok', text: v.say('1/(k(k+1)) = 1/k − 1/(k+1): Fast alles hebt sich auf, sₙ = 1 − 1/(n+1) → 1.', '1/(k(k+1)) = 1/k − 1/(k+1): almost everything cancels, sₙ = 1 − 1/(n+1) → 1.') };
}

export function infiniteResult(v: Pick<View, 'say' | 'fmt'>, s: InfiniteState): string {
  const lim = valueOf(s);
  const sn = `s${subN(s.n)} ≈ ${v.fmt.num(partial(s), 6)}`;
  return lim === null ? `${sn}; ${v.say('die Reihe divergiert', 'the series diverges')}` : `${sn}; ${v.say('Wert der Reihe', 'value of the series')} ≈ ${v.fmt.num(lim, 6)}`;
}

export function drawInfinite(v: View, r: Rect, s: InfiniteState): void {
  titleRow(v, v.say(...NAMES[s.kind]), r.w, `n = ${v.fmt.num(s.n, 0)}`);
  const bottom = footer(v, r, infiniteMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, TILES[s.kind]);
  if (s.kind === 'harm') return harmonicView(v, main, s);
  seriesView(v, main, s);
}

function forms(v: Pick<View, 'fmt' | 'say' | 'veiled'>, s: InfiniteState): string[] {
  if (s.kind === 'geom') {
    const base = `$\\s{k=1}{∞} ${par(v, s.a)}·${qMath(v, s.q)}^{k−1}$`;
    if (v.veiled) return [base];
    const q = value(qRatio(s.q));
    return Math.abs(q) < 1 || s.a === 0 ? [`${base} = $\\f{a}{1 − q}$ = ${v.fmt.num(round(geomLimit(s.a, q)!, 4), 4)}`] : [base];
  }
  if (s.kind === 'quad') return [v.veiled ? '$\\s{k=1}{∞} \\f{1}{k^2}$' : '$\\s{k=1}{∞} \\f{1}{k^2} = \\f{π^2}{6}$'];
  return [v.veiled ? '$\\s{k=1}{∞} \\f{1}{k(k + 1)}$' : '$\\s{k=1}{n} \\f{1}{k(k + 1)} = 1 − \\f{1}{n + 1}$'];
}

function seriesView(v: View, main: Rect, s: InfiniteState): void {
  const c1 = v.th.series[0]!;
  const c2 = v.th.series[1]!;
  const c3 = v.th.series[2]!;
  const q = value(qRatio(s.q));
  const lines = forms(v, s);
  const fh = formulaHeight(v, main.w, lines, 15);
  const rows = v.compact ? 3 : 4;
  const [upper, table] = stack(main, tableHeight(rows), 0.32);
  formulaBox(v, main.x, upper.y, main.w, lines, 15);
  const lim = v.veiled ? null : valueOf(s);
  const ly = upper.y + fh + 6;
  const lh = legend(v, main.x, ly, main.w, [
    { label: v.say('Glieder (Säulen)', 'terms (bars)'), color: c1 },
    ...(v.veiled ? [] : [{ label: v.say('Teilsummen sₙ', 'partial sums sₙ'), color: c2, dot: true }]),
    ...(lim === null ? [] : [{ label: v.say('Wert der Reihe', 'value of the series'), color: c3, dash: true }]),
  ]);
  const box: Rect = { x: main.x, y: ly + lh, w: main.w, h: upper.y + upper.h - ly - lh };
  const terms = Array.from({ length: s.n }, (_, i) => seriesTerm(s.kind, i + 1, s.a, q));
  const sums: Pt[] = [];
  let acc = 0;
  terms.forEach((t, i) => sums.push([i + 1, (acc += t)]));
  const vals = [0, ...terms, ...(v.veiled ? [] : sums.map((p) => p[1])), ...(lim === null ? [] : [lim])];
  let lo = Math.min(...vals);
  let hi = Math.max(...vals);
  if (hi - lo < 1) hi = lo + 1;
  lo = Math.max(lo, -60);
  hi = Math.min(hi, 60);
  const pad = (hi - lo) * 0.08;
  drawChart(v, box, {
    x: [0, s.n + 1],
    y: [lo < 0 ? lo - pad : 0, hi + pad],
    xLabel: 'n',
    yLabel: v.veiled ? 'aₙ' : 'aₙ, sₙ',
    xTicks: ticks(0, s.n, false, v.compact ? 5 : 8).map((t) => ({ x: t, label: String(t) })),
    bars: terms.map((t, i) => ({ x0: i + 0.7, x1: i + 1.3, y: t, color: c1, alpha: 0.5 })),
    hlines: lim === null ? [] : [{ y: lim, color: c3 }],
    series: v.veiled ? [] : [{ pts: sums, color: c2, width: 1.5, dots: s.n > 24 ? 2.5 : 4 }],
  });
  if (v.veiled) return veilCard(v, table);
  const ks = Array.from({ length: Math.min(rows, s.n) }, (_, i) => s.n - Math.min(rows, s.n) + 1 + i);
  drawTable(v, table, {
    head: ['n', 'aₙ ≈', 'sₙ ≈'],
    rows: ks.map((k) => [String(k), cell(v, seriesTerm(s.kind, k, s.a, q)), cell(v, s.kind === 'tele' ? teleSum(k) : seriesPartial(s.kind, k, s.a, q))]),
    widths: [0.6, 1.4, 1.4],
    active: ks.length - 1,
  });
}

/** Tabellenwert; riesige Beträge (|q| > 1) in Zehnerpotenz-Schreibweise, damit die Spalten lesbar bleiben. */
function cell(v: View, x: number): string {
  if (Math.abs(x) < 1e6) return v.fmt.fixed(x, 6);
  const e = Math.floor(Math.log10(Math.abs(x)));
  return `$${v.fmt.fixed(x / 10 ** e, 3)}·10^{${e}}$`;
}

/** Die Blöcke 1, ½, (⅓ + ¼), (⅕ + … + ⅛), …: jeder mindestens ½. */
function harmonicView(v: View, main: Rect, s: InfiniteState): void {
  const c1 = v.th.series[0]!;
  const c2 = v.th.series[1]!;
  const k = Math.round(Math.log2(s.n));
  const shownRows = Math.min(k + 1, v.compact ? 4 : 5);
  const [upper, table] = stack(main, tableHeight(shownRows), 0.34);
  const lines = v.veiled ? ['$\\s{k=1}{∞} \\f{1}{k}$'] : ['$H_{2^{m}} ≥ 1 + \\f{m}{2}$'];
  const fh = formulaHeight(v, main.w, lines, 15);
  formulaBox(v, main.x, upper.y, main.w, lines, 15);
  const ly = upper.y + fh + 6;
  const lh = legend(v, main.x, ly, main.w, [
    { label: v.say('Summe jedes Blocks', 'sum of each block'), color: c1 },
    { label: v.say('mindestens ½', 'at least ½'), color: c2, dash: true },
  ]);
  const box: Rect = { x: main.x, y: ly + lh, w: main.w, h: upper.y + upper.h - ly - lh };
  const blocks = Array.from({ length: k + 1 }, (_, j) => harmonicBlock(j));
  drawChart(v, box, {
    x: [-0.6, Math.max(4, k) + 0.6],
    y: [0, 1.15],
    xLabel: v.say('Block m', 'block m'),
    yLabel: v.say('Blocksumme', 'block sum'),
    xTicks: blocks.map((_, j) => ({ x: j, label: String(j) })).filter((t) => k <= 12 || t.x % 2 === 0),
    bars: v.veiled ? [] : blocks.map((b, j) => ({ x0: j - 0.38, x1: j + 0.38, y: b.sum, color: c1, alpha: 0.65 })),
    hlines: [{ y: 0.5, color: c2 }],
    series: [],
  });
  if (v.veiled) return veilCard(v, table);
  const first = k + 1 - shownRows;
  const rows = Array.from({ length: shownRows }, (_, i) => first + i).map((j) => {
    const b = blocks[j]!;
    const range = j === 0 ? '1' : j === 1 ? '½' : `1/${b.from} … 1/${b.to}`;
    return [String(j), range, v.fmt.fixed(b.sum, 4), v.fmt.fixed(harmonic(2 ** j), 4)];
  });
  drawTable(v, table, {
    head: ['m', v.say('Glieder', 'terms'), v.say('Block ≈', 'block ≈'), v.say('Summe bis 2ᵐ ≈', 'sum up to 2ᵐ ≈')],
    rows,
    widths: [0.5, 1.6, 1.1, 1.3],
    active: shownRows - 1,
  });
}
