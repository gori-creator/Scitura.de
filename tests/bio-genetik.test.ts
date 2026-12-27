import { describe, expect, it } from 'vitest';
import {
  AMINO_ACIDS,
  aminoAcidOf,
  anticodon,
  chromatidPoint,
  codonsFor,
  complementDna,
  hydrogenBonds,
  reverseComplement,
  templateOf,
  transcribe,
  translate,
  type AminoCode,
} from '../src/sim-core/bio';

describe('Basenpaarung', () => {
  it('Gegenstrang Platz für Platz und in Leserichtung', () => {
    expect(complementDna('ATGC')).toBe('TACG');
    expect(reverseComplement('ATGC')).toBe('GCAT');
    expect(reverseComplement(reverseComplement('GATTACA'))).toBe('GATTACA');
  });

  it('Wasserstoffbrücken', () => {
    expect(hydrogenBonds('A', 'T')).toBe(2);
    expect(hydrogenBonds('U', 'A')).toBe(2);
    expect(hydrogenBonds('C', 'G')).toBe(3);
    expect(hydrogenBonds('A', 'G')).toBe(0);
    expect(hydrogenBonds('T', 'U')).toBe(0);
  });

  it('weist falsche Zeichen ab', () => {
    expect(() => complementDna('AUG')).toThrow();
    expect(() => translate('ATG')).toThrow();
    expect(() => aminoAcidOf('AU')).toThrow();
  });
});

describe('Genetischer Code', () => {
  it('Lehrbuchwerte', () => {
    const want: [string, AminoCode | null][] = [
      ['AUG', 'M'], ['UGG', 'W'], ['UUU', 'F'], ['UUA', 'L'], ['CUG', 'L'], ['AUA', 'I'], ['GUG', 'V'], ['GAG', 'E'], ['GAA', 'E'],
      ['AGC', 'S'], ['AGA', 'R'], ['CAU', 'H'], ['CAA', 'Q'], ['AAU', 'N'], ['AAA', 'K'], ['GAU', 'D'], ['UGU', 'C'], ['GGG', 'G'],
      ['UAA', null], ['UAG', null], ['UGA', null],
    ];
    for (const [codon, aa] of want) expect(aminoAcidOf(codon), codon).toBe(aa);
  });

  it('64 Codons: 61 für 20 Aminosäuren, 3 Stoppcodons', () => {
    const all = Object.keys(AMINO_ACIDS) as AminoCode[];
    expect(all).toHaveLength(20);
    expect(all.reduce((n, aa) => n + codonsFor(aa).length, 0)).toBe(61);
    expect(codonsFor(null)).toEqual(['UAA', 'UAG', 'UGA']);
    // sechsfach: Leucin, Serin, Arginin; einfach: Methionin, Tryptophan
    expect(all.filter((aa) => codonsFor(aa).length === 6).sort()).toEqual(['L', 'R', 'S']);
    expect(all.filter((aa) => codonsFor(aa).length === 1).sort()).toEqual(['M', 'W']);
  });

  it('Transkription und Anticodon', () => {
    expect(transcribe('TACAAAGGC')).toBe('AUGUUUCCG');
    expect(templateOf('AUGUUUCCG')).toBe('TACAAAGGC');
    expect(anticodon('AUG')).toBe('UAC');
  });

  it('Translation beginnt am ersten AUG und endet am Stoppcodon', () => {
    expect(translate('GGAUGUUUGAGUAAGGG')).toEqual({ start: 2, chain: ['M', 'F', 'E'], stopped: true });
    expect(translate('GGCCC')).toEqual({ start: -1, chain: [], stopped: false });
    expect(translate('AUGUU')).toEqual({ start: 0, chain: ['M'], stopped: false });
  });

  it('Sichelzellmutation: GAG wird GUG, aus Glutaminsäure wird Valin', () => {
    expect(translate('AUGGAG').chain).toEqual(['M', 'E']);
    expect(translate('AUGGUG').chain).toEqual(['M', 'V']);
  });
});

describe('Chromosom', () => {
  it('Schwesterchromatiden berühren sich am Centromer und spreizen sich zu den Enden', () => {
    const o = { length: 100, width: 10, centromere: 0.4 };
    expect(chromatidPoint(0.4, -1, o).x).toBeCloseTo(-5);
    expect(chromatidPoint(0.4, 1, o).x).toBeCloseTo(5);
    expect(chromatidPoint(0.4, 0, o)).toEqual({ x: 0, y: 0 });
    expect(chromatidPoint(1, 1, o).x).toBeGreaterThan(9);
    expect(chromatidPoint(1, 1, o).y).toBeCloseTo(60);
  });
});
