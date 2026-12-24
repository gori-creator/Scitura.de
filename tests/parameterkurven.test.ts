import { describe, expect, it } from 'vitest';
import {
  apex,
  arcLength,
  archLength,
  atanShift,
  DEG,
  elimInDomain,
  elimPoint,
  elimRange,
  elimResidual,
  fixedRadius,
  flightTime,
  G,
  motionPoint,
  motionVelocity,
  naiveAtanDeg,
  normDeg,
  numericLength,
  optimalAngle,
  PATH_KINDS,
  pathDeriv,
  pathPoint,
  petals,
  phiMax,
  POLAR_KINDS,
  polarAngleDeg,
  polarPoint,
  polarR,
  rMax,
  rollDeriv,
  rollPeriod,
  rollPoint,
  round,
  runEnd,
  RUNS,
  secantSlope,
  sector,
  tangentAt,
  tanDeriv,
  tanPoint,
  tanRange,
  TAN_KINDS,
  TAU,
  throwPos,
  throwRange,
  toCart,
  toPolar,
  totalLength,
  trajectory,
  uEnd,
  uOf,
  wheelCentre,
  wheelTurns,
  whereIs,
  windingRadii,
  type PathSpec,
  type RollSpec,
} from '../src/simulations/mathematik/parameterkurven/model';
import { BASIC, checkTask, CURVE_NAMES, makeTask, MAX_TASK, parseNumber, precision, TASK_COUNT, type Task } from '../src/simulations/mathematik/parameterkurven/tasks';
import { PRESETS } from '../src/simulations/mathematik/parameterkurven/presets';
import { plain } from '../src/simulations/mathematik/parameterkurven/math';
import { niceStep, viewRange, boundsOf } from '../src/simulations/mathematik/parameterkurven/plane';

const spec = (kind: PathSpec['kind']): PathSpec => ({ kind, a: 4, b: 2, m: 3, n: 2, ph: 90 });

describe('Bahn und Durchlauf', () => {
  it('liefert für alle Durchläufe dieselbe Bahn', () => {
    for (const kind of PATH_KINDS) {
      for (const run of RUNS) {
        const T = runEnd(kind, run);
        expect(uOf(kind, run, run === 'rueck' ? 0 : T)).toBeCloseTo(uEnd(kind), 10);
        for (let i = 0; i <= 10; i++) {
          const t = (T * i) / 10;
          const u = uOf(kind, run, t);
          expect(u).toBeGreaterThanOrEqual(-1e-9);
          expect(u).toBeLessThanOrEqual(uEnd(kind) + 1e-9);
          expect(motionPoint(spec(kind), run, t)).toEqual(pathPoint(spec(kind), u));
        }
      }
    }
  });

  it('hat Geschwindigkeiten, die zur Ableitung passen', () => {
    const h = 1e-6;
    for (const kind of PATH_KINDS) {
      for (const run of RUNS) {
        const t = runEnd(kind, run) * 0.37;
        const a = motionPoint(spec(kind), run, t - h);
        const b = motionPoint(spec(kind), run, t + h);
        const v = motionVelocity(spec(kind), run, t);
        expect(v[0]).toBeCloseTo((b[0] - a[0]) / (2 * h), 4);
        expect(v[1]).toBeCloseTo((b[1] - a[1]) / (2 * h), 4);
      }
      const d = pathDeriv(spec(kind), 1);
      expect(Number.isFinite(d[0] + d[1])).toBe(true);
    }
  });

  it('unterscheidet Parameter und Polarwinkel bei der Ellipse', () => {
    const p = pathPoint(spec('ellipse'), Math.PI / 4);
    // arctan(b·sin 45° / (a·cos 45°)) = arctan(1/2)
    expect(polarAngleDeg(p[0], p[1])).toBeCloseTo(26.565, 3);
    const q = pathPoint(spec('kreis'), Math.PI / 4);
    expect(polarAngleDeg(q[0], q[1])).toBeCloseTo(45, 9);
    expect(polarAngleDeg(0, 0)).toBeNull();
    expect(normDeg(-90)).toBe(270);
    expect(normDeg(720)).toBe(0);
  });
});

describe('Schräger Wurf', () => {
  it('trifft die Lehrbuchwerte', () => {
    // 15 m/s unter 45° vom Boden: v²/g = 225/9,81 = 22,94 m, T = 2·15·sin 45°/g = 2,162 s
    expect(throwRange(15, 45, 0)).toBeCloseTo(22.936, 3);
    expect(flightTime(15, 45, 0)).toBeCloseTo(2.1624, 3);
    expect(apex(10, 90, 0)[1]).toBeCloseTo(100 / (2 * G), 8);
    expect(flightTime(0, 0, 4.905)).toBeCloseTo(1, 8);
    expect(apex(10, 0, 3)).toEqual([0, 3]);
    expect(throwPos(10, 90, 0, 0.5)[0]).toBe(0);
  });

  it('hat eine Bahngleichung, die zur Parameterform passt', () => {
    for (const [v, al, h] of [[12, 30, 2], [20, 60, 0], [5, 0, 10], [12, 40, 1.5]] as const) {
      const tr = trajectory(v, al, h)!;
      for (const t of [0.1, 0.5, 1.1]) {
        const [x, y] = throwPos(v, al, h, t);
        expect(tr.c + tr.b * x + tr.a * x * x).toBeCloseTo(y, 8);
      }
    }
    expect(trajectory(12, 90, 2)).toBeNull();
    expect(trajectory(0, 45, 2)).toBeNull();
  });

  it('hat die größte Weite nur vom Boden aus bei 45°', () => {
    expect(optimalAngle(12, 0)).toBeCloseTo(45, 9);
    expect(optimalAngle(0, 3)).toBe(45);
    const best = optimalAngle(10, 3);
    expect(best).toBeLessThan(45);
    for (const d of [-1, 1]) expect(throwRange(10, best, 3)).toBeGreaterThan(throwRange(10, best + d, 3));
    expect(throwRange(15, 30, 0)).toBeCloseTo(throwRange(15, 60, 0), 8);
  });
});

describe('Parameter eliminieren', () => {
  it('erfüllt Gleichung und Einschränkung für jeden Parameterwert', () => {
    for (const kind of ['parabel', 'strahl', 'halb'] as const) {
      const [a, b] = elimRange(kind);
      for (let i = 0; i <= 50; i++) {
        const [x, y] = elimPoint(kind, a + ((b - a) * i) / 50);
        expect(elimResidual(kind, x, y)).toBeCloseTo(0, 9);
        expect(elimInDomain(kind, x, y)).toBe(true);
      }
    }
  });

  it('enthält in der Gleichung Punkte, die nie durchlaufen werden', () => {
    expect(elimResidual('strahl', -2, -1)).toBeCloseTo(0);
    expect(elimInDomain('strahl', -2, -1)).toBe(false);
    expect(elimResidual('parabel', 5, 50 / 9 - 1)).toBeCloseTo(0);
    expect(elimInDomain('parabel', 5, 50 / 9 - 1)).toBe(false);
    expect(elimResidual('halb', 1, -4)).toBeCloseTo(0);
    expect(elimInDomain('halb', 1, -4)).toBe(false);
  });
});

describe('Rollkurven', () => {
  const rolls: RollSpec[] = [
    { kind: 'zyk', r: 1, n: 1, d: 1 },
    { kind: 'epi', r: 0.5, n: 3, d: 0.5 },
    { kind: 'epi', r: 1.5, n: 1, d: 1.5 },
    { kind: 'hypo', r: 1, n: 4, d: 1 },
    { kind: 'hypo', r: 1, n: 2, d: 1 },
  ];

  it('hält den Abstand zum Radmittelpunkt', () => {
    for (const q of rolls) {
      for (let t = 0; t < rollPeriod(q.kind); t += 0.3) {
        const c = wheelCentre(q, t);
        const p = rollPoint(q, t);
        expect(Math.hypot(p[0] - c[0], p[1] - c[1])).toBeCloseTo(q.d, 9);
      }
    }
  });

  it('beginnt am Berührpunkt und schließt sich', () => {
    for (const q of rolls) {
      const start = rollPoint(q, 0);
      if (q.kind === 'zyk') expect(start).toEqual([0, 0]);
      else {
        expect(start[0]).toBeCloseTo(fixedRadius(q), 9);
        const end = rollPoint(q, TAU);
        expect(end[0]).toBeCloseTo(start[0], 9);
        expect(end[1]).toBeCloseTo(start[1], 9);
      }
    }
  });

  it('rollt ohne Gleiten: in der Spitze ist die Geschwindigkeit null', () => {
    for (const q of rolls) {
      const v = rollDeriv(q, 0);
      expect(Math.hypot(...v)).toBeCloseTo(0, 9);
    }
  });

  it('hat die Lehrbuchlängen', () => {
    const numeric = (q: RollSpec, t1: number) => {
      let s = 0;
      const n = 20000;
      for (let i = 0; i < n; i++) s += Math.hypot(...rollDeriv(q, (t1 * (i + 0.5)) / n)) * (t1 / n);
      return s;
    };
    for (const q of rolls) {
      const t1 = q.kind === 'zyk' ? 2 * TAU : TAU;
      expect(totalLength(q)!).toBeCloseTo(numeric(q, t1), 3);
    }
    expect(archLength(rolls[0]!)).toBe(8);
    // Deltoide mit R = 3r: 16r; Kardioide mit R = r: 16r
    expect(totalLength({ kind: 'hypo', r: 1, n: 3, d: 1 })).toBe(16);
    expect(totalLength({ kind: 'epi', r: 1, n: 1, d: 1 })).toBe(16);
    expect(totalLength({ kind: 'zyk', r: 1, n: 1, d: 0.5 })).toBeNull();
    expect(archLength({ kind: 'epi', r: 1, n: 2, d: 2 })).toBeNull();
  });

  it('wird bei R = 2r zur Strecke (Cardanische Kreise)', () => {
    for (let t = 0; t < TAU; t += 0.2) expect(rollPoint(rolls[4]!, t)[1]).toBeCloseTo(0, 9);
    expect(wheelTurns(rolls[0]!, TAU)).toBeCloseTo(1, 9);
    expect(wheelTurns(rolls[1]!, TAU)).toBeCloseTo(4, 9);
    expect(wheelTurns(rolls[3]!, TAU)).toBeCloseTo(3, 9);
  });
});

describe('Polarkoordinaten', () => {
  it('rechnet in allen Quadranten richtig um', () => {
    for (let x = -5; x <= 5; x += 0.5) {
      for (let y = -5; y <= 5; y += 0.5) {
        const p = toPolar(x, y);
        if (x === 0 && y === 0) {
          expect(p.phiDeg).toBeNull();
          continue;
        }
        expect(p.phiDeg!).toBeCloseTo(normDeg(Math.atan2(y, x) / DEG), 8);
        const back = toCart(p.r, p.phiDeg!);
        expect(back[0]).toBeCloseTo(x, 8);
        expect(back[1]).toBeCloseTo(y, 8);
      }
    }
  });

  it('korrigiert arctan nach Quadranten', () => {
    expect(naiveAtanDeg(-3, 2)).toBeCloseTo(-33.69, 2);
    expect(atanShift(-3, 2)).toBe(180);
    expect(toPolar(-3, 2).phiDeg).toBeCloseTo(146.31, 2);
    expect(toPolar(-3, -2).phiDeg).toBeCloseTo(213.69, 2);
    expect(toPolar(3, -2).phiDeg).toBeCloseTo(326.31, 2);
    expect(naiveAtanDeg(0, 2)).toBeNull();
    expect(whereIs(0, -1)).toBe('y-');
    expect(whereIs(-1, 0)).toBe('x-');
  });

  it('gibt den Punkt r = 2, φ = 120° an', () => {
    const [x, y] = toCart(2, 120);
    expect(x).toBeCloseTo(-1, 10);
    expect(y).toBeCloseTo(Math.sqrt(3), 10);
    // negatives r ist dasselbe wie φ + 180°
    const a = toCart(-3, 60);
    const b = toCart(3, 240);
    expect(a[0]).toBeCloseTo(b[0], 10);
    expect(a[1]).toBeCloseTo(b[1], 10);
  });

  it('berechnet Ringsektoren', () => {
    expect(sector({ r1: 2, r2: 4, p1: 30, p2: 150 }).area).toBeCloseTo((2 * Math.PI * (16 - 4)) / 6, 9);
    expect(sector({ r1: 4, r2: 2, p1: 300, p2: 60 }).span).toBe(120);
    expect(sector({ r1: 0, r2: 1, p1: 0, p2: 360 }).area).toBeCloseTo(Math.PI, 9);
  });
});

describe('Kurven r(φ)', () => {
  it('zählt die Blätter der Rosette nach', () => {
    for (let k = 1; k <= 7; k++) {
      const tips = new Set<string>();
      for (let i = 0; i < 8400; i++) {
        const phi = (TAU * i) / 8400;
        const r = polarR('rose', 1, k, phi);
        if (Math.abs(Math.abs(r) - 1) < 1e-9) {
          const p = polarPoint('rose', 1, k, phi)!;
          tips.add(`${round(p[0], 4)}:${round(p[1], 4)}`);
        }
      }
      expect(tips.size, `k = ${k}`).toBe(petals(k));
    }
  });

  it('hat bei der Lemniskate Lücken zwischen 45° und 135°', () => {
    expect(Number.isNaN(polarR('lemniskate', 3, 0, Math.PI / 2))).toBe(true);
    expect(polarR('lemniskate', 3, 0, 0)).toBe(3);
    expect(polarR('lemniskate', 3, 0, Math.PI / 4)).toBeCloseTo(0, 6);
    expect(polarPoint('lemniskate', 3, 0, Math.PI / 2)).toBeNull();
  });

  it('unterscheidet archimedische und logarithmische Spirale', () => {
    const a = windingRadii('spirale', 1.5);
    expect(a.map((x, i) => (i ? x - a[i - 1]! : x)).slice(1)).toEqual([1.5, 1.5, 1.5]);
    const l = windingRadii('log', 4);
    expect(l.slice(1).map((x, i) => x / l[i]!)).toEqual([2, 2, 2]);
  });

  it('bleibt im Ausschnitt und beschreibt die Kardioide', () => {
    for (const kind of POLAR_KINDS) {
      for (let i = 0; i <= 200; i++) {
        const r = polarR(kind, 3, 3, (phiMax(kind) * i) / 200);
        if (!Number.isNaN(r)) expect(Math.abs(r)).toBeLessThanOrEqual(rMax(kind, 3) + 1e-9);
      }
    }
    expect(polarR('kardioide', 4, 0, 0)).toBe(4);
    expect(polarR('kardioide', 4, 0, Math.PI)).toBeCloseTo(0, 9);
    // Kreis durch den Ursprung: (x − a/2)² + y² = a²/4
    for (let phi = 0; phi < Math.PI; phi += 0.2) {
      const [x, y] = polarPoint('kreisaus', 4, 0, phi)!;
      expect((x - 2) ** 2 + y ** 2).toBeCloseTo(4, 9);
    }
  });
});

describe('Tangente, Tempo, Bogenlänge', () => {
  it('stimmt mit der Ableitung überein', () => {
    const h = 1e-6;
    for (const kind of TAN_KINDS) {
      const [t0, t1] = tanRange(kind);
      for (const k of [0.13, 0.41, 0.77]) {
        const t = t0 + (t1 - t0) * k;
        const a = tanPoint(kind, 2, 1.5, t - h);
        const b = tanPoint(kind, 2, 1.5, t + h);
        const d = tanDeriv(kind, 2, 1.5, t);
        expect(d[0]).toBeCloseTo((b[0] - a[0]) / (2 * h), 4);
        expect(d[1]).toBeCloseTo((b[1] - a[1]) / (2 * h), 4);
      }
    }
  });

  it('erkennt Spitzen und senkrechte Tangenten', () => {
    const cusp = tangentAt('zykloide', 1, 1, TAU);
    expect(cusp).toMatchObject({ singular: true, speed: 0, slope: null });
    expect(tangentAt('neil', 1, 1, 0)).toMatchObject({ singular: true, slope: 0 });
    expect(tangentAt('kreis', 2, 1, 0).slope).toBeNull();
    expect(tangentAt('kreis', 2, 1, 0).singular).toBe(false);
    expect(tangentAt('neil', 1, 1, 1).slope).toBeCloseTo(1.5, 10);
    expect(tangentAt('parabel', 1, 1, 2).slope).toBeCloseTo(1, 10);
  });

  it('nähert die Tangente durch Sekanten an', () => {
    const want = tangentAt('parabel', 1, 1, 1).slope!;
    const far = Math.abs(secantSlope('parabel', 1, 1, 1, 1)! - want);
    const near = Math.abs(secantSlope('parabel', 1, 1, 1, 0.01)! - want);
    expect(near).toBeLessThan(far);
    expect(near).toBeLessThan(0.01);
    expect(secantSlope('kreis', 1, 1, 0, 0)).toBeNull();
  });

  it('hat die Bogenlängen aus der Formelsammlung', () => {
    expect(arcLength('kreis', 2, 1, Math.PI)).toBeCloseTo(TAU, 9);
    expect(arcLength('zykloide', 1, 1, TAU)).toBeCloseTo(8, 9);
    expect(arcLength('zykloide', 1, 1, 2 * TAU)).toBeCloseTo(16, 9);
    expect(arcLength('zykloide', 2, 1, Math.PI)).toBeCloseTo(8, 9);
    for (const kind of ['neil', 'zykloide', 'ellipse', 'parabel'] as const) {
      const [t0, t1] = tanRange(kind);
      const t = t0 + 0.8 * (t1 - t0);
      expect(arcLength(kind, 2, 1.5, t)).toBeCloseTo(numericLength(kind, 2, 1.5, t0, t, 40000), 2);
    }
    // Ellipse mit a = b ist ein Kreis
    expect(arcLength('ellipse', 2, 2, Math.PI)).toBeCloseTo(TAU, 6);
  });
});

describe('Zeichenhilfen', () => {
  it('skaliert beide Achsen gleich', () => {
    const b = boundsOf([[-3, -1], [5, 2]]);
    const r = { x: 0, y: 0, w: 500, h: 300 };
    const v = viewRange(b, r);
    expect((v.x[1] - v.x[0]) / r.w).toBeCloseTo((v.y[1] - v.y[0]) / r.h, 10);
    expect(v.x[0]).toBeLessThanOrEqual(-3);
    expect(v.x[1]).toBeGreaterThanOrEqual(5);
    expect(niceStep(10, 4)).toBe(5);
    expect(niceStep(1, 4)).toBeCloseTo(0.5);
  });

  it('macht Formeln zu lesbarem Text', () => {
    expect(plain('$r = \\f{1}{2}·φ^{2}$', 'de')).not.toContain('\\');
    expect(plain('$r = \\f{1}{2}·φ^{2}$', 'de')).not.toContain('^');
  });
});

describe('Aufgaben', () => {
  const all: Task[] = Array.from({ length: MAX_TASK }, (_, i) => makeTask(i + 1));
  const right = (t: Task) => (t.options ? String(t.answer + 1) : String(t.answer));

  it('verteilen 12 Arten auf zwei Niveaus und sind reproduzierbar', () => {
    expect(all[0]!.kind).toBe(1);
    expect(all.filter((t) => t.level === 'basic' && t.kind <= BASIC).length).toBeGreaterThan(400);
    for (let k = 1; k <= TASK_COUNT; k++) expect(all.filter((t) => t.kind === k).length).toBeGreaterThan(80);
    expect(makeTask(57)).toEqual(makeTask(57));
    expect(makeTask(-4).n).toBe(1);
    expect(makeTask(5000).n).toBe(MAX_TASK);
    expect(makeTask(Number.NaN).n).toBe(1);
  });

  it('nehmen die richtige Antwort an und lehnen falsche ab', () => {
    for (const t of all) {
      expect(checkTask(t, right(t)), `Aufgabe ${t.n}`).toBe('ok');
      if (t.options) {
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(new Set(t.options.map((o) => o.de)).size, `Optionen ${t.n}`).toBe(t.options.length);
        expect(new Set(t.options.map((o) => o.en)).size).toBe(t.options.length);
      } else {
        expect(Number.isFinite(t.answer), `Aufgabe ${t.n}`).toBe(true);
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      for (const s of [t.question, t.solution, ...(t.figure ?? [])]) {
        expect(s.de, `Aufgabe ${t.n}`).not.toMatch(/undefined|NaN|Infinity/);
        expect(s.en).not.toMatch(/undefined|NaN|Infinity/);
      }
    }
  });

  it('rechnen unabhängig nach', () => {
    for (const t of all) {
      const d = t.data;
      const msg = `Aufgabe ${t.n}`;
      if (t.kind === 1) expect(t.answer, msg).toBe(d.x ? d.a! * d.k! + d.b! : d.c! * d.k! ** 2 + d.d!);
      if (t.kind === 2) expect(plain(t.options![t.answer]!.de), msg).toContain(String(d.a! ** 2));
      if (t.kind === 3) {
        const value = d.r! * (d.x ? Math.cos(d.phi! * DEG) : Math.sin(d.phi! * DEG));
        expect(t.answer, msg).toBeCloseTo(value, t.decimals === 0 ? 6 : t.decimals - 0.4);
      }
      if (t.kind === 4) expect(Math.abs(t.answer - Math.hypot(d.x!, d.y!)), msg).toBeLessThan(0.0051);
      if (t.kind === 5) expect(Math.abs(t.answer - normDeg(Math.atan2(d.y!, d.x!) / DEG)), msg).toBeLessThan(0.051);
      if (t.kind === 6) expect(t.answer, msg).toBe(d.k! % 2 ? d.k : 2 * d.k!);
      if (t.kind === 7) expect(Math.abs(t.answer - throwRange(d.v0!, d.al!, 0)), msg).toBeLessThan(0.051);
      if (t.kind === 9) {
        const h = 1e-5;
        const pos = (x: number) => [d.a! * x, d.b! * x * x];
        const [p, q] = [pos(d.k! - h), pos(d.k! + h)];
        expect(Math.abs(t.answer - Math.hypot(q[0]! - p[0]!, q[1]! - p[1]!) / (2 * h)), msg).toBeLessThan(0.0051);
      }
      if (t.kind === 10) {
        const h = 1e-5;
        const y = (x: number) => x ** 3 + d.c! * x;
        expect(Math.abs(t.answer - (y(d.k! + h) - y(d.k! - h)) / ((d.k! + h) ** 2 - (d.k! - h) ** 2)), msg).toBeLessThan(0.0051);
      }
      if (t.kind === 11) {
        if (d.circle) expect(Math.abs(t.answer - d.R! * d.angle! * DEG), msg).toBeLessThan(0.0051);
        else expect(t.answer, msg).toBeCloseTo(numericLength('zykloide', d.r!, 0, 0, TAU, 4000), 4);
      }
      if (t.kind === 12) expect(t.options![t.answer]).toBe(CURVE_NAMES[d.want!]);
    }
  });

  it('verlangen nur dann Nachkommastellen, wenn es welche gibt, und sagen es', () => {
    for (const t of all.filter((x) => !x.options)) {
      if (t.decimals === 0) expect(Math.abs(t.answer - Math.round(t.answer)), `Aufgabe ${t.n}`).toBeLessThan(1e-9);
      else expect(t.question.de, `Aufgabe ${t.n}`).toMatch(/Nachkommastelle|Dezimal/);
    }
    expect(precision(2)).toBe(0);
    expect(precision(2.5)).toBe(1);
    expect(precision(2.25)).toBe(2);
  });

  it('decken alle Antworten der Auswahlaufgaben ab', () => {
    for (const [kind, size] of [[2, 4], [8, 4], [12, 4]] as const) {
      expect(new Set(all.filter((t) => t.kind === kind).map((t) => t.answer)).size).toBe(size);
    }
    expect(new Set(all.filter((t) => t.kind === 12).map((t) => t.data.want)).size).toBe(CURVE_NAMES.length);
    const quadrants = new Set(all.filter((t) => t.kind === 5).map((t) => whereIs(t.data.x!, t.data.y!)));
    expect([...quadrants].sort()).toEqual(['I', 'II', 'III', 'IV']);
  });

  it('lesen Komma, Punkt, Minuszeichen, Brüche und Einheiten', () => {
    expect(parseNumber(' −0,75 ')).toBe(-0.75);
    expect(parseNumber('3/4')).toBe(0.75);
    expect(parseNumber('6,5 m')).toBe(6.5);
    expect(parseNumber('12 m/s')).toBe(12);
    expect(parseNumber('146,3°')).toBe(146.3);
    for (const bad of ['', 'abc', '1/0', '1,2,3', '--2']) expect(parseNumber(bad), bad).toBeNull();
    expect(checkTask(makeTask(2), '7')).toBe('invalid');
    expect(checkTask(makeTask(1), 'x')).toBe('invalid');
  });
});

describe('Beispiele', () => {
  it('haben eindeutige Kennungen und gültige Werte', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const p of PRESETS) expect(Object.keys(p.values)).toContain('mode');
  });

  it('zeigen den genannten Fall', () => {
    const get = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, unknown>;
    const fall = get('arctanfalle');
    expect(whereIs(fall.px as number, fall.py as number)).toBe('II');
    expect(get('rose4').kk).toBe(2);
    expect(petals(get('rose4').kk as number)).toBe(4);
    expect((get('spitze').sp as number) * 4 * Math.PI / 100).toBeCloseTo(TAU);
    const g = get('lemniskate');
    expect(Number.isNaN(polarR('lemniskate', 4, 0, (phiMax('lemniskate') * (g.sp as number)) / 100))).toBe(true);
    expect(tanPoint('zykloide', 1, 0, TAU)[1]).toBeCloseTo(0);
  });
});
