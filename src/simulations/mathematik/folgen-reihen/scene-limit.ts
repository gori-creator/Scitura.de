/**
 * Ansicht „Grenzwert“: ε-Streifen um einen Wert g. Gesucht ist der Index N, ab
 * dem alle Glieder im Streifen liegen. Gegenbeispiele zeigen, dass „beliebig
 * nahe“ allein nicht genügt.
 */
import type { Rect } from '../../../sim-core';
import { areas, footer, legend, stack, titleRow, veilCard, type Key, type Message, type View } from './common';
import { drawChart, ticks, type Pt } from './chart';
import { countInside, indexN, inside, qValue, seqLimit, seqTerm, windowFor, type QId, type SeqId } from './model';
import { drawTable, tableHeight } from './table';
import { drawTiles, type ImageKey } from './tiles';
import { qMath } from './scene-compare';

export interface LimitState {
  seq: SeqId;
  q: QId;
  eps: number;
  /** Eigener Kandidat für g oder null (dann der wahre Grenzwert) */
  own: number | null;
}

export const SEQ_NAMES: Record<SeqId, [string, string]> = {
  inv: ['1/n', '1/n'],
  ratio: ['n/(n + 1)', 'n/(n + 1)'],
  altinv: ['(−1)ⁿ/n', '(−1)ⁿ/n'],
  geom: ['qⁿ', 'qⁿ'],
  euler: ['(1 + 1/n)ⁿ', '(1 + 1/n)ⁿ'],
  konst: ['immer 2', 'always 2'],
  zwei: ['(−1)ⁿ · n/(n + 1)', '(−1)ⁿ · n/(n + 1)'],
  alt: ['(−1)ⁿ', '(−1)ⁿ'],
  lin: ['n/4', 'n/4'],
};

const MATH: Record<SeqId, string> = {
  inv: '\\f{1}{n}',
  ratio: '\\f{n}{n + 1}',
  altinv: '\\f{(−1)^{n}}{n}',
  geom: 'q^n',
  euler: '(1 + \\f{1}{n})^{n}',
  konst: '2',
  zwei: '(−1)^{n}·\\f{n}{n + 1}',
  alt: '(−1)^{n}',
  lin: '\\f{n}{4}',
};

const TILES: Record<SeqId, [ImageKey, ImageKey]> = {
  inv: ['kuchen', 'sandkorn'],
  ratio: ['schokolade', 'bandmass'],
  altinv: ['perlen', 'sandkorn'],
  geom: ['matroschka', 'sanduhr'],
  euler: ['muenzglas', 'rechner'],
  konst: ['teller', 'buecher'],
  zwei: ['karten', 'notizblock'],
  alt: ['karten', 'laptop'],
  lin: ['treppe', 'bandmass'],
};

export const formulaOf = (v: Pick<View, 'fmt'>, seq: SeqId, q: QId): string => (seq === 'geom' ? `$a_n = ${qMath(v, q)}^{n}$` : `$a_n = ${MATH[seq]}$`);

/** Der Wert, um den der Streifen liegt: Kandidat, sonst Grenzwert, sonst 1. */
export const centre = (s: LimitState): number => s.own ?? seqLimit(s.seq, s.q) ?? 1;
export const nIndex = (s: LimitState): number | null => indexN(s.seq, s.q, centre(s), s.eps);

export const gText = (v: Pick<View, 'fmt'>, s: LimitState): string => (s.own === null && s.seq === 'euler' ? `e ≈ ${v.fmt.num(Math.E, 3)}` : v.fmt.num(centre(s), 3));

export function limitMessage(v: Pick<View, 'say' | 'veiled' | 'fmt'>, s: LimitState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Suche zuerst den Grenzwert und dann das kleinste N, ab dem alle Glieder näher als ε liegen.', 'First find the limit, then the smallest N from which all terms are closer than ε.') };
  const g = centre(s);
  const N = nIndex(s);
  const lim = seqLimit(s.seq, s.q);
  const eps = v.fmt.num(s.eps, 3);
  if (N !== null)
    return s.seq === 'konst' && s.own === null
      ? { tone: 'ok', text: v.say('Alle Glieder sind 2: Die Folge erreicht ihren Grenzwert sogar. Das ist erlaubt.', 'All terms are 2: the sequence even reaches its limit. That is allowed.') }
      : lim !== null && Math.abs(g - lim) > 1e-9
        ? { tone: 'info', text: v.say(`Für ε = ${eps} passt auch g = ${gText(v, s)} (ab N = ${N}). Ein Grenzwert muss aber für jedes ε passen – wähle ε kleiner.`, `For ε = ${eps}, g = ${gText(v, s)} also works (from N = ${N}). But a limit has to work for every ε – choose a smaller ε.`) }
        : { tone: 'ok', text: v.say(`Ab N = ${N} liegen alle Glieder im Streifen. Zu jedem noch kleineren ε gibt es wieder ein N.`, `From N = ${N} on all terms lie in the strip. For every smaller ε there is again an N.`) };
  const count = countInside(s.seq, s.q, g, s.eps, 200);
  if (count > 20 && lim === null)
    return { tone: 'no', text: v.say(`Unendlich viele Glieder liegen im Streifen, aber auch unendlich viele außerhalb. „Kommt beliebig nahe“ genügt nicht: ${gText(v, s)} ist kein Grenzwert.`, `Infinitely many terms lie in the strip, but also infinitely many outside. “Gets arbitrarily close” is not enough: ${gText(v, s)} is not a limit.`) };
  if (lim === null)
    return { tone: 'no', text: v.say('Diese Folge divergiert: Für kein g liegen ab einem Index alle Glieder in jedem Streifen.', 'This sequence diverges: for no g do all terms from some index on lie in every strip.') };
  return { tone: 'no', text: v.say(`Fast alle Glieder liegen außerhalb dieses Streifens: g = ${gText(v, s)} ist nicht der Grenzwert.`, `Almost all terms lie outside this strip: g = ${gText(v, s)} is not the limit.`) };
}

export function limitResult(v: Pick<View, 'say' | 'fmt'>, s: LimitState): string {
  const lim = seqLimit(s.seq, s.q);
  const N = nIndex(s);
  const l = lim === null ? v.say('kein Grenzwert', 'no limit') : v.say(`Grenzwert ${s.seq === 'euler' ? 'e ≈ ' + v.fmt.num(lim, 4) : v.fmt.num(lim, 4)}`, `limit ${s.seq === 'euler' ? 'e ≈ ' + v.fmt.num(lim, 4) : v.fmt.num(lim, 4)}`);
  const n = N === null ? v.say('kein N', 'no N') : `N = ${N}`;
  return `${l}; g = ${gText(v, s)}, ε = ${v.fmt.num(s.eps, 3)}: ${n}`;
}

export function drawLimit(v: View, r: Rect, s: LimitState): void {
  const g = centre(s);
  const N = v.veiled ? null : nIndex(s);
  titleRow(v, formulaOf(v, s.seq, s.q), r.w, v.veiled ? `ε = ${v.fmt.num(s.eps, 3)}` : `g = ${gText(v, s)}, ε = ${v.fmt.num(s.eps, 3)}`);
  const bottom = footer(v, r, limitMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, TILES[s.seq]);

  const [upper, table] = stack(main, tableHeight(5), 0.34);
  const c1 = v.th.series[0]!;
  const c2 = v.th.series[1]!;
  const c3 = v.th.series[2]!;
  const count = windowFor(N);
  const q = qValue(s.q);
  const inPts: Pt[] = [];
  const outPts: Pt[] = [];
  for (let n = 1; n <= count; n++) {
    const p: Pt = [n, seqTerm(s.seq, n, q)];
    (!v.veiled && inside(s.seq, n, s.q, g, s.eps) ? inPts : outPts).push(p);
  }
  const keys: Key[] = v.veiled
    ? [{ label: v.say('Glieder aₙ', 'terms aₙ'), color: c1, dot: true }]
    : [
        { label: v.say('im Streifen', 'inside'), color: c3, dot: true },
        { label: v.say('außerhalb', 'outside'), color: c1, dot: true },
        { label: 'g ± ε', color: c3, dash: true },
        ...(N !== null && N <= count ? [{ label: `n = N = ${N}`, color: c2, dash: true }] : []),
      ];
  const lh = legend(v, upper.x, upper.y, upper.w, keys);
  // Ausschnitt: bei kleinem ε nahe an g heranzoomen
  const all = [...inPts, ...outPts].map((p) => p[1]);
  let lo: number;
  let hi: number;
  if (s.eps >= 0.1 || v.veiled) {
    lo = Math.min(...all, v.veiled ? 0 : g - s.eps);
    hi = Math.max(...all, v.veiled ? 0 : g + s.eps);
  } else {
    lo = g - 4 * s.eps;
    hi = g + 4 * s.eps;
  }
  const pad = (hi - lo) * 0.08 || 0.5;
  const dot = count > 120 ? 1.6 : count > 60 ? 2.4 : 4;
  drawChart(v, { x: upper.x, y: upper.y + lh, w: upper.w, h: upper.h - lh }, {
    x: [0, count + 1],
    y: [lo - pad, hi + pad],
    xLabel: 'n',
    yLabel: 'aₙ',
    xTicks: ticks(0, count, false, v.compact ? 5 : 8).map((t) => ({ x: t, label: String(t) })),
    bands: v.veiled ? [] : [{ y0: g - s.eps, y1: g + s.eps, color: c3 }],
    hlines: v.veiled ? [] : [{ y: g - s.eps, color: c3 }, { y: g + s.eps, color: c3 }],
    vlines: N !== null && N <= count ? [{ x: N, color: c2 }] : [],
    series: [
      { pts: outPts, color: c1, dots: dot, noLine: true },
      { pts: inPts, color: c3, dots: dot, noLine: true },
    ],
  });

  if (v.veiled) return veilCard(v, table);
  // Tabelle rund um die Grenze N
  const start = N === null ? count - 3 : Math.max(1, N - 2);
  const ns = Array.from({ length: 4 }, (_, i) => start + i);
  const digits = s.eps < 0.01 ? 6 : 4;
  drawTable(v, table, {
    head: ['n', 'aₙ ≈', v.say('Abstand zu g ≈', 'distance to g ≈'), v.say('kleiner als ε?', 'less than ε?')],
    rows: ns.map((n) => {
      const a = seqTerm(s.seq, n, q);
      return [String(n), v.fmt.fixed(a, digits), v.fmt.fixed(Math.abs(a - g), digits), inside(s.seq, n, s.q, g, s.eps) ? v.say('ja', 'yes') : v.say('nein', 'no')];
    }),
    widths: [0.6, 1.3, 1.5, 1.2],
    active: N === null ? undefined : ns.indexOf(N),
  });
}
