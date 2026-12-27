/**
 * Fachliche Endabnahme Informatik, Teil 4: je ein Test zu den behobenen Befunden
 * (rekursion, merge-sort, quicksort, bubble-sort, selection-sort, insertion-sort).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fill } from '../src/sim-core/info';
import { STRINGS as MERGE } from '../src/simulations/informatik/merge-sort/strings';
import { STRINGS as QUICK } from '../src/simulations/informatik/quicksort/strings';
import { makeTask as quickTask } from '../src/simulations/informatik/quicksort/tasks';
import { STRINGS as REC } from '../src/simulations/informatik/rekursion/strings';
import { makeTask as recTask, TASK_COUNT as REC_COUNT } from '../src/simulations/informatik/rekursion/tasks';
import { STRINGS as INSERTION } from '../src/simulations/informatik/insertion-sort/strings';
import { STRINGS as SELECTION } from '../src/simulations/informatik/selection-sort/strings';

const read = (p: string) => readFileSync(new URL(`../src/${p}`, import.meta.url), 'utf-8');
const md = (lang: string, id: string) => read(`content/simulations/${lang}/${id}.md`);
const sim = (id: string, file: string) => read(`simulations/informatik/${id}/${file}`);

describe('rekursion', () => {
  it('verdeckt sperrt nur das Vorwärtsgehen und meldet das', () => {
    expect(sim('rekursion', 'index.ts')).toMatch(/if \(veiled\(\) && k > at\) \{\s*blocked = true;\s*if \(!quiet\) ctx\.announce\(message\(\)\);/);
    expect(REC.de.locked).toContain('Aufdecken');
    expect(REC.en.locked).toContain('Reveal');
    for (const name of ['stack', 'tree', 'hanoi', 'figure', 'compare']) expect(sim('rekursion', `scene-${name}.ts`), name).toContain("if (s.hidden && s.blocked) return { text: v.tr('locked')");
  });
  it('Einzahl passt', () => {
    expect(fill(REC.de.bTwice!, { n: 3, k: 1 })).toContain('Davon berechnet 1 etwas');
    expect(fill(REC.en.bPicked!, { c: 'f(1)', k: 1 })).toBe('f(1): 1 time');
    expect(fill(REC.en.rFigure!, { n: '1' })).toBe('1 line');
    expect(fill(REC.en.rTreeFigure!, { n: '3' })).toBe('3 branches');
  });
  it('Art 7: Beim Ersetzen durch 9 − d geht keine Stelle verloren', () => {
    for (let n = 7; n <= 999; n += REC_COUNT) {
      const s = recTask(n).solution.de;
      const m = /Aus (\d+) wird (\d+)/.exec(typeof s === 'string' ? s : '');
      if (m) expect(m[2]!.length, `Aufgabe ${n}`).toBe(m[1]!.length);
    }
  });
});

describe('merge-sort und quicksort', () => {
  it('Aufgabe 8 verrät die Nummer nicht durch den Regler', () => {
    for (const l of ['de', 'en']) expect(md(l, 'merge-sort')).not.toContain('tk=10&_hide=1');
  });
  it('verdeckte Kästen werden ohne Nummer vorgelesen', () => {
    for (const id of ['merge-sort', 'quicksort']) expect(sim(id, 'scene-tree.ts')).toContain("v.tr(s.hidden ? 'cNoHidden' : 'cAria'");
  });
  it('Texte: höchstens einmal, Platz statt Index, verschiedene Werte', () => {
    expect(MERGE.de.mSum).toContain('höchstens einmal');
    for (const k of ['kPivot', 'kPlace']) {
      expect((QUICK.de as Record<string, string>)[k]).toContain('Platz {i}');
      expect((QUICK.en as Record<string, string>)[k]).toContain('position {i}');
    }
    const all = Array.from({ length: 600 }, (_, i) => JSON.stringify(quickTask(i + 1))).join();
    expect(all).toContain('Bei verschiedenen Werten');
    expect(all).not.toContain('Keine bestimmte Eingabe');
  });
});

describe('selection-sort und insertion-sort', () => {
  it('Aufgabe 12 zeigt die Fassung, zu der die Lösung passt, Aufgabe 9 auch Bubble Sort', () => {
    for (const l of ['de', 'en']) {
      expect(md(l, 'selection-sort')).toContain('?mode=ueben&qn=10&_hide=1');
      expect(md(l, 'selection-sort')).toContain('](../bubble-sort/?mode=lauf&inp=eigene&ew=5+2+3+4+1&ab=0&_hide=1)');
    }
  });
  it('kein Widerspruch in den Meldungen', () => {
    expect(SELECTION.de.hDone).not.toContain('aber nur');
    expect(SELECTION.en.hDone).not.toContain('but only');
    expect(INSERTION.de.oWorst).not.toContain('Schlechter');
    expect(INSERTION.de.aWorst).not.toContain('Ungünstigster');
  });
});

describe('englisches Lernmaterial', () => {
  it('nennt „grades“ und benutzt typografische Anführungszeichen', () => {
    for (const id of ['merge-sort', 'quicksort', 'insertion-sort']) expect(md('en', id)).not.toMatch(/intended for years/);
    for (const id of ['merge-sort', 'insertion-sort']) {
      const body = md('en', id).split('\n---\n').slice(1).join('\n');
      expect(body, id).not.toContain('"');
    }
    expect(md('en', 'bubble-sort')).toContain('“rabbits”');
  });
});
