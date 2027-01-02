/**
 * pH-Wert: Prüfwerte aus dem Steckbrief (docs/chemie/steckbriefe/ph-wert.md),
 * Lösungen, Schulformeln, Verdünnungsreihe, Autoprotolyse, Universalindikator, Aufgaben.
 */
import { describe, expect, it } from 'vitest';
import {
  approxFormula,
  approxPH,
  checkTask,
  C_WATER,
  de,
  dilutionPH,
  en,
  EVERYDAY,
  exactPH,
  isAcid,
  isWeak,
  kw,
  makeTask,
  neutralPH,
  parseAnswer,
  ratioH3O,
  rng,
  solution,
  spec,
  SUBSTANCE_IDS,
  SUBSTANCES,
  TASK_KINDS,
  UNIVERSAL_STOPS,
  universalMix,
  waterPerIon,
} from '../src/simulations/chemie/ph-wert/model';

describe('Stoffe', () => {
  it('sechs Stoffe: je eine starke und schwache Säure und Base, zwei Salze', () => {
    expect(SUBSTANCE_IDS.length).toBe(6);
    const kinds = SUBSTANCE_IDS.map((id) => SUBSTANCES[id].kind);
    expect(kinds.filter((k) => k === 'strongAcid').length).toBe(1);
    expect(kinds.filter((k) => k === 'strongBase').length).toBe(1);
    expect(kinds.filter((k) => k === 'weakAcid').length).toBe(2);
    expect(kinds.filter((k) => k === 'weakBase').length).toBe(2);
  });

  it('schwache Stoffe haben pK_S, starke nicht', () => {
    for (const id of SUBSTANCE_IDS) {
      const s = SUBSTANCES[id];
      expect(s.pKa === null).toBe(!isWeak(s));
    }
  });

  it('pK_S aus der Kerntabelle: Essigsäure 4,75 (IQB), Ammonium 9,25', () => {
    expect(SUBSTANCES.acetic.pKa).toBeCloseTo(4.75, 2);
    expect(SUBSTANCES.nh4cl.pKa).toBeCloseTo(9.25, 2);
    expect(SUBSTANCES.nh3.pKa).toBe(SUBSTANCES.nh4cl.pKa);
    expect(SUBSTANCES.naac.pKa).toBe(SUBSTANCES.acetic.pKa);
  });

  it('Säuren liegen unter, Basen über pH 7', () => {
    for (const id of SUBSTANCE_IDS)
      for (const lc of [-1, -2, -3]) {
        const pH = exactPH(id, 10 ** lc);
        if (isAcid(SUBSTANCES[id])) expect(pH).toBeLessThan(7);
        else expect(pH).toBeGreaterThan(7);
      }
  });

  it('Ladungsbilanz: Salze tragen Gegenionen', () => {
    expect(spec('nh4cl', 0.1).spectatorCharge).toBeCloseTo(-0.1, 12);
    expect(spec('naac', 0.1).spectatorCharge).toBeCloseTo(0.1, 12);
    expect(spec('hcl', 0.1).spectatorCharge).toBeCloseTo(-0.1, 12);
    expect(spec('naoh', 0.1).spectatorCharge).toBeCloseTo(0.1, 12);
    expect(spec('nh3', 0.1).spectatorCharge ?? 0).toBe(0);
  });
});

describe('Prüfwerte', () => {
  const table: [string, number, number][] = [
    ['hcl', 0.1, 1.0],
    ['hcl', 0.01, 2.0],
    ['hcl', 1e-8, 6.98],
    ['acetic', 0.1, 2.88],
    ['acetic', 1, 2.38],
    ['acetic', 0.01, 3.39],
    ['nh4cl', 0.1, 5.13],
    ['naac', 0.1, 8.88],
    ['nh3', 0.1, 11.12],
    ['nh3', 0.01, 10.61],
    ['naoh', 0.1, 13.0],
    ['naoh', 0.01, 12.0],
  ];
  for (const [id, c, pH] of table) {
    it(`${id}, c = ${c} mol/L → pH ${pH}`, () => {
      expect(exactPH(id as never, c)).toBeCloseTo(pH, 1);
    });
  }

  it('pH + pOH = pK_W (25 °C)', () => {
    for (const id of SUBSTANCE_IDS)
      for (const lc of [-0.5, -2, -4, -6]) {
        const s = solution(id, 10 ** lc);
        expect(s.pH + s.pOH).toBeCloseTo(13.995, 6);
        expect(s.h3o * s.oh).toBeCloseTo(10 ** -13.995, 20);
      }
  });

  it('c(H₃O⁺) = 10^(−pH)', () => {
    const s = solution('acetic', 0.1);
    expect(-Math.log10(s.h3o)).toBeCloseTo(s.pH, 10);
  });
});

describe('Schulformeln', () => {
  it('stark: pH = −lg c₀ (genau, solange c₀ groß ist)', () => {
    for (const lc of [-1, -2, -3, -4, -5]) {
      expect(approxPH('hcl', 10 ** lc)).toBeCloseTo(-lc, 12);
      expect(exactPH('hcl', 10 ** lc)).toBeCloseTo(-lc, 2);
    }
  });

  it('starke Base über pOH', () => {
    expect(approxPH('naoh', 0.01)).toBeCloseTo(12, 12);
    expect(approxPH('naoh', 0.01, 13.995)).toBeCloseTo(11.995, 12);
  });

  it('schwach: pH = ½(pK_S − lg c₀) stimmt für c₀ ≥ 0,01 mol/L auf 0,01', () => {
    for (const id of ['acetic', 'nh4cl', 'nh3', 'naac'] as const)
      for (const lc of [0, -1, -2]) expect(Math.abs(approxPH(id, 10 ** lc, 13.995) - exactPH(id, 10 ** lc))).toBeLessThan(0.012);
  });

  it('Formeln versagen bei sehr kleinen Konzentrationen', () => {
    expect(approxPH('hcl', 1e-8)).toBe(8);
    expect(exactPH('hcl', 1e-8)).toBeLessThan(7);
    expect(approxPH('acetic', 1e-6)).toBeLessThan(exactPH('acetic', 1e-6) - 0.5);
  });

  it('Formelnamen', () => {
    expect(approxFormula('hcl')).toBe('pH = −lg c₀');
    expect(approxFormula('naoh')).toBe('pOH = −lg c₀');
    expect(approxFormula('acetic')).toContain('pK_S');
    expect(approxFormula('nh3')).toContain('pK_B');
    expect(approxFormula('acetic', 'en')).toContain('pK_a');
    expect(approxFormula('nh3', 'en')).toContain('pK_b');
  });
});

describe('Protolysegrad', () => {
  it('starke Stoffe: α = 1', () => {
    expect(solution('hcl', 0.1).alpha).toBe(1);
    expect(solution('naoh', 0.1).alpha).toBe(1);
  });

  it('Essigsäure 0,1 mol/L: α ≈ 1,3 %', () => {
    expect(solution('acetic', 0.1).alpha).toBeCloseTo(0.0131, 3);
  });

  it('Ammoniak 0,1 mol/L: α ≈ 1,3 %', () => {
    expect(solution('nh3', 0.1).alpha).toBeCloseTo(0.0133, 3);
  });

  it('Ostwald: je verdünnter, desto größer α', () => {
    for (const id of ['acetic', 'nh3', 'nh4cl', 'naac'] as const) {
      let last = 0;
      for (let lc = 0; lc >= -7; lc -= 0.5) {
        const a = solution(id, 10 ** lc).alpha;
        expect(a).toBeGreaterThan(last);
        last = a;
      }
    }
  });

  it('α liegt immer zwischen 0 und 1', () => {
    for (const id of SUBSTANCE_IDS)
      for (let lc = 0; lc >= -7; lc -= 0.5) {
        const a = solution(id, 10 ** lc).alpha;
        expect(a).toBeGreaterThan(0);
        expect(a).toBeLessThanOrEqual(1);
      }
  });
});

describe('Verdünnungsreihe', () => {
  it('Salzsäure: pH steigt je Schritt um 1', () => {
    for (let n = 0; n < 4; n++) expect(dilutionPH('hcl', 0.1, n + 1) - dilutionPH('hcl', 0.1, n)).toBeCloseTo(1, 2);
  });

  it('Essigsäure: pH steigt je Schritt um etwa ½', () => {
    expect(dilutionPH('acetic', 0.1, 1) - dilutionPH('acetic', 0.1, 0)).toBeCloseTo(0.5, 1);
  });

  it('Säure wird nie basisch, Base nie sauer', () => {
    for (const id of SUBSTANCE_IDS)
      for (let n = 0; n <= 8; n += 0.5) {
        const pH = dilutionPH(id, 0.1, n);
        if (isAcid(SUBSTANCES[id])) expect(pH).toBeLessThan(7);
        else expect(pH).toBeGreaterThan(6.99);
      }
  });

  it('pH ist monoton und nähert sich 7', () => {
    for (const id of SUBSTANCE_IDS) {
      let last = dilutionPH(id, 1, 0);
      for (let n = 1; n <= 12; n++) {
        const pH = dilutionPH(id, 1, n);
        if (isAcid(SUBSTANCES[id])) expect(pH).toBeGreaterThan(last);
        else expect(pH).toBeLessThan(last);
        last = pH;
      }
      expect(last).toBeCloseTo(7, 1);
    }
  });
});

describe('Autoprotolyse', () => {
  it('K_W bei 25 °C ≈ 1,0 · 10⁻¹⁴', () => {
    expect(kw(25) / 1e-14).toBeCloseTo(1.01, 1);
  });

  it('neutraler pH: 0 °C 7,47; 25 °C 7,00; 60 °C 6,51; 100 °C 6,13', () => {
    expect(neutralPH(0)).toBeCloseTo(7.47, 2);
    expect(neutralPH(25)).toBeCloseTo(7.0, 2);
    expect(neutralPH(60)).toBeCloseTo(6.51, 2);
    expect(neutralPH(100)).toBeCloseTo(6.13, 2);
  });

  it('beim Erwärmen sinkt der pH reinen Wassers (endotherm)', () => {
    let last = 99;
    for (let t = 0; t <= 100; t += 5) {
      const p = neutralPH(t);
      expect(p).toBeLessThan(last);
      last = p;
    }
  });

  it('Wassermoleküle je H₃O⁺: bei 25 °C rund 5,5 · 10⁸', () => {
    expect(C_WATER).toBeCloseTo(55.3, 1);
    expect(waterPerIon(25) / 1e8).toBeCloseTo(5.5, 0);
  });
});

describe('Universalindikator und Alltag', () => {
  it('Farbstufen aufsteigend, von Rot bis Violett', () => {
    for (let i = 1; i < UNIVERSAL_STOPS.length; i++) expect(UNIVERSAL_STOPS[i]![0]).toBeGreaterThan(UNIVERSAL_STOPS[i - 1]![0]);
    expect(UNIVERSAL_STOPS[0]![1]).toBe('red');
    expect(UNIVERSAL_STOPS.find((s) => s[0] === 7)![1]).toBe('green');
  });

  it('Mischung: Randwerte und Mitte', () => {
    expect(universalMix(0)).toEqual({ a: 'red', b: 'red', t: 0 });
    expect(universalMix(14).a).toBe('violet');
    const m = universalMix(7);
    expect(m.b).toBe('green');
    expect(m.t).toBeCloseTo(1, 12);
    for (let pH = 0; pH <= 14; pH += 0.25) {
      const x = universalMix(pH);
      expect(x.t).toBeGreaterThanOrEqual(0);
      expect(x.t).toBeLessThanOrEqual(1);
    }
  });

  it('Alltagsstoffe sortiert und im Bereich 0–14', () => {
    for (let i = 0; i < EVERYDAY.length; i++) {
      expect(EVERYDAY[i]!.pH).toBeGreaterThan(0);
      expect(EVERYDAY[i]!.pH).toBeLessThan(14);
      if (i > 0) expect(EVERYDAY[i]!.pH).toBeGreaterThan(EVERYDAY[i - 1]!.pH);
    }
  });

  it('Faktor 10 je pH-Stufe', () => {
    expect(ratioH3O(3, 5)).toBeCloseTo(100, 9);
    expect(ratioH3O(7, 6)).toBeCloseTo(0.1, 12);
  });
});

describe('Zahlformat und Eingabe', () => {
  it('Format', () => {
    expect(de(2.88, 2)).toBe('2,88');
    expect(en(-1.5, 1)).toBe('−1.5');
    expect(de(1e-5, 2)).toBe('10⁻⁵');
    expect(de(9.62e-14, 2)).toBe('9,62 · 10⁻¹⁴');
  });

  it('Eingaben', () => {
    expect(parseAnswer('2,88')).toBe(2.88);
    expect(parseAnswer('1e-5')).toBeCloseTo(1e-5, 15);
    expect(parseAnswer('10^-5')).toBeCloseTo(1e-5, 15);
    expect(parseAnswer('10-5')).toBeCloseTo(1e-5, 15);
    expect(parseAnswer('1·10^-5')).toBeCloseTo(1e-5, 15);
    expect(parseAnswer('−3')).toBe(-3);
    expect(parseAnswer('100')).toBe(100);
    expect(parseAnswer('1000')).toBe(1000);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('pH 3')).toBeNull();
  });
});

describe('Aufgaben', () => {
  it('12 Arten, je 6 auf zwei Niveaus', () => {
    expect(TASK_KINDS.length).toBe(12);
    const levels = TASK_KINDS.map((_, i) => makeTask(i + 1).level);
    expect(levels.filter((l) => l === 1).length).toBe(6);
    expect(levels.filter((l) => l === 2).length).toBe(6);
  });

  it('Reihenfolge und Wiederholbarkeit', () => {
    for (let n = 1; n <= 36; n++) {
      expect(makeTask(n).kind).toBe(TASK_KINDS[(n - 1) % 12]);
      expect(makeTask(n)).toEqual(makeTask(n));
    }
  });

  it('alle Aufgaben endlich und zweisprachig', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      expect(Number.isFinite(t.answer)).toBe(true);
      for (const s of [t.text.de, t.text.en, t.solution.de, t.solution.en]) {
        expect(s.length).toBeGreaterThan(10);
        expect(s).not.toMatch(/NaN|undefined|Infinity/);
      }
    }
  });

  it('Auswahlaufgaben', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      if (!t.choices) continue;
      expect(t.answer).toBeGreaterThanOrEqual(1);
      expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
      expect(t.solution.de.startsWith(`(${t.answer})`)).toBe(true);
    }
  });

  it('richtige Antwort wird anerkannt, falsche nicht', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
      expect(checkTask(t, String(t.answer * 1.5 + 3))).toBe(false);
      expect(checkTask(t, 'abc')).toBeNull();
    }
  });

  it('pH-Antworten: gerundet auf zwei Stellen gilt als richtig', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      if (t.absTol === undefined) continue;
      expect(checkTask(t, t.answer.toFixed(2))).toBe(true);
      expect(checkTask(t, (t.answer + 0.3).toFixed(2))).toBe(false);
    }
  });

  it('Konzentrationsaufgabe akzeptiert Zehnerpotenz', () => {
    const t = makeTask(TASK_KINDS.indexOf('conc') + 1);
    const e = Math.round(-Math.log10(t.answer));
    expect(checkTask(t, `10^-${e}`)).toBe(true);
    expect(checkTask(t, `1e-${e}`)).toBe(true);
  });

  it('Grenzaufgabe: richtige Wahl ist „knapp unter 7“', () => {
    for (let k = 0; k < 6; k++) {
      const t = makeTask(TASK_KINDS.indexOf('limit') + 1 + 12 * k);
      expect(t.choices![t.answer - 1]!.de).toContain('knapp unter 7');
    }
  });

  it('Wasser-Aufgabe passt zu neutralPH', () => {
    for (let k = 0; k < 6; k++) {
      const t = makeTask(TASK_KINDS.indexOf('water') + 1 + 12 * k);
      expect([0, 50, 60, 100].map(neutralPH)).toContainEqual(t.answer);
    }
  });

  it('Zufall reproduzierbar', () => {
    const a = rng(3);
    const b = rng(3);
    for (let i = 0; i < 100; i++) expect(a()).toBe(b());
  });
});

describe('Aufgabentexte', () => {
  it('„knapp unter 7“ steht nie neben 7,00; pOH und pH ergänzen sich zu 14', () => {
    for (let n = 1; n <= 400; n++) {
      const t = makeTask(n);
      for (const c of t.choices ?? []) if (/knapp unter 7/.test(c.de)) expect(c.de).not.toMatch(/7,00/);
      const m = /= (\d+,\d\d)\. pH = 14 − pOH = (\d+,\d\d)\./.exec(t.solution.de);
      if (m) expect(Number(m[1]!.replace(',', '.')) + Number(m[2]!.replace(',', '.'))).toBeCloseTo(14, 6);
    }
  });
});
