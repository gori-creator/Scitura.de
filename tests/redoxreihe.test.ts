/**
 * Tests der Simulation „Redoxreihe der Metalle“: Reihenfolge, Reaktionen in
 * Salzlösung, Säure und mit Oxiden, ausgeglichene Gleichungen,
 * Massenbilanzen, Aufgaben, Texte und Lernmaterial. Prüfwerte von Hand
 * gerechnet (Steckbrief docs/chemie/steckbriefe/redoxreihe.md).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { checkBalance, parseEquation } from '../src/sim-core/chem';
import {
  acidEquations,
  acidProgress,
  ACID_T_MAX,
  ALL_CELLS,
  CELLS,
  hydrogenVolume,
  matrixText,
  METAL,
  METALS,
  nobler,
  OX_METALS,
  OXIDES,
  oxideBalance,
  oxideEquation,
  oxideProgress,
  oxideReaction,
  OX_T_MAX,
  parseMatrix,
  reacts,
  reactsWithAcid,
  rng,
  rowCounts,
  saltBalance,
  saltEquations,
  saltProgress,
  SALT_T_MAX,
  VM20,
} from '../src/simulations/chemie/redoxreihe/model';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/chemie/redoxreihe/tasks';
import { STRINGS } from '../src/simulations/chemie/redoxreihe/strings';
import sim from '../src/simulations/chemie/redoxreihe/index';

/** Anzeigeform („2 Al + 3 Cu²⁺ → …“) in die Schreibweise des Parsers */
function plain(eq: string): string {
  const sup: Record<string, string> = { '¹': '1', '²': '2', '³': '3' };
  const subs = '₀₁₂₃₄₅₆₇₈₉';
  return eq
    .replace('→', '->')
    .replace(/e⁻/g, 'e-')
    .replace(/([¹²³])⁺/g, (_, d: string) => `^${sup[d]}+`)
    .replace(/⁺/g, '+')
    .replace(/[₀-₉]/g, (d) => String(subs.indexOf(d)));
}

const close = (a: number, b: number, tol: number) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThan(tol);

describe('Redoxreihe', () => {
  it('Reihenfolge Mg, Al, Zn, Fe, Cu, Ag nach den Tabellenwerten; Wasserstoff zwischen Fe und Cu', () => {
    for (let i = 1; i < METALS.length; i++) expect(nobler(METALS[i]!, METALS[i - 1]!)).toBe(true);
    expect(METALS.filter(reactsWithAcid)).toEqual(['mg', 'al', 'zn', 'fe']);
  });

  it('ein Metall reagiert genau mit den Ionen der edleren Metalle', () => {
    for (const m of METALS) for (const n of METALS) expect(reacts(m, n), `${m} ${n}`).toBe(METALS.indexOf(n) > METALS.indexOf(m));
  });

  it('Matrix: Zählen ergibt 5, 4, 3, 2, 1, 0; unvollständige Zeilen bleiben offen', () => {
    expect(rowCounts(parseMatrix(ALL_CELLS))).toEqual([5, 4, 3, 2, 1, 0]);
    expect(rowCounts(parseMatrix(''))).toEqual([null, null, null, null, null, null]);
    const c = parseMatrix('');
    for (let j = 1; j < 6; j++) c[j] = true;
    expect(rowCounts(c)[0]).toBe(5);
    expect(matrixText(c)).toHaveLength(CELLS);
    expect(matrixText(parseMatrix(''))).toBe('');
  });
});

describe('Metall in Salzlösung', () => {
  it('Teilgleichungen und Redoxgleichungen sind ausgeglichen (Atome und Ladung)', () => {
    for (const m of METALS)
      for (const n of METALS) {
        if (!reacts(m, n)) continue;
        const eq = saltEquations(m, n, true);
        for (const s of [eq.ox, eq.red, eq.redox]) expect(checkBalance(parseEquation(plain(s))).balanced, s).toBe(true);
      }
    expect(saltEquations('al', 'cu', true)).toEqual({ ox: '2 Al → 2 Al³⁺ + 6 e⁻', red: '3 Cu²⁺ + 6 e⁻ → 3 Cu', redox: '2 Al + 3 Cu²⁺ → 2 Al³⁺ + 3 Cu', e: 6 });
    expect(saltEquations('cu', 'ag', true).redox).toBe('Cu + 2 Ag⁺ → Cu²⁺ + 2 Ag');
  });

  it('Prüfwerte: Kupfer aus Eisen, Zink und Aluminium, Silber aus Kupfer', () => {
    close(saltBalance('fe', 'cu', 1, 1000, 1).deposited, 1.138, 0.001);
    const zn = saltBalance('zn', 'cu', 1, 1000, 1);
    close(zn.deposited, 0.972, 0.001);
    expect(zn.plate).toBeLessThan(1);
    close(saltBalance('cu', 'ag', 1, 1000, 1).deposited, 3.395, 0.001);
    close(saltBalance('al', 'cu', 0.27, 1000, 1).deposited, 0.954, 0.001);
  });

  it('Prüfwert: begrenzte Lösung, 50 mL mit 0,1 mol/L', () => {
    const b = saltBalance('fe', 'cu', 2, 50, 0.1);
    expect(b.limit).toBe('ion');
    close(b.deposited, 0.318, 0.001);
    close(b.dissolved, 0.279, 0.001);
    close(b.plate - 2, 0.039, 0.001);
    expect(b.ionLeft).toBeCloseTo(0, 9);
  });

  it('kein Umsatz ohne Reaktion; Umsatz wächst mit der Zeit, Aluminium verzögert', () => {
    expect(saltBalance('cu', 'fe', 2, 50, 0.1).e).toBe(0);
    expect(saltProgress('cu', 'fe', SALT_T_MAX)).toBe(0);
    let last = -1;
    for (let t = 0; t <= SALT_T_MAX; t += 1) {
      const u = saltProgress('fe', 'cu', t);
      expect(u).toBeGreaterThanOrEqual(last);
      last = u;
    }
    expect(saltProgress('fe', 'cu', SALT_T_MAX)).toBeGreaterThan(0.9);
    expect(saltProgress('al', 'cu', 4)).toBe(0);
    expect(saltProgress('al', 'cu', SALT_T_MAX)).toBeGreaterThan(0.8);
    // weiter auseinander in der Reihe: schneller
    expect(saltProgress('mg', 'cu', 3)).toBeGreaterThan(saltProgress('fe', 'cu', 3));
  });
});

describe('Metalle in Säure', () => {
  it('Prüfwerte: 0,10 g Mg → 99,0 mL, 0,10 g Zn → 36,8 mL bei 20 °C', () => {
    close(VM20, 24.06, 0.01);
    close(hydrogenVolume('mg', 0.1), 99.0, 0.1);
    close(hydrogenVolume('zn', 0.1), 36.8, 0.1);
    expect(hydrogenVolume('cu', 0.1)).toBe(0);
    expect(hydrogenVolume('ag', 0.1)).toBe(0);
  });

  it('Gleichungen ausgeglichen; Magnesium am schnellsten, Eisen am langsamsten', () => {
    for (const m of METALS.filter(reactsWithAcid)) {
      const eq = acidEquations(m);
      for (const s of [eq.ox, eq.red, eq.redox]) expect(checkBalance(parseEquation(plain(s))).balanced, s).toBe(true);
    }
    expect(acidProgress('mg', 30)).toBeGreaterThan(acidProgress('zn', 30));
    expect(acidProgress('zn', 30)).toBeGreaterThan(acidProgress('fe', 30));
    expect(acidProgress('al', 20)).toBe(0);
    expect(acidProgress('mg', ACID_T_MAX)).toBeGreaterThan(0.99);
  });
});

describe('Metall und Metalloxid', () => {
  it('Prüfwerte Thermit: 10,0 g Fe₂O₃ → 3,38 g Al, 6,99 g Fe, −851,5 kJ/mol', () => {
    const x = oxideReaction('al', 'fe');
    expect(x.ok).toBe(true);
    expect(x.dH).toBeCloseTo(-851.5, 6);
    const b = oxideBalance('al', 'fe', 10);
    close(b.metal, 3.38, 0.005);
    close(b.product, 6.99, 0.005);
    expect(oxideEquation('al', 'fe')).toBe('Fe₂O₃ + 2 Al → Al₂O₃ + 2 Fe');
  });

  it('Prüfwerte Kupferoxid und Zink: 0,799 g Cu, 0,822 g Zn, −193,2 kJ/mol', () => {
    const b = oxideBalance('zn', 'cu', 1);
    close(b.product, 0.799, 0.001);
    close(b.metal, 0.822, 0.001);
    expect(oxideReaction('zn', 'cu').dH).toBeCloseTo(-193.2, 6);
  });

  it('alle Gleichungen ausgeglichen; Reaktion nur mit dem unedleren Metall', () => {
    for (const m of OX_METALS)
      for (const n of OXIDES) {
        const s = oxideEquation(m, n);
        expect(checkBalance(parseEquation(plain(s))).balanced, s).toBe(true);
        const x = oxideReaction(m, n);
        expect(x.ok, `${m} ${n}`).toBe(reacts(m, n));
        if (x.ok) expect(x.dH, s).toBeLessThan(0);
        expect(oxideProgress(x.ok, OX_T_MAX)).toBe(x.ok ? 1 : 0);
      }
    expect(oxideReaction('cu', 'zn').ok).toBe(false);
    // Thermit glüht heller als Zink mit Kupferoxid
    expect(oxideReaction('al', 'fe').glow).toBeGreaterThan(oxideReaction('zn', 'cu').glow);
  });
});

describe('Aufgaben', () => {
  it('12 Arten, zwei Niveaus, Lösungen werden erkannt', () => {
    const kinds = new Set<number>();
    for (let n = 1; n <= 4 * TASK_COUNT; n++) {
      const t = makeTask(n);
      kinds.add(t.kind);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(t.question.de.length).toBeGreaterThan(20);
      expect(t.question.en.length).toBeGreaterThan(20);
      expect(t.solution.de.length).toBeGreaterThan(5);
      expect(t.solution.en.length).toBeGreaterThan(5);
      if (t.options) {
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
        expect(new Set(t.options.map((o) => o.de)).size, t.question.de).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(checkTask(t, String(t.options.length + 1))).toBe('invalid');
      } else {
        expect(checkTask(t, t.answer.toFixed(4).replace('.', ',').replace('-', '−')), t.question.de).toBe('ok');
        expect(checkTask(t, `${t.answer.toFixed(4)} ${t.unit ?? ''}`)).toBe('ok');
        expect(checkTask(t, String(t.answer * 3 + 7))).toBe('wrong');
        expect(checkTask(t, 'abc')).toBe('invalid');
      }
    }
    expect(kinds.size).toBe(TASK_COUNT);
  });

  it('Dezimalkomma im Deutschen, kein „-“ als Minus', () => {
    for (let n = 1; n <= 4 * TASK_COUNT; n++) {
      const t = makeTask(n);
      for (const s of [t.question.de, t.solution.de]) {
        expect(s, s).not.toMatch(/\d\.\d/);
        expect(s, s).not.toMatch(/(^|[ (=])-\d/);
      }
      expect(t.question.en, t.question.en).not.toMatch(/\d,\d/);
    }
  });

  it('Rechenaufgaben stimmen mit dem Modell überein', () => {
    const all = Array.from({ length: 8 * TASK_COUNT }, (_, i) => makeTask(i + 1));
    for (const t of all.filter((x) => x.kind === 10)) expect(['mg', 'zn', 'fe', 'al'].some((m) => [0.05, 0.1, 0.12, 0.2].some((g) => Math.abs(hydrogenVolume(m as 'mg', g) - t.answer) < 1e-9))).toBe(true);
    for (const t of all.filter((x) => x.kind === 7 || x.kind === 12)) expect(Number.isInteger(t.answer) && t.answer > 0).toBe(true);
    const eb = all.find((x) => x.kind === 9)!;
    expect(checkTask(eb, (eb.answer + Math.max(0.002, Math.abs(eb.answer) * 0.02)).toFixed(4))).toBe('ok');
  });

  it('Aufgaben sind reproduzierbar, Zufallsgenerator auch', () => {
    expect(makeTask(17)).toEqual(makeTask(17));
    const a = rng(3);
    const b = rng(3);
    for (let i = 0; i < 5; i++) expect(a()).toBe(b());
  });
});

describe('Simulation', () => {
  it('mindestens 3 Ansichten, 6 Beispiele; Beispiele setzen nur bekannte Parameter', () => {
    const keys = new Set<string>(sim.params.map((p) => p.key));
    const mode = sim.params.find((p) => p.key === 'mode')!;
    expect(mode.type === 'choice' && mode.options.length).toBeGreaterThanOrEqual(3);
    expect(sim.presets!.length).toBeGreaterThanOrEqual(6);
    for (const pr of sim.presets!) for (const k of Object.keys(pr.values)) expect(keys.has(k), `${pr.id}: ${k}`).toBe(true);
  });

  it('Zahlenregler: Standard auf dem Raster, keine Schlüssel mit „_“', () => {
    for (const p of sim.params) {
      expect(p.key.startsWith('_')).toBe(false);
      if (p.type === 'number') {
        const k = (p.default - p.min) / p.step;
        expect(Math.abs(k - Math.round(k)), p.key).toBeLessThan(1e-9);
        expect(p.default).toBeGreaterThanOrEqual(p.min);
        expect(p.default).toBeLessThanOrEqual(p.max);
      }
    }
  });

  it('Beispielwerte liegen im Bereich und auf dem Raster der Regler', () => {
    for (const pr of sim.presets!)
      for (const [k, val] of Object.entries(pr.values)) {
        const p = sim.params.find((x) => x.key === k)!;
        if (p.type === 'number') {
          const n = val as number;
          expect(n, `${pr.id}: ${k}`).toBeGreaterThanOrEqual(p.min);
          expect(n, `${pr.id}: ${k}`).toBeLessThanOrEqual(p.max);
          expect(Math.abs((n - p.min) / p.step - Math.round((n - p.min) / p.step)), `${pr.id}: ${k}`).toBeLessThan(1e-9);
        }
        if (p.type === 'choice') expect(p.options.map((o) => o.value), `${pr.id}: ${k}`).toContain(val);
      }
  });
});

describe('Texte und Lernmaterial', () => {
  it('EN hat dieselben Schlüssel und Platzhalter wie DE', () => {
    const de = STRINGS.de as Record<string, string>;
    const en = STRINGS.en as Record<string, string>;
    expect(Object.keys(en).sort()).toEqual(Object.keys(de).sort());
    const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();
    for (const k of Object.keys(de)) expect(ph(en[k]!), k).toEqual(ph(de[k]!));
  });

  it('jeder verwendete Textschlüssel existiert', () => {
    const de = STRINGS.de as Record<string, string>;
    for (const f of ['index', 'scene-blech', 'scene-reihe', 'scene-saeure', 'scene-oxide', 'scene-quiz']) {
      const src = readFileSync(`src/simulations/chemie/redoxreihe/${f}.ts`, 'utf8');
      for (const m of src.matchAll(/\btr\('(\w+)'/g)) expect(de[m[1]!], `${f}: ${m[1]}`).toBeDefined();
    }
  });

  it('Metalldaten vollständig', () => {
    for (const m of METALS) {
      expect(METAL[m].M).toBeGreaterThan(20);
      expect(METAL[m].solution.de).toMatch(/lösung$/);
      expect(METAL[m].solution.en).toMatch(/ solution$/);
    }
  });

  it('Lernmaterial DE und EN vorhanden, mit Links in alle Ansichten', () => {
    for (const lang of ['de', 'en'] as const) {
      const md = readFileSync(`src/content/simulations/${lang}/redoxreihe.md`, 'utf8');
      expect(md.split('\n').length).toBeGreaterThan(125);
      for (const mode of ['blech', 'reihe', 'saeure', 'oxide', 'ueben']) expect(md, mode).toMatch(new RegExp(`mode=${mode}`));
      expect(md).not.toMatch(/(nums|tz)=(true|false)/);
      expect(md).not.toMatch(/TODO/);
    }
  });
});
