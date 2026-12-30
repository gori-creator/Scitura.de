import { describe, expect, it } from 'vitest';
import {
  BRANCHES,
  calibratedRate,
  clockAge,
  clockDiff,
  clockRange,
  clade,
  diffPositions,
  distance,
  FLIP_NODES,
  FOSSIL,
  GROUPS,
  GROUP_IDS,
  groupTree,
  HAS,
  HORSES,
  isMonophyletic,
  JUDGE,
  lca,
  leaves,
  ORIGIN,
  PAIRS,
  SEQ_IDS,
  SEQ_LENGTH,
  seqSteps,
  SEQUENCES,
  SPECIES,
  TRAITS,
  TREE,
  type Node,
  type Species,
} from '../src/simulations/biologie/verwandtschaft/model';
import { checkTask, KINDS, makeTask, type Level } from '../src/simulations/biologie/verwandtschaft/tasks';
import { slotsFor } from '../src/simulations/biologie/verwandtschaft/scene-lesen';

const newick = (n: Node): string => (n.children ? `(${n.children.map(newick).join(',')})` : n.id);

/** Steckbrief: Trennungszeit je Paar in Mio. Jahren */
const AGE: Record<string, number> = {};
const set = (a: Species, bs: Species[], t: number) => bs.forEach((b) => (AGE[[a, b].sort().join()] = t));
set('forelle', ['frosch', 'eidechse', 'amsel', 'maus', 'mensch'], 430);
set('frosch', ['eidechse', 'amsel', 'maus', 'mensch'], 350);
set('eidechse', ['maus', 'mensch'], 320);
set('amsel', ['maus', 'mensch'], 320);
set('eidechse', ['amsel'], 280);
set('maus', ['mensch'], 90);

describe('Verwandtschaft: Stammbaum', () => {
  it('hat die Gestalt aus dem Steckbrief', () => {
    expect(newick(TREE)).toBe('(forelle,(frosch,((eidechse,amsel),(maus,mensch))))');
    expect(leaves(TREE)).toEqual(SPECIES);
  });
  it('letzter gemeinsamer Vorfahr aller Paare', () => {
    for (const a of SPECIES)
      for (const b of SPECIES) {
        if (a === b) continue;
        expect(lca(a, b).age, `${a} ${b}`).toBe(AGE[[a, b].sort().join()]);
      }
    expect(Object.keys(AGE)).toHaveLength(15);
  });
  it('Drehen ändert an der Verwandtschaft nichts', () => {
    for (let flips = 0; flips < 1 << FLIP_NODES.length; flips++) {
      const order = leaves(TREE, flips);
      expect([...order].sort()).toEqual([...SPECIES].sort());
      // jede Abstammungsgruppe bleibt als zusammenhängender Block erhalten
      for (const id of FLIP_NODES) {
        const at = clade(id).map((s) => order.indexOf(s)).sort((x, y) => x - y);
        expect(at[at.length - 1]! - at[0]!).toBe(at.length - 1);
      }
      expect(Object.values(slotsFor(flips)).sort()).toEqual([0, 1, 2, 3, 4, 5]);
    }
    expect(leaves(TREE, 31)).not.toEqual(leaves(TREE, 0));
  });
  it('monophyletisch und paraphyletisch', () => {
    for (const g of GROUP_IDS) expect(isMonophyletic(GROUPS[g], groupTree(g)), g).toBe(g !== 'rept' && g !== 'warm');
    expect(isMonophyletic(['eidechse', 'krokodil', 'amsel'], groupTree('rept'))).toBe(true);
    expect(isMonophyletic(['maus'])).toBe(true);
  });
});

describe('Verwandtschaft: DNA und UPGMA', () => {
  it('Sequenzen haben 20 Basen und die Abstände aus dem Steckbrief', () => {
    for (const id of SEQ_IDS) expect(SEQUENCES[id]).toMatch(new RegExp(`^[ACGT]{${SEQ_LENGTH}}$`));
    const want = [2, 6, 6, 10, 10, 10];
    PAIRS.forEach(([a, b], i) => expect(distance(a, b), `${a}${b}`).toBe(want[i]));
    expect(diffPositions(SEQUENCES.A, SEQUENCES.B)).toHaveLength(2);
  });
  it('UPGMA: A und B bei 1, dazu C bei 3, dazu D bei 5', () => {
    const steps = seqSteps();
    expect(steps).toHaveLength(4);
    expect(steps.slice(1).map((s) => s.clusters[0]!.height)).toEqual([1, 3, 5]);
    expect(steps.slice(1).map((s) => [...s.clusters[0]!.members].sort().join(''))).toEqual(['AB', 'ABC', 'ABCD']);
    expect(steps[1]!.matrix[0]).toEqual([0, 6, 10]);
    expect(steps[2]!.matrix[0]).toEqual([0, 10]);
  });
});

describe('Verwandtschaft: molekulare Uhr, Merkmale, Homologie', () => {
  it('Uhr', () => {
    expect(clockDiff(6, 0.5)).toBe(6);
    expect(clockAge(6, 0.5)).toBe(6);
    expect(clockRange(6, 0.5)).toEqual([4.5, 7.5]);
    expect(calibratedRate()).toBe(0.5);
    expect(clockAge(FOSSIL.diff, calibratedRate())).toBe(FOSSIL.age);
  });
  it('Merkmale entstehen auf dem Ast zu genau den Arten, die sie haben', () => {
    for (const t of TRAITS) {
      expect(BRANCHES).toContain(ORIGIN[t]);
      expect([...clade(ORIGIN[t])].sort(), t).toEqual([...HAS[t]].sort());
    }
    expect(HAS.glieder).not.toContain('forelle');
    expect(HAS.haare).toEqual(['maus', 'mensch']);
    expect(HAS.federn).toEqual(['amsel']);
  });
  it('homolog und analog', () => {
    expect(JUDGE.arm[0]!.right).toBe('homolog');
    expect(JUDGE.bein[0]!.right).toBe('homolog');
    for (const p of ['insekt', 'form', 'grab'] as const) expect(JUDGE[p][0]!.right).toBe('analog');
    expect(JUDGE.fluegel.map((q) => q.right)).toEqual(['homolog', 'analog']);
  });
  it('Pferdereihe wird älter, Zehenzahl nimmt ab', () => {
    expect(HORSES.map((h) => h.toes)).toEqual([4, 3, 3, 1]);
    for (let i = 1; i < HORSES.length; i++) expect(HORSES[i]!.age).toBeLessThan(HORSES[i - 1]!.age);
  });
});

describe('Verwandtschaft: Aufgaben', () => {
  const all = (['grund', 'erhoeht'] as Level[]).flatMap((level) => Array.from({ length: 120 }, (_, i) => makeTask(i + 1, level)));
  it('mindestens zwölf Arten in zwei Niveaus', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(KINDS.grund.length + KINDS.erhoeht.length);
    expect(KINDS.grund.length + KINDS.erhoeht.length).toBeGreaterThanOrEqual(12);
  });
  it('Lösungen sind prüfbar und Antworten eindeutig', () => {
    for (const t of all) {
      expect(checkTask(t, String(t.answer).replace('.', ',')), `${t.level} ${t.n}`).toBe(true);
      if (t.choices) {
        for (const lang of ['de', 'en'] as const) expect(new Set(t.choices.map((c) => c[lang])).size).toBe(t.choices.length);
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      } else expect(checkTask(t, String(t.answer + 1))).toBe(false);
    }
  });
  it('rechnet die Zahlen unabhängig nach', () => {
    for (const t of all) {
      const d = t.data;
      if (t.kind === 'wann') expect(t.answer).toBe(AGE[[d.a, d.b].sort().join()]);
      if (t.kind === 'zaehlen') expect(t.answer).toBe([...String(d.a)].filter((c, i) => c !== String(d.b)[i]).length);
      if (t.kind === 'mittel') expect(t.answer).toBe((Number(d.x) + Number(d.y)) / 2);
      if (t.kind === 'mittel') expect(Number(d.ab)).toBeLessThan(Number(d.x));
      if (t.kind === 'knoten') expect(t.answer).toBe(Number(d.d) / 2);
      if (t.kind === 'uhr') expect(t.answer).toBeCloseTo(Number(d.d) / (2 * Number(d.rate)), 9);
      if (t.kind === 'rate') expect(t.answer).toBeCloseTo(Number(d.d) / (2 * Number(d.t)), 9);
      if (t.kind === 'mono') expect(isMonophyletic([d.a, d.b] as Species[])).toBe(true);
    }
  });
  it('das richtige Paar hat wirklich den jüngsten Vorfahren', () => {
    for (const t of all.filter((x) => x.kind === 'paar')) {
      const age = (label: string): number => {
        const [a, b] = label.split(' – ').map((n) => SPECIES.find((s) => s === n.toLowerCase() || ({ Lizard: 'eidechse', Blackbird: 'amsel', Mouse: 'maus', Human: 'mensch', Trout: 'forelle', Frog: 'frosch' } as Record<string, string>)[n] === s)!);
        return lca(a!, b!).age;
      };
      const ages = t.choices!.map((c) => age(c.en));
      expect(Math.min(...ages)).toBe(ages[t.answer - 1]);
      expect(ages.filter((a) => a === Math.min(...ages))).toHaveLength(1);
    }
  });
  it('liest Zahlen mit Tausenderpunkt und Einheit', () => {
    const t = makeTask(2, 'grund');
    expect(checkTask(t, `${t.answer} Mio. J.`)).toBe(true);
    expect(checkTask(t, 'viel')).toBeNull();
  });
});
