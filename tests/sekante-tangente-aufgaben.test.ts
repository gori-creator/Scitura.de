import { describe, expect, it } from 'vitest';
import { normalLine, SIDES, sameLimit, slopeAngle, tangentLine, trail, trailSlope, FUNCTIONS, type SideId } from '../src/simulations/mathematik/sekante-tangente/model';
import { quotient } from '../src/simulations/mathematik/sekante-tangente/scene-sides';
import { ADVANCED_TYPES, BASIC_TYPES, checkTask, makeTask, parseAnswer, quadText } from '../src/simulations/mathematik/sekante-tangente/tasks';

const num = (f: (x: number) => number, x: number, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);

describe('Sekante und Tangente: neue Ansichten', () => {
  it('Tangente an x² bei 1 ist y = 2x − 1, Normale y = −0,5x + 1,5', () => {
    const { f, df } = FUNCTIONS.x2;
    expect(tangentLine(f, df, 1)).toEqual({ m: 2, b: -1 });
    expect(normalLine(f, df, 1)).toEqual({ m: -0.5, b: 1.5 });
    expect(normalLine(f, df, 0)).toBeNull();
    expect(slopeAngle(1)).toBeCloseTo(45, 12);
  });
  it('Grenzwerte von links und rechts passen zu den Differenzenquotienten', () => {
    for (const id of Object.keys(SIDES) as SideId[]) {
      const d = SIDES[id];
      for (const [sign, lim] of [[-1, d.left], [1, d.right]] as const) {
        if (Number.isFinite(lim)) expect(quotient(id, 1e-6, sign)).toBeCloseTo(lim, 4);
        else expect(quotient(id, 1e-6, sign)).toBeGreaterThan(1000);
      }
    }
    expect((Object.keys(SIDES) as SideId[]).filter((id) => sameLimit(SIDES[id]))).toEqual(['x2', 'smooth']);
  });
  it('Bergstrecke: Ableitung stimmt, Steigungen bleiben befahrbar', () => {
    for (let x = 0; x <= 200; x += 5) {
      expect(trailSlope(x)).toBeCloseTo(num(trail, x), 6);
      expect(Math.abs(trailSlope(x))).toBeLessThan(0.51);
      expect(trail(x)).toBeGreaterThan(0);
    }
  });
});

describe('Sekante und Tangente: Aufgaben', () => {
  const all = ([1, 2] as const).flatMap((lv) => Array.from({ length: 400 }, (_, i) => makeTask(i + 1, lv)));
  it('alle Arten kommen vor, Lösungen gelten, falsche nicht', () => {
    expect(new Set(all.map((t) => t.type)).size).toBe(new Set([...BASIC_TYPES, ...ADVANCED_TYPES]).size);
    for (const t of all) {
      expect(Number.isFinite(t.answer), t.question.de).toBe(true);
      for (const s of [String(t.answer), String(t.answer).replace('.', ',').replace('-', '−')]) expect(checkTask(t, s).ok, `${t.question.de} ${s}`).toBe(true);
      expect(checkTask(t, String(t.answer + 1)).ok).toBe(false);
      if (!t.choices) expect(checkTask(t, String(-t.answer)).ok).toBe(t.answer === 0);
      else {
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(new Set(t.choices.map((c) => c.de)).size, t.question.de).toBe(t.choices.length);
      }
      for (const x of [t.question, t.solution, t.hint]) for (const s of [x.de, x.en]) expect(s).not.toMatch(/NaN|undefined|-\d|Infinity|\+ −|--/);
      if (!t.choices && t.type !== 'angle') expect(t.solution.de).toMatch(/\d$|%|°|m\/s|\.$/);
    }
  });
  it('Kurven der Skizzen haben in P die gezeichnete Steigung', () => {
    for (const t of all) {
      const s = t.sketch;
      if (s.kind !== 'plot' || s.curve?.kind !== 'quad') continue;
      const c = s.curve;
      const f = (x: number) => c.a * x * x + c.b * x + c.c;
      for (const q of s.points ?? []) expect(f(q.x)).toBeCloseTo(q.y, 9);
      for (const l of s.lines ?? []) if (l.role === 'tan' && s.points) expect(num(f, l.x)).toBeCloseTo(l.m, 6);
    }
  });
  it('wahr und falsch kommen etwa gleich oft vor', () => {
    const t = all.filter((x) => x.type === 'truth' || x.type === 'truthAdv');
    const yes = t.filter((x) => x.answer === 1).length / t.length;
    expect(yes).toBeGreaterThan(0.3);
    expect(yes).toBeLessThan(0.7);
  });
  it('liest Zahlen in üblichen Schreibweisen', () => {
    expect(parseAnswer('−1/2')).toBe(-0.5);
    expect(parseAnswer('m = 2,5')).toBe(2.5);
    expect(parseAnswer('12 %')).toBe(12);
    expect(parseAnswer('7 m/s')).toBe(7);
    expect(parseAnswer('abc')).toBeNull();
    expect(parseAnswer('1/0')).toBeNull();
  });
  it('schreibt Terme wie im Heft', () => {
    expect(quadText(1, -2, 0, 'de')).toBe('x² − 2x');
    expect(quadText(-1, 0, 3, 'de')).toBe('−x² + 3');
    expect(quadText(0.5, 1, -1, 'en')).toBe('0.5x² + x − 1');
  });
});
