import { describe, expect, it } from 'vitest';
import {
  arch,
  archHeight,
  clearance,
  complete,
  DIRECTIONS,
  DIRECTION_DEG,
  generalForm,
  halves,
  HOUSES,
  lineCircle,
  locate,
  MASTS,
  onCircle,
  pointPosition,
  reception,
  slopeForm,
  sqrtRational,
  STATIONS,
  surdOf,
  surdText,
  surdValue,
  tangentLine,
  tangentsFrom,
  toFraction,
  twoCircles,
  type Circle,
} from '../src/simulations/mathematik/kreisgleichung/model';
import { BASIC, checkTask, makeTask, MAX_TASK, parseNumber, TASK_COUNT, type Task } from '../src/simulations/mathematik/kreisgleichung/tasks';
import { PRESETS } from '../src/simulations/mathematik/kreisgleichung/presets';
import { plain } from '../src/simulations/mathematik/kreisgleichung/math';

const O5: Circle = { a: 0, b: 0, r: 5 };

describe('Brüche und Wurzeln', () => {
  it('kürzt Brüche mit Zweierpotenz-Nennern', () => {
    expect(toFraction(0.75)).toEqual({ p: 3, q: 4 });
    expect(toFraction(-2.5)).toEqual({ p: -5, q: 2 });
    expect(toFraction(1 / 3)).toBeNull();
    expect(toFraction(Number.NaN)).toBeNull();
  });

  it('zieht Wurzeln teilweise', () => {
    expect(sqrtRational(45, 1)).toEqual({ k: 3, m: 5, d: 1 });
    expect(sqrtRational(1, 2)).toEqual({ k: 1, m: 2, d: 2 });
    expect(sqrtRational(9, 4)).toEqual({ k: 3, m: 1, d: 2 });
    expect(sqrtRational(-1, 2)).toBeNull();
    expect(sqrtRational(1, 0)).toBeNull();
  });

  it('gibt für jede Wurzel den richtigen Wert zurück', () => {
    for (let n = 1; n <= 200; n++) {
      for (const d of [1, 2, 4]) {
        const s = surdOf(n / d)!;
        expect(surdValue(s)).toBeCloseTo(Math.sqrt(n / d), 10);
      }
    }
  });

  it('schreibt den Formelsatz', () => {
    expect(surdText({ k: 3, m: 5, d: 1 })).toBe('3\\r{5}');
    expect(surdText({ k: 1, m: 2, d: 2 })).toBe('\\f{\\r{2}}{2}');
    expect(plain('$r = 2\\r{11}$', 'de')).not.toContain('\\');
  });
});

describe('Kreisgleichung und allgemeine Form', () => {
  it('rechnet das Beispiel aus dem Steckbrief aus', () => {
    // (x − 1)² + (y + 1)² = 16 ↔ x² + y² − 2x + 2y − 14 = 0
    expect(generalForm({ a: 1, b: -1, r: 4 })).toEqual({ D: -2, E: 2, F: -14 });
    const k = complete(-4, 6, -3);
    expect(k).toMatchObject({ kind: 'circle', a: 2, b: -3, q: 16, r: 4 });
  });

  it('erkennt Punkt und leere Menge', () => {
    expect(complete(-6, 2, 10)).toMatchObject({ kind: 'point', a: 3, b: -1, q: 0, r: 0 });
    expect(complete(2, 4, 10)).toMatchObject({ kind: 'empty', q: -5 });
    expect(complete(0, 0, 0).kind).toBe('point');
  });

  it('macht die allgemeine Form umkehrbar', () => {
    for (let a = -3; a <= 3; a += 0.5) {
      for (let b = -2; b <= 2; b += 0.5) {
        for (const r of [0.5, 1, 2.5, 4]) {
          const g = generalForm({ a, b, r });
          const k = complete(g.D, g.E, g.F);
          expect(k.a).toBeCloseTo(a, 12);
          expect(k.b).toBeCloseTo(b, 12);
          expect(k.r).toBeCloseTo(r, 12);
        }
      }
    }
  });

  it('ordnet Punkte innen, auf und außen ein', () => {
    expect(pointPosition(O5, 3, 4).pos).toBe('on');
    expect(pointPosition(O5, 3, 3).pos).toBe('in');
    expect(pointPosition(O5, 4, 4).pos).toBe('out');
    expect(pointPosition({ a: 1, b: -1, r: 4 }, 5, 2)).toMatchObject({ value: 25, d: 5, pos: 'out' });
  });

  it('liefert zwei Halbkreise und außerhalb nichts', () => {
    expect(halves(O5, 3)).toEqual([4, -4]);
    expect(halves(O5, 5)).toEqual([0, 0]);
    expect(halves(O5, 5.5)).toBeNull();
  });

  it('hat zwölf Richtungen auf dem Einheitskreis', () => {
    DIRECTIONS.forEach(([u, v], i) => {
      expect(u * u + v * v).toBeCloseTo(1, 12);
      const deg = ((Math.atan2(v, u) * 180) / Math.PI + 360) % 360;
      expect(deg).toBeCloseTo(DIRECTION_DEG[i]!, 1);
    });
    for (let i = -12; i < 24; i++) expect(pointPosition(O5, ...onCircle(O5, i)).pos).toBe('on');
  });
});

describe('Gerade und Kreis', () => {
  it('trifft y = x + 1 in (3 | 4) und (−4 | −3)', () => {
    const q = lineCircle(O5, { vertical: false, m: 1, n: 1 });
    expect(q.kind).toBe('secant');
    expect(q.points).toEqual([
      [-4, -3],
      [3, 4],
    ]);
    expect(q.d).toBeCloseTo(1 / Math.SQRT2, 12);
    expect(q.disc).toBe(q.B ** 2 - 4 * q.A * q.C);
  });

  it('erkennt Tangenten, auch senkrechte', () => {
    expect(lineCircle(O5, { vertical: false, m: 0, n: 5 })).toMatchObject({ kind: 'tangent', points: [[0, 5]] });
    expect(lineCircle({ a: 1, b: 0, r: 5 }, { vertical: true, k: 6 })).toMatchObject({ kind: 'tangent', points: [[6, 0]], d: 5 });
    expect(lineCircle(O5, { vertical: true, k: 3 }).points).toEqual([
      [3, -4],
      [3, 4],
    ]);
    expect(lineCircle(O5, { vertical: true, k: -7 })).toMatchObject({ kind: 'passant', points: [] });
  });

  it('entscheidet mit Diskriminante und Abstand gleich', () => {
    for (let m = -3; m <= 3; m += 0.25) {
      for (let n = -9; n <= 9; n += 0.5) {
        const c: Circle = { a: 1, b: -1, r: 4 };
        const q = lineCircle(c, { vertical: false, m, n });
        const d = Math.abs(m * c.a - c.b + n) / Math.hypot(m, 1);
        expect(q.d).toBeCloseTo(d, 10);
        if (Math.abs(d - c.r) > 1e-6) expect(q.kind).toBe(d < c.r ? 'secant' : 'passant');
        for (const [x, y] of q.points) {
          expect(y).toBeCloseTo(m * x + n, 8);
          expect((x - 1) ** 2 + (y + 1) ** 2).toBeCloseTo(16, 6);
        }
        // Lotfußpunkt: senkrecht unter M
        expect((q.foot[0] - c.a) + m * (q.foot[1] - c.b)).toBeCloseTo(0, 10);
      }
    }
  });
});

describe('Tangenten', () => {
  it('berechnet die Tangente in T(3 | 4)', () => {
    const l = tangentLine(O5, [3, 4]);
    expect(l).toEqual({ u: 3, v: 4, w: 25 });
    expect(slopeForm(l)).toEqual({ m: -0.75, n: 6.25 });
  });

  it('hat bei senkrechter Tangente keine Steigung', () => {
    expect(slopeForm(tangentLine(O5, [5, 0]))).toBeNull();
    expect(Object.is(slopeForm(tangentLine(O5, [0, 5]))!.m, 0)).toBe(true);
  });

  it('berührt in jeder der zwölf Richtungen genau einmal', () => {
    for (let i = 0; i < 12; i++) {
      const c: Circle = { a: 1.5, b: -2, r: 3 };
      const t = onCircle(c, i);
      const l = tangentLine(c, t);
      expect(Math.abs(l.u * c.a + l.v * c.b - l.w) / Math.hypot(l.u, l.v)).toBeCloseTo(c.r, 8);
      expect(l.u * t[0] + l.v * t[1]).toBeCloseTo(l.w, 8);
    }
  });

  it('findet von P(7 | 2) zwei Tangenten der Länge 2√11', () => {
    const o = tangentsFrom({ a: 0, b: 0, r: 3 }, [7, 2]);
    expect(o.pos).toBe('out');
    expect(o.t2).toBe(44);
    expect(o.t).toBeCloseTo(2 * Math.sqrt(11), 12);
    expect(o.polar).toEqual({ u: 7, v: 2, w: 9 });
    expect(o.points).toHaveLength(2);
    for (const [x, y] of o.points) {
      expect(x * x + y * y).toBeCloseTo(9, 10);
      expect(7 * x + 2 * y).toBeCloseTo(9, 10);
      // rechter Winkel bei B: B liegt auf dem Thaleskreis
      expect(x * (7 - x) + y * (2 - y)).toBeCloseTo(0, 10);
      expect(Math.hypot(x - o.thales.a, y - o.thales.b)).toBeCloseTo(o.thales.r, 10);
      expect(Math.hypot(7 - x, 2 - y)).toBeCloseTo(o.t, 10);
    }
  });

  it('behandelt Punkte auf und im Kreis und den Mittelpunkt', () => {
    expect(tangentsFrom(O5, [3, 4])).toMatchObject({ pos: 'on', t: 0, points: [[3, 4]] });
    expect(tangentsFrom(O5, [1, 1])).toMatchObject({ pos: 'in', points: [] });
    expect(tangentsFrom(O5, [0, 0])).toMatchObject({ polar: null, points: [] });
  });
});

describe('Zwei Kreise', () => {
  const k1: Circle = { a: 0, b: 0, r: 4 };

  it('gibt die Potenzgerade 10x + 2y = 33 an', () => {
    const q = twoCircles(k1, { a: 5, b: 1, r: 3 });
    expect(q.radical).toEqual({ u: 10, v: 2, w: 33 });
    expect(q.kind).toBe('cut');
    for (const [x, y] of q.points) {
      expect(x * x + y * y).toBeCloseTo(16, 10);
      expect((x - 5) ** 2 + (y - 1) ** 2).toBeCloseTo(9, 10);
      expect(10 * x + 2 * y).toBeCloseTo(33, 10);
    }
  });

  it('unterscheidet alle Lagen', () => {
    const kind = (a: number, b: number, r: number) => twoCircles(k1, { a, b, r }).kind;
    expect(kind(9, 0, 4)).toBe('apart');
    expect(kind(7, 0, 3)).toBe('touchOut');
    expect(kind(5, 0, 3)).toBe('cut');
    expect(kind(1, 0, 3)).toBe('touchIn');
    expect(kind(1, 0, 1)).toBe('inside');
    expect(kind(0, 0, 4)).toBe('same');
    expect(kind(0, 0, 2)).toBe('concentric');
    expect(twoCircles(k1, { a: 0, b: 0, r: 2 }).radical).toBeNull();
  });

  it('hat beim Berühren genau einen gemeinsamen Punkt', () => {
    expect(twoCircles(k1, { a: 7, b: 0, r: 3 }).points).toEqual([[4, 0]]);
    expect(twoCircles(k1, { a: 1, b: 0, r: 3 }).points).toEqual([[4, 0]]);
  });
});

describe('Anwendungen', () => {
  it('prüft den Empfang an den Masten', () => {
    const r = reception(MASTS, [0, 1]);
    expect(r.dist[0]).toBeCloseTo(Math.sqrt(10), 12);
    expect(r.covered).toEqual([0]);
    expect(reception(MASTS, [20, 20]).covered).toEqual([]);
    expect(HOUSES.map((h) => reception(MASTS, h.p).covered.length > 0)).toEqual([true, true, true, false]);
  });

  it('ortet ohne Messfehler den Standort bis auf die Rundung der Abstände', () => {
    for (let x = -5; x <= 5; x += 2.5) {
      for (let y = -4; y <= 4; y += 2) {
        const q = locate([x, y], 0);
        expect(q.p[0]).toBeCloseTo(x, 1);
        expect(q.p[1]).toBeCloseTo(y, 1);
        q.radii.forEach((r, i) => expect(Math.abs(r - Math.hypot(x - STATIONS[i]![0], y - STATIONS[i]![1]))).toBeLessThanOrEqual(0.005 + 1e-9));
      }
    }
  });

  it('verschiebt den Standort bei einem Messfehler', () => {
    const q = locate([2, 1], 1);
    expect(q.measured[2]).toBeCloseTo(q.radii[2] + 1, 10);
    expect(Math.hypot(q.p[0] - 2, q.p[1] - 1)).toBeGreaterThan(0.3);
    for (const l of [q.l12, q.l13]) expect(l.u * q.p[0] + l.v * q.p[1]).toBeCloseTo(l.w, 8);
  });

  it('berechnet den Bogenradius aus Spannweite und Pfeilhöhe', () => {
    expect(arch(12, 4)).toEqual({ r: 6.5, b: -2.5, h: 4 });
    expect(arch(16, 4).r).toBe(10);
    // Pfeilhöhe höchstens s/2 (Halbkreis), mindestens 0,5
    expect(arch(6, 8)).toEqual({ r: 3, b: 0, h: 3 });
    expect(arch(10, 0).h).toBe(0.5);
    const a = arch(12, 4);
    expect(archHeight(a, 12, 0)).toBeCloseTo(4, 12);
    expect(archHeight(a, 12, 6)).toBeCloseTo(0, 12);
    expect(archHeight(a, 12, -6)).toBeCloseTo(0, 12);
    expect(archHeight(a, 12, 7)).toBe(0);
  });

  it('prüft, ob ein Fahrzeug durchpasst', () => {
    const a = arch(12, 4);
    const ok = clearance(a, 12, 0, 4, 3);
    expect(ok.edge).toBeCloseTo(-2.5 + Math.sqrt(6.5 ** 2 - 4), 12);
    expect(ok.fits).toBe(true);
    expect(clearance(a, 12, 0, 4, 4).fits).toBe(false);
    expect(clearance(a, 12, 5.5, 2, 1).fits).toBe(false);
    expect(clearance(arch(10, 4), 10, 1.5, 3, 4).fits).toBe(false);
  });
});

describe('Beispiele', () => {
  const by = (id: string) => PRESETS.find((p) => p.id === id)!.values as unknown as Record<string, number>;
  it('halten, was ihr Name verspricht', () => {
    for (const [id, kind] of [
      ['leer', 'empty'],
      ['punktmenge', 'point'],
      ['ergaenzen', 'circle'],
    ] as const) {
      const v = by(id);
      expect(complete(v.gd!, v.ge!, v.gf!).kind).toBe(kind);
    }
    const t = by('beruehrt');
    expect(lineCircle({ a: t.a!, b: t.b!, r: t.r! }, { vertical: false, m: t.gm!, n: t.gn! }).kind).toBe('tangent');
    const i = by('innen');
    expect(twoCircles({ a: i.a!, b: i.b!, r: i.r! }, { a: i.c!, b: i.e!, r: i.s! }).kind).toBe('touchIn');
    const z = by('zuhoch');
    expect(clearance(arch(z.bs!, z.bh!), z.bs!, z.bx!, z.bw!, z.bv!).fits).toBe(false);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
  });
});

/** Die richtige Eingabe einer Aufgabe. */
const right = (t: Task): string => (t.options ? String(t.answer + 1) : t.answer.toFixed(Math.max(t.decimals, 0)).replace('.', ','));
const all = Array.from({ length: MAX_TASK }, (_, i) => makeTask(i + 1));

describe('Übungsaufgaben', () => {
  it('haben zwölf Arten auf zwei Niveaus und sind reproduzierbar', () => {
    for (let n = 1; n <= TASK_COUNT; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(n);
      expect(t.level).toBe(n <= BASIC ? 'basic' : 'advanced');
      expect(makeTask(n)).toEqual(t);
    }
    expect(makeTask(0).n).toBe(1);
    expect(makeTask(-5).n).toBe(1);
    expect(makeTask(1e9).n).toBe(MAX_TASK);
    expect(makeTask(Number.NaN).n).toBe(1);
  });

  it('nehmen die eigene Lösung an und eine falsche nicht (alle Nummern)', () => {
    for (const t of all) {
      expect(checkTask(t, right(t)), `Aufgabe ${t.n}`).toBe('ok');
      if (t.options) {
        expect(t.answer, `Aufgabe ${t.n}`).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(new Set(t.options.map((o) => o.de)).size, `Optionen ${t.n}`).toBe(t.options.length);
        expect(new Set(t.options.map((o) => o.en)).size).toBe(t.options.length);
      } else {
        expect(Number.isFinite(t.answer), `Aufgabe ${t.n}`).toBe(true);
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      for (const s of [t.question, t.solution]) {
        expect(s.de).not.toMatch(/undefined|NaN|Infinity/);
        expect(s.en).not.toMatch(/undefined|NaN|Infinity/);
      }
    }
  });

  it('rechnen unabhängig nach', () => {
    for (const t of all) {
      const d = t.data;
      if (t.kind === 1) expect(t.answer).toBe(d.x ? d.a : d.b);
      if (t.kind === 2) expect(t.answer).toBeCloseTo(Math.sqrt(d.q!), 2);
      if (t.kind === 3) {
        const v = (d.px! - d.a!) ** 2 + (d.py! - d.b!) ** 2;
        expect(t.answer, `Aufgabe ${t.n}`).toBe(v < d.r! ** 2 ? 0 : v === d.r! ** 2 ? 1 : 2);
      }
      if (t.kind === 5) {
        expect((d.x! - d.a!) ** 2 + (t.answer - d.b!) ** 2).toBe(d.r! ** 2);
        expect(t.answer > d.b!).toBe(d.upper === 1);
      }
      if (t.kind === 7) expect(t.answer).toBeCloseTo(Math.sqrt((d.D! / 2) ** 2 + (d.E! / 2) ** 2 - d.F!), 2);
      if (t.kind === 8) {
        const dist = Math.abs(d.m! * d.a! - d.b! + d.n!) / Math.hypot(d.m!, 1);
        expect(t.answer, `Aufgabe ${t.n}`).toBe(Math.abs(dist - 5) < 1e-9 ? 1 : dist < 5 ? 0 : 2);
      }
      if (t.kind === 9) expect(t.answer).toBeCloseTo(-(d.tx! - d.a!) / (d.ty! - d.b!), 10);
      if (t.kind === 10) expect(t.answer).toBeCloseTo(Math.sqrt(d.d! ** 2 - d.r! ** 2), 2);
      if (t.kind === 11) {
        const D = Math.hypot(d.a2! - d.a1!, d.b2! - d.b1!);
        const sum = d.r1! + d.r2!;
        const diff = Math.abs(d.r1! - d.r2!);
        const want = Math.abs(D - sum) < 1e-9 ? 1 : D > sum ? 0 : Math.abs(D - diff) < 1e-9 ? 3 : D < diff ? 4 : 2;
        expect(t.answer, `Aufgabe ${t.n}`).toBe(want);
      }
      if (t.kind === 12 && 's' in d) expect(t.answer).toBeCloseTo(((d.s! / 2) ** 2 + d.h! ** 2) / (2 * d.h!), 2);
      if (t.kind === 12 && 'px' in d) expect(t.answer).toBeCloseTo(Math.hypot(d.px! - d.a!, d.py! - d.b!), 2);
    }
  });

  it('verlangen nur dann Nachkommastellen, wenn es welche gibt, und sagen es', () => {
    for (const t of all.filter((x) => !x.options)) {
      if (t.decimals === 0) expect(Math.abs(t.answer - Math.round(t.answer)), `Aufgabe ${t.n}`).toBeLessThan(1e-9);
      else expect(t.question.de, `Aufgabe ${t.n}`).toMatch(/Nachkommastelle|Bruch/);
    }
  });

  it('decken alle Antworten der Auswahlaufgaben ab', () => {
    for (const [kind, options] of [
      [3, 3],
      [8, 3],
      [11, 5],
    ] as const) {
      expect(new Set(all.filter((t) => t.kind === kind).map((t) => t.answer)).size).toBe(options);
    }
  });

  it('lesen Komma, Punkt, Minuszeichen, Brüche und Einheiten', () => {
    expect(parseNumber(' −0,75 ')).toBe(-0.75);
    expect(parseNumber('3/4')).toBe(0.75);
    expect(parseNumber('-3/4')).toBe(-0.75);
    expect(parseNumber('6,5 m')).toBe(6.5);
    expect(parseNumber('2 km')).toBe(2);
    for (const bad of ['', 'abc', '1/0', '1,2,3', '--2']) expect(parseNumber(bad), bad).toBeNull();
    expect(checkTask(makeTask(3), '4')).toBe('invalid');
    expect(checkTask(makeTask(1), 'x')).toBe('invalid');
  });
});
