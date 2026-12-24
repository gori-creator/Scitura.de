/**
 * Dynamische Systeme: Rechenlogik gegen unabhängige Nachrechnungen (Erhaltungsgröße, geschlossene
 * Formeln, Flächenformel von Gauß) und alle Übungsaufgaben 1–999.
 */
import { describe, expect, it } from 'vitest';
import def from '../src/simulations/mathematik/dynamische-systeme';
import * as M from '../src/simulations/mathematik/dynamische-systeme/model';
import { PRESETS } from '../src/simulations/mathematik/dynamische-systeme/presets';
import { BASIC, checkTask, makeTask, MAX_TASK, parseNumber, TASK_COUNT } from '../src/simulations/mathematik/dynamische-systeme/tasks';
import { sanitize, valuesEqual } from '../src/sim-core/params';

/** Fläche eines Vielecks (Gauß) als unabhängige Referenz. */
const area = (p: readonly M.Pt[]): number =>
  Math.abs(p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length]![1] - p[(i + 1) % p.length]![0] * y, 0)) / 2;
const length = (p: readonly M.Pt[], closed = false): number =>
  p.reduce((s, q, i) => (i === 0 && !closed ? s : s + Math.hypot(q[0] - p[(i || p.length) - 1]![0], q[1] - p[(i || p.length) - 1]![1])), 0);

describe('Räuber und Beute', () => {
  const p = M.lvParams(1, 1.5);

  it('Änderungsraten und Gleichgewicht', () => {
    expect(M.lvRate(p, 30, 5)[0]).toBeCloseTo(1 * 30 - 0.1 * 30 * 5, 12);
    expect(M.lvRate(p, 30, 5)[1]).toBeCloseTo(0.075 * 30 * 5 - 1.5 * 5, 12);
    expect(M.lvEquilibrium(p)).toEqual([20, 10]);
    const [dx, dy] = M.lvRate(p, 20, 10);
    expect(dx).toBeCloseTo(0, 12);
    expect(dy).toBeCloseTo(0, 12);
  });

  it.each([
    [1, 1.5, 30, 5],
    [1, 1.5, 40, 10],
    [0.2, 0.2, 60, 30],
    [2, 2, 2, 2],
  ])('a=%d c=%d: die Erhaltungsgröße V bleibt gleich, die Bahn bleibt positiv', (a, c, x0, y0) => {
    const q = M.lvParams(a, c);
    const o = M.lotkaVolterra(q, x0, y0, M.LV_T);
    const V = (x: number, y: number) => q.d * x - q.c * Math.log(x) + q.b * y - q.a * Math.log(y);
    const v0 = V(x0, y0);
    let drift = 0;
    for (let i = 0; i < o.x.length; i += 7) {
      expect(o.x[i]).toBeGreaterThan(0);
      expect(o.y[i]).toBeGreaterThan(0);
      drift = Math.max(drift, Math.abs(V(o.x[i]!, o.y[i]!) - v0));
    }
    expect(drift).toBeLessThan(1e-4);
    expect(M.lvInvariant(q, x0, y0)).toBeCloseTo(v0, 10);
  });

  it('die Bahn ist geschlossen und der Periodenmittelwert ist das Gleichgewicht (Volterra)', () => {
    for (const [x0, y0] of [[30, 5], [40, 10], [8, 3]] as const) {
      const c = M.lvCycle(p, x0, y0)!;
      expect(c.meanX).toBeCloseTo(20, 2);
      expect(c.meanY).toBeCloseTo(10, 2);
      expect(c.minX).toBeLessThan(20);
      expect(c.maxX).toBeGreaterThan(20);
      // nach einer Periode wieder am Start
      let [x, y] = [x0 as number, y0 as number];
      const dt = c.period / 4000;
      for (let i = 0; i < 4000; i++) [x, y] = M.lvStep(p, x, y, dt);
      expect(x).toBeCloseTo(x0, 1);
      expect(y).toBeCloseTo(y0, 1);
    }
  });

  it('kleine Schwingungen haben die Periode 2π/√(a·c)', () => {
    expect(M.lvCycle(p, 20.2, 10)!.period).toBeCloseTo((2 * Math.PI) / Math.sqrt(1.5), 2);
  });

  it('im Gleichgewicht gibt es keine Periode, die Bestände bleiben gleich', () => {
    expect(M.lvCycle(p, 20, 10)).toBeNull();
    const o = M.lotkaVolterra(p, 20, 10, 10);
    expect(o.x.at(-1)).toBeCloseTo(20, 9);
    expect(o.y.at(-1)).toBeCloseTo(10, 9);
  });

  it('die Räuber erreichen ihr Maximum nach der Beute', () => {
    const o = M.lotkaVolterra(p, 20, 4, 6);
    const at = (a: readonly number[]) => a.indexOf(Math.max(...a));
    expect(at(o.y)).toBeGreaterThan(at(o.x));
  });

  it('mit begrenztem Beutewachstum läuft die Bahn auf das Gleichgewicht zu', () => {
    const q = M.lvParams(1, 1.5, 60);
    const e = M.lvEquilibrium(q)!;
    expect(e[0]).toBeCloseTo(20, 10);
    expect(e[1]).toBeCloseTo(10 * (1 - 20 / 60), 10);
    const o = M.lotkaVolterra(q, 40, 4, 200, 0.02);
    expect(o.x.at(-1)).toBeCloseTo(e[0], 6);
    expect(o.y.at(-1)).toBeCloseTo(e[1], 6);
  });

  it('bei K ≤ c/d sterben die Räuber aus', () => {
    const q = M.lvParams(1, 1.5, 20);
    expect(M.lvEquilibrium(q)).toBeNull();
    // Grenzfall K = c/d: Das Aussterben geschieht nur langsam (etwa wie 1/t)
    const o = M.lotkaVolterra(q, 15, 8, 2000, 0.05);
    expect(o.y.at(-1)!).toBeLessThan(0.01);
    expect(o.x.at(-1)!).toBeCloseTo(20, 0);
  });
});

describe('logistische Folge', () => {
  it('rechnet die Vorschrift nach', () => {
    const xs = M.logistic(2.5, 0.4, 2);
    expect(xs[0]).toBe(0.4);
    expect(xs[1]).toBeCloseTo(0.6, 12);
    expect(xs[2]).toBeCloseTo(0.6, 12);
    expect(M.fixedPoint(2.5)).toBeCloseTo(0.6, 12);
    expect(M.fixedSlopes(3.3)[1]).toBeCloseTo(1.3, 12);
    expect(M.slopeAt(3.3, M.fixedPoint(3.3))).toBeCloseTo(1.3, 12);
  });

  it('für r = 4 gilt die geschlossene Form sin²(2ⁿ·θ)', () => {
    const theta = Math.asin(Math.sqrt(0.2));
    M.logistic(4, 0.2, 12).forEach((x, n) => expect(x).toBeCloseTo(Math.sin(2 ** n * theta) ** 2, 8));
    expect(M.lyapunov(4, 0.2, 20000)).toBeCloseTo(Math.LN2, 1);
  });

  it.each([
    [0.5, 0],
    [1.5, 1 / 3],
    [2.5, 0.6],
    [2.999, 1 - 1 / 2.999],
  ])('r=%d: strebt gegen den festen Wert %d', (r, value) => {
    const b = M.classify(r);
    expect(b.kind).toBe('fixed');
    if (b.kind === 'fixed') expect(b.value).toBeCloseTo(value, 4);
  });

  it.each([
    [3.2, 2],
    [3.45, 4],
    [3.5, 4],
    [3.55, 8],
    [3.566, 16],
    [3.83, 3],
    [3.845, 6],
  ])('r=%d: Periode %d, und die Werte wiederholen sich wirklich', (r, period) => {
    const b = M.classify(r);
    expect(b.kind).toBe('period');
    if (b.kind !== 'period') return;
    expect(b.period).toBe(period);
    for (const v of b.values) {
      let x = v;
      for (let i = 0; i < period; i++) x = M.logisticStep(r, x);
      expect(x).toBeCloseTo(v, 6);
    }
    expect(new Set(b.values.map((v) => v.toFixed(5))).size).toBe(period);
  });

  it('Periode 2 bei r = 3,2 entspricht den Lösungen der quadratischen Gleichung', () => {
    const r = 3.2;
    const root = Math.sqrt((r - 3) * (r + 1));
    const b = M.classify(r);
    if (b.kind !== 'period') throw new Error('keine Periode');
    const got = [...b.values].sort();
    expect(got[0]).toBeCloseTo((r + 1 - root) / (2 * r), 8);
    expect(got[1]).toBeCloseTo((r + 1 + root) / (2 * r), 8);
  });

  it('nahe den Verdopplungsstellen wird keine falsche Periode gemeldet', () => {
    for (const r of [3, 3.5699457, 3.8415]) expect(M.classify(r).kind).not.toBe('period');
    expect(M.classify(3).kind).toBe('open');
  });

  it('Chaos und Fenster: nicht überall oberhalb von r∞ herrscht Chaos', () => {
    for (const r of [3.57, 3.6, 3.7, 3.9, 4]) expect(M.classify(r).kind).toBe('chaos');
    expect(M.classify(3.83).kind).toBe('period');
    expect(M.WINDOW3).toBeCloseTo(3.828427, 5);
    expect(M.R_INFINITY).toBeGreaterThan(M.DOUBLINGS.at(-1)!);
  });

  it('für r > 4 verlässt die Folge das Intervall', () => {
    expect(M.classify(4.1).kind).toBe('diverges');
    expect(M.logisticStep(4.1, 0.5)).toBeGreaterThan(1);
  });

  it('die Verdopplungsstellen liegen richtig, ihre Abstände nähern sich δ', () => {
    expect(M.DOUBLINGS[0]).toBe(3);
    expect(M.DOUBLINGS[1]).toBeCloseTo(3.449490, 6);
    const d = M.DOUBLINGS;
    const ratio = (d[3]! - d[2]!) / (d[4]! - d[3]!);
    expect(ratio).toBeGreaterThan(4.6);
    expect(ratio).toBeLessThan(4.72);
    expect(M.FEIGENBAUM).toBeCloseTo(4.6692, 4);
  });

  it('jeder Ausschnitt des Diagramms ist sinnvoll, der Attraktor bleibt im Intervall', () => {
    for (const w of Object.values(M.WINDOWS)) expect(w.r[0]).toBeLessThan(w.r[1]);
    for (const x of M.attractor(3.9)) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(1);
    }
    expect(new Set(M.attractor(2.5).map((x) => x.toFixed(6))).size).toBe(1);
  });

  it('winzige Unterschiede wachsen im Chaos, bei Periode 2 nicht', () => {
    const chaos = M.separation(3.9, 0.2, 1e-6, 50);
    expect(chaos.d[0]).toBeCloseTo(1e-6, 9);
    expect(M.firstApart(chaos.d)).toBe(22);
    expect(M.firstApart(M.separation(3.9, 0.2, 1e-4, 50).d)).toBe(16);
    expect(M.firstApart(M.separation(3.2, 0.2, 1e-2, 80).d)).toBeNull();
  });
});

describe('Fraktale', () => {
  it.each([0, 1, 2, 3, 4])('Koch-Schneeflocke Stufe %d: Strecken, Umfang und Fläche', (n) => {
    const p = M.koch(n);
    const open = p.length > M.kochSegments(n) ? p.slice(0, -1) : p;
    expect(open.length).toBe(M.kochSegments(n));
    expect(length(open, true) / length(M.koch(0).slice(0, 3), true)).toBeCloseTo(M.kochPerimeter(n) / 3, 8);
    expect(area(open) / area(M.koch(0))).toBeCloseTo(M.kochAreaFactor(n), 8);
  });

  it('die Fläche bleibt unter 8/5, der Umfang wächst', () => {
    expect(M.kochAreaFactor(0)).toBe(1);
    expect(M.kochAreaFactor(30)).toBeCloseTo(1.6, 10);
    expect(M.kochPerimeter(5)).toBeCloseTo(1024 / 81, 10);
  });

  it.each([0, 1, 3, 6])('Sierpinski Stufe %d: 3ⁿ Dreiecke mit (3/4)ⁿ der Fläche', (n) => {
    const t = M.sierpinski(n);
    expect(t.length).toBe(3 ** n);
    const total = t.reduce((s, tri) => s + area(tri), 0);
    expect(total / area(M.sierpinski(0)[0]!)).toBeCloseTo(0.75 ** n, 10);
  });

  it.each([0, 1, 4, 6])('Cantor Stufe %d: 2ⁿ Strecken, Gesamtlänge (2/3)ⁿ', (n) => {
    const s = M.cantor(n);
    expect(s.length).toBe(2 ** n);
    expect(s.reduce((sum, [a, b]) => sum + (b - a), 0)).toBeCloseTo((2 / 3) ** n, 10);
  });

  it('Ähnlichkeitsdimensionen', () => {
    expect(M.similarityDimension(4, 3)).toBeCloseTo(1.2619, 4);
    expect(M.similarityDimension(3, 2)).toBeCloseTo(1.585, 3);
    expect(M.similarityDimension(2, 3)).toBeCloseTo(0.6309, 4);
    expect(M.similarityDimension(4, 2)).toBeCloseTo(2, 10);
  });

  it('das Chaos-Spiel ist reproduzierbar und lässt das mittlere Dreieck leer', () => {
    const a = M.chaosGame(3000);
    expect(M.chaosGame(3000)).toEqual(a);
    const [A, B, C] = M.sierpinski(0)[0]!;
    const mid = (p: M.Pt, q: M.Pt): M.Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const hole: M.Pt = [(mid(A, B)[0] + mid(B, C)[0] + mid(C, A)[0]) / 3, (mid(A, B)[1] + mid(B, C)[1] + mid(C, A)[1]) / 3];
    expect(a.slice(20).every(([x, y]) => Math.hypot(x - hole[0], y - hole[1]) > 0.05)).toBe(true);
  });
});

describe('Küstenlänge', () => {
  const lengths = (id: M.CoastId) => {
    const line = M.coastLine(id);
    return Array.from({ length: M.RULER_STEPS + 1 }, (_, k) => M.measureCoast(id, line, k));
  };

  it('der glatte Bogen nähert sich π/2', () => {
    const L = lengths('bogen').map((m) => m.length);
    expect(L.at(-1)).toBeCloseTo(Math.PI / 2, 2);
    for (let i = 1; i < L.length; i++) expect(L[i]).toBeGreaterThanOrEqual(L[i - 1]! - 1e-9);
  });

  it('auf der Koch-Kurve liefert jedes Drittel-Lineal genau 4/3', () => {
    const L = lengths('koch').map((m) => m.length);
    for (let i = 1; i < L.length; i++) expect(L[i]! / L[i - 1]!).toBeCloseTo(4 / 3, 2);
    const s = Array.from({ length: L.length }, (_, k) => M.rulerLength('koch', k));
    expect(M.dimensionFromLengths(s, L)).toBeCloseTo(Math.log(4) / Math.log(3), 2);
  });

  it('die künstliche Küste wird mit kürzerem Lineal länger und ist reproduzierbar', () => {
    const L = lengths('kueste').map((m) => m.length);
    for (let i = 1; i < L.length; i++) expect(L[i]).toBeGreaterThan(L[i - 1]!);
    expect(M.coastLine('kueste')).toEqual(M.coastLine('kueste'));
  });

  it('das Lineal geht in gleich langen Schritten', () => {
    const line = M.coastLine('kueste');
    const w = M.rulerWalk(line, 0.125);
    for (let i = 1; i <= w.count; i++) {
      const [a, b] = [w.points[i - 1]!, w.points[i]!];
      expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeCloseTo(0.125, 6);
    }
  });
});

describe('Mandelbrot', () => {
  it('bekannte Punkte', () => {
    for (const [re, im] of [[0, 0], [-1, 0], [-2, 0], [0, 1], [0.25, 0]] as const) expect(M.escapeTime(re, im)).toBe(M.MANDEL_MAX);
    for (const [re, im] of [[1, 0], [0.5, 0.5], [-2.1, 0]] as const) expect(M.escapeTime(re, im)).toBeLessThan(M.MANDEL_MAX);
  });

  it('die Folge für c = −1 pendelt', () => {
    expect(M.mandelOrbit(-1, 0, 4).map((z) => z[0])).toEqual([0, -1, 0, -1, 0]);
  });

  it('Zusammenhang mit der logistischen Folge', () => {
    expect(M.cOfR(M.rOfC(-1))).toBeCloseTo(-1, 12);
    expect(M.rOfC(-0.75)).toBeCloseTo(3, 12);
    // z = r/2 − r·x überführt die eine Folge in die andere
    const r = 3.6;
    let x = 0.5;
    let z = 0;
    for (let i = 0; i < 8; i++) {
      x = M.logisticStep(r, x);
      z = z * z + M.cOfR(r);
      expect(z).toBeCloseTo(r / 2 - r * x, 8);
    }
  });
});

describe('Aufgaben 1–999', () => {
  const all = Array.from({ length: MAX_TASK }, (_, i) => makeTask(i + 1));

  it('gleiche Nummer, gleiche Aufgabe; unsinnige Nummern werden eingefangen', () => {
    expect(makeTask(17)).toEqual(makeTask(17));
    expect(makeTask(-5).n).toBe(1);
    expect(makeTask(5000).n).toBe(MAX_TASK);
    expect(makeTask(Number.NaN).n).toBe(1);
  });

  it('12 Arten in zwei Niveaus', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of all) expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
  });

  it('die eigene Lösung wird angenommen, falsche Antworten nicht', () => {
    for (const t of all) {
      const good = t.options ? String(t.answer + 1) : t.answer.toFixed(t.decimals).replace('.', ',');
      expect(checkTask(t, good), `${t.n}: ${good}`).toBe('ok');
      const bad = t.options ? String(((t.answer + 1) % t.options.length) + 1) : String(t.answer + Math.max(1, Math.abs(t.answer)));
      expect(checkTask(t, bad), `${t.n}: ${bad}`).toBe('wrong');
      expect(checkTask(t, ''), `${t.n}`).toBe('invalid');
    }
  });

  it('Texte sind zweisprachig, Antworten verschieden, nichts ist undefiniert', () => {
    for (const t of all) {
      for (const lang of ['de', 'en'] as const) {
        const texts = [t.question[lang], t.solution[lang], ...(t.figure ?? []).map((f) => f[lang]), ...(t.options ?? []).map((o) => o[lang])];
        for (const s of texts) {
          expect(s.length, `${t.n}`).toBeGreaterThan(0);
          expect(s.replace(/\$[^$]*\$/g, ''), `${t.n}`).not.toMatch(/undefined|NaN|Infinity|\^/);
        }
        if (t.options) expect(new Set(t.options.map((o) => o[lang])).size, `${t.n}`).toBe(t.options.length);
      }
      if (!t.options) expect(Number.isFinite(t.answer), `${t.n}`).toBe(true);
    }
  });

  it('die Periodenaufgabe zeigt Werte mit der behaupteten Periode', () => {
    for (const t of all.filter((t) => t.kind === 8)) {
      if (t.sketch.type !== 'values') throw new Error('keine Werte');
      const v = t.sketch.values;
      const repeats = (p: number) => v.every((x, i) => i < p || Math.abs(x - v[i - p]!) < 1e-4);
      const period = [1, 2, 3, 4].find(repeats);
      expect(t.answer, `${t.n}`).toBe(period === undefined ? 4 : period - 1);
    }
  });

  it('Skizzen, die die Lösung zeigen würden, erscheinen erst mit der Lösung', () => {
    for (const t of all) expect(['waves', 'rings', 'spiral'], `${t.n}`).not.toContain(t.sketch.type);
  });

  it('parseNumber versteht Komma, Minuszeichen, Brüche und Einheiten', () => {
    expect(parseNumber('−1,5')).toBe(-1.5);
    expect(parseNumber('2/3')).toBeCloseTo(2 / 3, 12);
    expect(parseNumber('12,6 cm')).toBe(12.6);
    expect(parseNumber('18 %')).toBe(18);
    for (const s of ['', 'abc', '1/0', '1,2,3', '--2']) expect(parseNumber(s), s).toBeNull();
  });
});

describe('Simulation', () => {
  it('die Beispiele bleiben nach der Prüfung unverändert', () => {
    for (const preset of PRESETS) {
      for (const [key, value] of Object.entries(preset.values)) {
        const p = def.params.find((q) => q.key === key)!;
        expect(p, `${preset.id}.${key}`).toBeDefined();
        expect(valuesEqual(sanitize(p, value as never), value as never), `${preset.id}.${key}`).toBe(true);
      }
    }
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
  });

  it('kaputte Links werden eingefangen', () => {
    for (const p of def.params) {
      if (p.type !== 'number') continue;
      for (const bad of [-1e9, 1e9, Number.NaN, Number.POSITIVE_INFINITY]) {
        const v = sanitize(p, bad as never) as number;
        expect(Number.isFinite(v), `${p.key} ${bad}`).toBe(true);
        expect(v, p.key).toBeGreaterThanOrEqual(p.min);
        expect(v, p.key).toBeLessThanOrEqual(p.max);
      }
    }
  });
});
