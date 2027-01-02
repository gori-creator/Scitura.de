import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkAnswer, type Level } from '../src/sim-core/bio';
import { aminos, binds, CARDS_N, CASES, CUT, eaters, failsAt, GENES, halfAt, isPam, lossOf, matches, outcome, pamAt, POS_MAX, PROMOTERS, reached, repaired, resistance, SEQ, TARGET } from '../src/simulations/biologie/gentechnik-nutzen/model';
import { CARDS } from '../src/simulations/biologie/gentechnik-nutzen/names';
import { KINDS, makeTask } from '../src/simulations/biologie/gentechnik-nutzen/tasks';

const chain = (s: string) => aminos(s).map((a) => a ?? '*').join('');

describe('gentechnik-nutzen: Modelle', () => {
  it('Insulin: nur ein Aufbau gelingt, jeder Fehler hat seinen Schritt', () => {
    const ok: string[] = [];
    for (const p of PROMOTERS) for (const g of GENES) for (const r of [true, false]) if (outcome(p, g, r) === 'ok') ok.push(`${p}-${g}-${r}`);
    expect(ok).toEqual(['bakterium-cdna-true']);
    expect([outcome('mensch', 'cdna', true), outcome('bakterium', 'introns', true), outcome('bakterium', 'cdna', false), outcome('bakterium', 'ohne', true)]).toEqual(['mrna', 'introns', 'auslese', 'gen']);
    expect([failsAt('auslese'), failsAt('mrna'), failsAt('ok')]).toEqual([2, 3, 5]);
  });
  it('Genschere: genau eine Stelle passt, eine zweite hat nur das PAM', () => {
    const fit = Array.from({ length: POS_MAX + 1 }, (_, i) => i).filter(binds);
    expect(fit).toEqual([TARGET]);
    const pams = Array.from({ length: POS_MAX + 1 }, (_, i) => i).filter((i) => isPam(pamAt(i)));
    expect(pams).toEqual([TARGET, 39]);
    expect(matches(39)).toBeLessThan(10);
    expect(SEQ.slice(CUT - 4, CUT + 3)).toBe('CCTAAGC');
    expect(SEQ.slice(CUT + 3, CUT + 6)).toBe('TGG');
  });
  it('Reparatur: Raster, vorzeitiges Stopp, Lücke und Vorlage', () => {
    expect(chain(SEQ)).toBe('MAKVLTGLQLDLSWHVNAYEG');
    const of = (n: number) => chain(repaired('fehler', [1, 2, 3, 4, 5, 6].find((s) => lossOf(s) === n)!));
    expect([of(1), of(3), of(6)]).toEqual(['MAKVLTGLQLDLAGT*', 'MAKVLTGLQLDLWHVNAYEG', 'MAKVLTGLQLDLHVNAYEG']);
    expect(chain(repaired('vorlage', 1))).toBe('MAKVLTGLQLDLGWHVNAYEG');
    for (const n of [2, 4, -1]) expect(of(n)).not.toContain('HVNAYEG');
  });
  it('Resistenz: Richtwerte des Steckbriefs, mehr Ausweichfläche bremst immer', () => {
    expect([0.05, 0.2, 0.5].map(halfAt)).toEqual([6, 18, 62]);
    for (let z = 0; z < 0.5; z += 0.05) expect(halfAt(z + 0.05)).toBeGreaterThan(halfAt(z));
    for (const g of [1, 10, 40]) expect(resistance(0.2, g)).toBeGreaterThan(resistance(0.2, g - 1));
    expect(eaters(1)).toBe(1);
    expect(eaters(0)).toBe(0);
  });
  it('Reis: erst beide Enzyme führen zum Beta-Carotin', () => {
    expect([reached(false, false), reached(true, false), reached(false, true), reached(true, true)]).toEqual([0, 1, 0, 3]);
  });
  it('Karten: je Fall sechs, Belege und Wertungen gemischt, Kurztitel eindeutig, im Lernmaterial richtig eingeteilt', () => {
    for (const k of CASES) {
      expect(CARDS[k]).toHaveLength(CARDS_N);
      expect(CARDS[k].filter((c) => !c.fact)).toHaveLength(2);
      for (const l of ['de', 'en'] as const) expect(new Set(CARDS[k].map((c) => c.short[l])).size).toBe(CARDS_N);
    }
    const t = readFileSync('src/content/simulations/de/gentechnik-nutzen.md', 'utf8');
    const line = t.split('\n').find((x) => x.startsWith('Belege sind'))!;
    const [facts, views] = [line.slice(0, line.indexOf('Wertungen')), line.slice(line.indexOf('Wertungen'))];
    for (const c of CARDS.reis) expect(c.fact ? facts : views).toContain(`„${c.short.de}“`);
  });
});

describe('gentechnik-nutzen: Aufgaben', () => {
  it('jede Art kommt vor, Lösungen gehen auf, Texte sind zweisprachig', () => {
    for (const level of ['grund', 'erhoeht'] as Level[]) {
      const seen = new Set<string>();
      for (let n = 1; n <= 72; n++) {
        const a = makeTask(n, level);
        seen.add(a.kind);
        for (const l of ['de', 'en'] as const) {
          expect(a.question[l].length).toBeGreaterThan(10);
          expect(`${a.question[l]}${a.solution[l]}`).not.toMatch(/NaN|undefined/);
        }
        expect(a.question.en).not.toMatch(/\d,\d(?!\d\d)/);
        expect(a.question.de).not.toMatch(/\d\.\d/);
        if (a.choices) expect(new Set(a.choices.map((c) => c.de)).size).toBe(a.choices.length);
        else {
          expect(a.answer).toBeGreaterThan(0);
          expect(checkAnswer(a, String(a.answer).replace('.', ','))).toBe(true);
        }
      }
      expect(seen).toEqual(new Set(KINDS[level]));
    }
  });
});
