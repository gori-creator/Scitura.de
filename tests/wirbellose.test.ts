import { describe, expect, it } from 'vitest';
import { checkAnswer, sortAnswer, sortNext, sortRight, withSortAnswer, type Level } from '../src/sim-core/bio';
import { ANIMALS, countLeft, GROUP_OF, GROUPS, leaves, LEGGED, legCount, LICE, MINUTES, mixed, run, segLength, segWidth, segX, SEGMENTS, STEP, stretch, TRIALS, WEEKS, type Legged } from '../src/simulations/biologie/wirbellose/model';
import { ANIMAL_NAMES, CLUES, GROUP_NAMES } from '../src/simulations/biologie/wirbellose/names';
import { KINDS, makeTask } from '../src/simulations/biologie/wirbellose/tasks';

describe('wirbellose: Modelle', () => {
  it('Zuordnen: alle Gruppen kommen vor, Zustand wird sauber gelesen', () => {
    const items = ANIMALS.map((a) => ({ pic: a, name: ANIMAL_NAMES[a], clue: CLUES[a], group: GROUP_OF[a] }));
    expect(new Set(items.map((x) => x.group)).size).toBe(GROUPS.length);
    expect(withSortAnswer('', 2, 'r')).toBe('--r');
    expect(sortAnswer('--r', 0)).toBeNull();
    const all = items.map((x) => x.group).join('');
    expect(sortRight(items, all)).toBe(ANIMALS.length);
    const k = withSortAnswer(all, 5, 'n');
    expect(sortNext(items, k, 7, false)).toBe(5);
    // im Aufgabenmodus darf die Reihenfolge Fehler nicht verraten
    expect(sortNext(items, k, 7, true)).toBe(8);
    for (const a of ANIMALS) for (const l of ['de', 'en'] as const) expect(CLUES[a][l].toLowerCase()).not.toContain(GROUP_NAMES[GROUP_OF[a]][l].toLowerCase());
  });
  it('Beine: Insekt 6, Spinnentier 8, Flusskrebs 10, Assel 14, Steinläufer 30', () => {
    expect(LEGGED.map(legCount)).toEqual([6, 8, 10, 14, 30]);
  });
  it('Kriechen: dicke Ringe stehen still, kein Ring rutscht zurück, Rauminhalt bleibt gleich', () => {
    const h = 1e-5;
    for (let i = 0; i <= SEGMENTS; i++)
      for (let q = 0; q < 1; q += 0.05) {
        const speed = (segX(i, q + h) - segX(i, q - h)) / (2 * h);
        expect(speed).toBeGreaterThan(-1e-4);
        expect(speed).toBeCloseTo(2 * STEP * stretch(i, q), 3);
        expect(segLength(stretch(i, q)) * segWidth(stretch(i, q)) ** 2).toBeCloseTo(1, 9);
        expect(segX(i, q + 1) - segX(i, q)).toBeCloseTo(STEP, 9);
      }
  });
  it('Wurmglas: ohne Würmer keine Durchmischung, mehr Würmer wirken schneller', () => {
    expect(mixed(0, WEEKS)).toBe(0);
    for (let w = 1; w <= WEEKS; w++) {
      expect(mixed(10, w)).toBeGreaterThan(mixed(5, w));
      expect(leaves(10, w)).toBeLessThan(leaves(5, w));
      expect(leaves(5, w)).toBeLessThan(leaves(5, w - 1));
    }
  });
  it('Wahlversuch: gleich bleibende Durchgänge, deutliche Vorliebe, Kontrolle im Mittel halb', () => {
    expect(run('feucht', 3)).toEqual(run('feucht', 3));
    const mean = (t: (typeof TRIALS)[number]) => {
      let s = 0;
      for (let k = 1; k <= 99; k++) s += countLeft(run(t, k)[MINUTES]!);
      return s / 99;
    };
    expect(run('gleich', 1)).toHaveLength(MINUTES + 1);
    expect(countLeft(run('licht', 7)[0]!)).toBe(LICE / 2);
    expect(mean('feucht')).toBeGreaterThan(16);
    expect(mean('licht')).toBeGreaterThan(14);
    expect(Math.abs(mean('gleich') - LICE / 2)).toBeLessThan(1);
  });
  it('Aufgabe 7 im Lernmaterial nennt die gezeigte Zahl', async () => {
    const { readFileSync } = await import('node:fs');
    const n = countLeft(run('feucht', 1)[15]!);
    expect(readFileSync('src/content/simulations/de/wirbellose.md', 'utf8')).toContain(`sitzen ${n} von 20 Asseln, das sind ${n * 5} %`);
    expect(readFileSync('src/content/simulations/en/wirbellose.md', 'utf8')).toContain(`${n} of 20 woodlice are on the damp side, that is ${n * 5}%`);
  });
});

describe('wirbellose: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('sind eindeutig, in beiden Sprachen gleich und richtig gerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 180; n++) {
        const t = makeTask(n, level);
        const d = t.data as Record<string, number>;
        const s = t.data as Record<string, string>;
        const at = `${t.kind} ${n}: ${t.question.de}`;
        expect(t.kind).toBe(KINDS[level][(n - 1) % KINDS[level].length]);
        expect(checkAnswer(t, String(t.answer).replace('.', ',')), at).toBe(true);
        expect(nums(t.question.de), at).toEqual(nums(t.question.en));
        expect(nums(t.solution.de), at).toEqual(nums(t.solution.en));
        if (t.choices) for (const l of ['de', 'en'] as const) expect(new Set(t.choices.map((c) => c[l])).size, at).toBe(4);
        const right = t.choices?.[t.answer - 1];
        if (t.kind === 'gruppe') expect(right).toEqual(GROUP_NAMES[GROUP_OF[s.a as (typeof ANIMALS)[number]]]);
        if (t.kind === 'fremder') {
          const ok = d.legs ? ['s', 'k', 't'] : ['w'];
          const out = t.choices!.filter((c) => !ok.includes(GROUP_OF[ANIMALS.find((a) => ANIMAL_NAMES[a].de === c.de)!]));
          expect(out).toEqual([right]);
        }
        if (t.kind === 'beine') expect(t.answer).toBe(d.a! * legCount(s.p as Legged) + d.b! * legCount(s.q as Legged));
        if (t.kind === 'raetsel') {
          const [x, y] = [legCount(s.p as Legged), legCount(s.q as Legged)];
          expect(t.answer * x + (d.n! - t.answer) * y, at).toBe(d.k);
          expect(x).not.toBe(y);
        }
        if (t.kind === 'versuch') expect(t.answer).toBeCloseTo((100 * d.wet!) / d.n!, 9);
        if (t.kind === 'anteil') expect(t.answer).toBeCloseTo((d.found! / (d.q! * 0.25)) * d.area!, 6);
      }
  });
});
