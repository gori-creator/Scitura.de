import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { areaLeft, beetles, bloomDay, broods, deadTrees, fed, frostYears, generations, heatWeeks, KINDS_OF_LIFE, LEVELS, LOSS, lowerEdge, PEAKS, recovers, reef, spruces, TREES, year } from '../src/simulations/biologie/klimawandel-lebewesen/model';
import { date } from '../src/simulations/biologie/klimawandel-lebewesen/names';
import { KINDS, makeTask } from '../src/simulations/biologie/klimawandel-lebewesen/tasks';

describe('klimawandel-lebewesen: Modelle', () => {
  it('Küken: 1985 sind alle satt, mit dem Abstand werden es weniger, Richtung ist gleich', () => {
    expect(fed(0, 0)).toBe(6);
    expect(fed(16, 16)).toBe(6);
    expect(fed(18, 7)).toBe(3);
    for (let d = 1; d <= 25; d++) {
      expect(fed(d, 0)).toBeLessThanOrEqual(fed(d - 1, 0));
      expect(fed(d, 0)).toBe(fed(0, d));
    }
  });
  it('Apfelblüte: 8. Mai ohne Erwärmung, mit Erwärmung immer früher', () => {
    expect(date(bloomDay(0), 'de')).toBe('8. Mai');
    for (let k = 1; k <= 30; k++) expect(year(k, 2).bloom).toBeLessThan(year(k, 0).bloom);
    expect(year(5, 1)).toEqual(year(5, 1));
    for (const p of [0, 1, 2, 3, 4]) expect(frostYears(p)).toBeLessThan(12);
  });
  it('Apfelblüte: Aufgabe 2 im Lernmaterial stimmt', () => {
    const now = year(41, 1.5);
    const old = year(41, 0);
    expect([date(now.bloom, 'de'), date(old.bloom, 'de'), now.hit, old.hit, old.bloom - now.bloom]).toEqual(['22. April', '6. Mai', true, false, 14]);
    expect(readFileSync('src/content/simulations/de/klimawandel-lebewesen.md', 'utf8')).toContain('am 22. April statt am 6. Mai, also 14 Tage früher');
    expect(readFileSync('src/content/simulations/en/klimawandel-lebewesen.md', 'utf8')).toContain('on 22 April instead of 6 May, so 14 days earlier');
  });
  it('Berg: 250 m bei 1,5 °C, Fläche nach dem Quadrat, niedrige Gipfel verlieren zuerst', () => {
    expect(lowerEdge(1.5) - lowerEdge(0)).toBeCloseTo(250, 6);
    expect(areaLeft(2500, 1.5)).toBeCloseTo(0.25, 6);
    expect(areaLeft(2500, 3)).toBe(0);
    for (const p of [0.5, 1, 2, 4]) for (let i = 1; i < PEAKS.length; i++) expect(areaLeft(PEAKS[i]!, p)).toBeGreaterThan(areaLeft(PEAKS[i - 1]!, p));
  });
  it('Riff: Zählung ab 1 °C, Schwellen 4 und 8', () => {
    expect(heatWeeks(0.9, 12)).toBe(0);
    expect([0, 3, 4, 7.9, 8].map(reef)).toEqual(['gesund', 'stress', 'bleiche', 'bleiche', 'tod']);
    expect(heatWeeks(2, 3)).toBe(6);
    expect([7.9, 8].map(recovers)).toEqual([true, false]);
  });
  it('Borkenkäfer: zwei, mit 3 °C mehr drei Generationen; Bruten folgen aufeinander', () => {
    expect([0, 1.5, 2, 3, 4].map(generations)).toEqual([2, 2, 2, 3, 3]);
    for (const p of [0, 1, 2, 3, 4]) {
      const b = broods(p);
      for (let i = 1; i < b.length; i++) expect(b[i]!.from).toBe(b[i - 1]!.to);
      expect(deadTrees(p, false)).toBeLessThan(deadTrees(p, true));
      expect(deadTrees(p, true)).toBeLessThanOrEqual(TREES);
    }
    expect(beetles(3, true)).toBe(512000);
    expect(spruces(true)).toBe(20);
    for (const p of [0, 2, 4]) expect(deadTrees(p, true, true)).toBeLessThanOrEqual(spruces(true));
    expect(deadTrees(3, true, true)).toBeLessThan(deadTrees(3, true));
  });
  it('Arten: mehr Erwärmung trifft mehr Arten, Tabelle im Lernmaterial stimmt', () => {
    for (const k of KINDS_OF_LIFE) for (let i = 1; i < LEVELS.length; i++) expect(LOSS[LEVELS[i]!][k]).toBeGreaterThan(LOSS[LEVELS[i - 1]!][k]);
    const t = readFileSync('src/content/simulations/de/klimawandel-lebewesen.md', 'utf8');
    for (const l of LEVELS) expect(t).toContain(`| **${l.replace('.', ',')} °C** | ${KINDS_OF_LIFE.map((k) => `${LOSS[l][k]} %`).join(' | ')} |`);
  });
});

describe('klimawandel-lebewesen: Aufgaben', () => {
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

it('Aufgabe „Später Frost“: Jahr 41 blüht am 22. April statt am 6. Mai, Frost nur mit Erwärmung', () => {
  const day = (d: number) => new Date(Date.UTC(2023, 0, Math.round(d))).toISOString().slice(5, 10);
  expect([day(year(41, 1.5).bloom), day(year(41, 0).bloom)]).toEqual(['04-22', '05-06']);
  expect([year(41, 1.5).hit, year(41, 0).hit]).toEqual([true, false]);
});
