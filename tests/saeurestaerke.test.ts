/**
 * Säurestärke und Protolyse: Prüfwerte aus dem Steckbrief (docs/chemie/steckbriefe/saeurestaerke.md),
 * Säure-Base-Paare, Lage von Protolysegleichgewichten, Protolysegrad, Aufgaben.
 */
import { describe, expect, it } from 'vitest';
import {
  acidPH,
  alphaApprox,
  alphaExact,
  alphaOstwald,
  checkTask,
  de,
  en,
  fromP,
  leveled,
  lgK,
  makeTask,
  pairById,
  PAIRS,
  parseAnswer,
  pKaFromPH,
  pKb,
  reactionById,
  REACTIONS,
  side,
  strength,
  STRENGTH_NAME,
  TASK_KINDS,
} from '../src/simulations/chemie/saeurestaerke/model';

describe('Säure-Base-Paare (pK_S-Leiter)', () => {
  it('enthält die Tabellenwerte (25 °C)', () => {
    const want: Record<string, number> = {
      hcl: -7,
      h2so4: -3,
      hno3: -1.37,
      h3o: 0,
      h3po4: 2.16,
      hf: 3.2,
      formic: 3.75,
      acetic: 4.75,
      h2co3: 6.35,
      hcn: 9.21,
      nh4: 9.25,
      hco3: 10.33,
      h2o: 14,
    };
    for (const [id, v] of Object.entries(want)) expect(pairById(id).pKa, id).toBeCloseTo(v, 2);
    expect(PAIRS).toHaveLength(Object.keys(want).length);
  });

  it('ist nach pK_S aufsteigend sortiert, Kennungen eindeutig', () => {
    for (let i = 1; i < PAIRS.length; i++) expect(PAIRS[i]!.pKa).toBeGreaterThanOrEqual(PAIRS[i - 1]!.pKa);
    expect(new Set(PAIRS.map((p) => p.id)).size).toBe(PAIRS.length);
  });

  it('jede Base hat genau ein Proton weniger als ihre Säure (Ladung um 1 kleiner)', () => {
    const charge = (f: string) => {
      const m = f.match(/([²³]?)([⁺⁻])$/);
      if (!m) return 0;
      const n = m[1] === '²' ? 2 : m[1] === '³' ? 3 : 1;
      return m[2] === '⁺' ? n : -n;
    };
    for (const p of PAIRS) expect(charge(p.base), p.id).toBe(charge(p.acid) - 1);
  });

  it('Ampholyte stehen als Säure und als Base in der Leiter', () => {
    const acids = new Set(PAIRS.map((p) => p.acid));
    const bases = new Set(PAIRS.map((p) => p.base));
    for (const f of ['H₂O', 'HCO₃⁻']) {
      expect(acids.has(f), f).toBe(true);
      expect(bases.has(f), f).toBe(true);
    }
  });

  it('unbekannte Kennung fällt auf das erste Paar zurück', () => {
    expect(pairById('xyz')).toBe(PAIRS[0]);
  });
});

describe('pK_S, K_S, pK_B', () => {
  it('pK_S + pK_B = 14', () => {
    expect(pKb(4.75)).toBeCloseTo(9.25, 10);
    expect(pKb(9.25)).toBeCloseTo(4.75, 10);
    for (const p of PAIRS) expect(p.pKa + pKb(p.pKa)).toBeCloseTo(14, 10);
  });

  it('K_S = 10^−pK_S', () => {
    expect(fromP(4.75)).toBeCloseTo(1.778e-5, 8);
    expect(fromP(0)).toBe(1);
    expect(fromP(-6)).toBeCloseTo(1e6, 3);
  });

  it('nivellierender Effekt: pK_S < 0 ist in Wasser vollständig protolysiert', () => {
    expect(leveled(-6)).toBe(true);
    expect(leveled(-1.4)).toBe(true);
    expect(leveled(0)).toBe(false);
    expect(leveled(4.75)).toBe(false);
  });

  it('Faustregel der Einordnung', () => {
    expect(strength(-6)).toBe('veryStrong');
    expect(strength(2.15)).toBe('strong');
    expect(strength(4.75)).toBe('weak');
    expect(strength(9.25)).toBe('weak');
    expect(strength(10.33)).toBe('veryWeak');
    for (const k of Object.keys(STRENGTH_NAME)) expect(STRENGTH_NAME[k as keyof typeof STRENGTH_NAME].de.length).toBeGreaterThan(3);
  });
});

describe('Brønsted-Reaktionen', () => {
  it('Säure 1/Base 1 und Säure 2/Base 2 sind die eingetragenen Paare', () => {
    for (const r of REACTIONS) {
      expect(pairById(r.pair1).acid, r.id).toBe(r.acid1);
      expect(pairById(r.pair1).base, r.id).toBe(r.base1);
      expect(pairById(r.pair2).acid, r.id).toBe(r.acid2);
      expect(pairById(r.pair2).base, r.id).toBe(r.base2);
    }
  });

  it('lg K = pK_S(Säure 2) − pK_S(Säure 1)', () => {
    const want: Record<string, number> = { hcl: 7, acetic: -4.75, nh3: -4.75, water: -14, hco3: -7.65, gas: 16.25 };
    for (const [id, v] of Object.entries(want)) expect(lgK(reactionById(id)), id).toBeCloseTo(v, 2);
  });

  it('Gleichgewicht liegt auf der Seite der schwächeren Säure', () => {
    expect(side(reactionById('hcl'))).toBe('right');
    expect(side(reactionById('gas'))).toBe('right');
    for (const id of ['acetic', 'nh3', 'water', 'hco3']) expect(side(reactionById(id)), id).toBe('left');
    for (const r of REACTIONS) {
      const p1 = pairById(r.pair1).pKa;
      const p2 = pairById(r.pair2).pKa;
      if (side(r) === 'right') expect(p2).toBeGreaterThan(p1);
      if (side(r) === 'left') expect(p1).toBeGreaterThan(p2);
    }
  });

  it('Autoprotolyse: lg K = −14 entspricht K_W', () => {
    const r = reactionById('water');
    expect(r.acid1).toBe('H₂O');
    expect(r.base2).toBe('H₂O');
    expect(lgK(r)).toBeCloseTo(-14, 10);
  });

  it('Wasser als Säure gegenüber Ammoniak, als Base gegenüber HCl', () => {
    expect(reactionById('nh3').acid1).toBe('H₂O');
    expect(reactionById('hcl').base2).toBe('H₂O');
  });

  it('Texte zweisprachig, Kennungen eindeutig, Zustandsangaben vollständig', () => {
    expect(new Set(REACTIONS.map((r) => r.id)).size).toBe(REACTIONS.length);
    for (const r of REACTIONS) {
      expect(r.title.de && r.title.en && r.note.de && r.note.en).toBeTruthy();
      if (r.phases) expect(r.phases).toHaveLength(4);
    }
    expect(reactionById('gibtsnicht')).toBe(REACTIONS[0]);
  });
});

describe('Protolysegleichgewicht', () => {
  it('pH-Werte (exakt)', () => {
    expect(acidPH(4.75, 0.1)).toBeCloseTo(2.88, 2);
    expect(acidPH(-6, 0.1)).toBeCloseTo(1, 2);
    expect(acidPH(3.75, 0.1)).toBeCloseTo(2.38, 2);
    expect(acidPH(9.21, 0.1)).toBeCloseTo(5.1, 1);
  });

  it('Protolysegrad Essigsäure: 1,3 % bei 0,1 mol/L, 34 % bei 10⁻⁴ mol/L', () => {
    expect(alphaExact(4.75, 0.1)).toBeCloseTo(0.0131, 3);
    expect(alphaExact(4.75, 1e-4)).toBeCloseTo(0.339, 2);
  });

  it('Starke Säure: α ≈ 1 bei jeder Konzentration', () => {
    for (const c of [1, 0.1, 1e-3, 1e-6]) expect(alphaExact(-6, c)).toBeGreaterThan(0.999);
  });

  it('α wächst beim Verdünnen (Ostwald)', () => {
    for (const pk of [3.17, 4.75, 9.21]) {
      let last = 0;
      for (let lc = 0; lc >= -6; lc -= 0.5) {
        const a = alphaExact(pk, 10 ** lc);
        expect(a).toBeGreaterThan(last);
        expect(a).toBeLessThanOrEqual(1);
        last = a;
      }
    }
  });

  it('Ostwald (ohne Autoprotolyse) stimmt mit exakt überein, solange c(H₃O⁺) ≫ 10⁻⁷', () => {
    for (const [pk, c] of [
      [4.75, 0.1],
      [3.75, 1e-3],
      [2.15, 1e-2],
    ] as const) {
      expect(alphaOstwald(pk, c)).toBeCloseTo(alphaExact(pk, c), 4);
      const a = alphaOstwald(pk, c);
      expect((a * a * c) / (1 - a)).toBeCloseTo(fromP(pk), 10);
    }
  });

  it('Näherung α ≈ √(K_S/c₀): gut bei kleinem α, zu groß bei großem α', () => {
    expect(alphaApprox(4.75, 0.1)).toBeCloseTo(0.01334, 4);
    expect(alphaApprox(4.75, 0.1) / alphaExact(4.75, 0.1)).toBeLessThan(1.01);
    expect(alphaApprox(4.75, 1e-4)).toBeGreaterThan(alphaExact(4.75, 1e-4) * 1.2);
  });

  it('Verdünnen auf ein Hundertstel: α etwa zehnmal so groß', () => {
    expect(alphaApprox(4.75, 1e-3) / alphaApprox(4.75, 0.1)).toBeCloseTo(10, 10);
    const ratio = alphaExact(4.75, 1e-3) / alphaExact(4.75, 0.1);
    expect(ratio).toBeGreaterThan(9);
    expect(ratio).toBeLessThan(10);
  });

  it('pK_S aus pH und c₀: pK_S = 2 · pH + lg c₀', () => {
    expect(pKaFromPH(2.875, 0.1)).toBeCloseTo(4.75, 10);
    // Rückrechnung aus dem exakten pH: gut bei kleinem α, merklich daneben bei α ≈ 12 % (Ameisensäure, 0,01 mol/L)
    expect(Math.abs(pKaFromPH(acidPH(4.75, 0.1), 0.1) - 4.75)).toBeLessThan(0.01);
    const err = pKaFromPH(acidPH(3.75, 0.01), 0.01) - 3.75;
    expect(err).toBeGreaterThan(0.03);
    expect(err).toBeLessThan(0.1);
  });

  it('gleiche Konzentration, stärkere Säure: kleinerer pH, größeres α', () => {
    const ids = PAIRS.filter((p) => p.id !== 'h3o' && p.id !== 'h2o').map((p) => p.id);
    for (let i = 1; i < ids.length; i++) {
      const a = pairById(ids[i - 1]!).pKa;
      const b = pairById(ids[i]!).pKa;
      if (b - a < 0.1) continue;
      expect(acidPH(a, 0.1)).toBeLessThanOrEqual(acidPH(b, 0.1) + 1e-9);
      expect(alphaExact(a, 0.1)).toBeGreaterThanOrEqual(alphaExact(b, 0.1) - 1e-12);
    }
  });
});

describe('Zahlformat', () => {
  it('deutsch mit Komma und Minuszeichen', () => {
    expect(de(4.75)).toBe('4,75');
    expect(de(-1.4, 1)).toBe('−1,4');
    expect(de(1.74e-5)).toContain('10⁻⁵');
    expect(en(4.75)).toBe('4.75');
  });
});

describe('Eingabe', () => {
  it('liest Zahlen in vielen Schreibweisen', () => {
    expect(parseAnswer('4,75')).toBeCloseTo(4.75, 10);
    expect(parseAnswer(' 4.75 ')).toBeCloseTo(4.75, 10);
    expect(parseAnswer('−3')).toBe(-3);
    expect(parseAnswer('1,8e-5')).toBeCloseTo(1.8e-5, 12);
    expect(parseAnswer('1,8·10^-5')).toBeCloseTo(1.8e-5, 12);
    expect(parseAnswer('1,8 x 10-5')).toBeCloseTo(1.8e-5, 12);
    expect(parseAnswer('10^-5')).toBeCloseTo(1e-5, 12);
  });

  it('„100“ bleibt hundert, „10“ bleibt zehn', () => {
    expect(parseAnswer('100')).toBe(100);
    expect(parseAnswer('10')).toBe(10);
  });

  it('lehnt Unsinn ab', () => {
    for (const s of ['', 'abc', '4,7,6', '--3', 'pH 3']) expect(parseAnswer(s), s).toBeNull();
  });
});

describe('Aufgaben', () => {
  it('alle Aufgabenarten kommen reihum vor', () => {
    const kinds = TASK_KINDS.map((_, i) => makeTask(i + 1).kind);
    expect(kinds).toEqual(TASK_KINDS);
    expect(makeTask(TASK_KINDS.length + 1).kind).toBe(TASK_KINDS[0]);
  });

  it('jede Aufgabe ist lösbar und sauber formuliert (1–300)', () => {
    for (let n = 1; n <= 300; n++) {
      const t = makeTask(n);
      expect(Number.isFinite(t.answer), `Aufgabe ${n}`).toBe(true);
      for (const lang of ['de', 'en'] as const) {
        for (const s of [t.text[lang], t.solution[lang]]) {
          expect(s.length, `Aufgabe ${n}`).toBeGreaterThan(10);
          expect(s, `Aufgabe ${n}`).not.toMatch(/NaN|undefined|Infinity|null/);
        }
      }
      expect(checkTask(t, String(t.answer)), `Aufgabe ${n}`).toBe(true);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(new Set(t.choices.map((c) => c.de)).size, `Aufgabe ${n}`).toBe(t.choices.length);
        for (let k = 1; k <= t.choices.length; k++) if (k !== t.answer) expect(checkTask(t, String(k)), `Aufgabe ${n}`).toBe(false);
      }
    }
  });

  it('Aufgaben sind reproduzierbar', () => {
    for (const n of [1, 7, 42, 500]) expect(makeTask(n)).toEqual(makeTask(n));
  });

  it('Toleranz: deutlich falsche Zahlenwerte werden abgelehnt', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      if (t.choices) continue;
      const off = t.absTol !== undefined ? t.answer + 10 * t.absTol + 0.5 : t.answer * 1.5 + (t.answer === 0 ? 1 : 0);
      expect(checkTask(t, String(off)), `Aufgabe ${n}`).toBe(false);
    }
  });

  it('ungültige Eingabe gibt null', () => {
    expect(checkTask(makeTask(1), 'abc')).toBeNull();
  });

  it('Rechenaufgaben: pK_B, K_S und Protolysegrad stimmen mit dem Modell', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      if (t.kind === 'pkb') expect(t.answer).toBeGreaterThan(0);
      if (t.kind === 'alpha') {
        expect(t.answer).toBeGreaterThan(0);
        expect(t.answer).toBeLessThan(100);
      }
      if (t.kind === 'ksFromPk') expect(t.answer).toBeGreaterThan(0);
    }
  });
});
