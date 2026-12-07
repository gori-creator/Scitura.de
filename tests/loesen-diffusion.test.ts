import { describe, expect, it } from 'vitest';
import {
  checkTask,
  detachProbability,
  dissolve,
  KIND_DYE,
  KIND_SOLUTE,
  makeDiffusion,
  makeDissolve,
  makeTask,
  saturationTemperature,
  solubility,
  SOLUTES,
  SOLUTE_COUNT,
  TASK_KINDS,
  type Mixer,
} from '../src/simulations/chemie/loesen-diffusion/model';

/** Zeit (Modell, s), bis die Bedingung erfüllt ist; Mittel über drei Zufallsfolgen. */
function timeUntil(make: (seed: number) => Mixer, done: (m: Mixer) => boolean, tMax = 150): number {
  let sum = 0;
  for (const seed of [7, 8, 9]) {
    const m = make(seed);
    while (!done(m) && m.time < tMax) m.step(1 / 30);
    sum += m.time;
  }
  return sum / 3;
}

describe('Löslichkeit', () => {
  it('Tabellenwerte bei 20 °C', () => {
    expect(solubility('kochsalz', 20)).toBeCloseTo(35.9, 5);
    expect(solubility('zucker', 20)).toBeCloseTo(204, 5);
    expect(solubility('kno3', 20)).toBeCloseTo(31.6, 5);
    expect(solubility('kno3', 60)).toBeCloseTo(110, 5);
  });
  it('linear zwischen den Stützstellen, Rand begrenzt', () => {
    expect(solubility('kno3', 25)).toBeCloseTo((31.6 + 45.8) / 2, 5);
    expect(solubility('kochsalz', -10)).toBeCloseTo(35.7, 5);
    expect(solubility('kochsalz', 120)).toBeCloseTo(39.2, 5);
  });
  it('steigt mit T außer bei Calciumhydroxid', () => {
    for (const s of SOLUTES) {
      const up = s.table.every((v, i) => i === 0 || v >= s.table[i - 1]!);
      expect(up).toBe(s.id !== 'caoh2');
    }
  });
  it('Sättigungstemperatur ist die Umkehrung', () => {
    for (const T of [5, 20, 47, 80]) expect(saturationTemperature('kno3', solubility('kno3', T))!).toBeCloseTo(T, 6);
    expect(saturationTemperature('kno3', 300)).toBeNull();
  });
  it('Bodensatz, Masse und Massenanteil', () => {
    const s = dissolve('kochsalz', 20, 50);
    expect(s.dissolved).toBeCloseTo(35.9, 5);
    expect(s.residue).toBeCloseTo(14.1, 5);
    expect(s.saturated).toBe(true);
    expect(s.solutionMass).toBeCloseTo(135.9, 5);
    expect(s.totalMass).toBe(150);
    expect(s.w * 100).toBeCloseTo(26.42, 1);
    const u = dissolve('zucker', 20, 50);
    expect(u.saturated).toBe(false);
    expect(u.residue).toBe(0);
  });
  it('Masse bleibt erhalten (gelöst + Bodensatz = zugegeben)', () => {
    for (const s of SOLUTES)
      for (const T of [0, 33, 100])
        for (const m of [0, 1, 40, 300]) {
          const r = dissolve(s.id, T, m);
          expect(r.dissolved + r.residue).toBeCloseTo(m, 9);
          expect(r.totalMass).toBeCloseTo(100 + m, 9);
        }
  });
});

describe('Teilchenmodell: Lösen', () => {
  const half = (m: Mixer) => m.freeFraction(KIND_SOLUTE) >= 0.5;
  it('gleich viele Zuckerteilchen bei Stück und Pulver', () => {
    for (const g of ['stueck', 'pulver'] as const) expect(makeDissolve(g, 20).bodies.filter((b) => b.kind === KIND_SOLUTE)).toHaveLength(SOLUTE_COUNT);
  });
  it('keine Überlappung am Start', () => {
    const m = makeDissolve('stueck', 20);
    for (let i = 0; i < m.bodies.length; i++)
      for (let j = i + 1; j < m.bodies.length; j++) {
        const a = m.bodies[i]!;
        const b = m.bodies[j]!;
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(a.r + b.r - 0.5);
      }
  });
  it('Ablösewahrscheinlichkeit steigt mit der Temperatur', () => {
    expect(detachProbability(80) / detachProbability(20)).toBeGreaterThan(2);
    expect(detachProbability(0)).toBeLessThan(detachProbability(20));
  });
  it('warm, Pulver und Rühren lösen schneller', () => {
    const base = timeUntil((s) => makeDissolve('stueck', 20, s), half);
    const warm = timeUntil((s) => makeDissolve('stueck', 80, s), half);
    const powder = timeUntil((s) => makeDissolve('pulver', 20, s), half);
    const stir = timeUntil((s) => {
      const m = makeDissolve('stueck', 20, s);
      m.stir = 1;
      return m;
    }, half);
    expect(warm).toBeLessThan(base * 0.8);
    expect(powder).toBeLessThan(base * 0.8);
    expect(stir).toBeLessThan(base);
  }, 60000);
  it('Thermostat hält die Temperatur', () => {
    const m = makeDissolve('stueck', 20);
    for (let k = 0; k < 150; k++) m.step(1 / 30);
    const free = m.bodies.filter((b) => !b.fixed);
    const v2 = free.reduce((s, b) => s + b.vx * b.vx + b.vy * b.vy, 0) / free.length;
    expect(Math.sqrt(v2 / 2) / m.sigma()).toBeGreaterThan(0.9);
    expect(Math.sqrt(v2 / 2) / m.sigma()).toBeLessThan(1.1);
  });
});

describe('Teilchenmodell: Diffusion', () => {
  const reach = (f: number) => (m: Mixer) => {
    if (m.barrier !== null && m.time >= 0) m.barrier = null;
    return m.fractionRight(KIND_DYE) >= f;
  };
  it('Trennwand hält dicht', () => {
    const m = makeDiffusion('gas', 20);
    for (let k = 0; k < 300; k++) m.step(1 / 30);
    expect(m.fractionRight(KIND_DYE)).toBe(0);
  });
  it('Vakuum schneller als Luft schneller als Wasser', () => {
    const vac = timeUntil((s) => makeDiffusion('vakuum', 20, s), reach(0.3));
    const air = timeUntil((s) => makeDiffusion('gas', 20, s), reach(0.3));
    const water = timeUntil((s) => makeDiffusion('fluessig', 20, s), reach(0.3), 200);
    expect(vac).toBeLessThan(air);
    expect(air).toBeLessThan(water);
  }, 60000);
  it('am Ende etwa gleich verteilt', () => {
    const m = makeDiffusion('vakuum', 20);
    m.barrier = null;
    let sum = 0;
    let n = 0;
    for (let k = 0; k < 900; k++) {
      m.step(1 / 30);
      if (k > 300) {
        sum += m.fractionRight(KIND_DYE);
        n++;
      }
    }
    expect(sum / n).toBeGreaterThan(0.4);
    expect(sum / n).toBeLessThan(0.6);
  });
});

describe('Aufgaben', () => {
  it('alle Arten, beide Niveaus gleich oft', () => {
    const tasks = TASK_KINDS.map((_, i) => makeTask(i + 1));
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(TASK_KINDS.length);
    expect(tasks.filter((t) => t.level === 1)).toHaveLength(6);
  });
  it('Antwort wird als richtig erkannt, auch mit Komma und Einheit', () => {
    for (let n = 1; n <= 60; n++) {
      const t = makeTask(n);
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      expect(checkTask(t, `${t.answer} ${t.unit}`)).toBe(true);
      expect(checkTask(t, String(t.answer + t.tol + 3))).toBe(false);
      expect(t.text.de.length).toBeGreaterThan(20);
      expect(t.text.en.length).toBeGreaterThan(20);
      if (t.choices) expect(t.answer).toBeLessThanOrEqual(t.choices.length);
    }
  });
  it('Kristallisation: 110 − 31,6 = 78,4 g', () => {
    for (let n = 1; n <= 200; n++) {
      const t = makeTask(n);
      if (t.kind === 'crystal' && t.text.de.includes('60 °C') && t.text.de.includes('auf 20 °C')) {
        expect(t.answer).toBeCloseTo(78.4, 5);
        return;
      }
    }
  });
  it('keine Antwort → null', () => {
    expect(checkTask(makeTask(1), 'abc')).toBeNull();
    expect(checkTask(makeTask(1), '')).toBeNull();
  });
});
