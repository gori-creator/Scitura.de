import { describe, expect, it } from 'vitest';
import { checkAnswer } from '../src/sim-core/bio';
import { bath, cooling, ENDS, evaporated, flowOf, FOOD, heatOf, lack, left, MADE, OTHER, partOf, passes, PRIMARY, returns, SUBS, sugarDay, sugarLeft, sugarLoss, sweatOf, tint, tipOk, urea, urine, withTip } from '../src/simulations/biologie/niere/model';
import { TRACK } from '../src/simulations/biologie/niere/draw';
import { KINDS, makeTask } from '../src/simulations/biologie/niere/tasks';

describe('Niere und Haut', () => {
  it('Filterwand: nur Eiweiß und Zellen bleiben zurück; Tipps werden gemerkt', () => {
    expect(SUBS.filter((s) => !passes(s))).toEqual(['eiweiss', 'zelle']);
    const s = withTip(withTip('------', 0, 'j'), 4, 'j');
    expect(s).toBe('j---j-');
    expect([tipOk(s, 0), tipOk(s, 4), tipOk(s, 1)]).toEqual([true, false, null]);
    expect(withTip('', 5, 'n')).toBe('-----n');
  });
  it('Kanälchen: von 180 L bleiben 1,5 L, nichts kommt hinzu', () => {
    expect(PRIMARY * left('wasser', 0)).toBe(180);
    expect(PRIMARY * left('wasser', 100)).toBeCloseTo(1.5, 9);
    expect(left('zucker', 35, 100)).toBe(0);
    expect(left('harnstoff', 100)).toBe(0.5);
    for (const s of ['wasser', 'zucker', 'salz', 'harnstoff'] as const) for (let x = 1; x <= 100; x++) expect(left(s, x, 250)).toBeLessThanOrEqual(left(s, x - 1, 250) + 1e-12);
    // aufwärts geht Salz hinaus, Wasser nicht
    expect([returns('wasser', 62), returns('salz', 62), returns('wasser', 44), returns('salz', 44)]).toEqual([false, true, true, false]);
    expect([0, 35, 36, 60, 80, 100].map(partOf)).toEqual([0, 0, 1, 2, 3, 4]);
    expect(ENDS[4]).toBe(100);
  });
  it('Zuckerschwelle: 180 → 0, 250 → 87,5 mg/min, Anteil und Tagesmenge passen zusammen', () => {
    expect(sugarLoss(180)).toBe(0);
    expect(sugarLoss(250)).toBeCloseTo(87.5, 9);
    expect((sugarDay(250) * sugarLeft(250) * 1000) / 1440).toBeCloseTo(87.5, 9);
  });
  it('Wasserbilanz wie im Steckbrief', () => {
    expect(FOOD + MADE).toBeCloseTo(OTHER, 9);
    expect(urine(1.44, 0)).toBeCloseTo(1.44, 9);
    expect(urine(3, 1)).toBe(2);
    expect(urine(1.5, 1)).toBe(0.7);
    expect(lack(1.5, 1)).toBeCloseTo(0.2, 9);
    expect(lack(3, 1)).toBe(0);
    expect(tint(0.7)).toBe(1);
    expect(tint(2.8)).toBeCloseTo(0.25, 9);
  });
  it('Dialyse: 77,9 % und 36,8 %; ohne Wechsel Ausgleich bei 80 %', () => {
    expect(urea(1, true)).toBeCloseTo(0.779, 3);
    expect(urea(4, true)).toBeCloseTo(0.368, 3);
    expect(urea(5, false)).toBeCloseTo(0.8, 2);
    expect(bath(5, false)).toBeCloseTo(urea(5, false), 1);
    // Stoffmenge bleibt erhalten: 40 L Körper, 10 L Flüssigkeit
    for (const t of [0, 1, 3]) expect(40 * urea(t, false) + 10 * bath(t, false)).toBeCloseTo(40, 9);
  });
  it('Haut: Wärme weitet Gefäße, feuchte Luft kühlt schlechter', () => {
    expect(flowOf(38)).toBeGreaterThan(flowOf(10));
    expect(sweatOf(20)).toBe(0);
    expect(sweatOf(40)).toBe(1);
    expect(evaporated(100)).toBeLessThan(evaporated(40));
    expect(cooling(38, 95)).toBeLessThan(cooling(38, 30) / 3);
    expect(heatOf(0.5)).toBe(1215);
    expect(cooling(40, 20)).toBeCloseTo((0.9 * 2430000) / 3600, 6);
  });
  it('Weg des Tropfens: steigend, in der Fläche', () => {
    for (let i = 1; i < TRACK.length; i++) expect(TRACK[i]!.at).toBeGreaterThan(TRACK[i - 1]!.at);
    expect(TRACK.every((p) => p.x > 0.05 && p.x < 0.97 && p.y > 0.03 && p.y < 0.98)).toBe(true);
  });
  it('Aufgaben: lösbar, Antworten verschieden, alle Arten', () => {
    for (const level of ['grund', 'erhoeht'] as const) {
      const seen = new Set<string>();
      for (let n = 1; n <= 90; n++) {
        const t = makeTask(n, level);
        seen.add(t.kind);
        expect(checkAnswer(t, String(t.answer))).toBe(true);
        if (t.choices) {
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(4);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(4);
        }
      }
      expect([...seen].sort()).toEqual([...KINDS[level]].sort());
    }
  });
});
