import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { AGE_MAX, ANIMALS, answer, bodyLength, CASTES, D_AIR, D_WATER, DAYS, diffusionTime, EYE, growDays, job, JOBS, moults, MOULTS, nextEmpty, nextOpen, ORDER_OF, ORDERS, pixels, reaches, stage, stroke, TONGUES, viewAngle, withAnswer, type Species } from '../src/simulations/biologie/insekten/model';
import { ANIMAL_NAMES, CLUES, ORDER_NAMES } from '../src/simulations/biologie/insekten/names';
import { KINDS, makeTask } from '../src/simulations/biologie/insekten/tasks';

describe('insekten: Modelle', () => {
  it('Zuordnung: alle Gruppen kommen vor, Zustand wird sauber gelesen', () => {
    expect(new Set(ANIMALS.map((a) => ORDER_OF[a])).size).toBe(ORDERS.length);
    const s = withAnswer('xh', 2, 's');
    expect(s).toBe('-hs');
    expect(answer(s, 0)).toBeNull();
    expect(answer('', 11)).toBeNull();
    const all = ANIMALS.map((a) => ORDER_OF[a]).join('');
    expect(nextOpen(all, 3)).toBe(3);
    expect(nextOpen(withAnswer(all, 5, 'k'), 3)).toBe(5);
    expect(nextEmpty(withAnswer('', 1, 'k'), 0)).toBe(2);
  });
  it('Merkmale verraten die Ordnung nicht', () => {
    for (const a of ANIMALS) for (const k of ['de', 'en'] as const) expect(CLUES[a][k].toLowerCase()).not.toContain(ORDER_NAMES[ORDER_OF[a]][k].toLowerCase());
  });
  it('Verwandlung: nur der Falter hat eine Puppe, Larven werden nie kürzer, Erwachsene wachsen nicht', () => {
    const days = Array.from({ length: DAYS + 1 }, (_, i) => i);
    expect(days.some((d) => stage('falter', d) === 'puppe')).toBe(true);
    expect(days.some((d) => stage('schrecke', d) === 'puppe')).toBe(false);
    for (const s of ['falter', 'schrecke'] as Species[]) {
      for (const d of days.slice(1)) {
        if (stage(s, d) === 'larve') expect(bodyLength(s, d)).toBeGreaterThanOrEqual(bodyLength(s, d - 1));
        if (stage(s, d) === 'adult' && stage(s, d - 1) === 'adult') expect(bodyLength(s, d)).toBe(bodyLength(s, d - 1));
      }
      expect(moults(s, DAYS)).toBe(MOULTS[s].length);
      // die letzte Häutung beendet die Larvenzeit
      const last = MOULTS[s].at(-1)!;
      expect(stage(s, last - 1)).toBe('larve');
      expect(stage(s, last)).not.toBe('larve');
    }
  });
  it('Diffusion: doppelter Weg, vierfache Zeit; in Luft 10 000-mal schneller', () => {
    expect(diffusionTime(5, D_AIR)).toBeCloseTo(0.625, 9);
    expect(diffusionTime(10, D_AIR) / diffusionTime(5, D_AIR)).toBeCloseTo(4, 9);
    expect(diffusionTime(5, D_WATER) / diffusionTime(5, D_AIR)).toBeCloseTo(10000, 6);
  });
  it('Auge: näher gibt mehr Bildpunkte, die Libelle sieht am schärfsten', () => {
    expect(viewAngle(5)).toBeCloseTo(90, 9);
    expect(pixels('honigbiene', 10)).toBeGreaterThan(pixels('honigbiene', 100));
    expect(pixels('libelle', 50)).toBeGreaterThan(pixels('honigbiene', 50));
    expect(pixels('honigbiene', 50)).toBeGreaterThan(pixels('stubenfliege', 50));
    expect(Math.min(...Object.values(EYE).map((e) => e.angle))).toBe(EYE.libelle.angle);
  });
  it('Flügelschlag: senkrechte Muskeln heben, Längsmuskeln senken, nie beide zugleich', () => {
    for (let q = 0; q < 0.99; q += 0.01) {
      const a = stroke(q);
      expect(a.upright + a.lengthwise).toBe(1);
      const rise = stroke(q + 0.005).wing - a.wing;
      if (q < 0.48) expect(rise > 0 && a.upright === 1).toBe(true);
      if (q > 0.51) expect(rise < 0 && a.lengthwise === 1).toBe(true);
    }
  });
  it('Bienenstaat: jedes Alter hat genau eine Aufgabe, Entwicklung 16, 21 und 24 Tage', () => {
    for (let a = 1; a <= AGE_MAX; a++) {
      expect(JOBS.filter((j) => a >= j.from && a <= j.to)).toHaveLength(1);
      expect(job(a)).toBeTruthy();
    }
    expect(CASTES.map(growDays)).toEqual([21, 16, 24]);
  });
});

describe('insekten: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  const animal = (de: string) => ANIMALS.find((a) => ANIMAL_NAMES[a].de === de)!;
  it('sind eindeutig, in beiden Sprachen gleich und richtig gerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        const d = t.data as Record<string, number>;
        const at = `${t.kind} ${n}: ${t.question.de}`;
        expect(t.kind).toBe(KINDS[level][(n - 1) % KINDS[level].length]);
        expect(checkAnswer(t, String(t.answer).replace('.', ',')), at).toBe(true);
        expect(nums(t.question.de), at).toEqual(nums(t.question.en));
        expect(nums(t.solution.de), at).toEqual(nums(t.solution.en));
        if (t.choices) {
          expect(t.choices.length).toBeGreaterThanOrEqual(3);
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
        }
        const right = t.choices?.[t.answer - 1];
        if (t.kind === 'ordnung') expect(right).toEqual(ORDER_NAMES[ORDER_OF[(t.data as Record<string, string>).a as (typeof ANIMALS)[number]]]);
        if (t.kind === 'fremder') {
          const o = t.choices!.map((c) => ORDER_OF[animal(c.de)]);
          const odd = o[t.answer - 1]!;
          if (odd !== 'n') {
            expect(o.filter((x) => x === odd)).toHaveLength(1);
            expect(new Set(o.filter((x) => x !== odd)).size).toBe(1);
          } else expect(o.filter((x) => x === 'n')).toHaveLength(1);
        }
        if (t.kind === 'beine') expect(t.answer).toBe(6 * d.a! + 8 * d.b!);
        if (t.kind === 'aufgabe') expect(JOBS.find((j) => d.age! >= j.from && d.age! <= j.to)!.k).toBe(job(d.age!));
        if (t.kind === 'weg') expect(t.answer).toBeCloseTo(diffusionTime(d.x! * d.k!, D_AIR), 9);
        if (t.kind === 'ruessel') expect(right!.de).toBe(TONGUES.filter((x) => reaches(x.mm, d.d!)).map((x) => ANIMAL_NAMES[x.k].de).join(', '));
      }
  });
});
