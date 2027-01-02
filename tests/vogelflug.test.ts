import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkAnswer, sortNext, sortRight, type Level } from '../src/sim-core/bio';
import { AREAS, CEILING, flight, GLIDERS, lift, liftOff, outerRadius, reach, sink, STALL, stiffness, WEIGHT } from '../src/simulations/biologie/vogelflug/model';
import { BIRDS, WAYS } from '../src/simulations/biologie/vogelflug/names';
import { KINDS, makeTask } from '../src/simulations/biologie/vogelflug/tasks';

describe('vogelflug: Modelle', () => {
  it('Auftrieb: Probe des Steckbriefs, Quadrat der Geschwindigkeit, Abriss über 15°', () => {
    expect(lift(10, 6, AREAS.normal)).toBeCloseTo(8.28, 2);
    expect(WEIGHT).toBeCloseTo(8.83, 2);
    expect(liftOff(6, AREAS.normal)).toBeCloseTo(10.3, 1);
    expect(lift(20, 6, 0.2)).toBeCloseTo(4 * lift(10, 6, 0.2), 9);
    expect(lift(10, 20, 0.2)).toBeLessThan(lift(10, STALL, 0.2));
    expect(lift(0, 10, 0.2)).toBe(0);
  });
  it('Gleiten: Weite = Höhe mal Gleitzahl, mit Aufwind Steigen = Aufwind − Sinken', () => {
    expect([reach('bussard', 100), reach('mauersegler', 100), reach('albatros', 100)]).toEqual([1100, 1250, 2100]);
    for (const b of GLIDERS) {
      const end = flight(b, 100, 0, 1000);
      expect(end.landed).toBe(true);
      expect(end.x).toBeCloseTo(reach(b, 100), 6);
      const [p, q] = [flight(b, 80, 2, 60), flight(b, 80, 2, 61)];
      expect(p.circling).toBe(true);
      expect(q.y - p.y).toBeCloseTo(2 - sink(b), 6);
      expect(flight(b, 80, 3, 9999).y).toBe(CEILING);
      // zu schwacher Aufwind: er landet trotzdem
      expect(flight(b, 80, 0.5, 9999).landed).toBe(true);
    }
  });
  it('Knochen: Rohr gleicher Masse, Proben des Steckbriefs', () => {
    expect([stiffness(0), stiffness(0.5), stiffness(0.7)].map((x) => Math.round(x * 100) / 100)).toEqual([1, 1.67, 2.92]);
    for (const q of [0.2, 0.5, 0.8]) {
      const R = outerRadius(q);
      expect(R * R - (q * R) ** 2).toBeCloseTo(1, 9);
      expect(R ** 4 - (q * R) ** 4).toBeCloseTo(stiffness(q), 9);
    }
  });
  it('Zuordnung: jede Lebensweise kommt vor, Musterlösung im Lernmaterial stimmt', () => {
    expect(new Set(BIRDS.map((b) => b.group))).toEqual(new Set(WAYS.map((w) => w.key)));
    const all = BIRDS.map((b) => b.group).join('');
    expect(sortRight(BIRDS, all)).toBe(BIRDS.length);
    expect(sortNext(BIRDS, 's', 0, false)).toBe(1);
    const line = readFileSync('src/content/simulations/de/vogelflug.md', 'utf8').split('\n').find((x) => x.startsWith('Lange segeln:'))!;
    const parts = line.split('. ');
    expect(parts).toHaveLength(WAYS.length);
    WAYS.forEach((w, i) => BIRDS.filter((b) => b.group === w.key).forEach((b) => expect(parts[i]).toContain(b.name.de)));
  });
});

describe('vogelflug: Aufgaben', () => {
  it('jede Art kommt vor, Lösungen gehen auf, Texte sind zweisprachig', () => {
    for (const level of ['grund', 'erhoeht'] as Level[]) {
      const seen = new Set<string>();
      for (let n = 1; n <= 72; n++) {
        const a = makeTask(n, level);
        seen.add(a.kind);
        for (const l of ['de', 'en'] as const) {
          expect(a.question[l].length).toBeGreaterThan(10);
          expect(`${a.question[l]}${a.solution[l]}`).not.toMatch(/NaN|undefined/);
        }
        expect(a.question.en).not.toMatch(/\d,\d(?!\d\d)/);
        expect(a.question.de).not.toMatch(/\d\.\d/);
        if (a.choices) expect(new Set(a.choices.map((c) => c.de)).size).toBe(a.choices.length);
        else {
          expect(a.answer).toBeGreaterThan(0);
          expect(checkAnswer(a, String(a.answer).replace('.', ','))).toBe(true);
        }
      }
      expect(seen).toEqual(new Set(KINDS[level]));
    }
  });
});
