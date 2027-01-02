import { describe, expect, it } from 'vitest';
import { checkAnswer } from '../src/sim-core/bio';
import { bend, BONES, broken, combo, findOk, found, foundAt, HAND, has, MARK, nameAt, nextSpot, PARTS, pull, SAME, shock, tested, travel, VERTEBRAE, withFind, withName, withTest } from '../src/simulations/biologie/skelett/model';
import { ANIMAL, BONE_NAME, SAME_NAME, SPOTS } from '../src/simulations/biologie/skelett/scene';
import { KINDS, makeTask } from '../src/simulations/biologie/skelett/tasks';

describe('Skelett und Haltung', () => {
  it('Namen werden je Nummer gemerkt; die nächste offene Nummer folgt', () => {
    expect([BONE_NAME.length, SPOTS.length]).toEqual([BONES, BONES]);
    let s = withName('-'.repeat(BONES), 0, 0);
    s = withName(s, 1, 4);
    expect(s).toBe('ae--------');
    expect([nameAt(s, 0), nameAt(s, 1), nameAt(s, 2), found(s)]).toEqual([0, 4, -1, 1]);
    expect(nextSpot(s, 0, false)).toBe(1);
    // verdeckt verrät der Sprung nicht, dass Nummer 2 falsch ist
    expect(nextSpot(s, 0, true)).toBe(2);
    expect(found('abcdefghij')).toBe(BONES);
    expect(nextSpot('abcdefghij', 9, false)).toBe(0);
    expect(withName('', 9, 9)).toBe('---------j');
  });
  it('Zahlen: 27 Handknochen, 24 freie Wirbel, Stoffe ergeben 100 %', () => {
    expect(HAND.reduce((a, b) => a + b, 0)).toBe(27);
    expect(VERTEBRAE.neck + VERTEBRAE.chest + VERTEBRAE.loin).toBe(24);
    expect(PARTS.mineral + PARTS.fibre + PARTS.water).toBe(100);
  });
  it('Knochen: unbehandelt fest, aus Essig biegsam, ausgeglüht spröde', () => {
    expect([has(0), has(1), has(2)]).toEqual([{ mineral: true, fibre: true }, { mineral: false, fibre: true }, { mineral: true, fibre: false }]);
    expect(bend(0, 500)).toBeLessThan(5);
    expect(bend(1, 500)).toBeCloseTo(85, 9);
    expect(bend(1, 100)).toBeLessThan(bend(1, 200));
    expect([broken(0, 500), broken(1, 500), broken(2, 50), broken(2, 100)]).toEqual([false, false, false, true]);
  });
  it('Federn: 1 cm Federweg → 6-fach, 4 cm → 2,25-fach', () => {
    expect([travel(false, false), travel(false, true), travel(true, false), travel(true, true)]).toEqual([1, 1.5, 3.5, 4]);
    expect(shock(1)).toBe(6);
    expect(shock(4)).toBe(2.25);
    expect([combo(false, false), combo(false, true), combo(true, false), combo(true, true)]).toEqual([0, 1, 2, 3]);
    const s = withTest('0000', 2);
    expect([tested(s, 2), tested(s, 1)]).toEqual([true, false]);
  });
  it('Heben: 10 kg in 50 cm Abstand ziehen wie 100 kg, halber Abstand halber Zug', () => {
    expect(pull(10, 50)).toBe(100);
    expect(pull(10, 30)).toBe(pull(10, 60) / 2);
  });
  it('Tierskelette: jede Nummer gehört zu genau einem Knochen', () => {
    expect([...MARK].sort()).toEqual([0, 1, 2, 3, 4, 5]);
    expect(SAME_NAME.length).toBe(SAME);
    for (const a of ANIMAL) expect(a.spots.length).toBe(SAME);
    // die Hüfte liegt über dem Knie, das Knie über dem Fußgelenk
    for (const a of ANIMAL) {
      expect(a.spots[2][1]).toBeLessThan(a.spots[4][1]);
      expect(a.spots[4][1]).toBeLessThan(a.spots[5][1]);
    }
    const s = withFind(withFind('-'.repeat(2 * SAME), 1, 4, MARK[4]), 0, 5, 0);
    expect([findOk(s, 1, 4), findOk(s, 0, 5), findOk(s, 0, 4), foundAt(s, 0, 4)]).toEqual([true, false, null, null]);
  });
  it('Aufgaben: alle Arten, vier verschiedene Antworten, Lösung wird angenommen', () => {
    for (const level of ['grund', 'erhoeht'] as const) {
      const seen = new Set<string>();
      for (let n = 1; n <= 200; n++) {
        const t = makeTask(n, level);
        seen.add(t.kind);
        if (t.choices) for (const lang of ['de', 'en'] as const) expect(new Set(t.choices.map((c) => c[lang])).size).toBe(4);
        expect(checkAnswer(t, String(t.answer))).toBe(true);
      }
      expect([...seen].sort()).toEqual([...KINDS[level]].sort());
    }
  });
});
