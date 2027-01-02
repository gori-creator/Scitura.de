import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { beatTime, centred, COLONIES, COLONY, digest, DROP, LAP, phaseOf, present, ratio, reach, rightSteps, SHUFFLED, LEVELS5, surface, swim, SWIMMERS, tapLevel, track, wrapAround } from '../src/simulations/biologie/einzeller/model';
import { KINDS, makeTask } from '../src/simulations/biologie/einzeller/tasks';

describe('einzeller: Modelle', () => {
  it('Heuaufguss: nach 2 Tagen nur Bakterien, später immer mehr, nach 3 Wochen alle', () => {
    const n = [2, 7, 14, 21].map((d) => SWIMMERS.filter((s) => present(s, d)).length);
    expect(n).toEqual([0, 2, 6, 8]);
  });
  it('jedes Lebewesen ist vom eigenen Platz aus jederzeit das nächste in der Mitte', () => {
    SWIMMERS.forEach((s, i) => {
      for (let t = 0; t < 60; t += 0.7) {
        expect(centred(s.x, s.y, 21, t)).toBe(i);
        const p = swim(s, t);
        expect(p.x > 0 && p.x < DROP.w && p.y > 0 && p.y < DROP.h).toBe(true);
      }
    });
    expect(centred(1500, 1000, 2, 0)).toBeNull();
  });
  it('Pantoffeltierchen: 10 s in Süßwasser, 20 s bei halbem Salz, Stillstand bei Ausgleich; Weg ohne Sprünge', () => {
    expect([0, 50, 100].map(beatTime)).toEqual([10, 20, null]);
    for (const stone of [true, false])
      for (let t = 0.02; t < LAP - 0.02; t += 0.02) {
        const a = track(t, stone);
        const b = track(t + 0.02, stone);
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(0.02);
        expect(Math.abs(a.a - b.a)).toBeLessThan(0.06);
      }
    expect(track(3.5, true).act).toBe('zurueck');
    expect(track(3.5, false).act).toBe('vor');
  });
  it('Amöbe: die vier Schritte folgen aufeinander', () => {
    expect([0, 12, 50, 72, 100].map(phaseOf)).toEqual(['reiz', 'fliessen', 'umschliessen', 'verdauen', 'verdauen']);
    expect([reach(50), wrapAround(50), wrapAround(72), digest(72), digest(100)]).toEqual([1, 0, 1, 0, 1]);
  });
  it('Zellverbände: Tabelle im Lernmaterial stimmt, nur Volvox hat zwei Zellarten und braucht alle', () => {
    for (const k of COLONIES) expect(COLONY[k].types === 2).toBe(COLONY[k].alone === 'nein');
    const t = readFileSync('src/content/simulations/de/einzeller.md', 'utf8');
    const cells = COLONIES.map((k) => [...new Set(COLONY[k].cells)].join(' bis '));
    expect(t).toContain(`| **Zellen** | ${cells.join(' | ')} |`);
    const en = readFileSync('src/content/simulations/en/einzeller.md', 'utf8');
    expect(en).toContain(`| **Cells** | ${cells.map((c) => c.replace('bis', 'to')).join(' | ')} |`);
    expect(t).toContain(`| **Arten von Zellen** | ${COLONIES.map((k) => COLONY[k].types).join(' | ')} |`);
  });
  it('Würfel: 6/k für eine Zelle, geteilt immer 6', () => {
    expect([ratio(1, false), ratio(10, false), ratio(10, true)]).toEqual([6, 0.6, 6]);
    expect([surface(10, false), surface(10, true)]).toEqual([600, 6000]);
  });
  it('Ebenen: zählen nur von Anfang an, Antippen nimmt zurück', () => {
    expect(['', 'z', 'zgosl', 'zog', 'g'].map(rightSteps)).toEqual([0, 1, 5, 1, 0]);
    expect([tapLevel('', 'z'), tapLevel('zgo', 'g'), tapLevel('zgosl', 'l')]).toEqual(['z', 'z', 'zgos']);
    expect([...SHUFFLED].sort()).toEqual([...LEVELS5].sort());
  });
});

describe('einzeller: Aufgaben', () => {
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
