/**
 * Ansicht „Grenzfall“: Binomialverteilung mit festem λ = n·p und wachsendem n
 * neben der Poisson-Verteilung, mit dem Fehler der Näherung.
 */
import { type Rect } from '../../../sim-core';
import { areas, footer, panel, pc, signed2, table, text, titleRow, veilCard, type Base, type Message, type View, fitSize } from './common';
import { barChart, legend } from './chart';
import { approxError, binomialPmf, N_STEPS, poissonKMax, poissonPmf, poissonRuleOk, roundedRows, roundedAt } from './model';
import { drawTiles } from './tiles';

export interface LimitState {
  lam: number;
  /** Stufe von n */
  st: number;
  k: number;
}

export function limitData(s: LimitState) {
  const n = N_STEPS[s.st]!;
  const p = s.lam / n;
  const kMax = Math.min(n, Math.max(poissonKMax(s.lam), s.k));
  const b = roundedRows((i) => binomialPmf(n, p, i), kMax);
  const q = roundedRows((i) => poissonPmf(s.lam, i), kMax);
  // größter Unterschied aus den angezeigten (gerundeten) Werten
  let diff = 0;
  let at = 0;
  b.forEach((row, i) => {
    const d = Math.round(Math.abs(row.p - q[i]!.p) * 100) / 100;
    if (d > diff) {
      diff = d;
      at = i;
    }
  });
  return { n, p, kMax, b, q, diff, at };
}

export function limitMessage(b: Base, s: LimitState): Message {
  const d = limitData(s);
  const ok = poissonRuleOk(d.n, d.p);
  if (b.veiled) return { tone: 'info', text: b.say('Die Werte sind ausgeblendet. λ = n · p bleibt fest.', 'The values are hidden. λ = n · p stays fixed.') };
  const diff = b.fmt.fixed(d.diff, 2);
  const rule = ok
    ? b.say(`Die Faustregel n ≥ 50 und p ≤ 0,05 ist erfüllt.`, `The rule of thumb n ≥ 50 and p ≤ 0.05 is met.`)
    : b.say(`Die Faustregel n ≥ 50 und p ≤ 0,05 ist nicht erfüllt.`, `The rule of thumb n ≥ 50 and p ≤ 0.05 is not met.`);
  return {
    tone: ok ? 'ok' : 'info',
    text: b.say(`Größter Unterschied: ${diff} Prozentpunkte bei k = ${d.at}. ${rule}`, `Largest difference: ${diff} percentage points at k = ${d.at}. ${rule}`),
  };
}

export function limitResult(b: Base, s: LimitState): string {
  const d = limitData(s);
  const bin = roundedAt((i) => binomialPmf(d.n, d.p, i), s.k);
  const poi = roundedAt((i) => poissonPmf(s.lam, i), s.k);
  const e = approxError(s.lam, d.n);
  return b.say(
    `P(X = ${s.k}): Binomial ${pc(b, bin.p)}, Poisson ${pc(b, poi.p)}. Summe aller Abweichungen ${b.fmt.num(100 * e.sumDiff, 3)} Prozentpunkte (Schranke 2·n·p^2 = ${b.fmt.num(100 * e.bound, 3)})`,
    `P(X = ${s.k}): binomial ${pc(b, bin.p)}, Poisson ${pc(b, poi.p)}. Sum of all deviations ${b.fmt.num(100 * e.sumDiff, 3)} percentage points (bound 2·n·p^2 = ${b.fmt.num(100 * e.bound, 3)})`,
  );
}

export function drawLimit(v: View, r: Rect, s: LimitState): void {
  const d = limitData(s);
  titleRow(v, v.say('Grenzfall: Binomial wird zu Poisson', 'Limit: binomial becomes Poisson'), r.w);
  const bottom = footer(v, r, limitMessage(v, s));
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, ['gluehlampe', 'abfuellanlage']);
  const m = a.main;
  const head: Rect = { x: m.x, y: m.y, w: m.w, h: v.compact ? 52 : 62 };
  panel(v, head, 0.045);
  const line1 = `n = ${d.n},  p = λ/n = ${v.fmt.num(d.p, 4)}`;
  const line2 = v.say(`λ = n · p = ${v.fmt.num(s.lam, 1)} bleibt fest`, `λ = n · p = ${v.fmt.num(s.lam, 1)} stays fixed`);
  text(v, line1, head.x + 10, head.y + (v.compact ? 20 : 23), { size: fitSize(v, line1, head.w - 20, 15, 700), weight: 700 });
  text(v, line2, head.x + 10, head.y + (v.compact ? 41 : 44), { size: fitSize(v, line2, head.w - 20, 13), color: v.th.muted });
  const rest: Rect = { x: m.x, y: head.y + head.h + 8, w: m.w, h: m.h - head.h - 8 };
  if (v.veiled) return veilCard(v, rest);
  const tableH = Math.min(rest.h * 0.45, 24 + 17 * Math.min(9, d.kMax + 1) + 4);
  const lh = legend(v, rest.x, rest.y, rest.w, [
    { label: v.say('Binomial B(n; p)', 'binomial B(n; p)'), color: v.th.series[0]!, style: 'bar' },
    { label: 'Poisson', color: v.th.series[3]!, style: 'dot' },
    { label: `k = ${s.k}`, color: v.th.series[1]!, style: 'bar' },
  ]);
  barChart(v, { x: rest.x, y: rest.y + lh, w: rest.w, h: rest.h - lh - tableH - 4 }, {
    values: d.b.map((row) => binomialPmf(d.n, d.p, row.k)),
    marks: d.q.map((row) => poissonPmf(s.lam, row.k)),
    hi: s.k,
    xLabel: v.say('k = Anzahl Treffer', 'k = number of hits'),
    yLabel: 'P(X = k) in %',
  });
  table(v, { x: rest.x, y: rest.y + rest.h - tableH, w: rest.w, h: tableH }, [
    { head: 'k', cells: d.b.map((row) => String(row.k)) },
    { head: v.say('Binomial', 'binomial'), cells: d.b.map((row) => pc(v, row.p)) },
    { head: 'Poisson', cells: d.q.map((row) => pc(v, row.p)) },
    { head: v.say('Differenz', 'difference'), cells: d.b.map((row, i) => signed2(v, row.p - d.q[i]!.p)) },
  ], s.k);
}
