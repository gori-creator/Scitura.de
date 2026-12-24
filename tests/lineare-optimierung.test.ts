import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import def, { moving, storyOf } from '../src/simulations/mathematik/lineare-optimierung';
import {
  asLe,
  intersect,
  isFeasible,
  isRedundant,
  latticePoints,
  recession,
  region,
  rounded,
  solve,
  solveInteger,
  value,
  vertices,
  type Constraint,
  type Pt,
} from '../src/simulations/mathematik/lineare-optimierung/model';
import { intData } from '../src/simulations/mathematik/lineare-optimierung/scene-int';
import { lineData, optimalPosition } from '../src/simulations/mathematik/lineare-optimierung/scene-line';
import { mixData } from '../src/simulations/mathematik/lineare-optimierung/scene-mix';
import { intersectionSteps } from '../src/simulations/mathematik/lineare-optimierung/scene-poly';
import { rangeOfP } from '../src/simulations/mathematik/lineare-optimierung/scene-table';
import { CASES, ownStory, STORIES } from '../src/simulations/mathematik/lineare-optimierung/stories';
import { BASIC_TYPES, CASE_ANSWERS, checkTask, makeTask, MAX_TASK, parseNumber, TASK_TYPES } from '../src/simulations/mathematik/lineare-optimierung/tasks';
import { CAPTIONS, IMAGES } from '../src/simulations/mathematik/lineare-optimierung/tiles';
import { Formatter } from '../src/sim-core';
import { sanitize } from '../src/sim-core/params';

const has = (list: readonly Pt[], x: number, y: number) => list.some((p) => Math.abs(p[0] - x) < 1e-6 && Math.abs(p[1] - y) < 1e-6);
const base = { fmt: new Formatter('de'), say: (de: string) => de, veiled: false, lang: 'de' as const };

/** Unabhängige Referenz: alle Schnittpunkte aller Randgeraden ausprobieren. */
function bruteVertices(cons: readonly Constraint[]): Pt[] {
  const all = [...cons.map(asLe), { a: -1, b: 0, c: 0 }, { a: 0, b: -1, c: 0 }];
  const out: Pt[] = [];
  for (let i = 0; i < all.length; i++)
    for (let j = i + 1; j < all.length; j++) {
      const k = all[i]!;
      const m = all[j]!;
      const det = k.a * m.b - m.a * k.b;
      if (Math.abs(det) < 1e-9) continue;
      const x = (k.c * m.b - m.c * k.b) / det;
      const y = (k.a * m.c - m.a * k.c) / det;
      if (all.every((n) => n.a * x + n.b * y <= n.c + 1e-7) && !has(out, x, y)) out.push([x, y]);
    }
  return out;
}

function randomSystem(seed: number): Constraint[] {
  const r = seededRandom(seed);
  const int = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
  return Array.from({ length: int(1, 4) }, () => ({ a: int(-2, 5), b: int(-2, 5), c: int(-4, 30), ge: r() < 0.3 }));
}

describe('Modell gegen vollständiges Durchprobieren', () => {
  it('die Ecken stimmen mit allen Schnittpunkten überein (400 Zufallssysteme)', () => {
    for (let seed = 1; seed <= 400; seed++) {
      const cons = randomSystem(seed);
      const mine = vertices(cons).map((v) => v.pt);
      const ref = bruteVertices(cons);
      expect(mine.length, `seed ${seed}: ${JSON.stringify(cons)}`).toBe(ref.length);
      for (const p of ref) expect(has(mine, p[0], p[1]), `seed ${seed}`).toBe(true);
    }
  });

  it('jede Ecke liegt auf den beiden genannten Geraden', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const cons = randomSystem(seed);
      for (const v of vertices(cons)) {
        for (const i of v.lines) {
          const k = i === -1 ? { a: 1, b: 0, c: 0 } : i === -2 ? { a: 0, b: 1, c: 0 } : cons[i]!;
          expect(Math.abs(k.a * v.pt[0] + k.b * v.pt[1] - k.c)).toBeLessThan(1e-4);
        }
      }
    }
  });

  it('das Optimum ist nie schlechter als irgendein Gitterpunkt oder Randpunkt', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const cons = randomSystem(seed);
      const r = seededRandom(seed + 5000);
      const p = Math.floor(r() * 9) - 3;
      const q = Math.floor(r() * 9) - 3;
      for (const goal of ['max', 'min'] as const) {
        const s = solve(cons, p, q, goal);
        const sign = goal === 'max' ? 1 : -1;
        const pts = latticePoints(cons, 40);
        if (s.status === 'empty') {
          expect(pts.length).toBe(0);
          continue;
        }
        if (s.status === 'none') {
          // unbegrenzt: weit draußen muss es einen besseren Punkt geben
          const d = recession(cons).find((dir) => sign * (p * dir[0] + q * dir[1]) > 1e-7)!;
          const start = vertices(cons)[0]!.pt;
          const far: Pt = [start[0] + 1000 * d[0], start[1] + 1000 * d[1]];
          expect(isFeasible(cons, far)).toBe(true);
          expect(sign * value(p, q, far)).toBeGreaterThan(sign * value(p, q, start));
          continue;
        }
        for (const pt of pts) expect(sign * value(p, q, pt), `seed ${seed} ${goal}`).toBeLessThanOrEqual(sign * s.value! + 1e-6);
        for (const b of s.best) expect(value(p, q, b)).toBeCloseTo(s.value!, 5);
      }
    }
  });

  it('das beschnittene Vieleck liegt ganz im Gebiet', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const cons = randomSystem(seed);
      for (const p of region(cons, 25)) expect(isFeasible(cons, p)).toBe(true);
    }
  });

  it('ganzzahliges Optimum stimmt mit dem Durchprobieren überein', () => {
    for (let seed = 1; seed <= 150; seed++) {
      const cons = randomSystem(seed);
      const s = solveInteger(cons, 3, 2, 'max');
      let best = -Infinity;
      for (let x = 0; x <= 120; x++) for (let y = 0; y <= 120; y++) if (isFeasible(cons, [x, y])) best = Math.max(best, 3 * x + 2 * y);
      if (s.status === 'ok') expect(s.value).toBe(best);
      if (s.status === 'empty') expect(best).toBe(-Infinity);
    }
  });
});

describe('Feste Prüfwerte (von Hand gerechnet)', () => {
  const corners = (cons: readonly Constraint[]) => vertices(cons).map((v) => v.pt);

  it('Werkstatt: Ecken und Optimum (6 | 4), 260 €', () => {
    const c = corners(STORIES.werk.cons);
    expect(c).toHaveLength(5);
    for (const [x, y] of [
      [0, 0],
      [8, 0],
      [6, 4],
      [2, 6],
      [0, 6],
    ])
      expect(has(c, x!, y!)).toBe(true);
    const s = solve(STORIES.werk.cons, 30, 20, 'max');
    expect(s.status).toBe('point');
    expect(s.value).toBe(260);
    expect(s.best[0]).toEqual([6, 4]);
  });

  it('Bäckerei: (6 | 4), 88 €', () => {
    const s = solve(STORIES.back.cons, 8, 10, 'max');
    expect(s.best[0]).toEqual([6, 4]);
    expect(s.value).toBe(88);
  });

  it('Klassenfest: Ecke (4,5 | 6) mit 76,5 €, ganzzahlig (3 | 8) mit 75 €', () => {
    const s = solve(STORIES.fest.cons, 9, 6, 'max');
    expect(s.best[0]).toEqual([4.5, 6]);
    expect(s.value).toBe(76.5);
    const w = solveInteger(STORIES.fest.cons, 9, 6, 'max');
    expect(w.best).toEqual([[3, 8]]);
    expect(w.value).toBe(75);
    const around = rounded(s.best[0]!);
    expect(around).toEqual([
      [4, 6],
      [5, 6],
    ]);
    expect(isFeasible(STORIES.fest.cons, [5, 6])).toBe(false);
    expect(value(9, 6, [4, 6])).toBe(72);
    expect(has(around, 3, 8)).toBe(false);
    expect(intData({ story: STORIES.fest, p: 9, q: 6, step: 2 }).isInt).toBe(false);
  });

  it('Futtermischung: Minimum 14 € bei (2 | 4), Gebiet offen', () => {
    const s = solve(STORIES.futter.cons, 3, 2, 'min');
    expect(s.best[0]).toEqual([2, 4]);
    expect(s.value).toBe(14);
    expect(s.unbounded).toBe(true);
    expect(solve(STORIES.futter.cons, 3, 2, 'max').status).toBe('none');
    const c = corners(STORIES.futter.cons);
    for (const [x, y] of [
      [9, 0],
      [4.5, 1.5],
      [2, 4],
      [0, 8],
    ])
      expect(has(c, x!, y!)).toBe(true);
  });

  it('Sonderfälle', () => {
    expect(solve(CASES.leer.cons, 2, 1, 'max').status).toBe('empty');
    expect(solve(CASES.offen.cons, 2, 1, 'max').status).toBe('none');
    const min = solve(CASES.offenmin.cons, 2, 3, 'min');
    expect(min.status).toBe('point');
    expect(min.value).toBe(8);
    expect(min.unbounded).toBe(true);
    const edge = solve(CASES.kante.cons, 20, 10, 'max');
    expect(edge.status).toBe('edge');
    expect(edge.value).toBe(160);
    expect(has(edge.best, 6, 4) && has(edge.best, 8, 0)).toBe(true);
    expect(isRedundant(CASES.ueber.cons, 3)).toBe(true);
    for (const i of [0, 1]) expect(isRedundant(CASES.ueber.cons, i)).toBe(false);
  });

  it('die Proben bei leerem und offenem Gebiet stimmen', () => {
    const leer = CASES.leer.cons;
    expect([isFeasible([leer[0]!], [2, 1]), isFeasible([leer[1]!], [2, 1])]).toEqual([true, false]);
    expect([isFeasible([leer[0]!], [5, 4]), isFeasible([leer[1]!], [5, 4])]).toEqual([false, true]);
    for (const x of [4, 10, 100]) expect(isFeasible(CASES.offen.cons, [x, 0])).toBe(true);
    expect(isFeasible(CASES.offenmin.cons, [0.5, 3.5])).toBe(true);
    expect(2 * 0.5 + 3 * 3.5).toBe(11.5);
  });

  it('ganzer Strahl und z = 0', () => {
    const cons: Constraint[] = [{ a: 0, b: 1, c: 3 }];
    expect(solve(cons, 0, 1, 'max').status).toBe('ray');
    expect(solve(cons, 0, 0, 'max').status).toBe('all');
    expect(intersect({ a: 1, b: 1, c: 2 }, { a: 2, b: 2, c: 8 })).toBeNull();
  });

  it('Bereich für p, in dem die Ecke beste bleibt', () => {
    const s = { story: STORIES.werk, p: 30, q: 20, row: 0 };
    expect(rangeOfP(s, [6, 4])).toEqual([10, 40]);
    // an den Grenzen ist eine ganze Kante optimal
    expect(solve(STORIES.werk.cons, 10, 20, 'max').status).toBe('edge');
    expect(solve(STORIES.werk.cons, 40, 20, 'max').status).toBe('edge');
  });

  it('Rechenweg nennt den Schnittpunkt', () => {
    const vs = vertices(STORIES.werk.cons);
    const b = vs.find((v) => v.pt[0] === 6 && v.pt[1] === 4)!;
    const steps = intersectionSteps(base, STORIES.werk.cons, b).join(' ');
    expect(steps).toContain('2x + y = 16');
    expect(steps).toContain('x = 6');
    expect(steps).toContain('y = 4');
    expect(steps).toContain('3x = 18');
  });

  it('Zielgerade: genau am Optimum bei 0,8 bzw. 0,5', () => {
    for (const s of [STORIES.werk, STORIES.back, STORIES.fest, STORIES.futter]) {
      const d = lineData({ story: s, p: s.p, q: s.q, zl: optimalPosition(s.goal) });
      expect(d.atOpt, s.id).toBe(true);
      expect(d.z).toBeCloseTo(d.sol.value!, 6);
      expect(lineData({ story: s, p: s.p, q: s.q, zl: s.goal === 'max' ? 0.9 : 0.4 }).touches, s.id).toBe(false);
    }
  });

  it('Mischen erkennt die billigste Mischung', () => {
    expect(mixData({ mix: [2, 4] }).cheapest).toBe(true);
    expect(mixData({ mix: [6, 4] }).cheapest).toBe(false);
    expect(mixData({ mix: [1, 1] }).ok).toBe(false);
    expect(mixData({ mix: [2, 4] }).amounts).toEqual([6, 8, 14]);
  });

  it('eigene Bedingungen als Geschichte', () => {
    const s = ownStory({ a1: 3, b1: 2, c1: 18, r1: 'le', a2: 1, b2: 3, c2: 15, r2: 'le', goal: 'max', p: 4, q: 5 });
    expect(s.cons).toHaveLength(2);
    expect(s.xmax).toBeGreaterThan(6);
    const sol = solve(s.cons, 4, 5, 'max');
    expect(sol.value).toBeCloseTo(4 * (24 / 7) + 5 * (27 / 7), 6);
    // a = b = 0 darf nichts kaputt machen
    expect(() => solve(ownStory({ a1: 0, b1: 0, c1: 1, r1: 'ge', a2: 0, b2: 0, c2: 1, r2: 'le', goal: 'min', p: 0, q: 0 }).cons, 0, 0, 'min')).not.toThrow();
  });
});

describe('Kaputte Werte aus Links', () => {
  it('negative, zu große und unsinnige Zahlen werden auf den Bereich begrenzt', () => {
    for (const d of def.params) {
      if (d.type !== 'number') continue;
      for (const bad of [-5, 1e9, 'abc', NaN, Infinity, '']) {
        const v = sanitize(d, bad) as number;
        expect(Number.isFinite(v)).toBe(true);
        expect(v).toBeGreaterThanOrEqual(d.min);
        expect(v).toBeLessThanOrEqual(d.max);
      }
    }
    for (const d of def.params) if (d.type === 'choice') expect(sanitize(d, 'quatsch')).toBe(d.default);
  });

  it('eigene Bedingungen an allen Bereichsgrenzen ergeben immer ein Ergebnis ohne NaN', () => {
    const coef = [0, 6];
    for (const a1 of coef)
      for (const b1 of coef)
        for (const a2 of coef)
          for (const b2 of coef)
            for (const r1 of ['le', 'ge'])
              for (const r2 of ['le', 'ge'])
                for (const [c1, c2, p] of [[1, 30, 0], [30, 1, 50]] as const)
                  for (const goal of ['max', 'min'] as const) {
                    const s = ownStory({ a1, b1, c1, r1, a2, b2, c2, r2, goal, p, q: 50 - p });
                    const sol = solve(s.cons, s.p, s.q, s.goal);
                    expect(Number.isFinite(s.xmax) && Number.isFinite(s.ymax)).toBe(true);
                    if (sol.value !== null) expect(Number.isFinite(sol.value)).toBe(true);
                    for (const x of sol.best) expect(x.every(Number.isFinite)).toBe(true);
                  }
  });
});

describe('Aufgaben 1–999', () => {
  const numbers = Array.from({ length: MAX_TASK }, (_, i) => i + 1);

  it('zwölf Arten in zwei Niveaus, Nummer und Art hängen zusammen', () => {
    for (let n = 1; n <= TASK_TYPES * 2; n++) {
      const t = makeTask(n);
      expect(t.type).toBe((n - 1) % TASK_TYPES);
      expect(t.level).toBe(BASIC_TYPES.includes(t.type) ? 'basic' : 'adv');
    }
  });

  it('die richtige Antwort wird angenommen, falsche nicht', () => {
    for (const n of numbers) {
      const t = makeTask(n);
      expect(checkTask(t, String(t.answer)), `Aufgabe ${n}`).toBe('ok');
      expect(checkTask(t, String(t.answer).replace('.', ',')), `Aufgabe ${n}`).toBe('ok');
      if (!t.options) expect(checkTask(t, String(t.answer + 1)), `Aufgabe ${n}`).toBe('no');
      else
        t.options.forEach((_, i) => {
          if (i + 1 !== t.answer) expect(checkTask(t, String(i + 1)), `Aufgabe ${n}`).toBe('no');
        });
    }
  });

  it('keine doppelten Antworten, Texte vollständig', () => {
    for (const n of numbers) {
      const t = makeTask(n);
      for (const lang of ['de', 'en'] as const) {
        if (t.options) expect(new Set(t.options.map((o) => o[lang])).size, `Aufgabe ${n}`).toBe(t.options.length);
        expect(t.question[lang].length).toBeGreaterThan(20);
        expect(t.solution[lang].length).toBeGreaterThan(10);
        expect(`${t.question[lang]} ${t.solution[lang]}`).not.toMatch(/undefined|NaN|Infinity|\^|_/);
      }
      for (const k of t.tiles) expect(IMAGES[k]).toBeDefined();
    }
  });

  it('jede Lösung wird unabhängig nachgerechnet', () => {
    const nums = (s: string) => s.replace(/−/g, '-').replace(/(\d),(\d)/g, '$1.$2');
    for (const n of numbers) {
      const t = makeTask(n);
      const q = nums(t.question.de);
      const cons: Constraint[] = [...q.matchAll(/(?:^|[^\w.])(-?)(\d*)x(?: \+ (\d*)y)? (≤|≥) (\d+)/g)].filter((m) => Number(m[5]) > 0).map((m) => ({ a: (m[1] ? -1 : 1) * Number(m[2] || 1), b: m[0].includes('y') ? Number(m[3] || 1) : 0, c: Number(m[5]), ge: m[4] === '≥' }));
      const goal = /z = (\d*)x \+ (\d*)y/.exec(q);
      const p = goal ? Number(goal[1] || 1) : 0;
      const w = goal ? Number(goal[2] || 1) : 0;
      if (t.type === 1) {
        const m = /\((\d+) \| (\d+)\)/.exec(nums(t.options![t.answer - 1]!.de))!;
        expect(isFeasible(cons, [Number(m[1]), Number(m[2])]), `Aufgabe ${n}`).toBe(true);
        t.options!.forEach((o, i) => {
          const v = /\((\d+) \| (\d+)\)/.exec(o.de)!;
          if (i + 1 !== t.answer) expect(isFeasible(cons, [Number(v[1]), Number(v[2])]), `Aufgabe ${n}`).toBe(false);
        });
      } else if (t.type === 3) {
        const lines = [...q.matchAll(/(\d*)x \+ (\d*)y = (\d+)/g)].map((m) => ({ a: Number(m[1] || 1), b: Number(m[2] || 1), c: Number(m[3]) }));
        const s = intersect(lines[0]!, lines[1]!)!;
        expect(t.answer).toBeCloseTo(q.includes('x-Koordinate') ? s[0] : s[1], 9);
      } else if (t.type === 6) {
        expect(t.answer, `Aufgabe ${n}`).toBeCloseTo(solve(cons, p, w, 'max').value!, 6);
      } else if (t.type === 7) {
        const price = [...q.matchAll(/\((\d+) € je kg\)/g)].map((m) => Number(m[1]));
        expect(cons).toHaveLength(3);
        expect(t.answer, `Aufgabe ${n}`).toBeCloseTo(solve(cons, price[0]!, price[1]!, 'min').value!, 2);
      } else if (t.type === 8) {
        let best = 0;
        for (let x = 0; x <= 60; x++) for (let y = 0; y <= 60; y++) if (isFeasible(cons, [x, y])) best = Math.max(best, p * x + w * y);
        expect(t.answer, `Aufgabe ${n}`).toBe(best);
      } else if (t.type === 9) {
        const s = solve(cons, p, w, 'max');
        const which = s.status === 'point' ? 0 : s.status === 'edge' ? 1 : s.status === 'none' ? 2 : 3;
        expect(t.options).toEqual([...CASE_ANSWERS]);
        expect(t.answer, `Aufgabe ${n}: ${q}`).toBe(which + 1);
      } else if (t.type === 10) {
        const list = t.figure!.cons;
        expect(list.map((_, i) => isRedundant(list, i)), `Aufgabe ${n}`).toEqual([false, false, true]);
      }
    }
  });

  it('Eingaben werden tolerant gelesen', () => {
    expect(parseNumber(' 2,5 € ')).toBe(2.5);
    expect(parseNumber('−3')).toBe(-3);
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('')).toBeNull();
    expect(checkTask(makeTask(1), '99')).toBe('invalid');
    expect(makeTask(Number.NaN).type).toBe(0);
    expect(makeTask(-4).type).toBe(0);
    expect(makeTask(5000).type).toBe(makeTask(999).type);
  });
});

describe('Simulation, Beispiele und Lernmaterial', () => {
  const byKey = new Map<string, (typeof def.params)[number]>(def.params.map((p) => [p.key, p]));

  it('jeder Beispielwert kommt an', () => {
    for (const preset of def.presets!) {
      for (const [key, v] of Object.entries(preset.values)) {
        const p = byKey.get(key);
        expect(p, `${preset.id}: ${key}`).toBeDefined();
        if (p!.type === 'choice') expect(p!.options.map((o) => o.value)).toContain(v);
        if (p!.type === 'number') {
          expect(v as number).toBeGreaterThanOrEqual(p!.min);
          expect(v as number).toBeLessThanOrEqual(p!.max);
          const steps = ((v as number) - p!.min) / p!.step!;
          expect(Math.abs(steps - Math.round(steps)), `${preset.id}: ${key}`).toBeLessThan(1e-6);
        }
      }
    }
  });

  it('Abspielen: Start, Ziel und Schritt passen zusammen', () => {
    for (const mode of ['text', 'halb', 'gerade', 'ecken', 'ganz']) {
      for (const sit of ['werk', 'back', 'fest', 'futter', 'eigen']) {
        const m = moving({ mode, sit, a1: 3, b1: 2, c1: 18, r1: 'le', a2: 1, b2: 3, c2: 15, r2: 'le', goal: 'max', p: 4, q: 5 })!;
        expect((m.to - m.from) / m.step).toBeGreaterThan(0);
        const p = byKey.get(m.key)!;
        if (p.type === 'number') expect(m.to).toBeLessThanOrEqual(p.max);
      }
    }
    expect(moving({ mode: 'ueben' })).toBeNull();
    expect(storyOf({ mode: 'text', sit: 'eigen' }).id).toBe('werk');
  });

  it('Fotos haben Bildunterschriften', () => {
    for (const key of Object.keys(IMAGES) as (keyof typeof IMAGES)[]) expect(CAPTIONS[key].de.length).toBeGreaterThan(2);
  });

  it('Links im Lernmaterial setzen nur gültige Werte', () => {
    for (const lang of ['de', 'en']) {
      const md = readFileSync(`src/content/simulations/${lang}/lineare-optimierung.md`, 'utf8');
      const links = [...md.matchAll(/\]\(\?([^)]*)\)/g)];
      expect(links.length).toBeGreaterThanOrEqual(8);
      for (const [, query] of links) {
        for (const [key, raw] of new URLSearchParams(query)) {
          if (key === '_hide') continue;
          const p = byKey.get(key);
          expect(p, `${lang}: ${key}`).toBeDefined();
          if (p!.type === 'choice') expect(p!.options.map((o) => o.value)).toContain(raw);
          if (p!.type === 'number') {
            expect(Number(raw)).toBeGreaterThanOrEqual(p!.min);
            expect(Number(raw)).toBeLessThanOrEqual(p!.max);
          }
        }
      }
    }
  });
});

describe('Sprache der Aufgaben', () => {
  it('Wenfall nach „für“ und echtes Minus ohne Faktor 1', () => {
    for (let n = 1; n <= MAX_TASK; n++) {
      const t = makeTask(n);
      const all = [t.question, t.solution, ...(t.options ?? [])].map((x) => `${x.de} ${x.en}`).join(' ');
      expect(all).not.toMatch(/[Ff]ür ein (Tisch|Stuhl|Kuchen)/);
      expect(all).not.toMatch(/-\d|[−-]1x|[^\d,.]1[xy]\b/);
    }
  });
});
