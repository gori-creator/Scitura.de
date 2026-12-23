/** Rechenlogik, Aufgaben und Beispiele der Simulation „Doppelpendel und deterministisches Chaos“. */
import { describe, expect, it } from 'vitest';
import {
  accelerations,
  bifurcation,
  DEG,
  differences,
  distance,
  eigenModes,
  energy,
  energyDrift,
  energyParts,
  flipEnergyLower,
  flipEnergyUpper,
  FlipMap,
  flipTime,
  G,
  gainTime,
  growthFit,
  H,
  horizon,
  kineticEnergy,
  linearSolution,
  logistic,
  logisticLyapunov,
  logisticPeriod,
  logisticSeries,
  Orbit,
  positions,
  potentialEnergy,
  predictTime,
  simpleOrbit,
  simplePeriod,
  startState,
  step,
  turns,
  wrap,
  type Pendulum,
  type State,
} from '../src/simulations/physik/doppelpendel/model';
import { PRESETS } from '../src/simulations/physik/doppelpendel/presets';
import { STRINGS } from '../src/simulations/physik/doppelpendel/strings';
import { checkTask, makeTask, parseNumber, TASK_COUNT, taskNumber, toSig } from '../src/simulations/physik/doppelpendel/tasks';
import sim from '../src/simulations/physik/doppelpendel';

const ONE: Pendulum = { m1: 1, m2: 1, l1: 1, l2: 1 };
const SETS: Pendulum[] = [ONE, { m1: 2, m2: 0.5, l1: 1.5, l2: 0.6 }, { m1: 0.3, m2: 3, l1: 0.4, l2: 1.8 }];

/**
 * Unabhängige Gegenrechnung: Winkelbeschleunigungen aus der Lagrange-Funktion L = T − V,
 * alle Ableitungen numerisch. d/dt(∂L/∂ω) = ∂L/∂θ.
 */
function fromLagrangian(s: State, P: Pendulum): [number, number] {
  const L = (t1: number, t2: number, w1: number, w2: number): number => {
    const vx1 = P.l1 * Math.cos(t1) * w1;
    const vy1 = P.l1 * Math.sin(t1) * w1;
    const vx2 = vx1 + P.l2 * Math.cos(t2) * w2;
    const vy2 = vy1 + P.l2 * Math.sin(t2) * w2;
    const y1 = -P.l1 * Math.cos(t1);
    const y2 = y1 - P.l2 * Math.cos(t2);
    return 0.5 * P.m1 * (vx1 * vx1 + vy1 * vy1) + 0.5 * P.m2 * (vx2 * vx2 + vy2 * vy2) - G * (P.m1 * y1 + P.m2 * y2);
  };
  const e = 1e-4;
  const at = (d: number[]) => L(s[0] + d[0]!, s[1] + d[1]!, s[2] + d[2]!, s[3] + d[3]!);
  const unit = (i: number, k: number) => [0, 1, 2, 3].map((j) => (j === i ? k : 0));
  const second = (i: number, j: number) => {
    const sum = (a: number, b: number) => unit(i, a).map((x, k) => x + unit(j, b)[k]!);
    return (at(sum(e, e)) - at(sum(e, -e)) - at(sum(-e, e)) + at(sum(-e, -e))) / (4 * e * e);
  };
  const first = (i: number) => (at(unit(i, e)) - at(unit(i, -e))) / (2 * e);
  const M = [
    [second(2, 2), second(2, 3)],
    [second(3, 2), second(3, 3)],
  ];
  const r = [0, 1].map((i) => first(i) - second(2 + i, 0) * s[2] - second(2 + i, 1) * s[3]);
  const det = M[0]![0]! * M[1]![1]! - M[0]![1]! * M[1]![0]!;
  return [(r[0]! * M[1]![1]! - M[0]![1]! * r[1]!) / det, (M[0]![0]! * r[1]! - M[1]![0]! * r[0]!) / det];
}

describe('Bewegungsgleichungen', () => {
  const states: State[] = [
    [0.3, -0.5, 0.2, 1.1],
    [2.1, 2.9, -3, 4],
    [-1.4, 0.7, 5, -2],
    [3.0, -3.0, 0, 0],
  ];
  it('stimmen mit der Ableitung der Lagrange-Funktion überein', () => {
    for (const P of SETS) {
      for (const s of states) {
        const a = accelerations(s, P);
        const b = fromLagrangian(s, P);
        expect(a[0]).toBeCloseTo(b[0], 3);
        expect(a[1]).toBeCloseTo(b[1], 3);
      }
    }
  });
  it('Reibung zieht genau γ·ω ab', () => {
    const s: State = [1, 0.4, 2, -3];
    const a = accelerations(s, ONE);
    const b = accelerations(s, ONE, 0.25);
    expect(b[0]).toBeCloseTo(a[0] - 0.5, 12);
    expect(b[1]).toBeCloseTo(a[1] + 0.75, 12);
  });
  it('Ruhelage bleibt Ruhelage', () => {
    expect(step([0, 0, 0, 0], ONE, H)).toEqual([0, 0, 0, 0]);
  });
});

describe('Energie', () => {
  it('Lageenergie: Handrechnung bei 90° und 120°', () => {
    expect(potentialEnergy(startState(90, 90), ONE)).toBeCloseTo(3 * G, 10);
    expect(potentialEnergy(startState(120, 120), ONE)).toBeCloseTo(4.5 * G, 10);
  });
  it('Bewegungsenergie stimmt mit den Geschwindigkeiten der Massenpunkte', () => {
    const s: State = [0.7, -1.2, 1.5, -2.5];
    const e = 1e-6;
    const moved: State = [s[0] + e * s[2], s[1] + e * s[3], s[2], s[3]];
    const a = positions(s, SETS[1]!);
    const b = positions(moved, SETS[1]!);
    const v = [0, 1].map((i) => Math.hypot(b[i]![0] - a[i]![0], b[i]![1] - a[i]![1]) / e);
    expect(kineticEnergy(s, SETS[1]!)).toBeCloseTo(0.5 * 2 * v[0]! ** 2 + 0.5 * 0.5 * v[1]! ** 2, 4);
  });
  it('bleibt ohne Reibung erhalten', () => {
    for (const P of SETS) {
      const o = new Orbit(P, startState(120, -100));
      expect(energyDrift(o, 20)).toBeLessThan(1e-4);
    }
  });
  it('bleibt auch bei sehr ungleichen Massen und kurzen Stangen erhalten', () => {
    for (const P of [
      { m1: 0.1, m2: 3, l1: 0.3, l2: 0.3 },
      { m1: 0.1, m2: 3, l1: 2, l2: 0.3 },
      { m1: 3, m2: 0.1, l1: 0.3, l2: 2 },
    ]) {
      expect(energyDrift(new Orbit(P, startState(120, 120)), 30)).toBeLessThan(1e-4);
      expect(energyDrift(new Orbit(P, startState(180, 179)), 30)).toBeLessThan(1e-4);
    }
  });
  it('gleiche Massen und Längen kommen ohne Teilschritte aus', () => {
    const o = new Orbit(ONE, startState(120, 120));
    let s = startState(120, 120);
    for (let i = 0; i < 5000; i++) s = step(s, ONE, H);
    expect(o.at(10)[1]).toBeCloseTo(s[1], 9);
  });
  it('sinkt mit Reibung', () => {
    const o = new Orbit(ONE, startState(120, 120), { gamma: 0.3 });
    const e = [0, 5, 10, 25].map((t) => energy(o.at(t), ONE));
    expect(e[1]).toBeLessThan(e[0]! / 2);
    expect(e[2]).toBeLessThan(e[1]!);
    expect(e[3]).toBeLessThan(0.1);
  });
  it('das Euler-Verfahren erfindet Energie', () => {
    const o = new Orbit(ONE, startState(90, 90), { method: 'euler' });
    expect(energy(o.at(20), ONE)).toBeGreaterThan(1.2 * energy(o.at(0), ONE));
  });
  it('angezeigte Teile ergeben die angezeigte Summe', () => {
    for (let i = 0; i < 400; i++) {
      const s: State = [Math.sin(i) * 3, Math.cos(3 * i) * 3, Math.sin(7 * i) * 6, Math.cos(i * i) * 6];
      const p = energyParts(s, SETS[i % 3]!);
      expect(Math.round((p.kin + p.pot) * 100)).toBe(Math.round(p.total * 100));
    }
  });
  it('Schwellen für den Überschlag', () => {
    expect(flipEnergyLower(ONE)).toBeCloseTo(19.62, 10);
    expect(flipEnergyUpper(ONE)).toBeCloseTo(39.24, 10);
  });
  it('unter der Schwelle gibt es keinen Überschlag', () => {
    const o = new Orbit(ONE, startState(60, 60));
    expect(energy(o.at(0), ONE)).toBeLessThan(flipEnergyLower(ONE));
    expect(o.flipsUntil(60)).toEqual({ lower: 0, upper: 0 });
    expect(flipTime(ONE, 60, 60)).toBeNull();
  });
});

describe('kleine Schwingungen', () => {
  it('gleiche Massen und Längen: ω² = (g/L)·(2 ∓ √2)', () => {
    for (const L of [0.5, 1, 2]) {
      const [s, f] = eigenModes({ m1: 1, m2: 1, l1: L, l2: L });
      expect(s.omega2).toBeCloseTo((G / L) * (2 - Math.SQRT2), 10);
      expect(f.omega2).toBeCloseTo((G / L) * (2 + Math.SQRT2), 10);
      expect(s.ratio).toBeCloseTo(Math.SQRT2, 10);
      expect(f.ratio).toBeCloseTo(-Math.SQRT2, 10);
    }
  });
  it('Lehrbuchwerte für L = 1 m', () => {
    const [s, f] = eigenModes(ONE);
    expect(s.f).toBeCloseTo(0.3815, 3);
    expect(f.f).toBeCloseTo(0.9211, 3);
    expect(s.period).toBeCloseTo(2.621, 3);
  });
  it('die numerische Bahn hat bei kleinen Winkeln dieselbe Periode', () => {
    for (const P of SETS) {
      const [s] = eigenModes(P);
      const o = new Orbit(P, startState(0.5, 0.5 * s.ratio));
      const end = o.at(s.period);
      expect(end[0] / DEG).toBeCloseTo(0.5, 3);
      expect(end[1] / DEG).toBeCloseTo(0.5 * s.ratio, 3);
    }
  });
  it('Überlagerung: Start stimmt, und die volle Rechnung folgt bei kleinen Winkeln', () => {
    const sol = linearSolution(ONE, 1, 'mix');
    expect(sol.angle(0)[0]).toBeCloseTo(1, 10);
    expect(sol.angle(0)[1]).toBeCloseTo(0, 10);
    const o = new Orbit(ONE, startState(1, 0));
    for (const t of [1, 3, 7, 12]) expect(o.at(t)[1] / DEG).toBeCloseTo(sol.angle(t)[1], 1);
  });
  it('reine Eigenschwingungen haben nur einen Anteil', () => {
    expect(linearSolution(ONE, 3, 'gleich').coeff).toEqual([3, 0]);
    expect(linearSolution(ONE, 3, 'gegen').coeff).toEqual([0, 3]);
  });
});

describe('Grenzfall einfaches Pendel', () => {
  it('sehr kleine zweite Masse: die obere Stange schwingt wie ein einfaches Pendel', () => {
    const o = new Orbit({ m1: 1, m2: 1e-6, l1: 1, l2: 0.3 }, startState(40, 0));
    const ref = simpleOrbit(1, 40);
    for (const t of [0.5, 2, 5, 9]) expect(o.at(t)[0]).toBeCloseTo(ref(t), 3);
  });
  it('Periodendauer für kleine Winkel', () => {
    expect(simplePeriod(1)).toBeCloseTo(2.006, 3);
    const ref = simpleOrbit(1, 1);
    expect(ref(simplePeriod(1)) / DEG).toBeCloseTo(1, 3);
  });
});

describe('Empfindlichkeit', () => {
  const pair = (deg: number, delta: number) => differences(new Orbit(ONE, startState(deg, deg)), new Orbit(ONE, startState(deg, deg + delta)));
  it('gleicher Start ergibt gleiche Bahn', () => {
    expect(Math.max(...pair(120, 0).map((p) => p.d))).toBe(0);
  });
  it('bei weitem Start wächst der Unterschied exponentiell und sättigt', () => {
    const fit = growthFit(pair(120, 0.001));
    expect(fit.lambda).toBeGreaterThan(0.8);
    expect(fit.lambda).toBeLessThan(2);
    expect(fit.doubling!).toBeCloseTo(Math.LN2 / fit.lambda!, 10);
    expect(fit.saturatedAt!).toBeGreaterThan(5);
    expect(fit.level!).toBeGreaterThan(90);
  });
  it('bei kleinen Winkeln wird kein Exponent behauptet', () => {
    const points = pair(12, 0.001);
    expect(growthFit(points).lambda).toBeNull();
    expect(Math.max(...points.map((p) => p.d))).toBeLessThan(0.01);
  });
  it('findet die Steigung einer reinen Exponentialfunktion', () => {
    const points = Array.from({ length: 800 }, (_, i) => ({ t: i * 0.02, d: Math.min(100, 0.001 * Math.exp(1.3 * i * 0.02)) }));
    expect(growthFit(points).lambda!).toBeCloseTo(1.3, 6);
  });
  it('zehnmal genauer bringt nur eine feste Zeit', () => {
    expect(predictTime(1.2, 0.001, 10) - predictTime(1.2, 0.01, 10)).toBeCloseTo(gainTime(1.2, 10), 10);
    expect(gainTime(1.2, 10)).toBeCloseTo(1.9188, 4);
  });
  it('auch die halbe Schrittweite führt später zu einer anderen Bahn', () => {
    const t = horizon(new Orbit(ONE, startState(120, 120)), new Orbit(ONE, startState(120, 120), { h: H / 2 }), 10);
    expect(t).toBeGreaterThan(8);
    expect(t).toBeLessThan(40);
  });
  it('Abstand: Winkel werden auf eine halbe Drehung gebracht', () => {
    expect(distance([Math.PI - 0.01, 0, 0, 0], [-Math.PI + 0.01, 0, 0, 0], ONE)).toBeCloseTo(0.02 / DEG, 8);
    expect(wrap(3 * Math.PI)).toBeCloseTo(Math.PI, 10);
    expect(turns(0)).toBe(0);
    expect(turns(Math.PI + 0.1)).toBe(1);
    expect(turns(-Math.PI - 0.1)).toBe(-1);
  });
});

describe('Karte der Startwinkel', () => {
  it('ist punktsymmetrisch und nach der Rechnung vollständig', () => {
    const map = new FlipMap(ONE, 21);
    map.work(() => true);
    expect(map.done).toBe(true);
    for (let j = 0; j < 21; j++) {
      for (let i = 0; i < 21; i++) {
        expect(map.value(i, j)).toBe(map.value(20 - i, 20 - j));
        expect(Number.isNaN(map.value(i, j))).toBe(false);
      }
    }
    expect(map.value(10, 10)).toBe(-1);
    expect(map.angle(0)).toBe(-180);
    expect(map.angle(10)).toBe(0);
  });
  it('lässt sich stückweise berechnen', () => {
    const map = new FlipMap(ONE, 33);
    map.work(() => false);
    expect(map.done).toBe(false);
    expect(map.progress).toBeGreaterThan(0);
    expect(Number.isNaN(map.value(16, 16))).toBe(false);
  });
});

describe('logistische Abbildung', () => {
  it('rechnet wie angegeben', () => {
    expect(logistic(3.5, 0.3)).toBeCloseTo(0.735, 12);
    expect(logisticSeries(3.5, 0.3, 2)[2]).toBeCloseTo(0.6817, 4);
  });
  it('Lyapunov-Exponent bei r = 4 ist ln 2', () => {
    expect(logisticLyapunov(4)).toBeCloseTo(Math.LN2, 2);
  });
  it('Vorzeichen des Exponenten unterscheidet Ordnung und Chaos', () => {
    expect(logisticLyapunov(3.2)).toBeLessThan(0);
    expect(logisticLyapunov(3.7)).toBeGreaterThan(0.3);
  });
  it('Perioden 1, 2, 4 und Chaos', () => {
    expect(logisticPeriod(2.8)).toBe(1);
    expect(logisticPeriod(3.2)).toBe(2);
    expect(logisticPeriod(3.5)).toBe(4);
    expect(logisticPeriod(3.7)).toBeNull();
    expect(logisticPeriod(4)).toBeNull();
  });
  it('das Bifurkationsdiagramm bleibt auch am Rand r = 4 verteilt', () => {
    const cols = bifurcation(2.5, 4, 4);
    expect(cols).toHaveLength(4);
    expect(new Set(cols[3]!.xs.map((x) => x.toFixed(2))).size).toBeGreaterThan(20);
  });
});

describe('Aufgaben', () => {
  it('999 Aufgaben: lösbar, eindeutig, zweisprachig, wiederholbar', () => {
    for (let n = 1; n <= 999; n++) {
      const task = makeTask(n);
      expect(task.kind).toBe((n - 1) % TASK_COUNT);
      expect(makeTask(n)).toEqual(task);
      for (const lang of ['de', 'en'] as const) {
        expect(task.question[lang].length).toBeGreaterThan(10);
        expect(task.solution[lang]).not.toContain('NaN');
      }
      if (task.options) {
        expect(new Set(task.options.map((o) => o.de)).size).toBe(task.options.length);
        expect(checkTask(task, String(task.answer + 1))).toBe('ok');
        expect(checkTask(task, String(((task.answer + 1) % task.options.length) + 1))).toBe('wrong');
      } else {
        expect(Number.isFinite(task.answer)).toBe(true);
        expect(checkTask(task, String(task.answer).replace('.', ','))).toBe('ok');
        expect(checkTask(task, String(task.answer * 1.2 + 1))).toBe('wrong');
      }
    }
  });
  it('beide Niveaus kommen vor', () => {
    expect(makeTask(1).level).toBe('basic');
    expect(makeTask(7).level).toBe('advanced');
  });
  it('Zahlenwerte gegen Handrechnung', () => {
    for (let n = 9; n <= 999; n += TASK_COUNT) {
      const task = makeTask(n);
      const f = task.figure!;
      expect(f.type).toBe('growth');
      if (f.type === 'growth') expect(task.answer).toBeCloseTo(toSig(Math.log(f.d2 / f.d1) / (f.t2 - f.t1)), 2);
    }
  });
  it('kaputte Eingaben und Nummern', () => {
    for (const bad of ['', 'abc', '1e5', '∞', '--2', '1,2,3']) expect(parseNumber(bad)).toBeNull();
    expect(parseNumber(' −1,5 ')).toBe(-1.5);
    expect(checkTask(makeTask(2), '9')).toBe('invalid');
    expect(checkTask(makeTask(1), 'x')).toBe('invalid');
    expect(taskNumber('-3')).toBe(1);
    expect(taskNumber('1e9')).toBe(999);
    expect(taskNumber('Unsinn')).toBe(1);
  });
});

describe('Beispiele und Texte', () => {
  it('mindestens zwölf Beispiele mit gültigen Werten innerhalb der Grenzen', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const preset of PRESETS) {
      for (const [key, value] of Object.entries(preset.values as Record<string, unknown>)) {
        const def = sim.params.find((d) => d.key === key);
        expect(def, `${preset.id}: ${key}`).toBeDefined();
        if (def!.type === 'number') {
          expect(value as number).toBeGreaterThanOrEqual(def!.min);
          expect(value as number).toBeLessThanOrEqual(def!.max);
        } else if (def!.type === 'choice') {
          expect(def!.options.map((o) => o.value)).toContain(value);
        }
      }
    }
  });
  it('keine Parameter mit Unterstrich', () => {
    for (const def of sim.params) expect(def.key.startsWith('_')).toBe(false);
  });
  it('beide Sprachen haben dieselben Schlüssel und Platzhalter', () => {
    const slots = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    const de = STRINGS.de as Record<string, string>;
    const en = STRINGS.en as Record<string, string>;
    expect(Object.keys(en).sort()).toEqual(Object.keys(de).sort());
    for (const key of Object.keys(de)) expect(slots(en[key]!), key).toEqual(slots(de[key]!));
  });
});
