import { describe, expect, it } from 'vitest';
import { aminoAcidOf, anticodon, codonsFor, transcribe, translate } from '../src/sim-core/bio';
import {
  aminoArcs,
  ARRIVE,
  assess,
  BOND,
  cleanCodon,
  cleanTemplate,
  codonsOf,
  DEFAULT_TEMPLATE,
  geneOf,
  HBB_CODONS,
  HBB_LENGTH,
  HBB_MRNA,
  matureLength,
  MUT_KINDS,
  mutate,
  preLength,
  riboState,
  riboSteps,
  SICKLE_POS,
  SUN_CODONS,
  transState,
} from '../src/simulations/biologie/proteinbiosynthese/model';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/biologie/proteinbiosynthese/tasks';

const change = (kind: (typeof MUT_KINDS)[number], pos: number, base: 'A' | 'C' | 'G' | 'U' = 'A', mrna = HBB_MRNA) => assess(mrna, mutate(mrna, kind, pos, base));

describe('Proteinbiosynthese: Prüfwerte', () => {
  it('codogener Strang 3′→5′ wird zur mRNA 5′→3′ und zu Met-Phe-Pro, Stopp', () => {
    expect(transcribe('TACAAAGGCACT')).toBe('AUGUUUCCGUGA');
    const g = geneOf(DEFAULT_TEMPLATE);
    expect(g.mrna).toBe('AUGUUUCCGUGA');
    expect(g.chain).toEqual(['M', 'F', 'P']);
    expect(g.stopped).toBe(true);
  });

  it('die mRNA wächst am 3′-Ende: ein kürzerer Anfang des Strangs gibt den Anfang der mRNA', () => {
    for (let n = 3; n <= 12; n++) expect(transcribe(DEFAULT_TEMPLATE.slice(0, n))).toBe(transcribe(DEFAULT_TEMPLATE).slice(0, n));
  });

  it('Anticodon zu AUG ist 3′-UAC-5′', () => {
    expect(anticodon('AUG')).toBe('UAC');
  });

  it('Code-Sonne: alle 64 Codons von innen nach außen wie die Tabelle im Kern', () => {
    expect(SUN_CODONS).toHaveLength(64);
    expect(new Set(SUN_CODONS).size).toBe(64);
    const arcs = aminoArcs();
    expect(arcs.reduce((a, x) => a + x.count, 0)).toBe(64);
    for (const arc of arcs) for (let i = arc.from; i < arc.from + arc.count; i++) expect(aminoAcidOf(SUN_CODONS[i]!)).toBe(arc.aa);
    // Felder bleiben in ihrer Vierergruppe (gleiche 1. und 2. Base)
    for (const arc of arcs) expect(SUN_CODONS[arc.from]!.slice(0, 2)).toBe(SUN_CODONS[arc.from + arc.count - 1]!.slice(0, 2));
    expect(SUN_CODONS.filter((c) => aminoAcidOf(c) === null).sort()).toEqual(['UAA', 'UAG', 'UGA']);
    expect(codonsFor('M')).toEqual(['AUG']);
    expect(codonsFor('L')).toHaveLength(6);
  });

  it('β-Globin: 146 Aminosäuren, 148 Codons, 444 Basen; 6. Aminosäure ist Glu', () => {
    expect(HBB_LENGTH).toBe(146);
    expect(HBB_CODONS).toBe(148);
    expect(HBB_CODONS * 3).toBe(444);
    const chain = translate(HBB_MRNA).chain;
    expect(chain[0]).toBe('M');
    expect(chain.slice(1)).toEqual(['V', 'H', 'L', 'T', 'P', 'E', 'E', 'K', 'S', 'A']);
    expect(chain[6]).toBe('E');
  });

  it('Sichelzelle GAG → GUG, stumm GAG → GAA, Stopp GAG → UAG', () => {
    expect(codonsOf(HBB_MRNA)[6]).toBe('GAG');
    const sickle = mutate(HBB_MRNA, 'tausch', SICKLE_POS, 'U');
    expect(codonsOf(sickle.mutated)[6]).toBe('GUG');
    const a = assess(HBB_MRNA, sickle);
    expect(a.verdict).toBe('tausch');
    expect(a.after.chain[6]).toBe('V');
    expect(change('tausch', SICKLE_POS + 1, 'A').verdict).toBe('stumm');
    expect(change('tausch', SICKLE_POS - 1, 'U').verdict).toBe('stopp');
  });
});

describe('Proteinbiosynthese: Mutationen', () => {
  it('Leseraster: eine Base verschiebt, drei Basen ergeben ein Codon mehr oder weniger', () => {
    expect(change('weg', 7).verdict).toBe('raster');
    expect(change('ein', 7).verdict).toBe('raster');
    const more = change('ein3', 9);
    expect(more.verdict).toBe('mehr');
    expect(more.after.chain.length).toBe(more.before.chain.length + 1);
    const less = change('weg3', 9);
    expect(less.verdict).toBe('weniger');
    expect(less.after.chain.length).toBe(less.before.chain.length - 1);
  });

  it('Verlust des Startcodons, verlorener Stopp, neues Startcodon', () => {
    expect(change('tausch', 0, 'C').verdict).toBe('startVerlust');
    expect(change('tausch', 2, 'A', 'AUGUUUUAA').verdict).toBe('startVerlust');
    expect(change('tausch', 6, 'C', 'AUGUUUUAAGGGUAG').verdict).toBe('stoppVerlust');
    expect(change('tausch', 6, 'C', 'AUGUUUUAA').verdict).toBe('stoppVerlust');
    expect(change('tausch', 8, 'G', 'AUGUUUUAA').verdict).toBe('stumm');
    expect(change('tausch', 0, 'A', 'CUGAUGUUUUAA').verdict).toBe('neuStart');
    expect(change('tausch', 1, 'A', 'CCCAUGUUUUAA').verdict).toBe('ohneFolge');
    expect(change('tausch', 0, 'A').verdict).toBe('gleich');
    expect(change('tausch', 0, 'A', 'CCCCCC').verdict).toBe('keinStart');
  });

  it('jede Eingabe wird passend zur Rechnung beurteilt', () => {
    const genes = [HBB_MRNA, 'AUGUUUCCGUGA', 'GGAUGAAAUAAUGCUAGCC', 'AUGAUGAUGUAA', 'CCCGGG', 'AUGUU', 'AUGUGAAUGGGCUAA'];
    let count = 0;
    for (const mrna of genes) {
      for (const kind of MUT_KINDS) {
        for (let pos = -1; pos <= mrna.length + 1; pos++) {
          for (const base of ['A', 'C', 'G', 'U'] as const) {
            const m = mutate(mrna, kind, pos, base);
            const a = assess(mrna, m);
            const before = translate(mrna);
            const after = translate(m.mutated);
            const same = before.chain.join('') === after.chain.join('') && before.stopped === after.stopped;
            const at = `${mrna} ${kind} ${pos} ${base}: ${a.verdict}`;
            count++;
            expect(m.mutated.length, at).toBe(mrna.length + m.delta);
            switch (a.verdict) {
              case 'gleich':
                expect(m.mutated, at).toBe(mrna);
                break;
              case 'stumm':
                expect(same && m.delta === 0, at).toBe(true);
                break;
              case 'ohneFolge':
                expect(same, at).toBe(true);
                break;
              case 'tausch':
                expect(after.chain.length, at).toBe(before.chain.length);
                expect(same, at).toBe(false);
                break;
              case 'stopp':
                expect(after.stopped && after.chain.length < before.chain.length, at).toBe(true);
                break;
              case 'stoppVerlust':
                expect(before.stopped && (!after.stopped || after.chain.length > before.chain.length), at).toBe(true);
                break;
              case 'raster':
                expect(m.delta % 3 !== 0 && !same, at).toBe(true);
                break;
              case 'mehr':
                expect(after.chain.length, at).toBeGreaterThan(before.chain.length);
                break;
              case 'weniger':
                expect(after.chain.length, at).toBeLessThan(before.chain.length);
                break;
              case 'startVerlust':
                expect(before.start >= 0 && !same, at).toBe(true);
                break;
              case 'neuStart':
                expect(after.start >= 0, at).toBe(true);
                break;
              case 'keinStart':
                expect(before.start < 0 && after.start < 0, at).toBe(true);
                break;
            }
          }
        }
      }
    }
    expect(count).toBeGreaterThan(2000);
  });
});

describe('Proteinbiosynthese: Filme', () => {
  it('Reihenfolge am Ribosom: Start in P, tRNA in A, Bindung, Weiterrücken, Stopp', () => {
    const phases: string[] = [];
    let pos = 0;
    let length = 0;
    for (let t = 0; t <= 100; t += 0.1) {
      const s = riboState(t, 3, true);
      if (phases[phases.length - 1] !== s.phase) phases.push(s.phase);
      expect(s.pos).toBeGreaterThanOrEqual(pos - 1e-9);
      expect(s.length).toBeGreaterThanOrEqual(length);
      pos = s.pos;
      length = s.length;
      // solange die neue tRNA ankommt, steht das Ribosom mit ihr in der A-Stelle
      if (s.phase === 'arrive') expect(s.pos).toBe(s.k - 1);
    }
    expect(phases).toEqual(['init', 'arrive', 'bond', 'move', 'arrive', 'bond', 'move', 'term']);
    expect(length).toBe(3);
    expect(pos).toBe(2);
    expect(riboState(0, 3, true).pos).toBe(0);
    expect(riboState(100, 3, false).phase).toBe('end');
    expect(ARRIVE).toBeLessThan(BOND);
  });

  it('„Schritt weiter“ hält nach jeder Teilphase', () => {
    for (const n of [1, 3, 5, 10]) {
      const steps = riboSteps(n, true);
      expect([...steps].sort((a, b) => a - b)).toEqual(steps);
      expect(steps[0]).toBe(0);
      expect(steps.at(-1)).toBe(100);
      for (const s of steps) expect(s * 2).toBe(Math.round(s * 2));
    }
  });

  it('Transkription: am Anfang nichts, am Ende alles', () => {
    expect(transState(0, 12).made).toBe(0);
    expect(transState(100, 12)).toEqual({ made: 12, open: 1, release: 1 });
    let last = 0;
    for (let t = 0; t <= 100; t += 0.5) {
      expect(transState(t, 12).made).toBeGreaterThanOrEqual(last);
      last = transState(t, 12).made;
    }
  });

  it('säubert Eingaben', () => {
    expect(cleanTemplate('3′-tac aaa-5′')).toBe('TACAAA');
    expect(cleanTemplate('xx')).toBe(DEFAULT_TEMPLATE);
    expect(cleanCodon('atg!')).toBe('AUG');
  });

  it('Spleißen: nur die Exons bleiben', () => {
    expect(preLength()).toBe(1305);
    expect(matureLength('alle')).toBe(345);
    expect(matureLength('ohne2')).toBe(285);
    expect(matureLength('ohne3')).toBe(270);
  });
});

describe('Proteinbiosynthese: Aufgaben', () => {
  it('15 Arten auf zwei Niveaus, jede lösbar', () => {
    const levels = new Set<string>();
    for (let n = 1; n <= TASK_COUNT * 20; n++) {
      const task = makeTask(n);
      levels.add(task.level);
      for (const lang of ['de', 'en'] as const) {
        expect(task.question[lang].trim(), `${n}`).not.toBe('');
        expect(task.solution[lang].trim(), `${n}`).not.toBe('');
      }
      const answer = task.sequence ?? (task.options ? String(task.answer + 1) : String(task.answer));
      expect(checkTask(task, answer), `${n}`).toBe('ok');
      expect(checkTask(task, ''), `${n}`).toBe('invalid');
      if (task.options) {
        expect(new Set(task.options.map((o) => o.de)).size, `${n}`).toBe(task.options.length);
        expect(task.options.length, `${n}`).toBeGreaterThanOrEqual(3);
      }
      if (task.sequence) for (const c of task.sequence) expect(task.keys, `${n}`).toContain(c);
    }
    expect(levels).toEqual(new Set(['basic', 'advanced']));
  });

  it('Leserasterverschiebung als Lösung erzeugt keinen vorzeitigen Stopp', () => {
    let seen = 0;
    for (let n = 5; n <= 999; n += TASK_COUNT) {
      const task = makeTask(n);
      const m = /wird ([ACGU]+)\. Welche Art/.exec(task.question.de);
      if (!m || task.options?.[task.answer]?.de !== 'Leserasterverschiebung') continue;
      seen++;
      expect(translate(m[1]!).stopped, `${n}`).toBe(false);
    }
    expect(seen).toBeGreaterThan(5);
  });

  it('Basenfolgen dürfen mit Leerzeichen und Richtung eingegeben werden', () => {
    const task = makeTask(9);
    expect(checkTask(task, `5′-${task.sequence!.toLowerCase().replace(/(...)/g, '$1 ')}-3′`)).toBe('ok');
    expect(checkTask(task, `${task.sequence}A`)).toBe('wrong');
  });
});
