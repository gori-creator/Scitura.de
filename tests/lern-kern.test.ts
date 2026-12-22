/** Informatik-Kern `learn`: Auszählen, Mischungsmaße, Fragen bewerten, Entscheidungsbaum lernen und durchlaufen. */
import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import {
  answerQuestion,
  askInTree,
  bestPerFeature,
  confusion,
  countLabels,
  isPureNode,
  learnTree,
  majority,
  mistakes,
  mixOf,
  questionsFor,
  rankQuestions,
  rateQuestion,
  treeDepth,
  treeLeaf,
  treeLeaves,
  treeNodeAt,
  treeNodes,
  treePredict,
  treeQuestionCount,
  treeWalk,
  type LearnExample,
  type LearnFeature,
  type MixKind,
} from '../src/sim-core/info';

const KINDS: readonly MixKind[] = ['gini', 'entropy', 'errors'];
const FEATURES: LearnFeature[] = [
  { id: 'a', kind: 'yesno' },
  { id: 'b', kind: 'yesno' },
  { id: 'c', kind: 'number' },
];
const ALL = { mix: 'gini', maxDepth: 20, minSize: 2 } as const;
/** Zufällige Beispiele mit zwei Ja-Nein-Merkmalen und einem Messwert. */
function random(seed: number, n: number, classes = 3): LearnExample[] {
  const r = seededRandom(seed);
  return Array.from({ length: n }, (_, i) => ({ id: String(i), x: [r() < 0.5 ? 1 : 0, r() < 0.4 ? 1 : 0, Math.floor(r() * 12)], label: Math.floor(r() * classes) }));
}
const row = (label: number, ...x: number[]): LearnExample => ({ id: `${label}-${x.join('-')}`, label, x });

describe('Mischung', () => {
  it('trifft die Prüfwerte aus dem Steckbrief', () => {
    expect(mixOf([3, 1], 'gini')).toBeCloseTo(0.375, 12);
    expect(mixOf([4, 4, 4], 'gini')).toBeCloseTo(2 / 3, 12);
    expect(mixOf([1, 1], 'entropy')).toBeCloseTo(1, 12);
    expect(mixOf([4, 4, 4], 'entropy')).toBeCloseTo(Math.log2(3), 12);
    expect(mixOf([3, 1], 'errors')).toBeCloseTo(0.25, 12);
  });
  it('ist 0 genau bei sortenreinen Gruppen und bei Gleichverteilung am größten', () => {
    for (const k of KINDS) {
      expect(mixOf([7, 0], k)).toBe(0);
      expect(mixOf([0, 0, 0], k)).toBe(0);
      for (let a = 1; a < 10; a++) {
        expect(mixOf([a, 10 - a], k)).toBeGreaterThan(0);
        expect(mixOf([a, 10 - a], k)).toBeLessThanOrEqual(mixOf([5, 5], k) + 1e-12);
        expect(mixOf([a, 10 - a], k)).toBeCloseTo(mixOf([10 - a, a], k), 12);
      }
    }
  });
});

describe('Auszählen', () => {
  it('zählt Klassen und nimmt bei Gleichstand die kleinere Nummer', () => {
    expect(countLabels([row(0), row(2), row(2)], 3)).toEqual([1, 0, 2]);
    expect(majority([1, 0, 2])).toBe(2);
    expect(majority([2, 2, 1])).toBe(0);
    expect(majority([0, 0])).toBe(0);
  });
  it('Vertauschungstafel: Zeilensummen sind die wahren Klassen, die Schräge die Treffer', () => {
    const rows = random(5, 40);
    const predict = (x: readonly number[]) => (x[0] ? 1 : 2);
    const m = confusion(rows, 3, predict);
    expect(m.map((r) => r.reduce((a, b) => a + b, 0))).toEqual(countLabels(rows, 3));
    expect(rows.length - m[0]![0]! - m[1]![1]! - m[2]![2]!).toBe(mistakes(rows, predict));
  });
});

describe('Fragen', () => {
  it('Grenzen liegen in der Mitte zwischen benachbarten Messwerten', () => {
    const rows = [row(0, 0, 0, 3), row(1, 0, 0, 8), row(1, 0, 0, 3), row(0, 0, 0, 5)];
    expect(questionsFor(rows, FEATURES)).toEqual([
      { feature: 2, limit: 4 },
      { feature: 2, limit: 6.5 },
    ]);
    expect(answerQuestion({ feature: 2, limit: 4 }, [0, 0, 4])).toBe(true);
    expect(answerQuestion({ feature: 2, limit: 4 }, [0, 0, 4.1])).toBe(false);
    expect(answerQuestion({ feature: 0, limit: null }, [1, 0, 0])).toBe(true);
  });
  it('die Bewertung stimmt mit einer unabhängigen Rechnung überein', () => {
    for (let s = 1; s <= 60; s++) {
      const rows = random(s, 5 + (s % 14));
      for (const q of questionsFor(rows, FEATURES)) {
        const yes = rows.filter((r) => (q.limit === null ? r.x[q.feature] === 1 : r.x[q.feature]! < q.limit));
        const no = rows.filter((r) => !yes.includes(r));
        // Gini als Wahrscheinlichkeit, zwei verschiedene Klassen zu ziehen (mit Zurücklegen)
        const gini = (g: LearnExample[]) => g.reduce((sum, a) => sum + g.filter((b) => b.label !== a.label).length, 0) / g.length ** 2;
        const after = (yes.length * gini(yes) + no.length * gini(no)) / rows.length;
        const c = rateQuestion(rows, 3, q, 'gini');
        expect(yes.length * no.length).toBeGreaterThan(0);
        expect(c.after).toBeCloseTo(after, 10);
        expect(c.gain).toBeCloseTo(gini(rows) - after, 10);
      }
    }
  });
  it('die Rangliste fällt, bei Gleichstand gilt die Reihenfolge der Merkmale', () => {
    for (let s = 1; s <= 40; s++)
      for (const k of KINDS) {
        const rows = random(s, 12);
        const list = rankQuestions(rows, FEATURES, 3, k);
        expect(list).toHaveLength(questionsFor(rows, FEATURES).length);
        list.forEach((c, i) => {
          expect(c.gain).toBeGreaterThanOrEqual(0);
          if (i) expect(c.gain).toBeLessThanOrEqual(list[i - 1]!.gain + 1e-9);
        });
        const per = bestPerFeature(list);
        expect(new Set(per.map((c) => c.question.feature)).size).toBe(per.length);
        expect(per[0]).toEqual(list[0]);
      }
    const twins = [row(0, 1, 1, 0), row(1, 0, 0, 0)];
    expect(rankQuestions(twins, FEATURES, 2, 'gini').map((c) => c.question.feature)).toEqual([0, 1]);
  });
});

describe('Baum lernen', () => {
  it('teilt die Beispiele vollständig auf und trifft jedes Trainingsbeispiel, wenn es keine Widersprüche gibt', () => {
    for (let s = 1; s <= 60; s++) {
      // Gleiche Merkmale bekommen dieselbe Klasse
      const rows = random(s, 20).map((r) => ({ ...r, label: (r.x[0]! * 2 + r.x[1]! + Math.floor(r.x[2]! / 3)) % 3 }));
      const { tree } = learnTree(rows, FEATURES, 3, ALL);
      const list = treeLeaves(tree);
      expect(list.flatMap((l) => l.rows.map((r) => r.id)).sort()).toEqual(rows.map((r) => r.id).sort());
      const stuck = list.filter((l) => !isPureNode(l));
      // Übrig bleibt ein gemischter Ast nur, wenn keine Frage allein hilft
      for (const l of stuck) expect(Math.max(0, ...rankQuestions(l.rows, FEATURES, 3, 'gini').map((c) => c.gain))).toBeLessThan(1e-9);
      if (!stuck.length) expect(mistakes(rows, (x) => treePredict(tree, x))).toBe(0);
    }
  });
  it('mehr Tiefe macht die Trainingsfehler nie größer und hält die Grenze ein', () => {
    for (let s = 1; s <= 40; s++)
      for (const mix of KINDS) {
        const rows = random(s, 24);
        let before = Infinity;
        for (let d = 0; d <= 5; d++) {
          const { tree } = learnTree(rows, FEATURES, 3, { mix, maxDepth: d, minSize: 2 });
          expect(treeDepth(tree)).toBeLessThanOrEqual(d);
          const e = mistakes(rows, (x) => treePredict(tree, x));
          expect(e).toBeLessThanOrEqual(before);
          before = e;
        }
      }
  });
  it('jeder Schritt behandelt einen Ast und schließt an den vorigen an', () => {
    const { tree, steps } = learnTree(random(9, 20), FEATURES, 3, ALL);
    expect(steps).toHaveLength(treeNodes(tree).length);
    expect(steps[0]!.path).toBe('');
    steps.forEach((s, i) => {
      if (i) expect(s.before).toBe(steps[i - 1]!.after);
      expect(s.chosen).toEqual(treeNodeAt(tree, s.path)!.question);
      if (s.reason === 'split') expect(s.chosen).toEqual(s.ranked[0]!.question);
      else expect(s.before).toBe(s.after);
      if (s.reason === 'pure') expect(isPureNode(treeNodeAt(tree, s.path)!)).toBe(true);
    });
    expect(steps.at(-1)!.after).toBe(tree);
    expect(steps.filter((s) => s.reason === 'split')).toHaveLength(treeQuestionCount(tree));
  });
  it('kommt mit Randfällen zurecht: leer, ein Beispiel, eine Klasse, Widerspruch, zu kleine Gruppe', () => {
    const run = (rows: LearnExample[], minSize = 2) => learnTree(rows, FEATURES, 2, { mix: 'gini', maxDepth: 5, minSize });
    expect(run([]).steps.map((s) => s.reason)).toEqual(['pure']);
    expect(run([]).tree.label).toBe(0);
    expect(treePredict(run([row(1, 1, 0, 3)]).tree, [0, 0, 0])).toBe(1);
    expect(treeQuestionCount(run([row(1, 1, 0, 3), row(1, 0, 0, 5)]).tree)).toBe(0);
    const clash = run([row(0, 1, 1, 4), row(1, 1, 1, 4)]);
    expect(clash.steps[0]!.reason).toBe('useless');
    expect(clash.tree.label).toBe(0);
    expect(run([row(0, 1, 0, 1), row(1, 0, 0, 1)], 3).steps[0]!.reason).toBe('small');
  });
  it('schaut nur eine Frage voraus: Entweder-oder findet das Verfahren nicht', () => {
    const xor = [row(0, 0, 0, 0), row(1, 0, 1, 0), row(1, 1, 0, 0), row(0, 1, 1, 0)];
    const { tree, steps } = learnTree(xor, FEATURES, 2, ALL);
    expect(steps[0]!.reason).toBe('useless');
    expect(treeQuestionCount(tree)).toBe(0);
    // Von Hand geht es mit drei Fragen
    let hand = askInTree(treeLeaf(xor, 2), '', { feature: 0, limit: null }, 2);
    for (const way of ['j', 'n']) hand = askInTree(hand, way, { feature: 1, limit: null }, 2);
    expect(mistakes(xor, (x) => treePredict(hand, x))).toBe(0);
  });
});

describe('Baum benutzen', () => {
  const rows = random(3, 16);
  const { tree } = learnTree(rows, FEATURES, 3, ALL);
  it('der Weg folgt den Antworten bis zu einem Blatt', () => {
    for (const r of random(77, 50)) {
      const way = treeWalk(tree, r.x);
      expect(way[0]).toBe(tree);
      expect(way.at(-1)!.question).toBeNull();
      way.slice(1).forEach((n, i) => expect(n.path).toBe(way[i]!.path + (answerQuestion(way[i]!.question!, r.x) ? 'j' : 'n')));
      expect(treePredict(tree, r.x)).toBe(way.at(-1)!.label);
    }
  });
  it('Fragen setzen und entfernen ändert den alten Baum nicht', () => {
    const start = treeLeaf(rows, 3);
    const one = askInTree(start, '', { feature: 0, limit: null }, 3);
    const two = askInTree(one, 'n', { feature: 2, limit: 5 }, 3);
    expect(start.question).toBeNull();
    expect(one.no!.question).toBeNull();
    expect(treeQuestionCount(two)).toBe(2);
    expect(treeNodes(two).map((n) => n.path)).toEqual(['', 'j', 'n', 'nj', 'nn']);
    expect(treeQuestionCount(askInTree(two, '', null, 3))).toBe(0);
    expect(treeNodeAt(two, 'jj')).toBeNull();
    expect(askInTree(one, 'jj', { feature: 1, limit: null }, 3)).toEqual(one);
  });
  it('ein leerer Ast sagt dasselbe voraus wie der Ast darüber', () => {
    const t = askInTree(treeLeaf([row(1, 1, 0, 0), row(1, 1, 1, 0)], 2), '', { feature: 0, limit: null }, 2);
    expect(t.no!.rows).toHaveLength(0);
    expect(treePredict(t, [0, 0, 0])).toBe(1);
  });
});
