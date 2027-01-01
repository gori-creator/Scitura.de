import { describe, expect, it } from 'vitest';
import { ADVANCED_TYPES, BASIC_TYPES, checkTask, makeTask, parseAnswer } from '../src/simulations/mathematik/kugeln/tasks';
import { centreText, EARTH, FORMS, formSteps, generalText, horizon, latitude, ORBITS, pair } from '../src/simulations/mathematik/kugeln/views';

/** Linke Seite minus rechte Seite einer Gleichung in x₁, x₂, x₃ an der Stelle v. */
function residual(text: string, v: readonly number[]): number {
  const side = (s: string) => {
    const js = s.replace(/−/g, '-').replace(/,/g, '.').replace(/(\d)(?=[x(])/g, '$1*').replace(/²/g, '**2').replace(/x([₁₂₃])/g, (_, k: string) => `(${v['₁₂₃'.indexOf(k)]})`);
    return Function(`return ${js}`)() as number;
  };
  const [l, r] = text.split(' = ') as [string, string];
  return side(l) - side(r);
}
const POINTS = [[0, 0, 0], [1, 2, 3], [-2, 5, 1], [4, -3, 0.5]];

describe('Kugeln: neue Ansichten', () => {
  it('allgemeine Form, Zwischenschritt und Mittelpunktsform sind dieselbe Gleichung', () => {
    for (const f of FORMS) {
      const steps = formSteps(f, 'de');
      expect(steps).toHaveLength(4);
      for (const v of POINTS) {
        const want = v.reduce((s, x, k) => s + (x - f.m[k]!) ** 2, 0) - f.r2;
        for (const t of [generalText(f, 'de'), steps[1]!.lines[0]!, centreText(f, 'de')]) expect(residual(t, v), t).toBeCloseTo(want, 9);
        for (const t of steps[2]!.lines.slice(0, -1)) expect(residual(t, v), t).toBeCloseTo(0, 9);
      }
      for (const l of ['de', 'en'] as const) for (const s of formSteps(f, l)) for (const x of s.lines) expect(x).not.toMatch(/NaN|undefined|-\d|\+ −|\b1x/);
    }
    expect(formSteps(FORMS[0]!, 'de')[2]!.lines.at(-1)).toBe('rechts: −5 + 1 + 4 + 9 = 9');
    expect(formSteps(FORMS[4]!, 'de')[3]!.lines[1]).toContain('nur ein Punkt');
    expect(formSteps(FORMS[5]!, 'de')[3]!.lines[1]).toContain('keine Kugel');
  });
  it('Breitenkreis: d² + ρ² = R², 60° ist der halbe Äquator', () => {
    for (const phi of [0, 23.5, 52.5, 89.5, 90]) {
      const q = latitude(phi);
      expect(Math.hypot(q.d, q.rho)).toBeCloseTo(EARTH, 6);
    }
    expect(latitude(60).rho / EARTH).toBeCloseTo(0.5, 12);
    expect(latitude(0).len).toBeCloseTo(40030, 0);
    expect(latitude(90).len).toBe(0);
  });
  it('Satellit: Tangente steht senkrecht auf dem Radius, nie mehr als die Hälfte sichtbar', () => {
    for (const h of Object.values(ORBITS)) {
      const q = horizon(h);
      const s = EARTH + h;
      expect(q.d * (s - q.d)).toBeCloseTo(q.rho * q.rho, 3);
      expect(Math.hypot(s - q.d, q.rho)).toBeCloseTo(q.t, 6);
      // Kugelkappe: 2πR(R − d) von 4πR²
      expect(q.share).toBeCloseTo((EARTH - q.d) / (2 * EARTH), 12);
      expect(q.share).toBeLessThan(0.5);
    }
    expect(horizon(ORBITS.gps).share).toBeCloseTo(0.38, 2);
  });
  it('zwei Kugeln: alle Lagen, Schnittkreis liegt auf beiden', () => {
    expect([pair(10, 5, 4), pair(9, 5, 4), pair(6, 5, 4), pair(1, 5, 4), pair(0.5, 5, 4), pair(0, 5, 4), pair(0, 4, 4)].map((q) => q.kind)).toEqual(['apart', 'outer', 'circle', 'inner', 'inside', 'inside', 'same']);
    for (const [a, r1, r2] of [[6, 5, 4], [5, 3, 4], [2, 5, 4], [7, 7, 1]] as const) {
      const q = pair(a, r1, r2);
      if (q.kind !== 'circle') continue;
      expect(Math.hypot(q.x, q.rho)).toBeCloseTo(r1, 9);
      expect(Math.hypot(a - q.x, q.rho)).toBeCloseTo(r2, 9);
    }
  });
});

describe('Kugeln: Aufgaben', () => {
  const all = ([1, 2] as const).flatMap((lv) => Array.from({ length: 400 }, (_, i) => makeTask(i + 1, lv)));
  const vec = (s: string) => s.replace(/−/g, '-').split('|').map((x) => Number(x.trim()));
  const pts = (s: string) => [...s.matchAll(/[MPB=] ?\(([^()]*\|[^()]*)\)/g)].map((m) => vec(m[1]!));
  /** Normalenvektor aus „2x₁ − x₂ + 2x₃“. */
  const normal = (s: string) => [0, 1, 2].map((k) => residual(`${s} = 0`, [0, 1, 2].map((i) => (i === k ? 1 : 0))));
  const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i]!, 0);
  it('alle Arten kommen vor, Lösungen gelten, falsche nicht', () => {
    expect(new Set(all.map((t) => t.type)).size).toBe(BASIC_TYPES.length + ADVANCED_TYPES.length);
    for (const t of all) {
      expect(Number.isFinite(t.answer), t.question.de).toBe(true);
      for (const s of [String(t.answer), String(t.answer).replace('.', ',').replace('-', '−')]) expect(checkTask(t, s).ok, `${t.question.de} ${s}`).toBe(true);
      expect(checkTask(t, String(t.answer + 10)).ok).toBe(false);
      if (t.choices) {
        expect(t.answer).toBeGreaterThan(0);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(new Set(t.choices.map((c) => c.de)).size, t.question.de).toBe(t.choices.length);
      }
      for (const x of [t.question, t.solution, t.hint, ...(t.choices ?? [])]) for (const s of [x.de, x.en]) expect(s).not.toMatch(/NaN|undefined|-\d|Infinity|\+ −|--|−0\b|\b1x/);
      for (const s of [t.question.en, t.solution.en]) expect(s).not.toMatch(/·| \| \d/);
    }
  });
  it('Aufgaben aus dem Text nachgerechnet', () => {
    const seen = new Set<string>();
    for (const t of all) {
      const q = t.question.de;
      const eq = q.split('. ')[0]!;
      const radius = Number(/r = (\d+)/.exec(q)?.[1]);
      const P = pts(q);
      if (t.type === 'radius') expect(Number(/= (\d+)/.exec(eq)![1])).toBe(t.answer ** 2);
      else if (t.type === 'centre') {
        const m = vec(t.choices![t.answer - 1]!.de.slice(1, -1));
        expect(residual(eq, m)).toBeCloseTo(-Number(/= (\d+)/.exec(eq)![1]), 9);
      } else if (t.type === 'general') {
        // Radius aus drei Werten: f(v) = |v − m|² − r²
        const c = residual(eq, [0, 0, 0]);
        const m = [0, 1, 2].map((k) => -(residual(eq, [0, 1, 2].map((i) => (i === k ? 1 : 0))) - c - 1) / 2);
        expect(Math.sqrt(dot(m, m) - c)).toBeCloseTo(t.answer, 9);
      } else if (t.type === 'probe') {
        const d = P[0]!.map((x, i) => P[1]![i]! - x);
        expect(t.answer).toBe(Math.sign(dot(d, d) - radius ** 2) + 2);
      } else if (t.type === 'distance') {
        const d = P[0]!.map((x, i) => P[1]![i]! - x);
        expect(Math.sqrt(dot(d, d))).toBeCloseTo(t.answer, 9);
      } else if (t.type === 'planeDist' || t.type === 'planeCircle' || t.type === 'touch' || t.type === 'tangentC') {
        const [, left, right] = /[Ee]bene (.*?) = (c|−?\d+)/.exec(q)!;
        const n = normal(left!);
        const len = Math.hypot(...n);
        const M = P[0]!;
        const c = right === 'c' ? t.answer : Number(right!.replace('−', '-'));
        const d = Math.abs(dot(n, M) - c) / len;
        if (t.type === 'planeDist') expect(d).toBeCloseTo(t.answer, 9);
        else if (t.type === 'planeCircle') expect(Math.sqrt(radius ** 2 - d * d)).toBeCloseTo(t.answer, 9);
        else if (t.type === 'touch') {
          expect(d).toBeCloseTo(radius, 9);
          expect(t.answer).toBeGreaterThan(dot(n, M));
        } else expect(dot(n, P[1]!)).toBeCloseTo(c, 9);
      } else if (t.type === 'hit') {
        const [m, a] = [P[0]!, P[1]!];
        const d = [a[0]! - m[0]!, a[1]! - m[1]!, a[2]! + t.answer - m[2]!];
        expect(Math.hypot(...d)).toBeCloseTo(radius, 9);
        expect(d[2]).toBeGreaterThan(0);
      } else continue;
      seen.add(t.type);
    }
    expect(seen.size).toBe(10);
  });
  it('wahr und falsch kommen etwa gleich oft vor', () => {
    const t = all.filter((x) => x.type.startsWith('truth'));
    const yes = t.filter((x) => x.answer === 1).length / t.length;
    expect(yes).toBeGreaterThan(0.3);
    expect(yes).toBeLessThan(0.7);
  });
  it('liest Zahlen mit Einheit und Tausendertrennung', () => {
    expect(parseAnswer('−2')).toBe(-2);
    expect(parseAnswer('3186 km')).toBe(3186);
    expect(parseAnswer('r = 5')).toBe(5);
  });
});
