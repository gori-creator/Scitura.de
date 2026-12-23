/** Drehimpuls und Trägheitsmoment: Rechenmodell gegen unabhängig berechnete Werte, Aufgaben, Links und Zeichnen. */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  accelerate,
  balance,
  bodyInertia,
  BODY_IDS,
  BODY_K,
  carouselJump,
  chairInertia,
  discCollision,
  doorInertia,
  energySplit,
  flyby,
  G,
  holdForce,
  leverArm,
  MU_SUN,
  AU,
  omegaIfEnergyKept,
  omegaOf,
  orbit,
  orbitAt,
  pirouette,
  precession,
  rad,
  rodInertia,
  rodSystem,
  roll,
  rollAt,
  rollTime,
  ROLLERS,
  ROLL_K,
  solveKepler,
  steiner,
  TAU,
  torque,
  YEAR,
  type BodyId,
} from '../src/simulations/physik/drehimpuls/model';
import { checkTask, makeTask, show, TASK_COUNT } from '../src/simulations/physik/drehimpuls/tasks';
import { CONCEPTS_ADVANCED, CONCEPTS_BASIC } from '../src/simulations/physik/drehimpuls/concepts';
import { PRESETS } from '../src/simulations/physik/drehimpuls/presets';
import { STRINGS } from '../src/simulations/physik/drehimpuls/strings';
import { IMAGES } from '../src/simulations/physik/drehimpuls/tiles';
import { fixed, num, q, type View } from '../src/simulations/physik/drehimpuls/common';
import { niceCeil } from '../src/simulations/physik/drehimpuls/graph';
import { compareRows, compareValues, drawCompare, sameNumbers, type CompareState } from '../src/simulations/physik/drehimpuls/scene-compare';
import { bodyShown, drawInertia, inertiaMessage, inertiaRows, momentValues, rodShown, type InertiaState } from '../src/simulations/physik/drehimpuls/scene-inertia';
import { drawSpin, spinMessage, spinRadius, spinRows, spinValues, type SpinState } from '../src/simulations/physik/drehimpuls/scene-spin';
import { drawHit, hitEnergy, hitMessage, hitMomentum, instant, type HitState } from '../src/simulations/physik/drehimpuls/scene-hit';
import { drawRoll, ranking, rollEnergy, rollMessage, rollRows, sliding, type RollViewState } from '../src/simulations/physik/drehimpuls/scene-roll';
import { drawTop, gyroValues, topMessage, topRows, type TopState } from '../src/simulations/physik/drehimpuls/scene-top';
import { drawQuiz, showSolution } from '../src/simulations/physik/drehimpuls/scene-quiz';
import sim from '../src/simulations/physik/drehimpuls';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';

const near = (a: number, b: number, rel = 1e-9) => expect(Math.abs(a - b)).toBeLessThanOrEqual(Math.abs(b) * rel + 1e-12);

/**
 * J = ∫ r² dm numerisch. Körper mit Radius R (bzw. halber Länge R) und Masse 1; die Achse
 * ist die z-Achse bzw. steht beim Stab quer zur Stange. Mittelpunktsregel über ein Raster.
 */
function numericInertia(id: BodyId, R: number): number {
  const n = 400;
  let j = 0;
  let m = 0;
  const add = (dm: number, r2: number) => {
    m += dm;
    j += dm * r2;
  };
  if (id === 'ring') for (let i = 0; i < n; i++) add(1, R * R);
  else if (id === 'stab') for (let i = 0; i < n; i++) add(1, (-R + ((i + 0.5) * 2 * R) / n) ** 2);
  else if (id === 'zylinder') {
    // Kreisscheibe: Ringe der Dicke dr mit Fläche 2πr·dr
    for (let i = 0; i < n; i++) {
      const r = ((i + 0.5) * R) / n;
      add(r, r * r);
    }
  } else if (id === 'kugel') {
    // Kugel aus Scheiben senkrecht zur Achse: J der Scheibe = ½ · m · a², m ∝ a²
    for (let i = 0; i < n; i++) {
      const z = -R + ((i + 0.5) * 2 * R) / n;
      const a2 = R * R - z * z;
      add(a2, a2 / 2);
    }
  } else {
    // Kugelschale: Zonen gleicher Höhe haben gleiche Fläche (Archimedes), Abstand² = R² − z²
    for (let i = 0; i < n; i++) {
      const z = -R + ((i + 0.5) * 2 * R) / n;
      add(1, R * R - z * z);
    }
  }
  return j / m;
}

describe('Trägheitsmoment', () => {
  it.each(BODY_IDS)('stimmt mit der Integration Σ m·r² überein (%s)', (id) => {
    for (const R of [0.1, 0.3, 1.2]) near(bodyInertia(id, 1, R), numericInertia(id, R), 2e-5);
  });
  it('kennt die Lehrbuchfaktoren 1, 1/2, 2/5, 2/3 und m·l²/12', () => {
    expect([BODY_K.ring, BODY_K.zylinder, BODY_K.kugel, BODY_K.hohlkugel]).toEqual([1, 0.5, 0.4, 2 / 3]);
    near(bodyInertia('stab', 3, 1), rodInertia(3, 2));
    near(rodInertia(1, 2), 1 / 3);
    near(doorInertia(20, 0.9), 5.4);
  });
  it('rechnet die Stange mit zwei Massen wie von Hand', () => {
    const s = rodSystem(1, 2, 0.8, 2, 0.8);
    near(s.total, 1 / 3 + 2 * 1.28);
    near(rodSystem(0, 2, 0.5, 4, 0.3).total, 0.5 + 0.36);
  });
  it('erfüllt den Satz von Steiner (Scheibe um eine Randachse: 3/2·m·R²)', () => {
    const js = bodyInertia('zylinder', 2, 0.3);
    near(steiner(js, 2, 0.3), 1.5 * 2 * 0.09);
    // Kontrolle: Stab um ein Ende hat m·l²/3
    near(steiner(rodInertia(1.5, 2), 1.5, 1), (1.5 * 4) / 3);
  });
  it('rechnet das Drehmoment mit dem Hebelarm', () => {
    near(torque(0.8, 50, 90), 40);
    near(torque(0.8, 50, 30), 20);
    expect(torque(0.8, 50, 0)).toBe(0);
    expect(Math.abs(torque(0.8, 50, 180))).toBeLessThan(1e-12);
    near(torque(0.5, 100, 60), leverArm(0.5, 60) * 100);
  });
});

describe('Geradlinig und Drehung', () => {
  it('rechnet beide Bewegungen mit derselben Formel', () => {
    const lin = accelerate(2, 4, 2);
    expect(lin).toEqual({ acc: 2, vel: 4, path: 4, momentum: 8, energy: 16, work: 16 });
    expect(accelerate(2, 4, 2)).toEqual(lin);
    // Arbeit = Energie, p = F·t
    const r = accelerate(3.5, 7.5, 1.7);
    near(r.work, r.energy);
    near(r.momentum, 7.5 * 1.7);
  });
  it('stimmt mit einer Schritt-für-Schritt-Rechnung überein', () => {
    let v = 0;
    let s = 0;
    const dt = 1e-4;
    for (let i = 0; i < 20000; i++) {
      s += v * dt + 0.5 * (4 / 3) * dt * dt;
      v += (4 / 3) * dt;
    }
    const m = accelerate(3, 4, 2);
    near(m.vel, v, 1e-9);
    near(m.path, s, 1e-9);
  });
});

describe('Drehstuhl', () => {
  it('rechnet J und ω wie von Hand', () => {
    near(chairInertia(3, 0.9), 1.5 + 4.86);
    near(chairInertia(3, 0.2), 1.74);
    const s = pirouette(3, 0.9, 0.2, omegaOf(0.5));
    near(s.w2 / TAU, (6.36 * 0.5) / 1.74);
    near(s.j1 * s.w1, s.j2 * s.w2);
    near(s.e2 / s.e1, s.j1 / s.j2);
  });
  it('Arbeit der Arme ist das Integral der Haltekraft (numerisch)', () => {
    for (const [m, r1, r2] of [
      [3, 0.9, 0.2],
      [1, 0.8, 0.3],
      [5, 0.3, 0.9],
    ] as const) {
      const s = pirouette(m, r1, r2, 4);
      const n = 20000;
      let w = 0;
      for (let i = 0; i < n; i++) {
        const r = r2 + ((i + 0.5) / n) * (r1 - r2);
        w += 2 * holdForce(m, s.L, r) * ((r1 - r2) / n);
      }
      near(w, s.work, 1e-6);
    }
  });
  it('die falsche Vorstellung E = const ergäbe weniger Drehimpuls', () => {
    const s = pirouette(3, 0.9, 0.2, omegaOf(0.5));
    const ww = omegaIfEnergyKept(s.j1, s.w1, s.j2);
    near(0.5 * s.j2 * ww * ww, s.e1);
    expect(s.j2 * ww).toBeLessThan(s.L);
    expect(ww).toBeLessThan(s.w2);
  });
});

describe('Drehstoß', () => {
  it('halbiert bei gleichen Scheiben ω und die Energie', () => {
    const c = discCollision(0.5, 20, 0.5, 0);
    near(c.w, 10);
    near(c.after, c.e1 / 2);
    near(c.heat, c.e1 / 2);
  });
  it('erhält den Drehimpuls auch gegensinnig und verliert nie Energie nach oben', () => {
    for (const [j1, w1, j2, w2] of [
      [0.2, 12, 0.5, -6],
      [1, 0, 1, 0],
      [0.4, 10, 0.4, 10],
    ] as const) {
      const c = discCollision(j1, w1, j2, w2);
      near((j1 + j2) * c.w, j1 * w1 + j2 * w2);
      expect(c.heat).toBeGreaterThanOrEqual(-1e-12);
      near(c.e1 + c.e2 - c.after, c.heat);
    }
  });
  it('rechnet das Karussell von Hand: 40 kg, 3 m/s, 150 kg, 1,5 m', () => {
    const c = carouselJump(150, 1.5, 0, 40, 3, 90);
    near(c.j1, 168.75);
    near(c.j2, 90);
    near(c.L, 180);
    near(c.w, 180 / 258.75);
    near(c.e2, 180);
    expect(c.heat).toBeGreaterThan(0);
  });
  it('wer radial auf den Rand springt, bringt keinen Drehimpuls mit', () => {
    const c = carouselJump(150, 1.5, 2, 40, 3, 0);
    near(c.L, c.j1 * 2);
    expect(c.w).toBeLessThan(2);
  });
});

/** Zeitschrittrechnung für das Rollen: Kräfte und Drehmoment statt der fertigen Formel. */
function simulateRoll(k: number, alpha: number, mu: number, length: number): { time: number; v: number } {
  const dt = 1e-5;
  const s = Math.sin(rad(alpha));
  const c = Math.cos(rad(alpha));
  let x = 0;
  let v = 0;
  let t = 0;
  while (x < length) {
    // Haftreibung, die zum Rollen nötig wäre (je Masse); sie darf μ·g·cos α nicht übersteigen
    const need = (G * s * k) / (1 + k);
    const f = k === 0 ? 0 : Math.min(need, mu * G * c);
    const a = G * s - f;
    x += v * dt + 0.5 * a * dt * dt;
    v += a * dt;
    t += dt;
  }
  return { time: t, v };
}

describe('Wettrollen', () => {
  it.each(ROLLERS)('Rollzeit wie in der Schrittrechnung (%s)', (id) => {
    for (const [alpha, mu] of [
      [15, 0.5],
      [30, 0.2],
      [40, 0.05],
    ] as const) {
      const r = roll(id, alpha, mu);
      near(rollTime(r.a), simulateRoll(ROLL_K[id], alpha, mu, 2).time, 1e-3);
    }
  });
  it('rechnet die Lehrbuchwerte bei 15°', () => {
    near(roll('kugel', 15, 0.5).a, (9.81 * Math.sin(rad(15))) / 1.4);
    expect(rollTime(roll('kugel', 15, 0.5).a)).toBeCloseTo(1.49, 2);
    expect(rollTime(roll('zylinder', 15, 0.5).a)).toBeCloseTo(1.54, 2);
    expect(rollTime(roll('ring', 15, 0.5).a)).toBeCloseTo(1.78, 2);
    near(roll('ring', 30, 1).muMin, Math.tan(rad(30)) / 2);
  });
  it('rollt genau bis zur Grenze μ = tan α · k/(1+k)', () => {
    const limit = roll('ring', 30, 1).muMin;
    expect(roll('ring', 30, limit + 1e-6).rolls).toBe(true);
    const slip = roll('ring', 30, limit - 1e-3);
    expect(slip.rolls).toBe(false);
    expect(slip.rim).toBeLessThan(slip.a);
    // an der Grenze stetig: Die Steigung von a in μ ist g·cos α
    expect(Math.abs(slip.a - roll('ring', 30, limit).a)).toBeLessThanOrEqual(1e-3 * G * Math.cos(rad(30)) + 1e-9);
  });
  it('Energie bleibt erhalten: Lageenergie = Weg + Drehung + Wärme', () => {
    for (const id of ROLLERS)
      for (const t of [0.2, 0.8, 1.5, 3])
        for (const mu of [0.1, 0.6]) {
          const e = energySplit(id, 1.4, 30, mu, t);
          near(e.trans + e.rot + e.heat, e.pot, 1e-9);
          expect(e.heat).toBeGreaterThanOrEqual(0);
          if (roll(id, 30, mu).rolls || id === 'kiste') expect(e.heat).toBeLessThan(1e-9);
        }
  });
  it('endet am Ziel und bleibt dort', () => {
    const r = roll('kugel', 15, 0.5);
    const end = rollAt(r, 10);
    expect(end.s).toBeCloseTo(2, 9);
    expect(end.done).toBe(true);
    near(end.v, Math.sqrt(2 * r.a * 2));
  });
  it('die Beschleunigung hängt nicht von Masse und Radius ab', () => {
    for (const m of [0.2, 3]) near(energySplit('kugel', m, 20, 0.5, 1).trans / m, energySplit('kugel', 1, 20, 0.5, 1).trans);
  });
});

describe('Kreisel, Komet, Vorbeiflug', () => {
  it('rechnet die Präzession der Felge von Hand', () => {
    const p = precession(2, 0.3, 0.15, 5);
    near(p.j, 0.18);
    near(p.L, 0.18 * TAU * 5);
    near(p.M, 2 * 9.81 * 0.15);
    expect(p.omega!).toBeCloseTo(0.52, 3);
    expect(p.valid).toBe(true);
    expect(precession(2, 0.3, 0.15, 0).omega).toBeNull();
    expect(precession(5, 0.2, 0.3, 0.5).valid).toBe(false);
  });
  it('Perihel und Aphel: r·v gleich, vis-viva und Kepler 3', () => {
    const o = orbit(2, 0.6);
    near(o.rp * o.vp, o.ra * o.va);
    expect(o.vp / 1000).toBeCloseTo(42.1, 1);
    expect(o.va / 1000).toBeCloseTo(10.5, 1);
    near(o.years, (TAU * Math.sqrt((2 * AU) ** 3 / MU_SUN)) / YEAR);
    expect(orbit(1, 0).years).toBeCloseTo(1, 3);
    expect(orbit(1, 0).vp / 1000).toBeCloseTo(29.8, 1);
  });
  it('hält r·v·sin θ überall auf der Bahn konstant (zweites Keplersches Gesetz)', () => {
    for (const e of [0, 0.3, 0.8, 0.9]) {
      const h = orbit(1.7, e).h;
      for (let i = 0; i < 40; i++) {
        const p = orbitAt(1.7, e, i / 40);
        near(p.r * AU * p.v * p.sin, h, 1e-6);
        // Lösung der Kepler-Gleichung
        const E = solveKepler((TAU * i) / 40, e);
        near(E - e * Math.sin(E), (TAU * i) / 40, 1e-9);
      }
    }
  });
  it('überstreicht in gleichen Zeiten gleiche Flächen', () => {
    const area = (from: number) => {
      let a = 0;
      let prev = orbitAt(2, 0.6, from);
      for (let i = 1; i <= 400; i++) {
        const p = orbitAt(2, 0.6, from + (i / 400) * 0.08);
        a += 0.5 * Math.abs(prev.x * p.y - prev.y * p.x);
        prev = p;
      }
      return a;
    };
    near(area(-0.04), area(0.46), 1e-4);
    near(area(0.2), area(0.46), 1e-4);
  });
  it('gerade Bahn: L = m·v·b an jeder Stelle', () => {
    for (let x = -4; x <= 4; x += 0.5) {
      const f = flyby(2, 3, 1.5, x);
      near(f.L, 9);
      near(f.r * f.sin, 1.5);
    }
    expect(flyby(2, 3, 0, 0).L).toBe(0);
  });
});

/* ---------------- Angezeigte Zahlen ---------------- */

const tv = { lang: 'de' as const, fmt: new Formatter('de'), tr: (k: string, v: Record<string, string | number> = {}) => fill(STRINGS.de[k as keyof typeof STRINGS.de] ?? `??${k}`, v) };
const parse = (s: string) => Number(s.replace('−', '-').replace(/\u00A0.*$/, '').replace(/\./g, '').replace(',', '.'));
const val = (rows: { label: string; value: string }[], label: string) => parse(rows.find((r) => r.label === label)!.value);

const compare: CompareState = { mass: 2, force: 4, j: 2, torque: 4, t: 2, hidden: false };
const inertia: InertiaState = { topic: 'stange', rodMass: 1, ma: 2, ra: 0.8, mb: 2, rb: 0.8, md: 2, body: 'zylinder', mass: 2, radius: 0.3, d: 0.3, force: 50, r: 0.8, beta: 90, doorMass: 20, angle: 0.5, hidden: false };
const spin: SpinState = { mass: 3, r1: 0.9, r2: 0.2, part: 1, n1: 0.5, graph: 'omega', wrong: false, angle: 0, hidden: false };
const hit: HitState = { topic: 'scheiben', m1: 4, r1: 0.3, n1: 3, m2: 2, r2: 0.3, n2: -3, mk: 150, rk: 1.5, nk: 0, mp: 40, vp: 3, beta: 90, progress: 1, angle: 0, hidden: false };
const rolling: RollViewState = { alpha: 15, mass: 1, radius: 0.05, mu: 0.5, body: 'kugel', second: false, t: 1.2, hidden: false };
const top: TopState = { topic: 'felge', wm: 2, wr: 0.3, wd: 0.15, wn: 5, psi: 0.5, pa: 2, pe: 0.6, phase: 0.1, vm: 2, vv: 3, vb: 1.5, vx: -2, hidden: false };

describe('angezeigte Zahlen gehen auf', () => {
  it('Drehstuhl: E₁ + Arbeit = E₂ mit den gerundeten Zahlen', () => {
    for (let m = 0; m <= 5; m += 0.5)
      for (const r1 of [0.2, 0.55, 0.9])
        for (const r2 of [0.1, 0.4, 0.9])
          for (const n1 of [0.2, 0.7, 1.5]) {
            const rows = spinRows(tv, { ...spin, mass: m, r1, r2, n1 });
            const e1 = val(rows, STRINGS.de.rowE1);
            const w = val(rows, STRINGS.de.rowWorkArms);
            const e2 = val(rows, STRINGS.de.rowE2);
            expect(e1 + w).toBeCloseTo(e2, 6);
          }
  });
  it('Drehstoß: E vorher = E jetzt + Wärme und L₁ + L₂ = L', () => {
    for (let p = 0; p <= 100; p += 5)
      for (const n2 of [-5, -2.5, 0, 1, 5])
        for (const n1 of [-3, 0.5, 4]) {
          const s = { ...hit, progress: p / 100, n1, n2 };
          const e = hitEnergy(s);
          expect(e.now + e.heat).toBeCloseTo(e.before, 6);
          expect(e.heat).toBeGreaterThanOrEqual(-1e-9);
          const L = hitMomentum(s);
          // Jeder Wert ist für sich gerundet, die Summe weicht höchstens in der letzten Stelle ab
          const i = instant(s);
          const half = 0.5 * 10 ** -L.decimals + 1e-9;
          expect(Math.abs(L.a - i.L1)).toBeLessThanOrEqual(half);
          expect(Math.abs(L.b - i.L2)).toBeLessThanOrEqual(half);
          expect(Math.abs(L.a + L.b - L.total)).toBeLessThanOrEqual(2 * half);
        }
    const twins = hitMomentum({ ...hit, m1: 4, r1: 0.3, m2: 4, r2: 0.3, n1: 3, n2: 0, progress: 1 });
    expect(twins.a).toBe(twins.b);
    for (const beta of [0, 30, 90])
      for (const nk of [-1, 0, 0.5]) {
        const e = hitEnergy({ ...hit, topic: 'karussell', beta, nk });
        expect(e.now + e.heat).toBeCloseTo(e.before, 6);
      }
  });
  it('Scheiben: L bleibt während des Angleichens gleich', () => {
    const c = instant({ ...hit, progress: 0 });
    for (const p of [0.5, 0.6, 0.75, 0.9, 1]) {
      const i = instant({ ...hit, progress: p });
      near(i.L1 + i.L2, c.L1 + c.L2, 1e-9);
    }
    expect(instant({ ...hit, progress: 1 }).w1).toBeCloseTo(instant({ ...hit, progress: 1 }).w2, 9);
  });
  it('Rollen: Lageenergie = Weg + Drehung + Wärme', () => {
    for (const body of ROLLERS)
      for (let t = 0; t <= 3; t += 0.1)
        for (const mu of [0.05, 0.3, 1])
          for (const alpha of [5, 25, 45]) {
            const e = rollEnergy({ ...rolling, body, t, mu, alpha, mass: 2.6 });
            expect(e.trans + e.rot + e.heat).toBeCloseTo(e.pot, 6);
          }
  });
  it('Stange und Steiner: Summe aus den angezeigten Posten', () => {
    for (let ra = 0; ra <= 1; ra += 0.05)
      for (let ma = 0.5; ma <= 5; ma += 0.5) {
        const s = rodShown({ ...inertia, ra, ma });
        expect(s.rod + s.a + s.b).toBeCloseTo(s.total, 6);
      }
    for (const body of BODY_IDS)
      for (const d of [0, 0.05, 0.4, 1])
        for (const mass of [0.5, 3.5, 10]) {
          const b = bodyShown({ ...inertia, body, d, mass });
          expect(b.js + b.shift).toBeCloseTo(b.j, 6);
        }
  });
  it('balance() legt die Differenz in den mittleren Posten', () => {
    const b = balance(31.4159, 114.6);
    expect(b.start + b.change).toBeCloseTo(b.end, 9);
    expect(balance(31.386, 114.72)).toMatchObject({ start: 31.4, change: 83.3, end: 114.7 });
    expect(balance(0, 0)).toMatchObject({ change: 0 });
  });
});

describe('Meldungen und Tabellen', () => {
  it('passt Vergleich, Stange und Rollen an die Einstellung an', () => {
    expect(sameNumbers(compare)).toBe(true);
    expect(sameNumbers({ ...compare, j: 5 })).toBe(false);
    expect(compareValues(compare).lin.path).toBe(4);
    expect(compareRows(tv, compare)).toHaveLength(8);
    expect(inertiaMessage(tv, { ...inertia, ra: 0.2, rb: 0.2 }).text).toBe(STRINGS.de.rodNear);
    expect(inertiaMessage(tv, inertia).text).toBe(STRINGS.de.rodFar);
    expect(inertiaMessage(tv, { ...inertia, topic: 'moment', beta: 0 }).tone).toBe('no');
    expect(momentValues({ ...inertia, beta: 30 }).m).toBeCloseTo(20, 9);
    expect(sliding(rolling)).toEqual([]);
    expect(sliding({ ...rolling, alpha: 30, mu: 0.2 })).toEqual(['hohlkugel', 'ring']);
    expect(ranking(rolling).map((x) => x.id)).toEqual(['kiste', 'kugel', 'zylinder', 'hohlkugel', 'ring']);
    expect(rollMessage(tv, { ...rolling, second: true }).text).toBe(STRINGS.de.rollSecond);
    expect(rollRows(tv, rolling)).toHaveLength(6);
  });
  it('zeigt bei der falschen Vorstellung Tabelle und Text dazu', () => {
    const wrong = { ...spin, wrong: true };
    expect(spinRows(tv, wrong).some((r) => r.label === STRINGS.de.rowLwrong)).toBe(true);
    expect(spinRows(tv, spin).some((r) => r.label === STRINGS.de.rowLwrong)).toBe(false);
    expect(spinMessage(tv, wrong).tone).toBe('no');
    expect(spinMessage(tv, { ...spin, part: 0 }).text).toBe(STRINGS.de.spinStart);
    expect(spinMessage(tv, { ...spin, r2: 0.9, r1: 0.2 }).text).toBe(STRINGS.de.spinOut);
    expect(spinRadius({ ...spin, part: 0.5 })).toBeCloseTo(0.55, 9);
    expect(spinValues({ ...spin, part: 0 }).work).toBeCloseTo(0, 9);
  });
  it('sagt beim Stoß, Kreisel und Vorbeiflug das Passende', () => {
    expect(hitMessage(tv, { ...hit, progress: 0.2 }).text).toBe(STRINGS.de.hitBefore_scheiben);
    expect(hitMessage(tv, { ...hit, progress: 0.7 }).text).toBe(STRINGS.de.hitDuring);
    expect(hitMessage(tv, hit).text).toBe(STRINGS.de.hitAfter_scheiben);
    expect(topMessage(tv, { ...top, wn: 0 }).text).toBe(STRINGS.de.gyroStill);
    expect(topMessage(tv, { ...top, topic: 'vorbei', vb: 0 }).text).toBe(STRINGS.de.flyZero);
    expect(gyroValues({ ...top, wn: 0 }).omega).toBeNull();
    const rows = topRows(tv, { ...top, topic: 'planet' });
    expect(rows.find((r) => r.label === STRINGS.de.rowProdP)!.value).toBe(rows.find((r) => r.label === STRINGS.de.rowProdA)!.value);
  });
  it('verdeckt mit hidden alle Ergebnisse', () => {
    const open = [
      compareRows(tv, { ...compare, hidden: true }).filter((r) => !['m  |  J', 'F  |  M'].includes(r.label)),
      spinRows(tv, { ...spin, hidden: true }).filter((r) => r.label !== STRINGS.de.rowN1),
      rollRows(tv, { ...rolling, hidden: true }),
      topRows(tv, { ...top, hidden: true }),
      topRows(tv, { ...top, topic: 'planet', hidden: true }),
    ];
    for (const rows of open) for (const r of rows) expect(r.value.startsWith('?'), `${r.label}: ${r.value}`).toBe(true);
    expect(inertiaRows(tv, { ...inertia, hidden: true }).filter((r) => r.value.startsWith('?')).length).toBeGreaterThan(3);
    expect(hitMessage(tv, { ...hit, hidden: true }).text).toBe(STRINGS.de.hiddenHint);
  });
});

/* ---------------- Üben ---------------- */

describe('Aufgaben', () => {
  it('erzeugt für 1 … 999 lösbare Aufgaben mit eindeutigen Antworten', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe((n - 1) % TASK_COUNT);
      expect(IMAGES[t.photo], `${n}`).toBeTruthy();
      for (const e of t.extra) expect(IMAGES[e]).toBeTruthy();
      for (const l of ['de', 'en'] as const) {
        expect(t.question[l]).not.toMatch(/undefined|NaN|Infinity/);
        expect(t.solution[l]).not.toMatch(/undefined|NaN|Infinity/);
      }
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        for (let i = 0; i < t.options.length; i++) if (i !== t.answer) expect(checkTask(t, String(i + 1))).toBe('wrong');
      } else {
        expect(Number.isFinite(t.answer)).toBe(true);
        expect(Math.abs(t.answer)).toBeGreaterThan(0.001);
        // Die gerundete Lösung aus dem Lösungsweg wird angenommen
        const shown = show(t.answer, 'de');
        expect(checkTask(t, shown), `${n}: ${shown}`).toBe('ok');
        expect(t.solution.de).toContain(shown);
        expect(checkTask(t, show(t.answer * 1.2, 'de'))).toBe('wrong');
      }
    }
  });
  it('hat zwei Niveaus und wechselt die Aufgaben', () => {
    expect(makeTask(1).level).toBe('basic');
    expect(makeTask(7).level).toBe('advanced');
    expect(new Set([1, 13, 25, 37].map((n) => makeTask(n).question.de)).size).toBeGreaterThan(2);
    expect(makeTask(5.4).n).toBe(5);
    expect(makeTask(-3).n).toBe(1);
    expect(makeTask(Number.NaN).n).toBe(1);
  });
  it('weist Unsinn zurück', () => {
    const t = makeTask(3);
    for (const s of ['', 'abc', '1,2,3', '--4', '1e9']) expect(checkTask(t, s)).toBe('invalid');
    const c = makeTask(6);
    for (const s of ['0', '4', 'x', '1.5']) expect(checkTask(c, s)).toBe('invalid');
  });
  it('nimmt die Lösung mit Einheit und Dezimalkomma an', () => {
    const t = makeTask(3);
    expect(checkTask(t, `${show(t.answer, 'de')} ${t.unit}`)).toBe('ok');
    expect(checkTask(t, show(t.answer, 'en'))).toBe('ok');
  });
  it('gibt die Lösung nie im Aufgabenmodus preis', () => {
    expect(showSolution({ verdict: 'ok', tries: 1, veiled: true })).toBe(false);
    expect(showSolution({ verdict: 'wrong', tries: 1, veiled: false })).toBe(false);
    expect(showSolution({ verdict: 'wrong', tries: 2, veiled: false })).toBe(true);
  });
  it('Begriffsfragen: je sechs pro Niveau, mit zweisprachigen Texten', () => {
    for (const list of [CONCEPTS_BASIC, CONCEPTS_ADVANCED]) {
      expect(list).toHaveLength(6);
      for (const c of list) {
        expect(c.q.de.length).toBeGreaterThan(20);
        expect(c.q.en.length).toBeGreaterThan(20);
        expect(new Set([c.right.de, ...c.wrong.map((w) => w.de)]).size).toBe(3);
      }
    }
  });
});

/* ---------------- Links, Texte, Bilder ---------------- */

describe('Einstellungen, Texte, Bilder', () => {
  const keys = new Map(sim.params.map((x) => [x.key, x]));
  it('Beispiele setzen nur gültige Werte', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    for (const pr of PRESETS)
      for (const [k, v] of Object.entries(pr.values)) {
        const d = keys.get(k as never)!;
        expect(d, `${pr.id}.${k}`).toBeDefined();
        if (d.type === 'number') {
          expect(Number(v)).toBeGreaterThanOrEqual(d.min);
          expect(Number(v)).toBeLessThanOrEqual(d.max);
          const steps = (Number(v) - d.min) / d.step!;
          expect(Math.abs(steps - Math.round(steps)), `${pr.id}.${k} = ${v}`).toBeLessThan(1e-6);
        }
        if (d.type === 'choice') expect(d.options.map((o) => o.value)).toContain(v);
      }
    expect(new Set(PRESETS.map((x) => x.id)).size).toBe(PRESETS.length);
  });
  it('hat in beiden Sprachen dieselben Schlüssel', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
  });
  it('hat zu jedem Bild eine Unterschrift und eine Datei in BILDER.md', () => {
    const list = readFileSync('docs/BILDER.md', 'utf8');
    for (const [key, file] of Object.entries(IMAGES)) {
      expect(STRINGS.de[`ph_${key}` as keyof typeof STRINGS.de], key).toBeTruthy();
      expect(list).toContain(`src/assets/sims/drehimpuls/${file}`);
    }
  });
  it('übernommene Fotos liegen im Ordner', () => {
    const present = Object.values(IMAGES).filter((f) => existsSync(`src/assets/sims/drehimpuls/${f}`));
    expect(present.length).toBeGreaterThanOrEqual(10);
  });
  it('formatiert deutsch mit Komma und echtem Minus', () => {
    const t = { fmt: new Formatter('de') };
    expect(num(t, -0.5)).toBe('−0,500');
    expect(fixed(t, -2.5, 2)).toBe('−2,50');
    expect(fixed(t, 1e-15, 1)).toBe('0,0');
    expect(q(t, 3, 'N', true)).toBe('?\u00A0N');
    expect(niceCeil(3.6)).toBe(4);
  });
});

/* ---------------- Zeichnen ohne Browser ---------------- */

/** Zeichenfläche, die nur misst und Aufrufe zählt. */
function fakeView(width: number): { v: View; texts: string[] } {
  const texts: string[] = [];
  const g = new Proxy({} as Record<string, unknown>, {
    get: (o, k: string) => {
      if (k === 'measureText') return (s: string) => ({ width: s.length * 6.5 });
      if (k === 'fillText') return (s: string, x: number) => {
        expect(Number.isFinite(x), s).toBe(true);
        texts.push(s);
      };
      if (k in o) return o[k];
      return (...args: unknown[]) => {
        for (const a of args) if (typeof a === 'number') expect(Number.isNaN(a), `${k}`).toBe(false);
      };
    },
    set: (o, k: string, val) => {
      o[k] = val;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  const th = { dark: false, bg: '#ffffff', text: '#111111', muted: '#666666', font: 'sans-serif', series: ['#2255dd', '#dd3377', '#118855', '#cc8833', '#7755dd', '#dd5522'] } as unknown as View['th'];
  const v: View = { g, th, lang: 'de', fmt: new Formatter('de'), tr: tv.tr, hit: () => {}, compact: width < 560, image: () => null };
  return { v, texts };
}

describe('Zeichnen', () => {
  const sizes = [
    { x: 0, y: 0, w: 760, h: 640 },
    { x: 0, y: 0, w: 300, h: 660 },
  ];
  const draws: [string, (v: View, r: (typeof sizes)[number]) => void][] = [
    ['Vergleich', (v, r) => drawCompare(v, r, compare)],
    ['Vergleich Start', (v, r) => drawCompare(v, r, { ...compare, t: 0 })],
    ['Stange', (v, r) => drawInertia(v, r, inertia)],
    ['Körper', (v, r) => drawInertia(v, r, { ...inertia, topic: 'koerper', body: 'hohlkugel', radius: 0.5, d: 1 })],
    ['Drehmoment', (v, r) => drawInertia(v, r, { ...inertia, topic: 'moment', beta: 150 })],
    ['Drehstuhl', (v, r) => drawSpin(v, r, spin)],
    ['Armkraft falsch', (v, r) => drawSpin(v, r, { ...spin, graph: 'force', wrong: true })],
    ['ohne Hanteln', (v, r) => drawSpin(v, r, { ...spin, mass: 0, graph: 'force' })],
    ['Scheiben', (v, r) => drawHit(v, r, hit)],
    ['Karussell', (v, r) => drawHit(v, r, { ...hit, topic: 'karussell', progress: 0.2 })],
    ['Rollen', (v, r) => drawRoll(v, r, { ...rolling, second: true })],
    ['Gleiten', (v, r) => drawRoll(v, r, { ...rolling, alpha: 45, mu: 0.05, body: 'ring', t: 3 })],
    ['Felge', (v, r) => drawTop(v, r, top)],
    ['Felge ohne Drehung', (v, r) => drawTop(v, r, { ...top, wn: 0 })],
    ['Komet', (v, r) => drawTop(v, r, { ...top, topic: 'planet', pe: 0.9 })],
    ['Vorbeiflug', (v, r) => drawTop(v, r, { ...top, topic: 'vorbei', vb: 0, vx: 4 })],
    ['Aufgabe', (v, r) => drawQuiz(v, r, { n: 6, task: makeTask(6), answer: '2', verdict: 'wrong', tries: 2, score: { right: 0, total: 1, streak: 0 }, veiled: false })],
    ['Aufgabe Zahl', (v, r) => drawQuiz(v, r, { n: 2, task: makeTask(2), answer: '1,5', verdict: 'ok', tries: 1, score: { right: 1, total: 1, streak: 1 }, veiled: false })],
  ];
  it.each(draws)('zeichnet ohne Fehler und ohne fehlende Texte: %s', (_name, draw) => {
    for (const r of sizes) {
      const { v, texts } = fakeView(r.w);
      draw(v, r);
      expect(texts.length).toBeGreaterThan(5);
      for (const s of texts) expect(s).not.toMatch(/\?\?|undefined|NaN|Infinity|\{\w+\}/);
    }
  });
  it('verdeckt nichts Verratendes: mit hidden stehen Fragezeichen statt Zahlen', () => {
    const { v, texts } = fakeView(760);
    drawSpin(v, sizes[0]!, { ...spin, hidden: true });
    expect(texts.join(' ')).not.toContain('1,83');
  });
});
