import { describe, expect, it } from 'vitest';
import { ACIDS, acidById, BASES, baseById, checkTask, deltaT, mainHue, equationText, equivalenceML, kindOf, makeTask, mixPH, particles, saltOf, TASK_KINDS } from '../src/simulations/chemie/neutralisation/model';

describe('neutralisation: pH-Verlauf', () => {
  it('startet bei pH 13, ist am Neutralpunkt 7 und endet sauer', () => {
    expect(mixPH(0)).toBeCloseTo(13, 5);
    expect(mixPH(10)).toBeCloseTo(7, 5);
    expect(mixPH(20)).toBeCloseTo(-Math.log10(0.1 * 10 / 30), 5);
    expect(kindOf(mixPH(5))).toBe('alkalisch');
    expect(kindOf(mixPH(10))).toBe('neutral');
    expect(kindOf(mixPH(15))).toBe('sauer');
  });
  it('fällt monoton', () => {
    let last = 99;
    for (let v = 0; v <= 20; v += 0.25) {
      const p = mixPH(v);
      expect(p).toBeLessThan(last);
      last = p;
    }
  });
  it('Neutralpunkt-Volumen', () => {
    expect(equivalenceML()).toBe(10);
    expect(equivalenceML(10, 0.2, 0.1)).toBeCloseTo(5);
    expect(equivalenceML(10, 0.1, 0.1, 2)).toBeCloseTo(5);
  });
  it('Wärme: etwa 0,7 K bei voller Neutralisation', () => {
    expect(deltaT(10)).toBeCloseTo(0.68, 1);
    expect(deltaT(20)).toBeLessThan(deltaT(10));
    expect(deltaT(0)).toBe(0);
  });
});

describe('neutralisation: Indikatoren', () => {
  it('Farben vor, am und nach dem Neutralpunkt', () => {
    expect(mainHue('phph', mixPH(0))).toBe('pink');
    expect(mainHue('phph', mixPH(10))).toBe('colorless');
    expect(mainHue('btb', mixPH(0))).toBe('blue');
    expect(mainHue('btb', mixPH(10))).toBe('green');
    expect(mainHue('btb', mixPH(15))).toBe('yellow');
    expect(mainHue('universal', mixPH(10))).toBe('green');
    expect(mainHue('universal', mixPH(20))).toBe('red');
  });
});

describe('neutralisation: Teilchen', () => {
  it('Bilanz', () => {
    expect(particles(0)).toEqual({ oh: 10, h3o: 0, na: 10, cl: 0, water: 0 });
    expect(particles(4)).toEqual({ oh: 6, h3o: 0, na: 10, cl: 4, water: 8 });
    expect(particles(10)).toEqual({ oh: 0, h3o: 0, na: 10, cl: 10, water: 20 });
    expect(particles(14)).toEqual({ oh: 0, h3o: 4, na: 10, cl: 14, water: 20 });
  });
});

describe('neutralisation: Salze', () => {
  it('Formeln und Koeffizienten', () => {
    const na = baseById('naoh');
    const ca = baseById('caoh2');
    expect(saltOf(acidById('hcl'), na).formula).toBe('NaCl');
    expect(saltOf(acidById('h2so4'), na)).toMatchObject({ formula: 'Na2SO4', coefAcid: 1, coefBase: 2, coefWater: 2 });
    expect(saltOf(acidById('h3po4'), na)).toMatchObject({ formula: 'Na3PO4', coefBase: 3, coefWater: 3 });
    expect(saltOf(acidById('hcl'), ca)).toMatchObject({ formula: 'CaCl2', coefAcid: 2, coefBase: 1, coefWater: 2 });
    expect(saltOf(acidById('hno3'), ca).formula).toBe('Ca(NO3)2');
    expect(saltOf(acidById('h2so4'), ca)).toMatchObject({ formula: 'CaSO4', coefAcid: 1, coefBase: 1, coefWater: 2, insoluble: true });
    expect(saltOf(acidById('h3po4'), ca)).toMatchObject({ formula: 'Ca3(PO4)2', coefAcid: 2, coefBase: 3, coefWater: 6 });
    expect(saltOf(acidById('hno3'), baseById('koh')).name).toEqual({ de: 'Kaliumnitrat', en: 'potassium nitrate' });
  });
  it('Gleichungen sind ausgeglichen (H und O)', () => {
    const count = (f: string, el: 'H' | 'O'): number => {
      // grobe Zählung über die Gleichungsbausteine
      let n = 0;
      const re = new RegExp(`${el}(\\d*)`, 'g');
      const expand = f.replace(/\(([^)]+)\)(\d)/g, (_, g: string, k: string) => g.repeat(Number(k)));
      for (const m of expand.matchAll(re)) n += m[1] ? Number(m[1]) : 1;
      return n;
    };
    for (const a of ACIDS)
      for (const b of BASES) {
        const s = saltOf(a, b);
        for (const el of ['H', 'O'] as const) {
          const left = s.coefAcid * count(a.formula, el) + s.coefBase * count(b.formula, el);
          const right = count(s.formula, el) + s.coefWater * count('H2O', el);
          expect(left, `${a.id}+${b.id} ${el}`).toBe(right);
        }
      }
    expect(equationText(acidById('h2so4'), baseById('naoh'))).toBe('H₂SO₄ + 2 NaOH → Na₂SO₄ + 2 H₂O');
  });
});

describe('neutralisation: Aufgaben', () => {
  it('alle Arten lösbar', () => {
    for (let n = 1; n <= TASK_KINDS.length * 3; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(TASK_KINDS[(n - 1) % TASK_KINDS.length]);
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      if (t.choices) {
        expect(t.choices.length).toBeGreaterThanOrEqual(3);
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
        expect(checkTask(t, String((t.answer % t.choices.length) + 1))).toBe(false);
      }
    }
    expect(checkTask(makeTask(1), 'abc')).toBeNull();
  });
});
