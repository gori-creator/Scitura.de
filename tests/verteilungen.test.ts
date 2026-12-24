import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import type { Base } from '../src/simulations/mathematik/verteilungen/common';
import * as M from '../src/simulations/mathematik/verteilungen/model';
import { PRESETS } from '../src/simulations/mathematik/verteilungen/presets';
import { chooseMessage, chooseResult, solved, SHORT, TREE, treeRow } from '../src/simulations/mathematik/verteilungen/scene-choose';
import { countData, countMessage, countResult, SITUATIONS, type CountState } from '../src/simulations/mathematik/verteilungen/scene-count';
import { expData, expMessage, expResult, pointRows, type ExpState } from '../src/simulations/mathematik/verteilungen/scene-exp';
import { geoData, geoMessage, geoResult, type GeoState } from '../src/simulations/mathematik/verteilungen/scene-geo';
import { limitData, limitMessage, limitResult } from '../src/simulations/mathematik/verteilungen/scene-limit';
import { urnData, urnMessage, urnResult, type UrnState } from '../src/simulations/mathematik/verteilungen/scene-urn';
import { showsSolution } from '../src/simulations/mathematik/verteilungen/scene-quiz';
import { SITUATION_LIST } from '../src/simulations/mathematik/verteilungen/situations';
import { BASIC_TYPES, checkTask, makeTask, MAX_TASK, parseAnswer, TASK_TYPES } from '../src/simulations/mathematik/verteilungen/tasks';
import { CAPTIONS, IMAGES } from '../src/simulations/mathematik/verteilungen/tiles';
import simulation, { moving } from '../src/simulations/mathematik/verteilungen/index';

/* ---------------- unabhängige Referenzen ---------------- */

/** (n über k) exakt mit ganzen Zahlen (Pascal'sches Dreieck). */
function chooseExact(n: number, k: number): bigint {
  if (k < 0 || k > n) return 0n;
  let row: bigint[] = [1n];
  for (let i = 1; i <= n; i++) row = Array.from({ length: i + 1 }, (_, j) => (row[j - 1] ?? 0n) + (row[j] ?? 0n));
  return row[k]!;
}
const ratio = (a: bigint, b: bigint): number => Number((a * 10n ** 15n) / b) / 1e15;
const hyperExact = (N: number, Mm: number, n: number, k: number) => ratio(chooseExact(Mm, k) * chooseExact(N - Mm, n - k), chooseExact(N, n));
/** Poisson über die Rekursion P(k) = P(k−1)·λ/k. */
function poissonRec(l: number, k: number): number {
  let p = Math.exp(-l);
  for (let i = 1; i <= k; i++) p *= l / i;
  return p;
}
const simpson = (f: (x: number) => number, a: number, b: number, n = 2000): number => {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
};
const sum = (f: (k: number) => number, from: number, to: number): number => {
  let s = 0;
  for (let k = from; k <= to; k++) s += f(k);
  return s;
};

const base = (veiled = false): Base => ({ fmt: new Formatter('de'), say: (de) => de, veiled, lang: 'de' });

describe('Binomialkoeffizient und Binomialverteilung', () => {
  it('stimmt mit der exakten Rechnung überein', () => {
    for (const [n, k] of [[5, 2], [49, 6], [100, 50], [32, 5]] as const) expect(M.choose(n, k) / Number(chooseExact(n, k))).toBeCloseTo(1, 10);
    expect(M.choose(49, 6)).toBe(13983816);
    expect(M.choose(5, 7)).toBe(0);
  });
  it('Summe 1, auch für großes n', () => {
    expect(sum((k) => M.binomialPmf(1000, 0.003, k), 0, 1000)).toBeCloseTo(1, 10);
    expect(M.binomialPmf(10, 0, 0)).toBe(1);
    expect(M.binomialPmf(10, 1, 10)).toBe(1);
    expect(M.binomialPmf(10, 0.5, 2.5)).toBe(0);
    expect(M.binomialPmf(10, 0.5, 11)).toBe(0);
  });
});

describe('Poisson-Verteilung', () => {
  it('Lehrbuchwerte λ = 3', () => {
    expect(M.poissonPmf(3, 0)).toBeCloseTo(0.0498, 4);
    expect(M.cdf((k) => M.poissonPmf(3, k), 2)).toBeCloseTo(8.5 * Math.exp(-3), 12);
    expect(M.poissonPmf(3, 3)).toBeCloseTo(0.2240, 4);
  });
  it('gleich der Rekursion, Summe 1, Erwartungswert und Varianz λ', () => {
    for (const l of [0.2, 1, 3.7, 12]) {
      for (let k = 0; k < 20; k++) expect(M.poissonPmf(l, k)).toBeCloseTo(poissonRec(l, k), 12);
      const e = sum((k) => k * M.poissonPmf(l, k), 0, 120);
      const e2 = sum((k) => k * k * M.poissonPmf(l, k), 0, 120);
      expect(e).toBeCloseTo(l, 8);
      expect(e2 - e * e).toBeCloseTo(l, 7);
      expect(M.poissonMoments(l).variance).toBe(l);
    }
  });
  it('Randfälle', () => {
    expect(M.poissonPmf(0, 0)).toBe(1);
    expect(M.poissonPmf(2, -1)).toBe(0);
    expect(M.atLeast((k) => M.poissonPmf(2, k), 0)).toBe(1);
    expect(M.atLeast((k) => M.poissonPmf(2, k), 1)).toBeCloseTo(1 - Math.exp(-2), 12);
  });
});

describe('Näherung der Binomialverteilung', () => {
  it('Fehler schrumpft mit n und bleibt unter der Schranke von Le Cam', () => {
    for (const l of [0.5, 1, 3, 10]) {
      let before = Infinity;
      for (const n of M.N_STEPS) {
        const e = M.approxError(l, n);
        if (l <= n) {
          expect(e.sumDiff).toBeLessThanOrEqual(e.bound + 1e-9);
          expect(e.sumDiff).toBeLessThan(before + 1e-12);
          before = e.sumDiff;
        }
      }
    }
  });
  it('Zahlenbeispiel n = 50, λ = 3', () => {
    expect(M.binomialPmf(50, 0.06, 3)).toBeCloseTo(0.2311, 4);
    expect(M.approxError(3, 50).maxDiff).toBeCloseTo(0.0070, 4);
  });
  it('Faustregeln', () => {
    expect(M.poissonRuleOk(50, 0.05)).toBe(true);
    expect(M.poissonRuleOk(49, 0.01)).toBe(false);
    expect(M.hyperRuleOk(100, 5)).toBe(true);
    expect(M.hyperRuleOk(100, 6)).toBe(false);
  });
});

describe('Hypergeometrische Verteilung', () => {
  it('Lotto und Qualitätskontrolle', () => {
    expect(M.hyperPmf(49, 6, 6, 3)).toBeCloseTo(246820 / 13983816, 12);
    expect(M.hyperPmf(20, 4, 5, 0)).toBeCloseTo(4368 / 15504, 12);
  });
  it('gleich der exakten Rechnung mit ganzen Zahlen', () => {
    for (const [N, Mm, n] of [[10, 3, 4], [32, 4, 5], [100, 30, 10], [12, 12, 5], [8, 0, 3]] as const)
      for (let k = 0; k <= n; k++) expect(M.hyperPmf(N, Mm, n, k)).toBeCloseTo(hyperExact(N, Mm, n, k), 10);
  });
  it('Summe 1, Erwartungswert und Varianz aus der Verteilung', () => {
    for (const [N, Mm, n] of [[20, 4, 5], [49, 6, 6], [100, 60, 30]] as const) {
      const f = (k: number) => M.hyperPmf(N, Mm, n, k);
      expect(sum(f, 0, n)).toBeCloseTo(1, 10);
      const e = sum((k) => k * f(k), 0, n);
      expect(e).toBeCloseTo(M.hyperMoments(N, Mm, n).mean, 10);
      expect(sum((k) => (k - e) ** 2 * f(k), 0, n)).toBeCloseTo(M.hyperMoments(N, Mm, n).variance, 9);
    }
  });
  it('unmögliche Werte sind 0, große Urne ist fast binomial', () => {
    expect(M.hyperRange(10, 8, 5)).toEqual([3, 5]);
    expect(M.hyperPmf(10, 8, 5, 2)).toBe(0);
    expect(M.hyperPmf(10000, 3000, 10, 3)).toBeCloseTo(M.binomialPmf(10, 0.3, 3), 3);
  });
});

describe('Geometrische Verteilung', () => {
  it('Würfel: erste Sechs im 3. Wurf', () => {
    expect(M.geoPmf(1 / 6, 3)).toBeCloseTo(25 / 216, 12);
    expect(M.geoPmf(1 / 6, 0)).toBe(0);
  });
  it('beide Zählweisen hängen um 1 zusammen', () => {
    for (let k = 0; k < 8; k++) expect(M.failsPmf(0.3, k)).toBeCloseTo(M.geoPmf(0.3, k + 1), 15);
    expect(M.failsPmf(0.3, 0)).toBeCloseTo(0.3, 15);
  });
  it('Verteilungsfunktion, Erwartungswert, Varianz', () => {
    for (const p of [0.05, 1 / 6, 0.5, 0.9]) {
      for (let k = 1; k < 10; k++) expect(M.geoCdf(p, k)).toBeCloseTo(sum((i) => M.geoPmf(p, i), 1, k), 12);
      const e = sum((k) => k * M.geoPmf(p, k), 1, 2000);
      expect(e).toBeCloseTo(M.geoMoments(p).mean, 8);
      expect(sum((k) => (k - e) ** 2 * M.geoPmf(p, k), 1, 2000)).toBeCloseTo(M.geoMoments(p).variance, 6);
    }
  });
  it('gedächtnislos', () => {
    for (const m of [0, 3, 20]) for (const k of [1, 4]) expect(M.geoMemory(0.2, m, k)).toBeCloseTo(0.8 ** k, 10);
  });
  it('kleinste Versuchszahl', () => {
    expect(M.geoMinTrials(1 / 6, 0.9)).toBe(13);
    expect(M.geoMinTrials(0.5, 0.5)).toBe(1);
    for (const p of [0.1, 0.2, 0.5]) for (const q of [0.5, 0.9, 0.99]) {
      const n = M.geoMinTrials(p, q);
      expect(M.geoCdf(p, n)).toBeGreaterThanOrEqual(q - 1e-12);
      if (n > 1) expect(M.geoCdf(p, n - 1)).toBeLessThan(q);
    }
  });
});

describe('Exponentialverteilung', () => {
  it('Fläche unter der Dichte ist die Wahrscheinlichkeit', () => {
    for (const l of [0.1, 0.5, 2, 3]) {
      for (const t of [0.5, 2, 7]) expect(simpson((x) => M.expDensity(l, x), 0, t)).toBeCloseTo(M.expCdf(l, t), 8);
      expect(simpson((x) => x * M.expDensity(l, x), 0, 60 / l, 20000)).toBeCloseTo(1 / l, 6);
    }
  });
  it('Werte, Median, Quantil, Dichte über 1', () => {
    expect(M.expCdf(0.5, 2)).toBeCloseTo(0.6321, 4);
    expect(M.expMedian(0.5)).toBeCloseTo(1.386, 3);
    expect(M.expCdf(0.5, M.expMedian(0.5))).toBeCloseTo(0.5, 12);
    expect(M.expCdf(0.5, M.expQuantile(0.5, 0.9))).toBeCloseTo(0.9, 12);
    expect(M.expDensity(2, 0)).toBe(2);
    expect(M.expCdf(1, 1)).toBeCloseTo(0.632, 3);
    expect(M.expCdf(1, -1)).toBe(0);
    expect(M.expDensity(1, -1)).toBe(0);
    expect(M.expTail(1, -1)).toBe(1);
  });
  it('gedächtnislos; ein Zeitpunkt hat Wahrscheinlichkeit 0', () => {
    for (const s of [0, 1, 5]) expect(M.expMemory(0.5, s, 2)).toBeCloseTo(M.expTail(0.5, 2), 12);
    expect(M.expInterval(0.5, 2, 2)).toBe(0);
    const rows = pointRows({ view: 'punkt', rate: 0.5, t: 2, s: 0, d: 0.5, seed: 1 });
    expect(rows.at(-1)!.perHour).toBeCloseTo(M.expDensity(0.5, 2), 4);
    expect(rows.at(-1)!.p).toBeLessThan(rows[0]!.p);
  });
});

describe('gerundete Tabellen passen zusammen', () => {
  const pmfs = [
    (k: number) => M.poissonPmf(3, k),
    (k: number) => M.poissonPmf(11.7, k),
    (k: number) => M.binomialPmf(50, 0.06, k),
    (k: number) => M.hyperPmf(49, 6, 6, k),
    (k: number) => M.geoPmf(0.17, k),
  ];
  it('rundet jeden Wert für sich; P(X ≤ k) ergänzt sich mit P(X ≥ k + 1) zu 100 %', () => {
    for (const f of pmfs) {
      const rows = M.roundedRows(f, 30);
      let sum = 0;
      for (const row of rows) {
        sum += f(row.k);
        expect(Math.abs(row.p / 100 - f(row.k))).toBeLessThanOrEqual(0.00005 + 1e-9);
        expect(Math.abs(row.c / 100 - sum)).toBeLessThanOrEqual(0.00005 + 1e-9);
        expect(Math.round(M.roundedAtLeast(f, row.k + 1) * 100) + Math.round(row.c * 100)).toBe(10000);
      }
    }
    // Lotto 6 aus 49, genau 3 Richtige: 1,765 04 % → 1,77 %
    expect(M.roundedAt((k) => M.hyperPmf(49, 6, 6, k), 3).p).toBe(1.77);
    expect(M.roundedAtLeast(pmfs[0]!, 0)).toBe(100);
  });
});

describe('Simulationen mit festem Startwert', () => {
  it('wiederholbar, die ersten Abschnitte bleiben beim Wachsen gleich', () => {
    const a = M.simulatePoisson(3, 10, 4);
    const b = M.simulatePoisson(3, 500, 4);
    expect(M.simulatePoisson(3, 10, 4)).toEqual(a);
    expect(b.counts.slice(0, 10)).toEqual(a.counts);
    expect(a.events[0]!.length).toBe(a.counts[0]);
    expect(Math.abs(M.mean(b.counts) - 3)).toBeLessThan(0.3);
  });
  it('Urne ohne Wiederholung, Versuche bis zum Treffer, Lebensdauern', () => {
    const d = M.drawUrn(49, 6, 3);
    expect(new Set(d).size).toBe(6);
    expect(d.every((x) => x >= 0 && x < 49)).toBe(true);
    const t = M.trialsUntilHit(0.2, 5);
    expect(t.slice(0, -1).every((x) => !x)).toBe(true);
    expect(M.trialsUntilHit(1e-9, 1, 50)).toHaveLength(50);
    const l = M.lifetimes(0.5, 100, 3);
    expect(M.survivors(l, 0)).toBe(100);
    expect(M.survivors(l, 1e6)).toBe(0);
    expect(M.histogram([0, 1, 1, 9], 2)).toEqual({ freq: [1, 2, 0], over: 1 });
    expect(M.mean([])).toBe(0);
  });
});

describe('Ansichten: Werte, Meldungen, Verdecken', () => {
  const count: CountState = { sit: 'anruf', lam: 3, st: 7, k: 3, seed: 1 };
  const urn: UrnState = { N: 49, M: 6, n: 6, k: 3, compare: true, drawn: 30, seed: 4 };
  const geo: GeoState = { p: 0.17, k: 3, m: 10, count: 'versuch', seed: 6, shown: 200 };
  const exp: ExpState = { view: 'flaeche', rate: 0.5, t: 2, s: 3, d: 0.5, seed: 3 };

  it('Zählen: Häufigkeiten ergeben die Zahl der Abschnitte', () => {
    for (const sit of SITUATIONS)
      for (const st of [0, 4, 9]) {
        const d = countData({ ...count, sit, st });
        expect(d.hist.freq.reduce((a, b) => a + b, 0) + d.hist.over).toBe(d.m);
        expect(countMessage(base(), { ...count, sit, st }).text).toContain('λ');
      }
    expect(countResult(base(), count)).toContain('22,40 %');
    expect(countMessage(base(), { ...count, st: 0 }).text).not.toContain('1 Minuten');
  });
  it('Zählen: k außerhalb des Diagramms bleibt in der Tabelle', () => {
    expect(countData({ ...count, k: 30 }).kMax).toBe(30);
  });
  it('Grenzfall: Differenz aus den angezeigten Werten', () => {
    for (let st = 0; st < M.N_STEPS.length; st++)
      for (const lam of [0.5, 3, 10]) {
        const d = limitData({ lam, st, k: 3 });
        const shown = Math.max(...d.b.map((r, i) => Math.abs(r.p - d.q[i]!.p)));
        expect(d.diff).toBeCloseTo(shown, 8);
        expect(limitMessage(base(), { lam, st, k: 3 }).text).toContain('Faustregel');
        expect(limitResult(base(), { lam, st, k: 3 })).toContain('Schranke');
      }
  });
  it('Urne: M und n werden auf N begrenzt', () => {
    const d = urnData({ ...urn, N: 10, M: 100, n: 30 });
    expect([d.M, d.n]).toEqual([10, 10]);
    expect(urnResult(base(), { ...urn, N: 10, M: 100, n: 30, k: 30 })).toContain('P(X = 10)');
    expect(urnMessage(base(), { ...urn, N: 10, M: 100 }).text).toContain('begrenzt');
  });
  it('Urne: Meldung passt zur eingestellten Vergleichsart', () => {
    expect(urnMessage(base(), urn).text).toContain('Prozentpunkte');
    expect(urnMessage(base(), { ...urn, compare: false }).text).toContain('Ziehung');
    expect(urnResult(base(), urn)).toContain('E(X)');
  });
  it('Treffer: beide Zählweisen, Zahlen passen zum Namen', () => {
    expect(geoData(geo).rows[0]!.k).toBe(1);
    expect(geoData({ ...geo, count: 'fehl' }).rows[0]!.k).toBe(0);
    expect(geoResult(base(), geo)).toContain('P(X = 3)');
    expect(geoResult(base(), { ...geo, count: 'fehl' })).toContain('P(Y = 3)');
    expect(geoData({ ...geo, k: 0 }).k).toBe(1);
    expect(geoMessage(base(), { ...geo, shown: 0 }).text).toContain('bleibt p');
  });
  it('Wartezeit: P(T ≤ t) und P(T > t) ergeben 100 %', () => {
    for (const rate of [0.1, 0.5, 1.35, 3])
      for (const t of [0, 0.3, 2, 8]) {
        const r = expResult(base(), { ...exp, rate, t });
        const [a, b] = [...r.matchAll(/(\d+,\d\d) %/g)].map((m) => Math.round(Number(m[1]!.replace(',', '.')) * 100));
        expect(a! + b!).toBe(10000);
      }
    expect(expMessage(base(), { ...exp, rate: 2 }).text).toContain('über 1');
    expect(expMessage(base(), exp).text).not.toContain('über 1');
    expect(expData({ ...exp, view: 'halb' }).alive).toBeLessThanOrEqual(100);
    for (const view of ['punkt', 'alter', 'halb'] as const) expect(expMessage(base(), { ...exp, view }).text.length).toBeGreaterThan(20);
  });
  it('bei Aufgabenlinks verraten die Meldungen keine Prozentwerte', () => {
    const b = base(true);
    for (const m of [countMessage(b, count), limitMessage(b, { lam: 3, st: 2, k: 3 }), urnMessage(b, urn), geoMessage(b, geo), expMessage(b, exp)]) expect(m.text).not.toContain('%');
  });
});

describe('Welche passt?', () => {
  it('jede Situation hat eine Verteilung, die im Baum steht', () => {
    for (const d of [1, 2, 3, 4, 5] as const) {
      expect(TREE[treeRow(d)]!.yes).toBe(d);
      expect(SHORT[d][0]).toBeTruthy();
      expect(SITUATION_LIST.some((s) => s.dist === d)).toBe(true);
    }
    expect(SITUATION_LIST).toHaveLength(10);
    expect(new Set(SITUATION_LIST.map((s) => s.id)).size).toBe(10);
  });
  it('gelöst nur bei richtiger Antwort oder gezeigtem Weg', () => {
    for (let nr = 1; nr <= 10; nr++) {
      const right = SITUATION_LIST[nr - 1]!.dist;
      const wrong = (right % 5) + 1;
      expect(solved({ nr, guess: right, show: false })).toBe(true);
      expect(solved({ nr, guess: wrong, show: false })).toBe(false);
      expect(chooseMessage(base(), { nr, guess: wrong, show: false }).tone).toBe('no');
      expect(chooseResult(base(), { nr, guess: 0, show: true })).toContain('Voraussetzung');
    }
  });
});

describe('Üben: Aufgaben 1 bis 999', () => {
  it('Sollantwort wird angenommen, Auswahlantworten sind verschieden', () => {
    for (let n = 1; n <= MAX_TASK; n++) {
      const t = makeTask(n);
      expect(t.type).toBe((n - 1) % TASK_TYPES);
      expect(t.level).toBe(BASIC_TYPES.includes(t.type) ? 'basic' : 'adv');
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe('ok');
      for (const lang of ['de', 'en'] as const) {
        expect(t.question[lang]).not.toMatch(/undefined|NaN|\{|\}/);
        expect(t.solution[lang]).not.toMatch(/undefined|NaN/);
      }
      if (t.options) {
        for (const lang of ['de', 'en'] as const) expect(new Set(t.options.map((o) => o[lang])).size).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.options.length);
        expect(t.solution.de).toContain(t.options[t.answer - 1]!.de);
        expect(checkTask(t, String((t.answer % t.options.length) + 1))).toBe('no');
      } else {
        // Der Lösungstext nennt dieselbe Zahl, die als richtig gilt
        expect(t.solution.de).toContain(String(t.answer).replace('.', ','));
        expect(checkTask(t, String(t.answer + 1))).toBe('no');
      }
    }
  });
  it('unabhängig aus dem Aufgabentext nachgerechnet', () => {
    const dec = (s: string) => Number(s.replace(',', '.'));
    const close = (n: number, value: number) => expect(Math.abs(makeTask(n).answer - 100 * value), `Aufgabe ${n}`).toBeLessThanOrEqual(0.051);
    for (let n = 1; n <= MAX_TASK; n++) {
      const t = makeTask(n);
      const q = t.question.de;
      if (t.type === 0) {
        const [, l] = /im Mittel ([\d,]+) /.exec(q)!;
        const [, k] = /für genau (\d+) /.exec(q)!;
        close(n, poissonRec(dec(l!), Number(k)));
      } else if (t.type === 1) {
        const [, N, Mm, m, k] = /liegen (\d+) Bauteile, davon sind (\d+) .*?\. (\d+) Bauteile.*genau (\d+) /.exec(q)!;
        close(n, hyperExact(Number(N), Number(Mm), Number(m), Number(k)));
      } else if (t.type === 3) {
        const [, mean] = /im Mittel (\d+) /.exec(q)!;
        const [, time] = /höchstens (\d+) /.exec(q)!;
        close(n, 1 - Math.exp(-Number(time) / Number(mean)));
      } else if (t.type === 6) {
        const [, rate, k, sec] = /im Mittel (\d+) Fahrräder.*genau (\d+) Fahrr\S+ in (\d+) Sekunden/.exec(q)!;
        close(n, poissonRec((Number(rate) * Number(sec)) / 60, Number(k)));
      } else if (t.type === 7) {
        const [, N, p, k] = /stellt (\d+) .*Wahrscheinlichkeit ([\d,]+) .*genau (\d+) /.exec(q)!;
        close(n, poissonRec(Number(N) * dec(p!), Number(k)));
      } else if (t.type === 10) {
        const [, mean, quota] = /Mittelwert (\d+) Jahre.*?(\d+) %/.exec(q)!;
        expect(Math.abs(t.answer - -Number(mean) * Math.log(1 - Number(quota) / 100))).toBeLessThanOrEqual(0.051);
      }
    }
  });
  it('alle Arten kommen in beiden Niveaus vor; Nummern außerhalb werden begrenzt', () => {
    expect(BASIC_TYPES).toHaveLength(6);
    expect(makeTask(-5).question).toEqual(makeTask(1).question);
    expect(makeTask(99999).question).toEqual(makeTask(MAX_TASK).question);
    expect(makeTask(Number.NaN).question).toEqual(makeTask(1).question);
  });
  it('Eingaben mit Komma, Prozentzeichen und Minus; Unsinn ist ungültig', () => {
    expect(parseAnswer(' 22,4 % ')).toBe(22.4);
    expect(parseAnswer('−1.5')).toBe(-1.5);
    for (const bad of ['', 'abc', '1,2,3', '1e5', '--2']) expect(parseAnswer(bad)).toBeNull();
    expect(checkTask(makeTask(1), 'x')).toBe('invalid');
  });
  it('Lösung erst nach richtiger Antwort oder zweitem Versuch', () => {
    expect(showsSolution({ verdict: 'no', tries: 1 })).toBe(false);
    expect(showsSolution({ verdict: 'no', tries: 2 })).toBe(true);
    expect(showsSolution({ verdict: 'ok', tries: 1 })).toBe(true);
    expect(showsSolution({ verdict: null, tries: 0 })).toBe(false);
  });
});

describe('Beispiele, Bilder und Abspielen', () => {
  const params = simulation.params;
  it('jeder Wert eines Beispiels kommt an', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    for (const preset of PRESETS)
      for (const [key, value] of Object.entries(preset.values)) {
        const def = params.find((p) => p.key === key)!;
        expect(def, `${preset.id}.${key}`).toBeDefined();
        if (def.type === 'number') {
          expect(value as number).toBeGreaterThanOrEqual(def.min);
          expect(value as number).toBeLessThanOrEqual(def.max);
          expect(Math.abs((value as number) / def.step - Math.round((value as number) / def.step))).toBeLessThan(1e-6);
        }
        if (def.type === 'choice') expect(def.options.map((o) => o.value)).toContain(value);
      }
  });
  it('zu jedem Bild gibt es eine Unterschrift', () => {
    expect(Object.keys(CAPTIONS).sort()).toEqual(Object.keys(IMAGES).sort());
  });
  it('bewegte Größe je Ansicht', () => {
    const v = { mode: 'urne', uz: 30, un: 10, wa: 'flaeche', tp: 0.2, sd: 1 };
    expect(moving(v)).toMatchObject({ key: 'ud', max: 10 });
    expect(moving({ ...v, mode: 'warte', wa: 'alter' })).toMatchObject({ key: 'ws' });
    expect(moving({ ...v, mode: 'warte' })).toMatchObject({ key: 'wt' });
    expect(moving({ ...v, mode: 'treffer' })!.max).toBe(M.trialsUntilHit(0.2, 1).length);
    for (const mode of ['wahl', 'ueben']) expect(moving({ ...v, mode })).toBeNull();
    expect(moving({ ...v, mode: 'beob' })!.max).toBe(M.INTERVALS.length - 1);
  });
});
