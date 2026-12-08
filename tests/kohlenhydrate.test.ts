import { describe, expect, it } from 'vitest';
import {
  BETA_EQ,
  betaShare,
  checkTask,
  fischerRows,
  haworth,
  isD,
  oligoMass,
  ringName,
  rotation,
  ROT_EQ,
  stereoIsomers,
  sugarById,
  SUGARS,
  taskFor,
  TASK_KINDS,
  testResult,
} from '../src/simulations/chemie/kohlenhydrate/model';

describe('Kohlenhydrate: Monosaccharide', () => {
  it('alle Zucker sind D-Zucker', () => {
    for (const s of SUGARS) expect(isD(s)).toBe(true);
  });
  it('Fischer-Projektion der Glucose: rechts, links, rechts, rechts', () => {
    const rows = fischerRows(sugarById('glc'));
    expect(rows.map((r) => r.label ?? r.oh)).toEqual(['CHO', 'R', 'L', 'R', 'R', 'CH₂OH']);
    expect(fischerRows(sugarById('fru')).map((r) => r.label ?? r.oh)).toEqual(['CH₂OH', 'C=O', 'L', 'R', 'R', 'CH₂OH']);
  });
  it('Stereoisomere: Glucose 16, Fructose 8, Ribose 8', () => {
    expect(stereoIsomers(sugarById('glc'))).toBe(16);
    expect(stereoIsomers(sugarById('fru'))).toBe(8);
    expect(stereoIsomers(sugarById('rib'))).toBe(8);
  });
  it('Haworth: rechts → unten; α-Glucose OH am C1 unten, β oben', () => {
    const a = haworth(sugarById('glc'), 'alpha');
    expect(a).toHaveLength(6);
    expect(a[1]).toMatchObject({ label: '1', down: 'OH', anomeric: true });
    expect(a[2]!.down).toBe('OH');
    expect(a[3]!.up).toBe('OH');
    expect(a[4]!.down).toBe('OH');
    expect(a[5]!.up).toBe('CH₂OH');
    expect(haworth(sugarById('glc'), 'beta')[1]!.up).toBe('OH');
    // Galactose: OH am C4 oben
    expect(haworth(sugarById('gal'), 'beta')[4]!.up).toBe('OH');
    // Fructose: Fünfring, C2 anomer
    const f = haworth(sugarById('fru'), 'beta');
    expect(f).toHaveLength(5);
    expect(f[1]).toMatchObject({ label: '2', up: 'OH', down: 'CH₂OH' });
    expect(ringName(sugarById('glc'), 'alpha', 'de')).toBe('α-D-Glucopyranose');
    expect(ringName(sugarById('fru'), 'beta', 'en')).toBe('β-D-fructofuranose');
  });
});

describe('Kohlenhydrate: Mutarotation', () => {
  it('Gleichgewicht 63,6 % β und +52,7°', () => {
    expect(BETA_EQ).toBeCloseTo(0.636, 3);
    expect(rotation(BETA_EQ)).toBeCloseTo(ROT_EQ, 6);
    expect(rotation(0)).toBeCloseTo(112.2, 6);
  });
  it('beide Startformen laufen ins selbe Gleichgewicht', () => {
    expect(betaShare('alpha', 0)).toBe(0);
    expect(betaShare('beta', 0)).toBe(1);
    expect(betaShare('alpha', 1000)).toBeCloseTo(BETA_EQ, 6);
    expect(betaShare('beta', 1000)).toBeCloseTo(BETA_EQ, 6);
    expect(betaShare('alpha', 60)).toBeLessThan(BETA_EQ);
  });
});

describe('Kohlenhydrate: Di-, Polysaccharide, Nachweise', () => {
  it('molare Masse Disaccharid 342,30 g/mol', () => {
    expect(oligoMass(2)).toBeCloseTo(342.3, 2);
  });
  it('Fehling: Saccharose erst nach Hydrolyse, Fructose positiv', () => {
    expect(testResult('fehling', 'sac', false)).toBe(false);
    expect(testResult('fehling', 'sac', true)).toBe(true);
    expect(testResult('fehling', 'fru', false)).toBe(true);
    expect(testResult('fehling', 'mal', false)).toBe(true);
    expect(testResult('fehling', 'staerke', false)).toBe(false);
  });
  it('Iod nur mit Stärke, GOD nur mit freier Glucose', () => {
    expect(testResult('iod', 'staerke', false)).toBe(true);
    expect(testResult('iod', 'staerke', true)).toBe(false);
    expect(testResult('god', 'mal', false)).toBe(false);
    expect(testResult('god', 'mal', true)).toBe(true);
    expect(testResult('god', 'fru', true)).toBe(false);
  });
});

describe('Kohlenhydrate: Aufgaben', () => {
  it('jede Aufgabenart ist lösbar und deterministisch', () => {
    for (let n = 1; n <= TASK_KINDS.length * 4; n++) {
      const t = taskFor(n);
      expect(t).toEqual(taskFor(n));
      expect(checkTask(t, String(t.answer))).toBe(true);
      expect(checkTask(t, '')).toBeNull();
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
      }
      expect(t.text.de).not.toMatch(/undefined|NaN/);
      expect(t.solution.en).not.toMatch(/undefined|NaN/);
    }
    expect(new Set(Array.from({ length: 12 }, (_, i) => taskFor(i + 1).kind)).size).toBe(12);
  });
});
