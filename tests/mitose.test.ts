import { describe, expect, it } from 'vitest';
import {
  advance,
  cellsAfter,
  cellShape,
  CHROMOSOMES,
  chromosomePoses,
  counts,
  CYCLE_HOURS,
  CYCLE_TOTAL,
  daughterSets,
  dnaContent,
  halfHeight,
  hoursAt,
  mitosisCells,
  mitosisDuration,
  mitosisShare,
  phaseAt,
  rootField,
  SEGMENTS,
} from '../src/simulations/biologie/mitose/model';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/biologie/mitose/tasks';

const at = { g1: 6, afterS: 29, meta: 55, ana: 67, done: 96 };

describe('Mitose: Zählwerte', () => {
  it('Modellzelle 2n = 4', () => {
    expect(counts(at.g1)).toEqual({ chromosomes: 4, chromatids: 4, cells: 1 });
    expect(counts(at.afterS)).toEqual({ chromosomes: 4, chromatids: 8, cells: 1 });
    expect(counts(at.meta)).toEqual({ chromosomes: 4, chromatids: 8, cells: 1 });
    expect(counts(at.ana)).toEqual({ chromosomes: 8, chromatids: 8, cells: 1 });
    expect(counts(at.done)).toEqual({ chromosomes: 4, chromatids: 4, cells: 2 });
  });

  it('Mensch 2n = 46', () => {
    expect(counts(at.g1, 46)).toMatchObject({ chromosomes: 46, chromatids: 46 });
    expect(counts(at.meta, 46)).toMatchObject({ chromosomes: 46, chromatids: 92 });
    expect(counts(at.ana, 46)).toMatchObject({ chromosomes: 92, chromatids: 92 });
    expect(counts(at.done, 46)).toMatchObject({ chromosomes: 46, chromatids: 46, cells: 2 });
  });

  it('DNA verdoppelt sich nur in der S-Phase und halbiert sich erst mit der Teilung', () => {
    const s = SEGMENTS.find((x) => x.id === 's')!;
    for (let t = 0; t <= 100; t += 0.5) {
      const change = dnaContent(t + 0.5) - dnaContent(t);
      if (change > 0) expect(phaseAt(t), `t=${t}`).toBe('s');
      if (change < 0) expect(phaseAt(t + 0.5), `t=${t}`).toBe('done');
    }
    expect(dnaContent(s.from)).toBe(2);
    expect(dnaContent(s.to)).toBe(4);
    expect(dnaContent(89.5)).toBe(4);
    expect(dnaContent(at.done)).toBe(2);
  });
});

describe('Mitose: Chromosomen', () => {
  it('zwei homologe Paare verschiedener Länge', () => {
    for (const pair of ['lang', 'kurz'] as const) {
      const two = CHROMOSOMES.filter((c) => c.pair === pair);
      expect(two.map((c) => c.origin).sort()).toEqual(['m', 'p']);
      expect(two[0]!.length).toBe(two[1]!.length);
    }
    expect(CHROMOSOMES.find((c) => c.pair === 'lang')!.length).toBeGreaterThan(CHROMOSOMES.find((c) => c.pair === 'kurz')!.length);
  });

  it('in der Anaphase trennen sich Schwesterchromatiden, nicht Homologe', () => {
    const before = chromosomePoses(at.meta);
    expect(before.map((p) => p.side)).toEqual([0, 0, 0, 0]);
    const after = chromosomePoses(at.ana);
    expect(after).toHaveLength(8);
    for (const c of CHROMOSOMES) {
      const two = after.filter((p) => p.chrom.id === c.id);
      expect(two.map((p) => Math.sign(p.x)).sort()).toEqual([-1, 1]);
    }
  });

  it('jede Tochterzelle bekommt von allen vier Chromosomen je ein Chromatid', () => {
    const all = CHROMOSOMES.map((c) => c.id).sort();
    const [left, right] = daughterSets();
    expect([...left].sort()).toEqual(all);
    expect([...right].sort()).toEqual(all);
  });

  it('ordnet sich in der Metaphase in einer Ebene, ohne Überlappung', () => {
    const poses = chromosomePoses(at.meta).sort((a, b) => a.y - b.y);
    for (const p of poses) expect(Math.abs(p.x)).toBeLessThan(1e-9);
    poses.slice(1).forEach((p, i) => {
      const prev = poses[i]!;
      expect(prev.y + prev.chrom.length * 0.58).toBeLessThan(p.y - p.chrom.length * 0.42);
    });
  });

  it('bewegt sich stetig (keine Sprünge beim Abspielen)', () => {
    for (let t = 32; t < 100; t += 0.5) {
      if (t + 0.5 === 60) continue;
      const a = chromosomePoses(t);
      const b = chromosomePoses(t + 0.5);
      a.forEach((p, i) => {
        expect(Math.hypot(p.x - b[i]!.x, p.y - b[i]!.y), `t=${t}`).toBeLessThan(0.15);
      });
    }
  });
});

describe('Mitose: Zellzyklus und Zellform', () => {
  it('Richtwerte zusammen 24 h', () => {
    expect(CYCLE_HOURS).toEqual({ g1: 11, s: 8, g2: 4, m: 1 });
    expect(CYCLE_TOTAL).toBe(24);
    expect(hoursAt(0)).toBe(0);
    expect(hoursAt(12)).toBe(11);
    expect(hoursAt(24)).toBe(19);
    expect(hoursAt(32)).toBe(23);
  });

  it('Abspielen läuft bis zum Ende', () => {
    let t = 0;
    for (let i = 0; i < 2000; i++) t = advance(t, 0.05);
    expect(t).toBe(100);
  });

  it('nur die Tierzelle schnürt sich ein', () => {
    expect(halfHeight(0, cellShape(at.done, false))).toBe(0);
    expect(halfHeight(0, cellShape(at.done, true))).toBeGreaterThan(0.9);
    expect(halfHeight(0, cellShape(at.meta, false))).toBeGreaterThan(0.9);
  });
});

describe('Mitose: Wurzelspitze und Wachstum', () => {
  it('200 Zellen, 16 in Mitose, Zyklus 20 h', () => {
    expect(mitosisCells(200)).toBe(16);
    expect(mitosisShare(16, 200)).toBeCloseTo(0.08);
    expect(mitosisDuration(16, 200, 20)).toBeCloseTo(1.6);
  });

  it('Bildausschnitt: 48 Zellen, 4 in Mitose, jede Phase einmal', () => {
    const f = rootField();
    expect(f).toHaveLength(48);
    expect(f.filter((p) => p !== 'inter').sort()).toEqual(['ana', 'meta', 'pro', 'telo']);
  });

  it('10 Teilungsrunden ergeben 1024 Zellen', () => {
    expect(cellsAfter(10)).toBe(1024);
    expect(cellsAfter(0)).toBe(1);
  });
});

describe('Mitose: Aufgaben', () => {
  it('jede Aufgabe ist in beiden Sprachen lösbar', () => {
    for (let n = 1; n <= TASK_COUNT * 12; n++) {
      const task = makeTask(n);
      for (const lang of ['de', 'en'] as const) {
        expect(task.question[lang].trim(), `${n}`).not.toBe('');
        expect(task.solution[lang].trim(), `${n}`).not.toBe('');
      }
      const answer = task.order ?? (task.options ? String(task.answer + 1) : String(task.answer));
      expect(checkTask(task, answer), `${n}`).toBe('ok');
      expect(checkTask(task, ''), `${n}`).toBe('invalid');
      if (task.options) expect(new Set(task.options.map((o) => o.de)).size).toBe(task.options.length);
    }
  });

  it('Ordnen: falsche Reihenfolge ist falsch, Ausgangsreihenfolge nie richtig', () => {
    for (let n = 2; n < 200; n += TASK_COUNT) {
      const task = makeTask(n);
      expect(task.order).toBeDefined();
      expect(task.order).not.toBe('12345');
      const wrong = [...task.order!].reverse().join('');
      expect(checkTask(task, wrong)).toBe('wrong');
      expect(checkTask(task, '11111')).toBe('invalid');
    }
  });
});
