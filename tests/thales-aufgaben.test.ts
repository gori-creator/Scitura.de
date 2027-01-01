import { describe, expect, it } from 'vitest';
import { angleAt, type Point } from '../src/simulations/mathematik/thales/model';
import { ADVANCED_CLAIMS, ADVANCED_TYPES, BASIC_CLAIMS, BASIC_TYPES, checkTask, makeTask, parseAnswer } from '../src/simulations/mathematik/thales/tasks';
import { arcPos, beam, firstSpoil, goalCircle, LADDER, ladder, onArc, POSTS, SOLVES, SOLVE_STEPS } from '../src/simulations/mathematik/thales/views';

const rad = (d: number) => (d * Math.PI) / 180;
const at = (d: number, r = 1): Point => [r * Math.cos(rad(d)), r * Math.sin(rad(d))];

describe('Satz des Thales: neue Ansichten', () => {
  it('Torwinkel: auf dem ganzen Bogen gleich, am Mittelpunkt doppelt', () => {
    for (const [x, y] of [[3, 7], [0, 8], [-5, 1], [6, 9], [1, 1], [1.5, 2]] as const) {
      const q = goalCircle(x, y);
      expect(Math.hypot(x, y - q.k)).toBeCloseTo(q.r, 9);
      expect(Math.hypot(POSTS[0][0], q.k)).toBeCloseTo(q.r, 9);
      const back = onArc(q.k, arcPos(q.k, [x, y]));
      expect(back[0]).toBeCloseTo(x, 9);
      expect(back[1]).toBeCloseTo(y, 9);
      for (const u of [0.08, 0.3, 0.5, 0.92]) {
        const p = onArc(q.k, u);
        expect(p[1]).toBeGreaterThan(0);
        expect(angleAt(p, POSTS[0], POSTS[1])).toBeCloseTo(q.gamma, 7);
      }
      if (q.k > 0) expect(angleAt([0, q.k], POSTS[0], POSTS[1])).toBeCloseTo(2 * q.gamma, 7);
    }
    expect(goalCircle(1.5, 2)).toMatchObject({ k: 0, r: 2.5 });
    expect(goalCircle(1.5, 2).gamma).toBeCloseTo(90, 9);
  });
  it('Leiter: Die Mitte ist immer halb so weit von der Ecke weg, wie die Leiter lang ist', () => {
    for (let x = 0; x <= 4; x += 0.5) {
      const q = ladder(x);
      expect(Math.hypot(x, q.h)).toBeCloseTo(LADDER, 9);
      expect(Math.hypot(...q.mid)).toBeCloseTo(LADDER / 2, 9);
    }
  });
  it('Balken: 50 cm und 40 cm ergeben 30 cm; am größten ist das Quadrat', () => {
    expect(beam(50, 40).h).toBeCloseTo(30, 9);
    const shares = Array.from({ length: 45 }, (_, i) => beam(50, i + 5).share);
    expect(shares.indexOf(Math.max(...shares)) + 5).toBe(35);
    expect(Math.max(...shares)).toBeLessThanOrEqual(2 / Math.PI + 1e-9);
  });
  it('Rechnen in Schritten: Ergebnisse stimmen mit der Figur überein', () => {
    for (const q of SOLVES) {
      expect(q.steps).toHaveLength(SOLVE_STEPS);
      expect(firstSpoil(q)).toBe(4);
      for (const l of ['de', 'en'] as const) expect(q.steps[3]!.line(l)).toMatch(new RegExp(`= ${q.value}( cm|°)$`));
      // Vor dem letzten Schritt steht das Ergebnis nirgends
      expect(JSON.stringify(q.fig(3))).not.toMatch(new RegExp(`"${q.value}( cm|°)"`));
      const f = q.fig(4);
      const A: Point = [-1, 0];
      const B: Point = [1, 0];
      if (f.kind === 'thales') {
        const C = at(f.phi);
        if (q.steps[3]!.line('de').startsWith('β')) expect(angleAt(B, A, C)).toBeCloseTo(q.value, 7);
        else if (q.steps[3]!.line('de').startsWith('α')) expect(angleAt(A, B, C)).toBeCloseTo(q.value, 7);
        else if (q.steps[3]!.line('de').startsWith('b')) expect(5 * Math.hypot(C[0] + 1, C[1])).toBeCloseTo(q.value, 7);
        else expect(180 - f.phi).toBeCloseTo(q.value, 7);
      } else if (f.kind === 'chord') expect(angleAt(at(f.phi), at(270 - f.half), at(270 + f.half))).toBeCloseTo(q.value, 7);
      else if (f.kind === 'tangent') expect(5 * Math.sqrt(f.k ** 2 - 1)).toBeCloseTo(q.value, 7);
      else if (f.kind === 'rect') expect(20 * Math.sqrt(1 - f.k ** 2)).toBeCloseTo(q.value, 7);
    }
  });
});

describe('Satz des Thales: Aufgaben', () => {
  const all = ([1, 2] as const).flatMap((lv) => Array.from({ length: 400 }, (_, i) => makeTask(i + 1, lv)));
  const nums = (s: string) => [...s.replace(/−/g, '-').matchAll(/-?\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));

  it('Lösungen stimmen mit einer Rechnung allein aus dem Text überein', () => {
    const seen = new Set<string>();
    for (const t of all) {
      const q = t.question.de;
      const v = nums(q);
      const A = t.answer;
      const [a, b] = v as [number, number];
      if (t.type === 'third') expect(A).toBe(90 - a);
      else if (t.type === 'centre') expect(A).toBe(180 - 2 * a);
      else if (t.type === 'back' || t.type === 'inscribed' || t.type === 'radius' || t.type === 'ladder') expect(A).toBe(a / 2);
      else if (t.type === 'double') expect(A).toBe(2 * a);
      else if (t.type === 'tangentAngle') expect(A).toBe(180 - a);
      else if (t.type === 'kind') expect(A).toBe(b > a / 2 ? 1 : b === a / 2 ? 2 : 3);
      else if (t.type === 'ratio') expect(q.includes('mal so groß') ? A * a + A : 2 * A + a).toBeCloseTo(90, 9);
      else if (t.type === 'leg' || t.type === 'rect') expect(Math.hypot(A, b)).toBeCloseTo(a, 9);
      else if (t.type === 'tangent') expect(Math.hypot(A, a)).toBeCloseTo(b, 9);
      else if (t.type === 'area') expect(A).toBe((a * b) / 2);
      else if (t.type === 'circum') expect(2 * A).toBeCloseTo(Math.hypot(a, b), 9);
      else if (t.type === 'onCircle') {
        const r = nums(q)[2]!;
        const right = t.choices!.map((c) => Math.abs(angleAt(nums(c.de) as unknown as Point, [-r, 0], [r, 0]) - 90) < 1e-9);
        expect(right).toEqual(right.map((_, i) => i + 1 === A));
      } else if (t.type === 'coords') expect(angleAt([v[4]!, A], [a, 0], [v[2]!, 0])).toBeCloseTo(90, 7);
      else continue;
      seen.add(t.type);
    }
    expect(seen.size).toBe(17);
  });
  it('die Skizze passt zur Aufgabe und verrät die Antwort nicht', () => {
    for (const t of all) {
      const text = JSON.stringify(t.sketch);
      const labels = [...text.matchAll(/"([^"]*(?:cm|m|°))"/g)].map((m) => nums(m[1]!)[0]);
      // gegebene Werte stehen auch im Text
      for (const x of labels) expect(nums(t.question.de), t.question.de).toContain(x);
      if (!t.choices && t.type !== 'area' && t.type !== 'circum' && t.type !== 'radius' && t.type !== 'coords') expect(text, t.question.de).toContain('"?"');
      if (t.type === 'third' && t.sketch.kind === 'thales') {
        const C = at(t.sketch.phi);
        const [g, o] = t.sketch.at!.A === '?' ? [angleAt([1, 0], [-1, 0], C), angleAt([-1, 0], [1, 0], C)] : [angleAt([-1, 0], [1, 0], C), angleAt([1, 0], [-1, 0], C)];
        expect(g).toBeCloseTo(nums(t.question.de)[0]!, 7);
        expect(o).toBeCloseTo(t.answer, 7);
      }
    }
  });
  it('alle Arten kommen vor, Lösung wird angenommen, Texte sind sauber, Antworten verschieden', () => {
    expect(new Set(all.filter((t) => t.level === 1).map((t) => t.type))).toEqual(new Set(BASIC_TYPES));
    expect(new Set(all.filter((t) => t.level === 2).map((t) => t.type))).toEqual(new Set(ADVANCED_TYPES));
    for (const list of [BASIC_CLAIMS, ADVANCED_CLAIMS]) expect(new Set(list.map((c) => c[2])).size).toBe(2);
    for (const t of all) {
      expect(checkTask(t, String(t.answer).replace('.', ',') + (t.choices ? '' : t.unit.de)).ok, t.question.de).toBe(true);
      expect(checkTask(t, String(t.answer + 1.37)).ok).toBe(false);
      if (t.choices) expect(new Set(t.choices.map((c) => c.de)).size, t.question.de).toBe(t.choices.length);
      for (const s of [t.question, t.solution, t.hint]) for (const x of [s.de, s.en]) expect(x).not.toMatch(/NaN|undefined|\$\{/);
      expect(t.question.en + t.solution.en).not.toMatch(/\d,\d(?!\d\d)| · | : /);
    }
    expect(parseAnswer('55°')).toBe(55);
    expect(makeTask(5, 1)).toEqual(makeTask(5, 1));
  });
});
