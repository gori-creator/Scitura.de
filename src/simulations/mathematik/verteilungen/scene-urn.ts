/**
 * Ansicht „Urne“: Ziehen ohne Zurücklegen (hypergeometrisch), auf Wunsch im
 * Vergleich mit dem Ziehen mit Zurücklegen (binomial).
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { areas, footer, panel, pl, pc, signed2, table, text, titleRow, veilCard, type Base, type Message, type TableCol, type View } from './common';
import { barChart, legend } from './chart';
import { binomialPmf, drawUrn, hyperMoments, hyperPmf, hyperRuleOk, roundedAt, roundedAtLeast, roundedRows } from './model';
import { drawTiles } from './tiles';

export interface UrnState {
  N: number;
  M: number;
  n: number;
  k: number;
  compare: boolean;
  /** Anzahl schon gezogener Kugeln in der Vorführung */
  drawn: number;
  seed: number;
}

/** M und n auf N begrenzen (Regler sind voneinander unabhängig). */
export function urnValues(s: UrnState) {
  const N = s.N;
  const M = Math.min(s.M, N);
  const n = Math.min(s.n, N);
  const drawn = Math.min(s.drawn, n);
  const sample = drawUrn(N, n, s.seed);
  const hits = sample.slice(0, drawn).filter((b) => b < M).length;
  return { N, M, n, drawn, sample, hits, p: M / N };
}

export function urnData(s: UrnState) {
  const u = urnValues(s);
  const kMax = Math.min(u.n, Math.max(Math.min(u.M, u.n) + (s.compare ? 2 : 0), Math.min(s.k, u.n)));
  const h = roundedRows((i) => hyperPmf(u.N, u.M, u.n, i), kMax);
  const b = roundedRows((i) => binomialPmf(u.n, u.p, i), kMax);
  return { ...u, kMax, h, b };
}

export function urnMessage(b: Base, s: UrnState): Message {
  const d = urnData(s);
  if (b.veiled) return { tone: 'info', text: b.say(`N = ${d.N} Kugeln, davon M = ${d.M} Treffer, n = ${d.n} gezogen. Rechne selbst.`, `N = ${d.N} balls, M = ${d.M} hits, n = ${d.n} drawn. Work it out yourself.`) };
  const k = Math.min(s.k, d.n);
  const clamp = s.M > s.N || s.n > s.N ? b.say(` (M und n sind auf N = ${d.N} begrenzt.)`, ` (M and n are limited to N = ${d.N}.)`) : '';
  if (s.compare) {
    const diff = Math.round(Math.abs(roundedAt((i) => hyperPmf(d.N, d.M, d.n, i), k).p - roundedAt((i) => binomialPmf(d.n, d.p, i), k).p) * 100) / 100;
    const rule = hyperRuleOk(d.N, d.n)
      ? b.say('n ≤ 5 % von N: Die Binomialverteilung nähert gut (Faustregel).', 'n ≤ 5 % of N: the binomial is a good approximation (rule of thumb).')
      : b.say('n ist mehr als 5 % von N: nicht wie „mit Zurücklegen“ rechnen.', 'n is more than 5 % of N: do not treat it as “with replacement”.');
    return { tone: hyperRuleOk(d.N, d.n) ? 'ok' : 'info', text: b.say(`Bei k = ${k} weichen beide um ${b.fmt.fixed(diff, 2)} Prozentpunkte ab. ${rule}${clamp}`, `At k = ${k} the two differ by ${b.fmt.fixed(diff, 2)} percentage points. ${rule}${clamp}`) };
  }
  return { tone: 'info', text: b.say(`In dieser Ziehung: ${d.hits} Treffer bei ${d.drawn} ${pl(d.drawn, 'gezogener Kugel', 'gezogenen Kugeln')}. Im Mittel wären es bei n = ${d.n}: ${b.fmt.num(hyperMoments(d.N, d.M, d.n).mean, 2)}.${clamp}`, `In this draw: ${d.hits} ${pl(d.hits, 'hit', 'hits')} among ${d.drawn} ${pl(d.drawn, 'ball', 'balls')} drawn. On average with n = ${d.n}: ${b.fmt.num(hyperMoments(d.N, d.M, d.n).mean, 2)}.${clamp}`) };
}

export function urnResult(b: Base, s: UrnState): string {
  const d = urnData(s);
  const k = Math.min(s.k, d.n);
  const pmf = (i: number) => hyperPmf(d.N, d.M, d.n, i);
  const at = roundedAt(pmf, k);
  const m = hyperMoments(d.N, d.M, d.n);
  return b.say(
    `P(X = ${k}) ≈ ${pc(b, at.p)}, P(X ≤ ${k}) ≈ ${pc(b, at.c)}, P(X ≥ ${k}) ≈ ${pc(b, roundedAtLeast(pmf, k))}; E(X) = n·M/N ≈ ${b.fmt.num(m.mean, 3)}, σ ≈ ${b.fmt.num(m.sd, 3)}`,
    `P(X = ${k}) ≈ ${pc(b, at.p)}, P(X ≤ ${k}) ≈ ${pc(b, at.c)}, P(X ≥ ${k}) ≈ ${pc(b, roundedAtLeast(pmf, k))}; E(X) = n·M/N ≈ ${b.fmt.num(m.mean, 3)}, σ ≈ ${b.fmt.num(m.sd, 3)}`,
  );
}

/** Kugel: Treffer gefüllt mit hellem Punkt, sonst hell mit Rand (nicht nur Farbe). */
function ball(v: View, x: number, y: number, r: number, hit: boolean, ghost = false): void {
  const g = v.g;
  const col = hit ? v.th.series[1]! : v.th.series[0]!;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  if (ghost) {
    g.setLineDash([2, 2]);
    g.strokeStyle = withAlpha(col, 0.55);
    g.stroke();
    g.restore();
    return;
  }
  g.fillStyle = hit ? col : withAlpha(col, 0.28);
  g.fill();
  g.strokeStyle = col;
  g.lineWidth = 1.4;
  g.stroke();
  if (hit) {
    g.beginPath();
    g.arc(x - r * 0.25, y - r * 0.25, r * 0.24, 0, Math.PI * 2);
    g.fillStyle = v.th.bg;
    g.fill();
  }
  g.restore();
}

function drawJar(v: View, r: Rect, d: ReturnType<typeof urnData>): void {
  panel(v, r, 0.035);
  const outH = Math.max(28, Math.min(46, r.h * 0.22));
  const jar: Rect = { x: r.x + 6, y: r.y + 22, w: r.w - 12, h: r.h - outH - 44 };
  text(v, v.say(`Urne: ${d.N} Kugeln, ${d.M} Treffer (gefüllt)`, `Urn: ${d.N} balls, ${d.M} hits (solid)`), r.x + 8, r.y + 15, { size: 12, weight: 600 });
  const cols = Math.max(1, Math.ceil(Math.sqrt((d.N * jar.w) / Math.max(20, jar.h))));
  const rows = Math.ceil(d.N / cols);
  const cell = Math.min(jar.w / cols, jar.h / rows);
  const x0 = jar.x + (jar.w - cell * cols) / 2;
  const taken = new Set(d.sample.slice(0, d.drawn));
  for (let i = 0; i < d.N; i++) {
    const x = x0 + (i % cols) * cell + cell / 2;
    const y = jar.y + Math.floor(i / cols) * cell + cell / 2;
    ball(v, x, y, Math.max(2, cell * 0.38), i < d.M, taken.has(i));
  }
  const y = r.y + r.h - outH - 6;
  text(v, v.say(`Gezogen: ${d.drawn} von ${d.n}, davon ${d.hits} Treffer`, `Drawn: ${d.drawn} of ${d.n}, ${d.hits} of them hits`), r.x + 8, y - 2, { size: 12, weight: 600 });
  const w = Math.min(22, (r.w - 16) / Math.max(1, d.n));
  d.sample.slice(0, d.drawn).forEach((b, i) => ball(v, r.x + 8 + i * w + w / 2, y + 6 + w / 2, Math.max(2, w * 0.4), b < d.M));
}

export function drawUrnScene(v: View, r: Rect, s: UrnState): void {
  const d = urnData(s);
  titleRow(v, v.say('Urne: ziehen ohne Zurücklegen (hypergeometrisch)', 'Urn: drawing without replacement (hypergeometric)'), r.w);
  const bottom = footer(v, r, urnMessage(v, s));
  const a = areas(v, r, bottom);
  drawTiles(v, a.tiles, ['holzkiste', 'lostrommel']);
  const m = a.main;
  const jarH = v.compact ? Math.min(m.h * 0.38, 150) : Math.min(m.h * 0.45, 240);
  drawJar(v, { x: m.x, y: m.y, w: m.w, h: jarH }, d);
  const rest: Rect = { x: m.x, y: m.y + jarH + 8, w: m.w, h: m.h - jarH - 8 };
  if (v.veiled) return veilCard(v, rest);
  const k = Math.min(s.k, d.n);
  const tableH = Math.min(rest.h * 0.46, 24 + 17 * Math.min(8, d.kMax + 1) + 4);
  const lh = legend(v, rest.x, rest.y, rest.w, [
    { label: v.say('ohne Zurücklegen', 'without replacement'), color: v.th.series[0]!, style: 'bar' },
    ...(s.compare ? [{ label: v.say('mit Zurücklegen', 'with replacement'), color: v.th.series[3]!, style: 'dot' as const }] : []),
    { label: `k = ${k}`, color: v.th.series[1]!, style: 'bar' },
  ]);
  barChart(v, { x: rest.x, y: rest.y + lh, w: rest.w, h: rest.h - lh - tableH - 4 }, {
    values: d.h.map((row) => hyperPmf(d.N, d.M, d.n, row.k)),
    marks: s.compare ? d.b.map((row) => binomialPmf(d.n, d.p, row.k)) : undefined,
    hi: k,
    xLabel: v.say('k = Treffer in der Stichprobe', 'k = hits in the sample'),
    yLabel: 'P(X = k) in %',
  });
  const cols: TableCol[] = [{ head: 'k', cells: d.h.map((row) => String(row.k)) }];
  if (s.compare)
    cols.push(
      { head: v.say('ohne Zur.', 'without'), cells: d.h.map((row) => pc(v, row.p)) },
      { head: v.say('mit Zur.', 'with'), cells: d.b.map((row) => pc(v, row.p)) },
      { head: v.say('Differenz', 'difference'), cells: d.h.map((row, i) => signed2(v, row.p - d.b[i]!.p)) },
    );
  else cols.push({ head: 'P(X = k)', cells: d.h.map((row) => pc(v, row.p)) }, { head: 'P(X ≤ k)', cells: d.h.map((row) => pc(v, row.c)) });
  table(v, { x: rest.x, y: rest.y + rest.h - tableH, w: rest.w, h: tableH }, cols, k);
}
