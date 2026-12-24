import { describe, expect, it } from 'vitest';
import { defaultValues, Formatter, sanitize } from '../src/sim-core';
import type { Base } from '../src/simulations/mathematik/goldener-schnitt/common';
import * as M from '../src/simulations/mathematik/goldener-schnitt/model';
import { PRESETS } from '../src/simulations/mathematik/goldener-schnitt/presets';
import { buildLengths, buildMessage, buildResult, STEP_TEXTS } from '../src/simulations/mathematik/goldener-schnitt/scene-bau';
import { fiboData, fiboMessage, fiboResult, chainMath } from '../src/simulations/mathematik/goldener-schnitt/scene-fibo';
import { leafMessage, leafResult, simpleTurn, isGoldenAngle } from '../src/simulations/mathematik/goldener-schnitt/scene-blatt';
import { CHOICE_RATIOS, measured, measureMessage, measureResult, PHI_CHOICE, spiralPoints, type MeasureState } from '../src/simulations/mathematik/goldener-schnitt/scene-messen';
import { numberMessage, numberResult, STEPS, visibleSteps } from '../src/simulations/mathematik/goldener-schnitt/scene-zahl';
import { innerOf, pentaData, pentaMessage, pentaResult, type PentaState } from '../src/simulations/mathematik/goldener-schnitt/scene-fuenfeck';
import { rectData, rectMessage, rectResult, RECT_NAMES, RECT_TILES } from '../src/simulations/mathematik/goldener-schnitt/scene-rechteck';
import { divData, divMessage, divResult } from '../src/simulations/mathematik/goldener-schnitt/scene-teilen';
import { showsSolution } from '../src/simulations/mathematik/goldener-schnitt/scene-quiz';
import { ALGEBRA, BASIC_TYPES, checkTask, makeTask, MAX_TASK, MYTHS, parseAnswer, TASK_TYPES } from '../src/simulations/mathematik/goldener-schnitt/tasks';
import { CAPTIONS, IMAGES } from '../src/simulations/mathematik/goldener-schnitt/tiles';
import simulation, { moving } from '../src/simulations/mathematik/goldener-schnitt/index';

const base = (veiled = false, lang: 'de' | 'en' = 'de'): Base => ({ fmt: new Formatter(lang), say: (de, en) => (lang === 'de' ? de : en), veiled, lang });
/** Unabhängige Referenz: φ als positive Lösung von x² = x + 1 durch Intervallhalbierung. */
const phiRef = (() => {
  let lo = 1;
  let hi = 2;
  for (let i = 0; i < 80; i++) {
    const m = (lo + hi) / 2;
    if (m * m - m - 1 > 0) hi = m;
    else lo = m;
  }
  return lo;
})();

describe('goldene Zahl', () => {
  it('stimmt mit der Intervallhalbierung überein', () => {
    expect(M.PHI).toBeCloseTo(phiRef, 14);
    expect(M.PHI).toBeCloseTo(1.6180339887, 9);
    expect(M.INV).toBeCloseTo(0.6180339887, 9);
  });
  it('erfüllt φ² = φ + 1, 1/φ = φ − 1 und φ³ = 2φ + 1', () => {
    expect(M.PHI ** 2).toBeCloseTo(M.PHI + 1, 12);
    expect(1 / M.PHI).toBeCloseTo(M.PHI - 1, 12);
    expect(M.PHI ** 3).toBeCloseTo(2 * M.PHI + 1, 12);
    expect(M.PHI ** 4).toBeCloseTo(6.854, 3);
  });
  it('goldener Winkel rund 137,508°', () => {
    expect(M.GOLDEN_ANGLE).toBeCloseTo(137.5078, 4);
    expect(360 / M.GOLDEN_ANGLE).toBeCloseTo(M.PHI ** 2, 10);
  });
});

describe('Strecke teilen', () => {
  it('beide Verhältnisse sind nur bei 61,8 % und 38,2 % gleich', () => {
    for (const t of [M.INV, 1 - M.INV]) {
      const d = M.division(10, t);
      expect(d.ab).toBeCloseTo(M.PHI, 9);
      expect(d.whole).toBeCloseTo(M.PHI, 9);
      expect(M.isGolden(d, 1e-6)).toBe(true);
    }
    for (const t of [0.5, 0.55, 0.7, 0.9, 0.3]) expect(M.isGolden(M.division(10, t))).toBe(false);
  });
  it('Major ist nie kleiner als Minor, Summe bleibt die Länge', () => {
    for (let t = 0.05; t <= 0.95; t += 0.01) {
      const d = M.division(7, t);
      expect(d.major).toBeGreaterThanOrEqual(d.minor);
      expect(d.major + d.minor).toBeCloseTo(7, 12);
      expect(d.ab).toBeCloseTo(d.major / d.minor, 12);
    }
  });
  it('20 cm: 12,36 cm und 7,64 cm', () => {
    const p = M.goldenParts(20);
    expect(p.major).toBeCloseTo(12.3607, 4);
    expect(p.minor).toBeCloseTo(7.6393, 4);
  });
  it('Extremwerte bleiben endlich', () => {
    for (const t of [-1, 0, 1, 2]) expect(Number.isFinite(M.division(10, t).ab)).toBe(true);
  });
  it('Meldungen: Halbieren, golden, verdeckt', () => {
    expect(divMessage(base(), { len: 10, t: 0.5 }).text).toContain('Ganzes : a = 2');
    expect(divMessage(base(), { len: 10, t: 0.618 }).tone).toBe('ok');
    expect(divMessage(base(true), { len: 10, t: 0.618 }).text).not.toMatch(/1,6|0,6/);
    expect(divResult(base(), { len: 20, t: 0.618 })).toContain('12,36 cm');
    expect(divData({ len: 10, t: 0.75 }).ab).toBe(3);
  });
});

describe('Konstruktionen', () => {
  it('innere Teilung: T teilt AB golden, D liegt auf AC', () => {
    for (const L of [4, 8, 10, 13.5]) {
      const c = M.innerConstruction(L);
      expect(M.dist(c.A, c.T) / M.dist(c.T, c.B)).toBeCloseTo(M.PHI, 10);
      expect(M.dist(c.A, c.B) / M.dist(c.A, c.T)).toBeCloseTo(M.PHI, 10);
      expect(M.dist(c.C, c.D)).toBeCloseTo(L / 2, 10);
      expect(M.dist(c.B, c.C)).toBeCloseTo(L / 2, 10);
      expect(M.dist(c.A, c.D) + M.dist(c.D, c.C)).toBeCloseTo(M.dist(c.A, c.C), 10);
      expect(M.dist(c.A, c.C)).toBeCloseTo((L * Math.sqrt(5)) / 2, 10);
      expect(c.T[1]).toBeCloseTo(0, 12);
    }
  });
  it('äußere Teilung: AB ist Major von AE', () => {
    for (const L of [4, 10, 17]) {
      const c = M.outerConstruction(L);
      expect(M.dist(c.M, c.C)).toBeCloseTo(M.dist(c.M, c.E), 10);
      expect(M.dist(c.A, c.E) / M.dist(c.A, c.B)).toBeCloseTo(M.PHI, 10);
      expect(M.dist(c.A, c.B) / M.dist(c.B, c.E)).toBeCloseTo(M.PHI, 10);
      expect(c.E[1]).toBe(0);
    }
  });
  it('die Kreisbögen erreichen D, T und E', () => {
    const on = (a: M.ArcSpec, p: M.Pt) => {
      expect(M.dist(a.c, p)).toBeCloseTo(a.r, 9);
      let ang = Math.atan2(p[1] - a.c[1], p[0] - a.c[0]);
      while (ang < a.from - 1e-9) ang += 2 * Math.PI;
      expect(ang).toBeLessThanOrEqual(a.to + 1e-9);
    };
    const i = M.innerConstruction(10);
    on(i.arcs.cd!, i.D);
    on(i.arcs.cd!, i.B);
    on(i.arcs.at!, i.D);
    on(i.arcs.at!, i.T);
    const o = M.outerConstruction(10);
    on(o.arcs.ce!, o.C);
    on(o.arcs.ce!, o.E);
  });
  it('Längentabelle und Meldungen', () => {
    for (const kind of ['innen', 'aussen'] as const) {
      expect(STEP_TEXTS[kind]).toHaveLength(M.CONSTRUCTION_STEPS);
      expect(buildLengths({ kind, step: 5, len: 10, grow: 1 }).every((l) => l.value > 0)).toBe(true);
      expect(buildMessage(base(), { kind, step: 5, len: 10, grow: 1 }).tone).toBe('ok');
      expect(buildResult(base(), { kind, step: 5, len: 10, grow: 1 })).toContain('1,6180');
    }
  });
});

describe('Rechtecke und Spirale', () => {
  it('goldenes Rechteck: jeder Rest ist wieder golden, nie fertig', () => {
    const c = M.cutSquares(M.PHI, 1, 9);
    expect(c.done).toBe(false);
    expect(c.squares).toHaveLength(9);
    for (const r of c.ratios) expect(r).toBeCloseTo(M.PHI, 6);
    for (let i = 1; i < c.squares.length; i++) expect(c.squares[i]!.s / c.squares[i - 1]!.s).toBeCloseTo(M.INV, 6);
    expect(c.squares.map((s) => s.side).slice(0, 4)).toEqual(['left', 'top', 'right', 'bottom']);
  });
  it('Flächen: Quadrate und Rest füllen das Rechteck', () => {
    for (const { w, h } of Object.values(M.RATIOS)) {
      for (let d = 0; d <= 9; d++) {
        const c = M.cutSquares(w, h, d);
        const rest = c.done ? 0 : c.rests.length ? c.rests.at(-1)!.w * c.rests.at(-1)!.h : w * h;
        expect(c.squares.reduce((a, s) => a + s.s * s.s, 0) + rest).toBeCloseTo(w * h, 6);
        for (const s of c.squares) {
          expect(s.x).toBeGreaterThanOrEqual(-1e-9);
          expect(s.x + s.s).toBeLessThanOrEqual(w + 1e-9);
          expect(s.y + s.s).toBeLessThanOrEqual(h + 1e-9);
        }
      }
    }
  });
  it('3 : 2 geht auf, DIN A4 ergibt 1,414 und 2,414', () => {
    const c = M.cutSquares(3, 2, 9);
    expect(c.done).toBe(true);
    expect(c.squares).toHaveLength(3);
    const a4 = M.cutSquares(297, 210, 4);
    expect(a4.ratios[0]).toBeCloseTo(1.4143, 4);
    expect(a4.ratios[1]).toBeCloseTo(2.4138, 4);
    expect(a4.ratios[2]).toBeCloseTo(1.4138, 4);
  });
  it('Viertelkreise schließen aneinander an', () => {
    const sq = M.cutSquares(M.PHI, 1, 8).squares;
    for (let i = 0; i + 1 < sq.length; i++) {
      const end = M.arcPoint(sq[i]!, sq[i]!.to);
      const start = M.arcPoint(sq[i + 1]!, sq[i + 1]!.from);
      expect(M.dist(end, start)).toBeLessThan(1e-9);
    }
  });
  it('logarithmische Spirale geht durch die Anfangspunkte aller Viertelkreise', () => {
    const sp = M.logSpiral();
    const sq = M.cutSquares(M.PHI, 1, 7).squares;
    const pts = sp.points(2, 24);
    for (let k = 0; k < 7; k++) expect(M.dist(pts[k * 24]!, M.arcPoint(sq[k]!, sq[k]!.from))).toBeLessThan(1e-9);
    // je Vierteldrehung Faktor 1/φ
    expect(M.dist(pts[24]!, sp.o) / M.dist(pts[0]!, sp.o)).toBeCloseTo(M.INV, 10);
    expect(M.dist(pts[96]!, sp.o) / M.dist(pts[0]!, sp.o)).toBeCloseTo(1 / M.SPIRAL_PER_TURN, 10);
  });
  it('Meldungen nennen DIN A4 nicht golden und schweigen verdeckt', () => {
    expect(rectMessage(base(), { ratio: 'a4', depth: 4, spiral: 'keine' }).text).toContain('kein goldenes Rechteck');
    expect(rectMessage(base(true), { ratio: 'gold', depth: 4, spiral: 'keine' }).text).not.toContain('golden');
    expect(rectResult(base(), { ratio: 'gold', depth: 4, spiral: 'keine' })).toContain('1,618');
    expect(rectData({ ratio: 'v169', depth: 3, spiral: 'keine' }).ratios[0]).toBeCloseTo(16 / 9, 10);
    for (const k of Object.keys(M.RATIOS) as M.RatioId[]) {
      expect(RECT_NAMES[k].de).toBeTruthy();
      expect(RECT_TILES[k]).toHaveLength(2);
    }
  });
});

describe('Fünfeck', () => {
  const p = M.pentagon(1);
  it('Seite, Diagonale und Winkel', () => {
    expect(p.side).toBeCloseTo(2 * Math.sin(Math.PI / 5), 12);
    expect(p.diagonal / p.side).toBeCloseTo(M.PHI, 12);
    expect(M.angleAt(p.v[4]!, p.v[0]!, p.v[1]!)).toBeCloseTo(108, 8);
    expect(M.angleAt(p.v[2]!, p.v[0]!, p.v[3]!)).toBeCloseTo(36, 8);
  });
  it('Diagonalen teilen sich golden', () => {
    for (let i = 0; i < 5; i++) {
      const a = p.v[(i + 1) % 5]!;
      const b = p.v[(i + 3) % 5]!;
      const x = p.inner[(i + 4) % 5]!;
      const x2 = p.inner[i]!;
      for (const q of [x, x2]) {
        const l = M.dist(a, q);
        const r = M.dist(q, b);
        if (Math.abs(l + r - M.dist(a, b)) > 1e-9) continue;
        expect(Math.max(l, r) / Math.min(l, r)).toBeCloseTo(M.PHI, 8);
      }
    }
    const data = pentaData({ view: 'teilung', side: 5, level: 1 });
    expect(data[3]!.value).toBeCloseTo(M.PHI, 8);
    expect(data[4]!.value).toBeCloseTo(M.PHI, 8);
    expect(data[1]!.value + data[2]!.value).toBeCloseTo(data[0]!.value, 8);
  });
  it('inneres Fünfeck ist um φ² kleiner und lässt sich wiederholen', () => {
    const inner = innerOf(p.v);
    expect(M.dist(inner[0]!, inner[1]!) / p.side).toBeCloseTo(1 / M.PHI ** 2, 10);
    const inner2 = innerOf(inner);
    expect(M.dist(inner2[0]!, inner2[1]!) / p.side).toBeCloseTo(1 / M.PHI ** 4, 10);
  });
  it('goldene Dreiecke: 36° an der Spitze, Schenkel : Basis = φ, immer kleiner', () => {
    const list = M.goldenTriangles(5, 4);
    list.forEach(({ tri: [top, l, r], d }, i) => {
      expect(M.angleAt(l, top, r)).toBeCloseTo(36, 8);
      expect(M.angleAt(top, l, r)).toBeCloseTo(72, 8);
      expect(M.dist(top, l) / M.dist(l, r)).toBeCloseTo(M.PHI, 8);
      expect(M.angleAt(r, l, d)).toBeCloseTo(36, 8);
      expect(M.dist(l, r)).toBeCloseTo(4 / M.PHI ** i, 8);
    });
  });
  it('Werte und Meldungen aller vier Ansichten', () => {
    for (const view of ['diagonale', 'teilung', 'dreieck', 'stern'] as const) {
      const s: PentaState = { view, side: 6, level: 4 };
      expect(pentaData(s).length).toBeGreaterThan(2);
      expect(pentaMessage(base(), s).text.length).toBeGreaterThan(10);
      expect(pentaResult(base(), s)).not.toContain('undefined');
      expect(pentaMessage(base(true), s).text).not.toContain('φ');
    }
    expect(pentaData({ view: 'diagonale', side: 6, level: 1 })[1]!.value).toBeCloseTo(9.708, 3);
  });
});

describe('Fibonacci und Kettenbruch', () => {
  const big = (n: number, a = 1n, b = 1n): bigint[] => {
    const f = [a, b];
    while (f.length < n) f.push(f.at(-1)! + f.at(-2)!);
    return f.slice(0, n);
  };
  it('gleich der Rechnung mit ganzen Zahlen', () => {
    expect(M.fibonacci(20)).toEqual(big(20).map(Number));
    expect(M.fibonacci(12, 1, 3)).toEqual(big(12, 1n, 3n).map(Number));
    expect(M.fibonacci(1)).toEqual([1]);
    expect(M.fibonacci(0)).toEqual([]);
    expect(M.fibonacci(10)).toEqual([1, 1, 2, 3, 5, 8, 13, 21, 34, 55]);
  });
  it('Quotienten abwechselnd unter und über φ, immer näher', () => {
    for (const [a, b] of [[1, 1], [1, 3], [5, 2], [9, 9]] as const) {
      const q = M.quotients(20, a, b);
      for (let i = 3; i < q.length; i++) {
        expect((q[i]! - M.PHI) * (q[i - 1]! - M.PHI)).toBeLessThan(0);
        expect(Math.abs(q[i]! - M.PHI)).toBeLessThan(Math.abs(q[i - 1]! - M.PHI));
      }
    }
  });
  it('89 : 55 ≈ 1,6182', () => {
    expect(M.quotients(11).at(-1)!).toBeCloseTo(1.61818, 5);
  });
  it('Kettenbruch gleich Fibonacci-Quotient', () => {
    for (let d = 1; d <= 12; d++) {
      let v = 1;
      for (let i = 0; i < d; i++) v = 1 + 1 / v;
      const c = M.continued(d);
      expect(c.value).toBeCloseTo(v, 12);
      const f = M.fibonacci(d + 2);
      expect([c.p, c.q]).toEqual([f[d + 1], f[d]]);
    }
    expect(chainMath(3)).toHaveLength(2);
  });
  it('Meldungen', () => {
    expect(fiboMessage(base(), { view: 'quotient', n: 10, a1: 1, a2: 3 }).tone).toBe('ok');
    expect(fiboMessage(base(true), { view: 'quotient', n: 10, a1: 1, a2: 1 }).text).not.toContain('φ');
    expect(fiboResult(base(), { view: 'quotient', n: 11, a1: 1, a2: 1 })).toContain('89 : 55');
    expect(fiboResult(base(), { view: 'kette', n: 5, a1: 1, a2: 1 })).toContain('13 : 8');
    expect(fiboData({ view: 'quotient', n: 6, a1: 1, a2: 1 }).f).toEqual([1, 1, 2, 3, 5, 8]);
  });
});

describe('Blattstellung', () => {
  it('Kerne liegen mit Abstand √k im Winkelschritt', () => {
    const p = M.phyllotaxis(50, 100);
    p.forEach(([x, y], i) => {
      expect(Math.hypot(x, y)).toBeCloseTo(Math.sqrt(i + 1), 10);
      const a = ((i + 1) * 100 * Math.PI) / 180;
      expect(x).toBeCloseTo(Math.sqrt(i + 1) * Math.cos(a), 9);
    });
  });
  it('beim goldenen Winkel sind die Spiralzahlen Fibonacci-Zahlen', () => {
    for (const n of [100, 200, 250]) for (const d of M.spacing(n, M.GOLDEN_ANGLE).arms) expect(M.isFibonacci(d)).toBe(true);
    for (const d of M.spacing(200, 137.5).arms) expect(M.isFibonacci(d)).toBe(true);
  });
  it('90° ergibt vier Strahlen', () => {
    expect(M.spacing(120, 90).arms).toContain(4);
    expect(simpleTurn(90)).toEqual({ p: 1, q: 4 });
    expect(simpleTurn(137.5)).toBeNull();
  });
  it('der goldene Winkel füllt gleichmäßiger als glatte Winkel', () => {
    const gold = M.spacing(200, M.GOLDEN_ANGLE).min;
    for (const a of [90, 120, 135, 144, 150, 180]) expect(M.spacing(200, a).min).toBeLessThan(gold);
  });
  it('Meldungen', () => {
    expect(isGoldenAngle(137.5)).toBe(true);
    expect(leafMessage(base(), { angle: 137.5, count: 200, form: 'kerne', arms: true }).tone).toBe('ok');
    expect(leafMessage(base(), { angle: 90, count: 100, form: 'kerne', arms: true }).text).toContain('4 gerade Strahlen');
    expect(leafMessage(base(true), { angle: 90, count: 100, form: 'kerne', arms: true }).text).not.toContain('Strahlen');
    expect(leafResult(base(), { angle: 137.5, count: 200, form: 'kerne', arms: true })).toContain('Spiralen');
  });
});

describe('Nachmessen', () => {
  const st = (object: MeasureState['object']): MeasureState => ({ object, l1: 24, l2: 15, error: 1, pick: 0 });
  it('bekannte Verhältnisse', () => {
    const q = (id: M.MeasureId) => M.MEASURES[id].long / M.MEASURES[id].short;
    expect(q('karte')).toBeCloseTo(1.586, 3);
    expect(M.deviation(q('karte'))).toBeCloseTo(-1.99, 2);
    expect(q('a4')).toBeCloseTo(Math.SQRT2, 2);
    expect(q('breitbild')).toBeCloseTo(16 / 9, 10);
    expect(M.deviation(q('breitbild'))).toBeCloseTo(9.87, 2);
    expect(q('monitor')).toBeCloseTo(1.6, 10);
    expect(q('grundriss')).toBeCloseTo(9 / 4, 2);
    expect(q('front')).toBeCloseTo(9 / 4, 2);
    expect(q('pyramide')).toBeCloseTo(1.618, 2);
  });
  it('Literaturwerte sind als Entwurf gekennzeichnet', () => {
    for (const id of ['grundriss', 'front', 'giebel', 'pyramide'] as const) {
      expect((M.MEASURES[id] as M.Measured).draft).toBe(true);
      expect(measureMessage(base(), st(id)).text).toContain('Entwurf');
    }
  });
  it('Messfehler: Spanne enthält den Wert und wächst', () => {
    const r1 = M.range(30, 20, 1);
    const r3 = M.range(30, 20, 3);
    expect(r1.lo).toBeCloseTo(1.4703, 4);
    expect(r1.hi).toBeCloseTo(1.5303, 4);
    expect(r3.lo).toBeLessThan(r1.lo);
    expect(r3.hi).toBeGreaterThan(r1.hi);
    expect(M.range(30, 20, 0)).toEqual({ lo: 1.5, hi: 1.5 });
  });
  it('eigene Messung ordnet lang und kurz selbst', () => {
    expect(measured({ ...st('eigen'), l1: 10, l2: 30 })).toMatchObject({ long: 30, short: 10 });
    expect(measured(st('nautilus'))).toBeNull();
    expect(measureResult(base(), st('karte'))).toContain('1,586');
  });
  it('Schönheitsversuch: das goldene Rechteck ist eines von fünf', () => {
    expect(CHOICE_RATIOS).toHaveLength(5);
    expect(CHOICE_RATIOS[PHI_CHOICE - 1]).toBe(M.PHI);
    expect(measureMessage(base(), { ...st('wahl'), pick: 2 }).text).toContain('umstritten');
  });
  it('Nautilus: Wachstum 3 statt φ⁴', () => {
    const p = spiralPoints(M.NAUTILUS_PER_TURN, 2, 90);
    expect(Math.hypot(...p[90]!) / Math.hypot(...p[0]!)).toBeCloseTo(3, 9);
    expect(measureMessage(base(), st('nautilus')).text).toContain('keine goldene');
    expect(measureResult(base(), st('nautilus'))).toContain('6,85');
  });
});

describe('Herleitung', () => {
  it('sechs Schritte, verdeckt nur bis zur Gleichung', () => {
    expect(STEPS).toHaveLength(6);
    expect(visibleSteps(6, true)).toBe(4);
    expect(visibleSteps(6, false)).toBe(6);
    expect(visibleSteps(0, false)).toBe(1);
    expect(numberMessage(base(true), { step: 6, picture: 'quadrat' }).text).not.toMatch(/1,618|0,618/);
    expect(numberResult(base(), { step: 6, picture: 'quadrat' })).toContain('2,618034');
    expect(numberResult(base(), { step: 6, picture: 'rest' })).toContain('0,618034');
  });
});

describe('Aufgaben', () => {
  const nums = Array.from({ length: MAX_TASK }, (_, i) => i + 1);
  it('zwölf Arten, zwei Niveaus, Art hängt an der Nummer', () => {
    expect(TASK_TYPES).toBe(12);
    expect(BASIC_TYPES).toHaveLength(6);
    for (const n of nums) expect(makeTask(n).type).toBe((n - 1) % 12);
    expect(makeTask(1).level).toBe('basic');
    expect(makeTask(7).level).toBe('adv');
  });
  it('für 1 … 999: Lösung wird angenommen, falsche Antworten nicht', () => {
    for (const n of nums) {
      const t = makeTask(n);
      expect(checkTask(t, String(t.answer))).toBe('ok');
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe('ok');
      if (t.options) {
        for (let i = 1; i <= t.options.length; i++) if (i !== t.answer) expect(checkTask(t, String(i))).toBe('no');
      } else expect(checkTask(t, String(t.answer + Math.max(1, Math.abs(t.answer) * 0.05)))).toBe('no');
    }
  });
  it('Antworten sind eindeutig, Texte vollständig', () => {
    for (const n of nums) {
      const t = makeTask(n);
      for (const lang of ['de', 'en'] as const) {
        expect(t.question[lang]).toBeTruthy();
        expect(t.solution[lang]).toBeTruthy();
        expect(`${t.question[lang]} ${t.solution[lang]}`).not.toMatch(/undefined|NaN|\^|_/);
        if (t.options) expect(new Set(t.options.map((o) => o[lang])).size).toBe(t.options.length);
      }
    }
  });
  it('Lösungstext enthält die Antwort', () => {
    for (const n of nums) {
      const t = makeTask(n);
      if (t.options) {
        expect(t.solution.de).toContain(t.options[t.answer - 1]!.de.replace(/\.$/, ''));
        continue;
      }
      const shown = t.answer.toFixed(t.places).replace('.', ',');
      expect(t.solution.de, `Aufgabe ${n}: ${t.solution.de}`).toContain(shown);
    }
  });
  it('unabhängig nachgerechnet', () => {
    for (const n of nums) {
      const t = makeTask(n);
      const q = t.question.de.replace(/,(\d)/g, '.$1');
      const found = (q.match(/\d+(\.\d+)?/g) ?? []).map(Number);
      if (t.type === 0) expect(t.answer).toBeCloseTo(found[0]! / phiRef, 0);
      if (t.type === 1) expect(t.answer).toBeCloseTo(found[0]! - found[0]! / phiRef, 0);
      if (t.type === 2) expect(t.answer).toBeCloseTo(found[0]! * phiRef, 0);
      if (t.type === 5) expect(t.answer).toBe(found.at(-1)! + found.at(-2)!);
      if (t.type === 6) {
        const [a, b, k] = found as [number, number, number];
        const f = [a, b];
        while (f.length < k) f.push(f.at(-1)! + f.at(-2)!);
        expect(t.answer).toBeCloseTo(f[k - 1]! / f[k - 2]!, 2);
      }
    }
  });
  it('Verhältnisprüfung passt zur Skizze und zur Antwort', () => {
    for (const n of nums.filter((x) => (x - 1) % 12 === 3)) {
      const t = makeTask(n);
      const s = t.sketch as { kind: 'segment'; share: number };
      const q = s.share / (1 - s.share);
      expect(t.answer).toBe(Math.abs(q - M.PHI) < 0.01 ? 1 : q < M.PHI ? 2 : 3);
    }
  });
  it('Algebra: nur die richtige Antwort hat den gesuchten Wert', () => {
    for (const a of ALGEBRA) {
      for (const [, w] of a.wrong) expect(Math.abs(w - a.value)).toBeGreaterThan(0.01);
    }
  });
  it('Mythen: jede Antwortmöglichkeit verschieden', () => {
    for (const m of MYTHS) expect(new Set([m.right.de, ...m.wrong.map((w) => w.de)]).size).toBe(3);
  });
  it('Eingaben mit Einheit, Komma und Unsinn', () => {
    expect(parseAnswer('12,4 cm')).toBe(12.4);
    expect(parseAnswer('137,5°')).toBe(137.5);
    expect(parseAnswer('9,9 %')).toBe(9.9);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('abc')).toBeNull();
    expect(parseAnswer('1e5')).toBeNull();
    expect(checkTask(makeTask(1), 'x')).toBe('invalid');
    expect(makeTask(-5).type).toBe(0);
    expect(makeTask(1e9)).toEqual(makeTask(MAX_TASK));
    expect(makeTask(Number.NaN)).toEqual(makeTask(1));
  });
  it('Lösung erst nach richtig oder zwei Fehlversuchen', () => {
    expect(showsSolution({ verdict: null, tries: 0 })).toBe(false);
    expect(showsSolution({ verdict: 'no', tries: 1 })).toBe(false);
    expect(showsSolution({ verdict: 'no', tries: 2 })).toBe(true);
    expect(showsSolution({ verdict: 'ok', tries: 1 })).toBe(true);
  });
});

describe('Bilder, Beispiele und Regler', () => {
  it('jedes Bild hat eine Unterschrift', () => {
    for (const k of Object.keys(IMAGES)) expect(CAPTIONS[k as keyof typeof IMAGES].en).toBeTruthy();
    expect(Object.keys(IMAGES).length).toBeGreaterThanOrEqual(30);
  });
  it('jeder Wert eines Beispiels kommt unverändert an', () => {
    const params = simulation.params;
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    for (const preset of PRESETS) {
      for (const [k, v] of Object.entries(preset.values)) {
        const def = params.find((d) => d.key === k);
        expect(def, `${preset.id}.${k}`).toBeDefined();
        expect(sanitize(def!, v), `${preset.id}.${k}`).toBe(v);
      }
    }
  });
  it('unsinnige Werte aus Links werden begrenzt', () => {
    const fix = (key: string, value: unknown) => sanitize(simulation.params.find((d) => d.key === key)!, value);
    expect(fix('t', 99)).toBe(0.95);
    expect(fix('w', -5)).toBe(90);
    expect(fix('qn', 1e12)).toBe(MAX_TASK);
    expect(fix('mode', 'x')).toBe('teilen');
    expect(fix('cnt', -1)).toBe(10);
    expect(fix('l1', 'abc')).toBe(24);
    expect(Object.keys(defaultValues(simulation.params)).length).toBe(simulation.params.length);
  });
  it('Abspielen: Grenzen passen zu den Reglern', () => {
    for (const mode of ['teilen', 'zahl', 'bau', 'rechteck', 'fibo', 'blatt']) {
      const m = moving({ mode, fa: 'quotient', fm: 'diagonale' })!;
      const p = simulation.params.find((x) => x.key === m.key) as { min: number; max: number };
      expect(m.min).toBeGreaterThanOrEqual(p.min);
      expect(m.max).toBeLessThanOrEqual(p.max);
    }
    expect(moving({ mode: 'messen' })).toBeNull();
    expect(moving({ mode: 'ueben' })).toBeNull();
    expect(moving({ mode: 'fuenfeck', fm: 'diagonale' })).toBeNull();
    expect(moving({ mode: 'fuenfeck', fm: 'stern' })).not.toBeNull();
  });
});
