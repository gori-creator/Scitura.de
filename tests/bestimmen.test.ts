import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { answersFor, BEINGS, bestMean, build, CRITERIA, effort, groupOf, GROUPS, has, KEY, KINDS_OF, leaves, shared, sharedRank, splits, SYSTEM, THINGS, TRAITS, walk, type Kind, type SetId } from '../src/simulations/biologie/bestimmen/model';
import { NAMES, QUESTIONS, TAXA } from '../src/simulations/biologie/bestimmen/names';
import { KINDS, makeTask } from '../src/simulations/biologie/bestimmen/tasks';

const SETS: SetId[] = ['tiere', 'blaetter'];

describe('bestimmen: Schlüssel', () => {
  it('der fertige Schlüssel führt jede Art zu ihrem Namen', () => {
    for (const s of SETS)
      for (const t of THINGS[s]) {
        const a = answersFor(s, t);
        expect(walk(s, a).end).toBe(t);
        expect(walk(s, `${a}jn`).path.length).toBe(a.length);
      }
  });
  it('unvollständige und fremde Eingaben brechen nichts', () => {
    expect(walk('tiere', '').next).toBe(1);
    expect(walk('tiere', 'x').path).toEqual([]);
    expect(walk('tiere', 'jnn').end).toBe('ameise');
  });
  it('Merkmale sind benannt, Kürzel eindeutig, jede Frage teilt', () => {
    for (const s of SETS) {
      expect(new Set(TRAITS[s].map((t) => t.key)).size).toBe(TRAITS[s].length);
      for (const t of TRAITS[s]) {
        expect(QUESTIONS[s][t.id]).toBeDefined();
        expect(splits(s, THINGS[s], t.id)).toBe(true);
      }
      for (const k of KEY[s]) expect(QUESTIONS[s][k.q]).toBeDefined();
    }
  });
  it('eigener Schlüssel: Gruppen werden geteilt, Unnützes übergangen, Durchschnitt stimmt', () => {
    const half = build('tiere', 'f');
    expect(half.root.yes!.things).toEqual(['marienkaefer', 'honigbiene', 'schmetterling', 'heuschrecke']);
    expect(half.open).toBe(half.root.yes);
    expect(build('tiere', 'ff!f').used).toBe('f');
    const full = build('tiere', 'hadscfb');
    expect(full.open).toBeNull();
    expect(leaves(full.root).every((l) => l.things.length === 1)).toBe(true);
    expect(effort(full.root)).toEqual({ mean: 35 / 8, max: 7 });
    expect(bestMean('tiere')).toBeCloseTo(3, 9);
    expect(bestMean('blaetter')).toBeCloseTo(3.125, 9);
  });
});

describe('bestimmen: Ordnen und Stufen', () => {
  it('jedes Tier steht bei jedem Merkmal in genau einer Gruppe', () => {
    for (const c of CRITERIA) expect(GROUPS[c].flatMap((g) => g.who).sort()).toEqual([...BEINGS].sort());
    expect(groupOf('verwandt', 'delfin')).toBe(groupOf('verwandt', 'fledermaus'));
    expect(groupOf('ort', 'delfin')).toBe(groupOf('ort', 'hai'));
  });
  it('gemeinsame Stufen', () => {
    expect(sharedRank('katze', 'hund')).toBe('ordnung');
    expect(sharedRank('amsel', 'singdrossel')).toBe('gattung');
    expect(sharedRank('loewenzahn', 'sonnenblume')).toBe('familie');
    expect(sharedRank('katze', 'delfin')).toBe('klasse');
    expect(sharedRank('katze', 'loewenzahn')).toBeNull();
    for (const a of KINDS_OF) {
      expect(shared(a, a)).toBe(7);
      for (const t of SYSTEM[a]) expect(TAXA[t]).toBeDefined();
      // der Doppelname beginnt mit der Gattung
      expect(TAXA[SYSTEM[a][6]]!.de.startsWith(`${TAXA[SYSTEM[a][5]]!.de} `)).toBe(true);
    }
  });
});

describe('bestimmen: Aufgaben', () => {
  const nums = (s: string) => (s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((x) => x.replace(',', '.')).sort();
  it('sind eindeutig, in beiden Sprachen gleich und richtig gerechnet', () => {
    for (const level of ['grund', 'erhoeht'] as Level[])
      for (let n = 1; n <= 210; n++) {
        const t = makeTask(n, level);
        const d = t.data as Record<string, number>;
        const s = t.data as Record<string, string>;
        expect(t.kind).toBe(KINDS[level][(n - 1) % KINDS[level].length]);
        expect(checkAnswer(t, String(t.answer).replace('.', ','))).toBe(true);
        expect(nums(t.question.de)).toEqual(nums(t.question.en));
        expect(nums(t.solution.de)).toEqual(nums(t.solution.en));
        if (t.choices) {
          expect(t.choices.length).toBeGreaterThanOrEqual(3);
          expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
          expect(new Set(t.choices.map((c) => c.en)).size).toBe(t.choices.length);
        }
        if (t.kind === 'trennt') {
          const set = s.set as SetId;
          const differ = (id: string) => has(set, s.a as never, id) !== has(set, s.b as never, id);
          for (const [i, c] of t.choices!.entries()) {
            const id = TRAITS[set].find((x) => QUESTIONS[set][x.id]!.q.de === c.de)!.id;
            expect(differ(id)).toBe(i + 1 === t.answer);
          }
        }
        if (t.kind === 'naeher') for (const f of s.far!.split(' ')) expect(shared(s.x as Kind, s.near as Kind)).toBeGreaterThan(shared(s.x as Kind, f as Kind));
        if (t.kind === 'gemeinsam') expect(sharedRank(s.a as Kind, s.b as Kind)).toBe(s.s);
        if (t.kind === 'anzahl') expect(t.answer).toBe(2 ** d.n!);
        if (t.kind === 'mindest') {
          expect(2 ** t.answer).toBeGreaterThanOrEqual(d.n!);
          expect(2 ** (t.answer - 1)).toBeLessThan(d.n!);
        }
        if (t.kind === 'mittel') expect(checkAnswer(t, (d.sum! / d.n!).toFixed(1))).toBe(true);
        if (t.kind === 'merkmal') expect(t.choices![t.answer - 1]!.de).toBe(s.right ? QUESTIONS.tiere[s.right]!.short.de : 'keines davon');
      }
    expect(NAMES.linde.de).toBe('Linde');
  });
});
