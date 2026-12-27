import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import { bodyVolume, cuboidsWith, cuboidTask, fillTime, grown, litres, makeBody, packing, pieceVolume, type BodyKind } from '../src/simulations/mathematik/quader-volumen/model';
import { checkTask, classicTask, cubeCount, judge, KINDS, makeTask, stairHeights, STATEMENTS } from '../src/simulations/mathematik/quader-volumen/tasks';
import { holdFormulas } from '../src/simulations/mathematik/quader-volumen/ui';

describe('Gleich viele Würfel', () => {
  it('24 Würfel: sechs Quader mit Oberflächen 98, 76, 70, 68, 56, 52', () => {
    const list = cuboidsWith(24);
    expect(list.map((q) => [q.a, q.b, q.c])).toEqual([[1, 1, 24], [1, 2, 12], [1, 3, 8], [1, 4, 6], [2, 2, 6], [2, 3, 4]]);
    expect(list.map((q) => q.surface)).toEqual([98, 76, 70, 68, 56, 52]);
  });
  it('Anzahlen und kleinste Oberfläche', () => {
    expect([12, 36, 48, 64].map((n) => cuboidsWith(n).length)).toEqual([4, 8, 9, 7]);
    // 4·4·4: 6 · 16 = 96; 3·4·4: 2·(12+12+16) = 80
    expect(cuboidsWith(64).at(-1)!.surface).toBe(96);
    expect(cuboidsWith(48).at(-1)!.surface).toBe(80);
  });
});

describe('Körper aus Quadern', () => {
  const cases: [BodyKind, number][] = [
    ['l', 84], // 8·3·2 + 3·3·4
    ['stufe', 144], // 72 + 48 + 24
    ['loch', 132], // 144 − 12
    ['ecke', 108], // 120 − 12
  ];
  it.each(cases)('%s hat %i cm³', (kind, V) => expect(bodyVolume(makeBody(kind, 0))).toBe(V));
  it('Zerlegen und Ergänzen geben in allen Größen dasselbe', () => {
    for (const [kind] of cases)
      for (const v of [0, 1, 2]) {
        const b = makeBody(kind, v);
        const [W, T, H] = b.full;
        expect(bodyVolume(b)).toBe(W * T * H - b.gaps.reduce((s, p) => s + pieceVolume(p), 0));
        // Teile und Lücken überschneiden sich nicht
        const seen = new Set<string>();
        for (const p of [...b.pieces, ...b.gaps])
          for (let x = p.x; x < p.x + p.w; x++)
            for (let d = p.d; d < p.d + p.t; d++)
              for (let z = p.z; z < p.z + p.h; z++) {
                expect(x >= 0 && x < W && d >= 0 && d < T && z >= 0 && z < H).toBe(true);
                expect(seen.has(`${x},${d},${z}`), `${kind} ${v}`).toBe(false);
                seen.add(`${x},${d},${z}`);
              }
        expect(seen.size).toBe(W * T * H);
      }
  });
});

describe('Kanten vervielfachen und Alltag', () => {
  it('alle Kanten mal 2: Volumen mal 8, Oberfläche mal 4', () => {
    expect(grown(5, 3, 4, 2, 2, 2)).toMatchObject({ v0: 60, v1: 480, o0: 94, o1: 376, fv: 8, fo: 4 });
    // nur die Länge: 2·(30+40+12) = 164
    expect(grown(5, 3, 4, 2, 1, 1)).toMatchObject({ v1: 120, o1: 164, fv: 2 });
  });
  it('Schachteln packen, auch wenn es nicht aufgeht', () => {
    expect(packing([40, 30, 20], [12, 8, 6], false)).toMatchObject({ n: [3, 3, 3], rest: [4, 6, 2], count: 27 });
    expect(packing([40, 30, 20], [12, 8, 6], true)).toMatchObject({ n: [5, 2, 3], rest: [0, 6, 2], count: 30 });
  });
  it('Aquarium und Becken', () => {
    expect(litres(60, 30, 25)).toBe(45);
    expect(fillTime(45, 10)).toEqual({ h: 0, min: 4, s: 30 });
    expect(litres(800, 400, 150)).toBe(48000);
    expect(fillTime(48000, 10)).toEqual({ h: 80, min: 0, s: 0 });
  });
});

describe('Üben', () => {
  it('klassische Reihe: gleiche Nummer, gleiche Zahlen wie bisher', () => {
    for (let q = 1; q <= 60; q++) {
      const old = cuboidTask(q, seededRandom(q * 7919 + 97));
      expect(classicTask(q).classic).toEqual(old);
      expect(makeTask(q, '0').answer).toBe(old.answer);
    }
  });
  it('14 Aufgabenarten in zwei Niveaus, Antwort wird angenommen', () => {
    expect(KINDS).toHaveLength(14);
    for (const level of ['1', '2'])
      for (let q = 1; q <= 140; q++) {
        const t = makeTask(q, level);
        expect(t.kind).toBe(KINDS[(q - 1) % 14]);
        expect(t.answer).toBeGreaterThan(0);
        expect(checkTask(t, String(t.answer)), `${level}/${q}`).toBe(true);
        expect(checkTask(t, String(t.answer).replace('.', ',')), `${level}/${q} Komma`).toBe(true);
        expect(checkTask(t, String(t.answer + 1))).toBe(false);
        expect(judge(t, '').got).toBeNull();
        for (const s of [t.question, t.hint, ...t.solution]) {
          expect(s.de).not.toMatch(/\{|undefined|NaN/);
          expect(s.en).not.toMatch(/\{|undefined|NaN/);
        }
      }
  });
  it('wahre und falsche Aussagen wechseln sich ab', () => {
    for (const level of [1, 2] as const) {
      expect(STATEMENTS[level].some((s) => s.right)).toBe(true);
      expect(STATEMENTS[level].some((s) => !s.right)).toBe(true);
    }
    // erste Aussage: „1 m³ sind 100 dm³“ ist falsch (Antwort 2), die zweite wahr
    expect(makeTask(4, '1').answer).toBe(2);
    expect(makeTask(18, '1').answer).toBe(1);
  });
  it('Würfelbauten: keine Säule ist verdeckt', () => {
    for (let n = 0; n < 200; n++) {
      const h = stairHeights(seededRandom(n), 5, 3, 4);
      for (let x = 0; x < 5; x++)
        for (let d = 0; d < 3; d++) {
          if (d > 0) expect(h[x]![d]!).toBeGreaterThanOrEqual(h[x]![d - 1]!);
          if (x > 0) expect(h[x]![d]!).toBeLessThanOrEqual(h[x - 1]![d]!);
          expect(h[x]![d]!).toBeGreaterThanOrEqual(1);
        }
      expect(cubeCount(h)).toBeLessThanOrEqual(60);
    }
  });
  it('Rechnungen in den Aufgaben stimmen (Stichproben aus den Skizzen)', () => {
    for (let q = 1; q <= 140; q += 14) {
      const vol = makeTask(q + 2, '1');
      if (vol.sketch.kind === 'box') expect(vol.answer).toBe(vol.sketch.dims[0] * vol.sketch.dims[1] * vol.sketch.dims[2]);
      const open = makeTask(q + 6, '2');
      if (open.sketch.kind === 'box') {
        const [a, b, c] = open.sketch.dims;
        expect(open.answer).toBe(a * b + 2 * a * c + 2 * b * c);
      }
      const boxes = makeTask(q + 13, '2');
      if (boxes.sketch.kind === 'carton') {
        const { carton, box } = boxes.sketch;
        expect(boxes.answer).toBe(packing(carton, box, false).count);
      }
    }
  });
  it('Tausendertrennung', () => {
    const t = { ...makeTask(5, '1'), answer: 12000 };
    for (const s of ['12000', '12.000', '12 000']) expect(checkTask(t, s)).toBe(true);
  });
});

describe('Formeln zusammenhalten', () => {
  it('Zahl und Einheit sowie Rechenzeichen trennen nicht um', () => {
    expect(holdFormulas('Volumen in m³ und 3 cm')).toBe('Volumen in\u00a0m³ und 3\u00a0cm');
    expect(holdFormulas('2 · 3 = 6')).toBe('2\u00a0·\u00a03\u00a0=\u00a06');
  });
});
