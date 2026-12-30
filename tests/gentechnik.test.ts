import { describe, expect, it } from 'vitest';
import {
  bandVisible, bandsOf, CASES, complement, DNA_LENGTH, duplexes, ENZYME_IDS, ENZYMES, fits, fragments, fragmentsOf, gelLine, grown, isPalindrome,
  lengthAt, MARKER, mixResult, newPerTemplate, overhang, PHASES, phaseAt, PRIMER_F, PRIMER_R, PROBE_IDS, PROBES, randomMatch, realDuplexes, runDistance,
  SECONDS, strandKind, TARGET_LENGTH, targetDuplexes, TEMPERATURE, temperatureAt, TEMPLATE, tree, type Agarose, type Mix,
} from '../src/simulations/biologie/gentechnik/model';
import { checkTask, KINDS, makeTask, type Level } from '../src/simulations/biologie/gentechnik/tasks';

describe('Gentechnik: PCR', () => {
  it('Temperaturen und Zeiten', () => {
    expect(PHASES.map((p) => TEMPERATURE[p])).toEqual([95, 55, 72]);
    expect(PHASES.map((p) => SECONDS[p])).toEqual([30, 30, 60]);
    expect(temperatureAt(20)).toBe(95);
    expect(temperatureAt(50)).toBe(55);
    expect(temperatureAt(90)).toBe(72);
    expect([phaseAt(10), phaseAt(45), phaseAt(80)]).toEqual([...PHASES]);
  });
  it('2^n Doppelstränge', () => {
    expect(duplexes(10)).toBe(1024);
    expect(duplexes(20)).toBe(1048576);
    expect(duplexes(30)).toBe(1073741824);
    for (let n = 0; n <= 6; n++) expect(tree(n)).toHaveLength(2 ** n);
  });
  it('2^n − 2n Zielstücke, mit dem Baum nachgezählt', () => {
    expect([1, 2, 3, 4].map((n) => targetDuplexes(n))).toEqual([0, 0, 2, 8]);
    for (let n = 0; n <= 10; n++) {
      const both = tree(n).filter((d) => strandKind(d.top) === 'ziel' && strandKind(d.bottom) === 'ziel');
      expect(both.length, `n = ${n}`).toBe(targetDuplexes(n));
    }
    expect(tree(5).flatMap((d) => [d.top, d.bottom]).filter((s) => strandKind(s) === 'orig')).toHaveLength(2);
  });
  it('Sättigung erst ab etwa Zyklus 25 bis 30', () => {
    expect(realDuplexes(0)).toBeCloseTo(1, 6);
    expect(realDuplexes(20) / duplexes(20)).toBeGreaterThan(0.99);
    expect(realDuplexes(25) / duplexes(25)).toBeGreaterThan(0.9);
    expect(realDuplexes(30) / duplexes(30)).toBeLessThan(0.35);
    for (let n = 1; n <= 35; n++) expect(realDuplexes(n)).toBeGreaterThanOrEqual(realDuplexes(n - 1));
  });
  it('Primer und Richtung', () => {
    expect(TARGET_LENGTH).toBe(16);
    expect(TEMPLATE).toHaveLength(22);
    expect(PRIMER_F[1]).toBeLessThan(PRIMER_R[0]);
    // die neuen Stränge wachsen bis zum Ende der Vorlage
    expect(grown('obenNeu', 1)).toBe(TEMPLATE.length - PRIMER_F[1]);
    expect(grown('unterNeu', 1)).toBe(PRIMER_R[0]);
    expect(grown('obenNeu', 0)).toBe(0);
  });
  it('Zutaten', () => {
    const all: Mix = { template: true, primers: 2, polymerase: true, nucleotides: true };
    expect(mixResult(all)).toBe('voll');
    expect(bandVisible(all)).toBe(true);
    for (const m of [{ ...all, template: false }, { ...all, primers: 0 as const }, { ...all, polymerase: false }, { ...all, nucleotides: false }]) {
      expect(bandVisible(m)).toBe(false);
      expect(newPerTemplate(m)).toBe(0);
    }
    expect(mixResult({ ...all, primers: 1 })).toBe('linear');
    expect(newPerTemplate({ ...all, primers: 1 })).toBe(30);
  });
});

describe('Gentechnik: Schneiden und Gel', () => {
  it('Erkennungssequenzen, Überhänge', () => {
    for (const id of ENZYME_IDS) expect(isPalindrome(ENZYMES[id].site)).toBe(true);
    expect(overhang(ENZYMES.ecori)).toBe('AATT');
    expect(overhang(ENZYMES.hindiii)).toBe('AGCT');
    expect(overhang(ENZYMES.smai)).toBe('');
    expect(complement('GAATTC')).toBe('CTTAAG');
  });
  it('Summe der Stücke ist die Ausgangslänge', () => {
    expect(fragmentsOf('ecori')).toEqual([1200, 2500, 1300]);
    expect(fragmentsOf('hindiii')).toEqual([3000, 2000]);
    expect(fragmentsOf('smai')).toEqual([500, 1500, 2250, 750]);
    for (const id of ENZYME_IDS) {
      expect(fragmentsOf(id).reduce((a, b) => a + b, 0)).toBe(DNA_LENGTH);
      expect(fragmentsOf(id)).toHaveLength(ENZYMES[id].at.length + 1);
    }
    expect(fragments(100, [])).toEqual([100]);
  });
  it('Strecke linear fallend mit lg(L)', () => {
    for (const ag of ['08', '10', '15', '20'] as Agarose[]) {
      const { a, b } = gelLine(ag);
      for (const L of MARKER) expect(runDistance(L, ag)).toBeCloseTo(a - b * Math.log10(L), 9);
      for (let i = 1; i < MARKER.length; i++) expect(runDistance(MARKER[i]!, ag)).toBeGreaterThan(runDistance(MARKER[i - 1]!, ag));
    }
    expect(runDistance(1000, '10', 100, 50)).toBeCloseTo(runDistance(1000) / 2, 9);
    expect(runDistance(1000, '10', 50)).toBeCloseTo(runDistance(1000) / 2, 9);
    expect(runDistance(1000, '10', 100, 0)).toBe(0);
    // mehr Agarose trennt kleine Stücke besser
    const gap = (ag: Agarose) => runDistance(250, ag) - runDistance(500, ag);
    expect(gap('20')).toBeGreaterThan(gap('10'));
    expect(gap('10')).toBeGreaterThan(gap('08'));
  });
  it('Ablesen ist die Umkehrung', () => {
    for (const id of PROBE_IDS) expect(lengthAt(runDistance(PROBES[id]))).toBeCloseTo(PROBES[id], 6);
  });
});

describe('Gentechnik: Fingerabdruck', () => {
  it('genau eine Person passt je Fall', () => {
    expect(CASES.spur.people.map((_, i) => fits('spur', i))).toEqual([false, true, false]);
    expect(CASES.eltern.people.map((_, i) => fits('eltern', i))).toEqual([false, true]);
  });
  it('Kind hat an jedem Ort eine Länge der Mutter; gleiche Längen geben eine Bande', () => {
    const c = CASES.eltern;
    c.ref.forEach((l, i) => expect(l.some((x) => c.mother![i]!.includes(x))).toBe(true));
    expect(bandsOf([14, 14])).toEqual([14]);
    expect(bandsOf([9, 12])).toEqual([9, 12]);
  });
  it('p hoch k', () => {
    expect(1 / randomMatch(0.1, 6)).toBeCloseTo(1e6, 3);
  });
});

describe('Gentechnik: Aufgaben', () => {
  const levels: Level[] = ['grund', 'erhoeht'];
  const all = levels.flatMap((level) => Array.from({ length: 300 }, (_, i) => makeTask(i + 1, level)));

  it('mindestens zwölf Arten auf zwei Niveaus', () => {
    expect(new Set([...KINDS.grund, ...KINDS.erhoeht]).size).toBeGreaterThanOrEqual(12);
  });
  it('die Lösung wird angenommen, Falsches nicht', () => {
    for (const t of all) {
      const right = t.choices ? String(t.answer) : String(t.answer).replace('.', ',');
      expect(checkTask(t, right), `${t.level} ${t.n}`).toBe(true);
      expect(checkTask(t, String(t.answer + 1)), `${t.level} ${t.n}`).toBe(false);
      expect(checkTask(t, 'abc')).toBeNull();
    }
  });
  it('große Zahlen auch mit Tausendertrennung', () => {
    const big = all.filter((t) => !t.choices && t.answer >= 10000);
    expect(big.length).toBeGreaterThan(0);
    for (const t of big) expect(checkTask(t, String(t.answer).replace(/\B(?=(\d{3})+$)/g, ' '))).toBe(true);
  });
  it('Antworten eindeutig und in beiden Sprachen', () => {
    for (const t of all) {
      expect(t.question.de && t.question.en && t.solution.de && t.solution.en).toBeTruthy();
      if (!t.choices) continue;
      for (const lang of ['de', 'en'] as const) expect(new Set(t.choices.map((c) => c[lang])).size, `${t.level} ${t.n}`).toBe(t.choices.length);
    }
  });
  it('die richtige Antwort ist nicht immer die längste', () => {
    const choice = all.filter((t) => t.choices);
    const longest = choice.filter((t) => {
      const l = t.choices!.map((c) => c.de.length);
      return l[t.answer - 1] === Math.max(...l) && l.filter((x) => x === Math.max(...l)).length === 1;
    });
    expect(longest.length / choice.length).toBeLessThan(0.4);
  });
  it('Rechenaufgaben nachgerechnet', () => {
    for (const t of all) {
      const d = t.data as Record<string, number>;
      if (t.kind === 'verdoppeln') expect(t.answer).toBe(d.start! * 2 ** d.n!);
      if (t.kind === 'ziel') expect(t.answer).toBe(tree(d.n!).filter((x) => strandKind(x.top) === 'ziel' && strandKind(x.bottom) === 'ziel').length);
      if (t.kind === 'rest') expect(t.answer).toBe(d.total! - d.a! - d.b!);
      if (t.kind === 'zeit') expect(t.answer).toBe(d.n! * 2);
      if (t.kind === 'zufall') expect(t.answer).toBe(10 ** d.k!);
      if (t.kind === 'schnitte') expect(t.answer).toBe(d.sites! + 1);
      if (t.kind === 'zyklen') expect(2 ** t.answer).toBeGreaterThanOrEqual(d.goal!);
      if (t.kind === 'zyklen') expect(2 ** (t.answer - 1)).toBeLessThan(d.goal!);
    }
  });
});

describe('Gentechnik: Ordnen', () => {
  it('das Beispiel in der Frage ist nie die Lösung; die Ziffern ergeben den Ablauf', () => {
    for (let n = 1; n <= 400; n++) {
      const t = makeTask(n, 'grund');
      if (t.kind !== 'ablauf') continue;
      expect(t.question.de).not.toContain(`z. B. ${t.answer}`);
      const f = t.figure as unknown as { items: { de: string }[] };
      const order = String(t.answer).split('').map((d) => f.items[Number(d) - 1]!.de.split(' ')[0]);
      expect(order).toEqual(['Gemisch', 'Stränge', 'Primer', 'Stränge']);
    }
  });
});
