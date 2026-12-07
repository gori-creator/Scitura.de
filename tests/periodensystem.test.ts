import { describe, expect, it } from 'vitest';
import { checkBalance, ELEMENTS, parseEquation } from '../src/sim-core/chem';
import { FACTS } from '../src/simulations/chemie/periodensystem/facts';
import {
  blockOf,
  cellOf,
  checkTap,
  checkText,
  FAMILIES,
  firstBigJump,
  ionShells,
  lewisDots,
  mainGroupCharge,
  makeTask,
  metalClass,
  MNEMONICS,
  orbitalBoxes,
  propertyLevel,
  propertyValue,
  saltFormula,
  saltName,
  shortConfiguration,
  SUCCESSIVE_IE,
  TASK_KINDS,
  trendExceptions,
  unpairedElectrons,
  zAt,
} from '../src/simulations/chemie/periodensystem/model';

const z = (s: string) => ELEMENTS.find((e) => e.symbol === s)!.z;

describe('Periodensystem: Tafel', () => {
  it('jede Zelle höchstens einmal belegt, 118 Elemente', () => {
    const seen = new Set<string>();
    for (const e of ELEMENTS) {
      const c = cellOf(e.z);
      const key = `${c.row}/${c.col}`;
      expect(seen.has(key), e.symbol).toBe(false);
      seen.add(key);
      expect(zAt(c.row, c.col)).toBe(e.z);
    }
    expect(seen.size).toBe(118);
  });
  it('bekannte Positionen', () => {
    expect(cellOf(1)).toEqual({ row: 1, col: 1 });
    expect(cellOf(2)).toEqual({ row: 1, col: 18 });
    expect(cellOf(z('La'))).toEqual({ row: 6, col: 3 });
    expect(cellOf(z('Ce'))).toEqual({ row: 8, col: 4 });
    expect(cellOf(z('Lu'))).toEqual({ row: 8, col: 17 });
    expect(cellOf(z('Lr'))).toEqual({ row: 9, col: 17 });
    expect(cellOf(z('Hf'))).toEqual({ row: 6, col: 4 });
    expect(cellOf(z('Og'))).toEqual({ row: 7, col: 18 });
  });
  it('Blöcke: 14 s, 36 p, 40 d, 28 f', () => {
    const count = (b: string) => ELEMENTS.filter((e) => blockOf(e.z) === b).length;
    expect(count('s')).toBe(14);
    expect(count('p')).toBe(36);
    expect(count('d')).toBe(40);
    expect(count('f')).toBe(28);
    expect(blockOf(2)).toBe('s');
  });
  it('Metalle, Halbmetalle, Nichtmetalle', () => {
    expect(metalClass(z('Na'))).toBe('metal');
    expect(metalClass(z('Si'))).toBe('metalloid');
    expect(metalClass(z('Cl'))).toBe('nonmetal');
    expect(ELEMENTS.filter((e) => metalClass(e.z) === 'metalloid').map((e) => e.symbol)).toEqual(['B', 'Si', 'Ge', 'As', 'Sb', 'Te']);
  });
});

describe('Periodensystem: Eigenschaften und Trends', () => {
  it('Werte und Farbskala', () => {
    expect(propertyValue(z('F'), 'en')).toBeCloseTo(3.98, 2);
    expect(propertyValue(z('C'), 'mp')).toBeNull(); // sublimiert
    expect(propertyLevel(z('He'), 'ie')).toBeCloseTo(1, 6);
    expect(propertyLevel(z('Cs'), 'ie')).toBeCloseTo(0, 6);
    expect(propertyLevel(z('Os'), 'density')).toBeCloseTo(1, 6);
    expect(propertyLevel(z('H'), 'density')).toBeCloseTo(0, 6);
    expect(propertyLevel(118, 'ie')).toBeNull();
  });
  it('Ausnahmen laufen wirklich gegen den Trend', () => {
    for (const ex of trendExceptions('ie')) expect(propertyValue(ex.a, 'ie')!).toBeGreaterThan(propertyValue(ex.b, 'ie')!);
    for (const ex of trendExceptions('mass')) expect(propertyValue(ex.a, 'mass')!).toBeGreaterThan(propertyValue(ex.b, 'mass')!);
    const [fcl] = trendExceptions('ea');
    expect(propertyValue(fcl!.b, 'ea')!).toBeGreaterThan(propertyValue(fcl!.a, 'ea')!);
    const [gaAl] = trendExceptions('radius');
    expect(Math.abs(propertyValue(gaAl!.a, 'radius')! - propertyValue(gaAl!.b, 'radius')!)).toBeLessThan(5);
  });
});

describe('Periodensystem: Ionen und Salze', () => {
  it('Ionenladungen aus der Hauptgruppe', () => {
    expect(mainGroupCharge(z('Na'))).toBe(1);
    expect(mainGroupCharge(z('Mg'))).toBe(2);
    expect(mainGroupCharge(z('Al'))).toBe(3);
    expect(mainGroupCharge(z('N'))).toBe(-3);
    expect(mainGroupCharge(z('O'))).toBe(-2);
    expect(mainGroupCharge(z('Cl'))).toBe(-1);
    expect(mainGroupCharge(z('C'))).toBeNull();
    expect(mainGroupCharge(z('Ne'))).toBeNull();
    expect(mainGroupCharge(z('Fe'))).toBeNull();
  });
  it('Ionen haben Edelgaskonfiguration', () => {
    expect(ionShells(z('Na'), 1)).toEqual([2, 8]);
    expect(ionShells(z('Cl'), -1)).toEqual([2, 8, 8]);
    expect(ionShells(z('O'), -2)).toEqual([2, 8]);
    expect(ionShells(z('Fe'), 2)).toEqual([2, 8, 14]);
    expect(ionShells(z('Fe'), 3)).toEqual([2, 8, 13]);
  });
  it('Salzformeln über den Ladungsausgleich', () => {
    expect(saltFormula('Al', 3, 'O', -2).formula).toBe('Al₂O₃');
    expect(saltFormula('Ca', 2, 'Cl', -1).ascii).toBe('CaCl2');
    expect(saltFormula('Mg', 2, 'O', -2).ascii).toBe('MgO');
    expect(saltFormula('Na', 1, 'S', -2).ascii).toBe('Na2S');
    expect(saltFormula('Mg', 2, 'N', -3).ascii).toBe('Mg3N2');
    expect(saltFormula('Al', 3, 'O', -2).electrons).toBe(6);
    expect(saltName('Al', 3, 'O', 'de')).toBe('Aluminiumoxid');
    expect(saltName('Fe', 3, 'Cl', 'de')).toBe('Eisen(III)-chlorid');
    expect(saltName('Fe', 2, 'Cl', 'en')).toBe('iron(II) chloride');
  });
});

describe('Periodensystem: Familien, Konfiguration, Energiestufen', () => {
  it('Reaktionsgleichungen ausgeglichen', () => {
    for (const f of Object.values(FAMILIES)) {
      for (const m of f.members) {
        const eq = f.equation(ELEMENTS[m - 1]!.symbol);
        if (eq) expect(checkBalance(parseEquation(eq)).balanced, eq).toBe(true);
      }
      for (const m of f.members) expect(ELEMENTS[m - 1]!.group).toBe(f.group);
    }
  });
  it('Kästchenschreibweise: Hundsche Regel', () => {
    const n = orbitalBoxes(z('N')).find((o) => o.label === '2p')!;
    expect(n.boxes).toEqual([1, 1, 1]);
    const o = orbitalBoxes(z('O')).find((x) => x.label === '2p')!;
    expect(o.boxes).toEqual([2, 1, 1]);
    expect(unpairedElectrons(z('Cr'))).toBe(6);
    expect(unpairedElectrons(z('Fe'))).toBe(4);
    expect(unpairedElectrons(z('Ne'))).toBe(0);
  });
  it('Kurzschreibweise mit Edelgaskern', () => {
    expect(shortConfiguration(z('Na'))).toBe('[Ne] 3s¹');
    expect(shortConfiguration(z('Cu'))).toBe('[Ar] 3d¹⁰ 4s¹');
    expect(shortConfiguration(1)).toBe('1s¹');
  });
  it('Energiestufen: Sprung = Valenzelektronen', () => {
    const expected: Record<number, number> = { 3: 1, 4: 2, 5: 3, 6: 4, 7: 5, 8: 6, 9: 7, 10: 8, 11: 1, 12: 2, 13: 3, 14: 4 };
    for (const [k, v] of Object.entries(expected)) expect(firstBigJump(SUCCESSIVE_IE[Number(k)]!), k).toBe(v);
    for (const [k, list] of Object.entries(SUCCESSIVE_IE)) {
      expect(list).toHaveLength(Number(k));
      for (let i = 1; i < list.length; i++) expect(list[i]!).toBeGreaterThan(list[i - 1]!);
    }
  });
  it('Lewis-Punkte', () => {
    expect(lewisDots(z('C'))).toEqual({ single: 4, pairs: 0 });
    expect(lewisDots(z('O'))).toEqual({ single: 2, pairs: 2 });
    expect(lewisDots(z('Cl'))).toEqual({ single: 1, pairs: 3 });
    expect(lewisDots(z('Fe'))).toBeNull();
  });
  it('Merksätze: Anfangsbuchstaben passen zu den Symbolen', () => {
    for (const [g, m] of Object.entries(MNEMONICS)) {
      const words = m.de.split(/[\s-]+/);
      expect(words.length, g).toBe(m.symbols.length);
      m.symbols.forEach((s, i) => expect(words[i]![0], `${g} ${s}`).toBe(s[0]));
      expect(m.en.split(/[\s-]+/).length, g).toBe(m.symbols.length);
    }
  });
  it('Kurzsteckbriefe für alle 118 Elemente', () => {
    expect(FACTS).toHaveLength(118);
    for (const [de, en] of FACTS) {
      expect(de.length).toBeGreaterThan(20);
      expect(en.length).toBeGreaterThan(20);
    }
  });
});

describe('Periodensystem: Üben', () => {
  it('Aufgaben 1 … 200 lösbar, alle Arten kommen vor', () => {
    const kinds = new Set<string>();
    for (let n = 1; n <= 200; n++) {
      const t = makeTask(n);
      kinds.add(t.kind);
      expect(t.level).toBe(n % 2 === 1 ? 1 : 2);
      if (t.answerType === 'tap') expect(checkTap(t, t.tapAnswer!)).toBe(true);
      else expect(checkText(t, t.textAnswers![0]!)).toBe(true);
      expect(makeTask(n)).toEqual(t);
    }
    expect(kinds.size).toBe(TASK_KINDS.length);
  });
  it('Eingaben mit Hochzahlen und Tiefzahlen', () => {
    const ion = Array.from({ length: 60 }, (_, i) => makeTask(i + 1)).find((t) => t.kind === 'ion' && t.vars.c === 2)
      ?? Array.from({ length: 200 }, (_, i) => makeTask(i + 1)).find((t) => t.kind === 'ion')!;
    const c = Number(ion.vars.c);
    const sign = c > 0 ? '⁺' : '⁻';
    expect(checkText(ion, `${Math.abs(c) === 1 ? '' : String(Math.abs(c)).replace('2', '²').replace('3', '³')}${sign}`)).toBe(true);
    const salt = Array.from({ length: 200 }, (_, i) => makeTask(i + 1)).find((t) => t.kind === 'salt')!;
    expect(checkText(salt, String(salt.vars.f))).toBe(true);
    expect(checkText(salt, '')).toBeNull();
  });
});
