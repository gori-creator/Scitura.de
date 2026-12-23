/** Simulation „Lineare Regression“: Rechenlogik, Daten, Meldungen, Aufgaben, Beispiele, kaputte Links. */
import { describe, expect, it } from 'vitest';
import { Formatter, seededRandom } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import { sanitize, valuesEqual } from '../src/sim-core/params';
import sim, { intOf } from '../src/simulations/informatik/lineare-regression';
import { CURVES, curveOf, glassesByTemp, iceByTemp, icePairs, SETS, setOf } from '../src/simulations/informatik/lineare-regression/data';
import {
  bestDegree,
  bestLine,
  correlation,
  criticalRate,
  degreeErrors,
  descend,
  eigenvalues,
  evalPoly,
  fitPolynomial,
  gradient,
  hessian,
  hits,
  judge,
  lineOf,
  lossAt,
  MAX_DEGREE,
  mse,
  residuals,
  scalingOf,
  stepsToNear,
  sumSquares,
  weightsOf,
  type Point,
} from '../src/simulations/informatik/lineare-regression/model';
import { PRESETS } from '../src/simulations/informatik/lineare-regression/presets';
import { curveMessage } from '../src/simulations/informatik/lineare-regression/scene-curve';
import { calcLines, descentData, descentMessage, mapRange } from '../src/simulations/informatik/lineare-regression/scene-descent';
import { errorMessage, errorRows } from '../src/simulations/informatik/lineare-regression/scene-error';
import { forecastMessage, forecastView, partialCorrelation, type ForecastState } from '../src/simulations/informatik/lineare-regression/scene-forecast';
import { showSolution } from '../src/simulations/informatik/lineare-regression/scene-quiz';
import { rateMessage, rateRuns } from '../src/simulations/informatik/lineare-regression/scene-rate';
import { STRINGS } from '../src/simulations/informatik/lineare-regression/strings';
import { checkTask, makeTask, num, parseNumber, TASK_COUNT } from '../src/simulations/informatik/lineare-regression/tasks';

const tv = (lang: 'de' | 'en' = 'de') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[key];
    expect(s, key).toBeDefined();
    return fill(s!, vars);
  },
});

/* ---------------- Unabhängige Referenzen ---------------- */

/** Normalgleichungen (XᵀX) p = Xᵀy, gelöst mit Gauß und Spaltenpivot. */
function normalEquations(points: readonly Point[], degree: number): number[] {
  const n = degree + 1;
  const a = Array.from({ length: n }, (_, i) => [
    ...Array.from({ length: n }, (_, j) => points.reduce((s, [x]) => s + x ** (i + j), 0)),
    points.reduce((s, [x, y]) => s + x ** i * y, 0),
  ]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(a[r]![c]!) > Math.abs(a[p]![c]!)) p = r;
    [a[c], a[p]] = [a[p]!, a[c]!];
    for (let r = c + 1; r < n; r++) {
      const f = a[r]![c]! / a[c]![c]!;
      for (let k = c; k <= n; k++) a[r]![k]! -= f * a[c]![k]!;
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) x[r] = (a[r]![n]! - a[r]!.slice(r + 1, n).reduce((s, v, i) => s + v * x[r + 1 + i]!, 0)) / a[r]![r]!;
  return x;
}

/** Grobe und dann feine Gittersuche nach der kleinsten Fehlersumme. */
function gridSearch(points: readonly Point[]): { m: number; b: number } {
  let best = { m: 0, b: 0 };
  let [mr, br] = [20, 200];
  for (let round = 0; round < 8; round++) {
    let found = best;
    for (let i = -10; i <= 10; i++)
      for (let j = -10; j <= 10; j++) {
        const c = { m: best.m + (i / 10) * mr, b: best.b + (j / 10) * br };
        if (sumSquares(points, c) < sumSquares(points, found)) found = c;
      }
    best = found;
    mr /= 3;
    br /= 3;
  }
  return best;
}

describe('Kennzahlen', () => {
  const pts: Point[] = [[1, 2], [2, 3], [3, 7]];
  it('handgerechnetes Beispiel', () => {
    const l = bestLine(pts);
    expect(l.m).toBeCloseTo(2.5, 12);
    expect(l.b).toBeCloseTo(-1, 12);
    residuals(pts, l).forEach((r, i) => expect(r).toBeCloseTo([0.5, -1, 0.5][i]!, 12));
    expect(sumSquares(pts, l)).toBeCloseTo(1.5, 12);
    expect(mse(pts, l)).toBeCloseTo(0.5, 12);
    expect(hits(pts, { m: 2.5, b: -0.5 })).toBe(2);
  });
  it('Randfälle: leer, ein Punkt, gleiche x-Werte', () => {
    expect(mse([], { m: 1, b: 1 })).toBe(0);
    expect(bestLine([[3, 4]])).toEqual({ m: 0, b: 4 });
    expect(bestLine([[2, 1], [2, 5]])).toEqual({ m: 0, b: 3 });
  });
  it('Korrelation', () => {
    expect(correlation([[1, 1], [2, 2], [3, 3]])).toBeCloseTo(1, 12);
    expect(correlation([[1, 3], [2, 2], [3, 1]])).toBeCloseTo(-1, 12);
    expect(correlation([[1, 2], [2, 2]])).toBe(0);
  });
});

describe('beste Gerade', () => {
  it.each(SETS.map((s) => [s.id, s] as const))('%s: Normalgleichungen und Gittersuche stimmen überein', (_, set) => {
    const l = bestLine(set.points);
    const [b, m] = normalEquations(set.points, 1);
    expect(l.m).toBeCloseTo(m!, 8);
    expect(l.b).toBeCloseTo(b!, 8);
    const g = gridSearch(set.points);
    expect(sumSquares(set.points, g)).toBeGreaterThanOrEqual(sumSquares(set.points, l) - 1e-9);
    expect(sumSquares(set.points, g)).toBeLessThan(sumSquares(set.points, l) * 1.01);
  });
  it('jede Abweichung davon ist schlechter', () => {
    const rand = seededRandom(4);
    for (const set of SETS) {
      const l = bestLine(set.points);
      for (let i = 0; i < 50; i++) {
        const other = { m: l.m + (rand() - 0.5) * 3, b: l.b + (rand() - 0.5) * 30 };
        expect(mse(set.points, other)).toBeGreaterThanOrEqual(mse(set.points, l));
      }
    }
  });
  it('die Gerade durch viele Punkte ist viel schlechter (Eisdaten)', () => {
    const set = setOf('eis');
    const many = { m: 10, b: -100 };
    expect(hits(set.points, many)).toBe(3);
    expect(hits(set.points, bestLine(set.points))).toBe(0);
    expect(mse(set.points, many)).toBeGreaterThan(10 * mse(set.points, bestLine(set.points)));
  });
});

describe('Gradientenabstieg', () => {
  const rand = seededRandom(9);
  it('Ableitungen gegen Differenzenquotienten', () => {
    for (const set of SETS)
      for (const centred of [true, false]) {
        const sc = scalingOf(set.points, set.unit, centred);
        for (let i = 0; i < 10; i++) {
          const p = { w: (rand() - 0.5) * 100, c: (rand() - 0.5) * 100 };
          const g = gradient(set.points, sc, p);
          const h = 1e-4;
          const dw = (lossAt(set.points, sc, { ...p, w: p.w + h }) - lossAt(set.points, sc, { ...p, w: p.w - h })) / (2 * h);
          const dc = (lossAt(set.points, sc, { ...p, c: p.c + h }) - lossAt(set.points, sc, { ...p, c: p.c - h })) / (2 * h);
          expect(g.w).toBeCloseTo(dw, 4);
          expect(g.c).toBeCloseTo(dc, 4);
        }
      }
  });
  it('Umrechnung der Achse ist umkehrbar', () => {
    const sc = scalingOf(setOf('eis').points, 10, true);
    const l = { m: 4.2, b: -7 };
    const back = lineOf(weightsOf(l, sc), sc);
    expect(back.m).toBeCloseTo(l.m, 12);
    expect(back.b).toBeCloseTo(l.b, 12);
  });
  it.each(SETS.map((s) => [s.id, s] as const))('%s: passende Lernrate erreicht die beste Gerade, der Fehler steigt nie', (_, set) => {
    const sc = scalingOf(set.points, set.unit, true);
    const trace = descend(set.points, sc, { w: 0, c: 0 }, 0.5);
    for (let i = 1; i < trace.length; i++) expect(trace[i]!.loss).toBeLessThanOrEqual(trace[i - 1]!.loss + 1e-9);
    const end = lineOf(trace[trace.length - 1]!, sc);
    expect(end.m).toBeCloseTo(bestLine(set.points).m, 2);
    expect(end.b).toBeCloseTo(bestLine(set.points).b, 1);
  });
  it.each(SETS.flatMap((s) => [true, false].map((c) => [s.id, c, s] as const)))('%s, zentriert %s: ab der Grenze läuft er davon', (_, centred, set) => {
    const sc = scalingOf(set.points, set.unit, centred);
    const crit = criticalRate(set.points, sc);
    const start = { w: 7, c: -13 };
    const under = descend(set.points, sc, start, crit * 0.95);
    expect(under[under.length - 1]!.loss).toBeLessThan(under[0]!.loss);
    const over = descend(set.points, sc, start, crit * 1.1);
    expect(over[over.length - 1]!.loss).toBeGreaterThan(over[0]!.loss);
    expect(judge(over, mse(set.points, bestLine(set.points)))).toBe('diverge');
  });
  it('Grenze 1 bei zentrierten Daten, ohne Zentrieren viel kleiner und langsamer', () => {
    const set = setOf('eis');
    expect(criticalRate(set.points, scalingOf(set.points, set.unit, true))).toBeCloseTo(1, 10);
    const sc = scalingOf(set.points, set.unit, false);
    expect(criticalRate(set.points, sc)).toBeLessThan(0.2);
    const e = eigenvalues(hessian(set.points, sc));
    expect(e.max / e.min).toBeGreaterThan(50);
    const best = mse(set.points, bestLine(set.points));
    const trace = descend(set.points, sc, { w: 0, c: 0 }, 0.15);
    expect(trace[trace.length - 1]!.loss).toBeGreaterThan(best * 1.2);
  });
  it('erster Schritt von Hand: Punkte (−1|1), (1|5), Start 0, η = 0,5', () => {
    const pts: Point[] = [[-1, 1], [1, 5]];
    const sc = scalingOf(pts, 1, true);
    const trace = descend(pts, sc, { w: 0, c: 0 }, 0.5, 1);
    expect(trace[0]!.loss).toBeCloseTo(13, 12);
    expect(trace[1]!.c).toBeCloseTo(3, 12);
    expect(trace[1]!.w).toBeCloseTo(2, 12);
    expect(trace[1]!.loss).toBeCloseTo(0, 12);
    expect(stepsToNear(trace, 0)).toBe(1);
  });
  it('sehr große Werte brechen ab, ohne NaN', () => {
    const set = setOf('eis');
    const trace = descend(set.points, scalingOf(set.points, set.unit, false), { w: 200, c: 200 }, 1.5);
    expect(trace.length).toBeLessThan(60);
    expect(trace.every((t) => !Number.isNaN(t.loss))).toBe(true);
  });
});

describe('Polynome', () => {
  it('QR gegen Normalgleichungen bei kleinen Graden', () => {
    const pts: Point[] = [[0, 1], [1, 2], [2, 2], [3, 5], [4, 9], [5, 13]];
    for (let d = 1; d <= 3; d++) {
      const poly = fitPolynomial(pts, d);
      const co = normalEquations(pts, d);
      for (const x of [0, 1.5, 4, 6]) expect(evalPoly(poly, x)).toBeCloseTo(co.reduce((s, c, i) => s + c * x ** i, 0), 6);
    }
  });
  it('mehr Grad als Punkte: interpoliert ohne Fehler', () => {
    const poly = fitPolynomial([[1, 2], [2, 3]], 6);
    expect(evalPoly(poly, 1)).toBeCloseTo(2, 9);
    expect(evalPoly(poly, 2)).toBeCloseTo(3, 9);
  });
  it.each(CURVES.map((c) => [c.id, c] as const))('%s: Trainingsfehler steigt nie, Grad 2 testet am besten, Grad 8 viel schlechter', (_, set) => {
    const list = degreeErrors(set.train, set.test);
    expect(list).toHaveLength(MAX_DEGREE);
    for (let i = 1; i < list.length; i++) expect(list[i]!.train).toBeLessThanOrEqual(list[i - 1]!.train + 1e-9);
    expect(list[7]!.train).toBeLessThan(1e-6);
    expect(bestDegree(list)).toBe(2);
    expect(list[7]!.test).toBeGreaterThan(3 * list[1]!.test);
    expect(list[0]!.test).toBeGreaterThan(list[1]!.test);
    expect(curveOf(set.id)).toBe(set);
  });
});

describe('Daten', () => {
  it('Ursache: starker Zusammenhang verschwindet fast, wenn die Temperatur herausgerechnet ist', () => {
    expect(correlation(icePairs)).toBeGreaterThan(0.9);
    expect(correlation(iceByTemp)).toBeGreaterThan(0.9);
    expect(correlation(glassesByTemp)).toBeGreaterThan(0.9);
    expect(Math.abs(partialCorrelation())).toBeLessThan(0.35);
  });
  it('Sichtbereich enthält alle Punkte; Startwerte passen zu den Reglern', () => {
    for (const s of SETS) {
      for (const [x, y] of s.points) {
        expect(x).toBeGreaterThan(s.view.x[0]);
        expect(x).toBeLessThan(s.view.x[1]);
        expect(y).toBeGreaterThan(s.view.y[0]);
        expect(y).toBeLessThan(s.view.y[1]);
      }
      for (const [key, value] of Object.entries({ m: s.start.m, b: s.start.b, xv: s.start.xv, ox: s.start.ox, oy: s.start.oy })) {
        const def = sim.params.find((p) => p.key === key)!;
        expect(sanitize(def, value), `${s.id} ${key}`).toBe(value);
      }
    }
  });
});

describe('Meldungen', () => {
  const err = (m: number, b: number, hidden = false) => ({ set: setOf('eis'), line: { m, b }, squares: true, showBest: false, hidden });
  it('Fehler sehen: viele Treffer, beste Gerade, zu hoch, zu tief', () => {
    expect(errorMessage(tv(), err(10, -100)).text).toContain('trifft 3 Punkte genau');
    expect(errorMessage(tv(), err(5.2, -21)).text).toContain('Null wird er nicht');
    const best = bestLine(setOf('eis').points);
    expect(errorMessage(tv(), err(best.m, best.b)).text).toContain('Besser geht es mit keiner');
    expect(errorMessage(tv(), err(5.2, 20)).text).toContain('zu hoch');
    expect(errorMessage(tv(), err(5.2, -60)).text).toContain('zu tief');
    expect(errorMessage(tv(), err(3, 20, true)).text).not.toMatch(/\d/);
  });
  it('verdeckt stehen in der Tabelle keine Lösungen', () => {
    for (const row of errorRows(tv(), err(3, 20, true))) expect(row.slice(2)).toEqual(['?', '?', '?']);
    expect(errorRows(tv(), err(3, 20))[0]!.slice(2)).toEqual(['62', '−10', '100,0']);
  });
  const ds = (at: number, rate: number, hidden = false, centred = true) => ({ set: setOf('eis'), centred, start: { w: 0, c: 0 }, rate, at, hidden });
  it('Abstieg: Start, unterwegs, fast unten, davongelaufen, verdeckt', () => {
    const msg = (s: ReturnType<typeof ds>) => descentMessage(tv(), s, descentData(s.set, s.centred, s.start, s.rate));
    expect(msg(ds(0, 0.3)).text).toContain('Jeder Punkt der Karte');
    expect(msg(ds(2, 0.3)).text).toContain('Schritt 2');
    expect(msg(ds(60, 0.5)).text).toContain('nicht null');
    expect(msg(ds(20, 1.2)).tone).toBe('no');
    expect(msg(ds(0, 0.3, false, false)).text).toContain('schmal');
    expect(msg(ds(3, 0.3, true)).text).not.toMatch(/\d/);
  });
  it('Rechenzeilen passen zum nächsten Schritt', () => {
    const s = ds(0, 0.3);
    const d = descentData(s.set, true, s.start, s.rate);
    const lines = calcLines(tv(), s, d);
    expect(lines.join(' ')).toContain('c neu = 0,0 − 0,3 · (−180,0) = 54,0');
    expect(d.trace[1]!.c).toBeCloseTo(54, 8);
    expect(calcLines(tv(), ds(0, 0.3, true), d)).toHaveLength(1);
    expect(calcLines(tv(), s, d, true)).toHaveLength(lines.length - 1);
  });
  it('Karte enthält Optimum und Start', () => {
    const r = mapRange({ w: 50, c: 90 }, { w: -200, c: 200 });
    expect(r.w[0]).toBeLessThan(-200);
    expect(r.c[1]).toBeGreaterThan(200);
  });
  it('Karte zeigt ohne Zentrieren den ganzen Weg bergab, davonlaufende Punkte aber nicht', () => {
    const d = descentData(setOf('eis'), false, { w: 0, c: 0 }, 0.15);
    const range = mapRange(d.opt, d.trace[0]!, d.trace);
    for (const p of d.trace) {
      expect(p.w).toBeGreaterThanOrEqual(range.w[0]);
      expect(p.w).toBeLessThanOrEqual(range.w[1]);
      expect(p.c).toBeGreaterThanOrEqual(range.c[0]);
      expect(p.c).toBeLessThanOrEqual(range.c[1]);
    }
    const away = descentData(setOf('eis'), true, { w: 0, c: 0 }, 1.5);
    expect(mapRange(away.opt, away.trace[0]!, away.trace)).toEqual(mapRange(away.opt, away.trace[0]!));
  });
  it('Lernrate: zu klein, passend, davongelaufen', () => {
    const s = { set: setOf('eis'), centred: true, start: { w: 0, c: 0 }, rates: [0.05, 0.6, 1.05], at: 60, hidden: false };
    const runs = rateRuns(s);
    expect(runs.map((r) => r.verdict)).toEqual(['slow', 'good', 'diverge']);
    expect(rateMessage(tv(), s, runs).text).toContain('mit η = 1,05 gar nicht');
    expect(rateMessage(tv(), { ...s, hidden: true }, runs).text).not.toMatch(/\d/);
  });
  it('größere Schritte sind nicht schneller', () => {
    const runs = rateRuns({ set: setOf('rad'), centred: true, start: { w: 0, c: 0 }, rates: [0.2, 0.55, 0.95] });
    expect(runs[2]!.near!).toBeGreaterThan(runs[1]!.near!);
    expect(runs[2]!.verdict).toBe('zigzag');
  });
  const fc = (o: Partial<ForecastState>): ForecastState => ({ fall: 'bereich', set: setOf('eis'), xv: 22, outlier: [28, 40], withOutlier: true, cause: false, hidden: false, ...o });
  it('Vorhersage: innen, außen, negativ; Ausreißer; Ursache', () => {
    expect(forecastMessage(tv(), fc({})).tone).toBe('ok');
    expect(forecastMessage(tv(), fc({ xv: 45 })).text).toContain('Außerhalb');
    expect(forecastMessage(tv(), fc({ xv: 0 })).text).toContain('−21 Kugeln');
    expect(forecastMessage(tv(), fc({ fall: 'ausreisser' })).text).toContain('von 5,18 auf 3,36');
    expect(forecastMessage(tv(), fc({ fall: 'ursache' })).text).toContain('r = 0,94');
    expect(forecastMessage(tv(), fc({ fall: 'ursache', cause: true })).text).toContain('nicht Ursache');
    for (const fall of ['bereich', 'ausreisser', 'ursache'] as const) expect(forecastMessage(tv(), fc({ fall, hidden: true })).text).not.toMatch(/\d/);
  });
  it('Vorhersagebereich enthält die Vorhersage', () => {
    for (const xv of [-20, 0, 100]) {
      const view = forecastView(setOf('blume'), xv);
      const y = bestLine(setOf('blume').points).m * xv + bestLine(setOf('blume').points).b;
      expect(view.x[0]).toBeLessThan(xv);
      expect(view.x[1]).toBeGreaterThan(xv);
      expect(view.y[0]).toBeLessThan(y);
      expect(view.y[1]).toBeGreaterThan(y);
    }
  });
  it('Krumme Daten: Überanpassung wird genannt', () => {
    const s = { set: curveOf('giessen'), high: 8, showTest: true, hidden: false };
    expect(curveMessage(tv(), s).text).toContain('Überanpassung');
    expect(curveMessage(tv(), { ...s, showTest: false }).text).toContain('neue Testpunkte');
    expect(curveMessage(tv(), { ...s, high: 3 }).tone).toBe('ok');
    expect(curveMessage(tv('en'), s).text).toContain('overfitting');
  });
  it('beide Sprachen haben dieselben Schlüssel', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
  });
});

describe('Aufgaben', () => {
  it('Nummern 1–999: Lösung wird angenommen, keine doppelten Antworten, Lösungstext passt', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(((n - 1) % TASK_COUNT) + 1);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size, `${n}`).toBe(t.options.length);
        expect(new Set(t.options.map((o) => o.en)).size, `${n}`).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(checkTask(t, num(t.answer).de), `${n}`).toBe('ok');
        expect(checkTask(t, num(t.answer).en), `${n}`).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
        expect(t.solution.de, `${n}`).toContain(num(t.answer).de);
      }
      for (const s of [t.question, t.solution]) expect(`${s.de} ${s.en}`).not.toMatch(/undefined|NaN|Infinity/);
    }
  });
  it('Rechenaufgaben stimmen mit den gezeigten Werten', () => {
    const cell = (s: string) => Number(s.replace('−', '-'));
    for (let n = 1; n <= 400; n++) {
      const t = makeTask(n);
      const line = /y = (−?\d+) · x ([+−]) (\d+)/.exec(t.question.en);
      const rows = t.table?.rows.map((r) => r.map((c) => cell(c.en))) ?? [];
      if (t.kind === 3 || t.kind === 7) {
        const l = { m: cell(line![1]!), b: (line![2] === '+' ? 1 : -1) * Number(line![3]) };
        const pts = rows.map((r) => [r[0]!, r[1]!] as const);
        expect(t.answer).toBeCloseTo(t.kind === 3 ? sumSquares(pts, l) : mse(pts, l), 9);
      }
      if (t.kind === 8) expect(t.answer).toBeCloseTo((2 / 4) * rows.reduce((s, r) => s + r[1]!, 0), 9);
      if (t.kind === 10) expect(t.answer).toBeCloseTo(bestLine(rows.map((r) => [r[0]!, r[1]!] as const)).m, 9);
      if (t.kind === 11) {
        const run = (k: number) => rows.map((r) => r[k]!);
        const col = run(t.answer + 1);
        if (t.question.en.includes('too large')) expect(col[3]!).toBeGreaterThan(col[0]!);
        else for (const other of [1, 2, 3].filter((k) => k !== t.answer + 1 && run(k)[3]! < run(k)[0]!)) expect(col[3]!).toBeGreaterThan(run(other)[3]!);
      }
      if (t.kind === 12) {
        const test = rows.map((r) => r[2]!);
        expect(test.indexOf(Math.min(...test)) + 1).toBe(t.answer);
        expect(test.filter((v) => v === Math.min(...test))).toHaveLength(1);
        for (let i = 1; i < 5; i++) expect(rows[i]![1]!).toBeLessThanOrEqual(rows[i - 1]![1]!);
        for (const r of rows) expect(r[2]!).toBeGreaterThanOrEqual(r[1]!);
      }
    }
  });
  it('unsinnige Eingaben und Nummern', () => {
    const t = makeTask(1);
    for (const s of ['', 'abc', '1e9', '3,4,5', '<b>']) expect(checkTask(t, s)).toBe('invalid');
    expect(checkTask(makeTask(4), '9')).toBe('invalid');
    expect(parseNumber(' −3,5 ')).toBe(-3.5);
    for (const n of [0, -5, 1000, 2.5, NaN]) expect(makeTask(n).n).toBe(1);
    expect(showSolution({ verdict: 'wrong', tries: 1 })).toBe(false);
    expect(showSolution({ verdict: 'wrong', tries: 2 })).toBe(true);
    expect(showSolution({ verdict: 'ok', tries: 1 })).toBe(true);
  });
});

describe('Beispiele und Links', () => {
  it('jeder Preset-Wert wird unverändert übernommen', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    for (const preset of PRESETS)
      for (const [key, value] of Object.entries(preset.values)) {
        const def = sim.params.find((p) => p.key === key);
        expect(def, `${preset.id} ${key}`).toBeDefined();
        expect(valuesEqual(sanitize(def!, value), value), `${preset.id} ${key}`).toBe(true);
      }
  });
  it('kaputte Links bleiben im erlaubten Bereich', () => {
    for (const def of sim.params) {
      for (const bad of ['-99999', '99999', 'abc', '']) {
        const v = sanitize(def, bad);
        if (def.type === 'number' && typeof v === 'number') {
          expect(v).toBeGreaterThanOrEqual(def.min);
          expect(v).toBeLessThanOrEqual(def.max);
        }
        if (def.type === 'choice') expect(def.options.map((o) => o.value)).toContain(v ?? def.default);
      }
    }
    expect(intOf('999', 0, 60)).toBe(60);
    for (const s of ['-3', 'abc', '1.5', '']) expect(intOf(s, 0, 60)).toBe(0);
  });
});
