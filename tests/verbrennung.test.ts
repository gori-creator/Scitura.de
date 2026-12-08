/**
 * Tests der Simulation „Verbrennung und Oxidation“: Branddreieck und
 * Löschmaßnahmen, Kerze unter dem Glas, Zerteilungsgrad und Oberfläche,
 * Oxide (ausgeglichene Gleichungen, Massenbilanz, Verhalten in Wasser),
 * Kolbenprober, Aufgaben, Texte und Lernmaterial. Prüfwerte von Hand
 * gerechnet (Steckbrief docs/chemie/steckbriefe/verbrennung.md).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { checkBalance, molarMass, parseEquation } from '../src/sim-core/chem';
import {
  AIR,
  behaviour,
  boundO2,
  burnDuration,
  burnedFraction,
  burnTime,
  copperFor,
  cuoFrom,
  ELEMENT,
  ELEMENTS,
  FIRE_T_MAX,
  fireDuration,
  fireState,
  flameSize,
  FUEL,
  fuelEquation,
  FUELS,
  indicatorColor,
  MATERIALS,
  MAX_HUBS,
  MEASURES,
  O2_AIR,
  O2_MIN,
  o2Left,
  o2Share,
  o2UnderGlass,
  oxideBalance,
  pieces,
  removes,
  rng,
  SIZES,
  splint,
  surface,
  surfaceShare,
  syringeVolume,
  VM20,
} from '../src/simulations/chemie/verbrennung/model';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/chemie/verbrennung/tasks';
import { STRINGS } from '../src/simulations/chemie/verbrennung/strings';
import { fireText } from '../src/simulations/chemie/verbrennung/scene-fire';
import { oxProgress, OX_T } from '../src/simulations/chemie/verbrennung/scene-oxide';
import sim from '../src/simulations/chemie/verbrennung/index';

describe('Luft', () => {
  it('Anteile ergeben 100 %, Sauerstoff etwa 21 %', () => {
    const sum = AIR.reduce((a, p) => a + p.share, 0);
    expect(sum).toBeCloseTo(100, 6);
    expect(AIR.find((p) => p.id === 'o2')!.share).toBeCloseTo(O2_AIR, 0);
    expect(AIR.find((p) => p.id === 'n2')!.share).toBeGreaterThan(78);
  });
});

describe('Branddreieck und Löschen', () => {
  it('Flamme: aus unter 16 %, Größe 1 an der Luft, größer in Sauerstoff', () => {
    expect(flameSize(15.9)).toBe(0);
    expect(flameSize(O2_AIR)).toBeCloseTo(1, 9);
    expect(flameSize(60)).toBeGreaterThan(1.5);
    expect(flameSize(100)).toBeLessThanOrEqual(2.2);
    for (let o = O2_MIN; o < 100; o += 5) expect(flameSize(o + 5)).toBeGreaterThanOrEqual(flameSize(o));
  });

  it('Prüfwert: Kerze unter 1 L Glas erlischt nach 11,6 s, unter 2 L nach 23,3 s', () => {
    // 5 % von 1000 mL = 50 mL O₂; 50 mL / 4,3 mL/s = 11,63 s
    expect(burnTime('kerze', 1)).toBeCloseTo(11.63, 2);
    expect(burnTime('kerze', 2)).toBeCloseTo(23.26, 2);
    expect(burnTime('kerze', 1, 15)).toBe(0);
    // mehr Sauerstoff: länger
    expect(burnTime('kerze', 1, 40)).toBeGreaterThan(burnTime('kerze', 1));
  });

  it('Sauerstoff unter dem Glas sinkt linear bis 16 %', () => {
    expect(o2UnderGlass('kerze', 1, 21, 0)).toBe(21);
    expect(o2UnderGlass('kerze', 1, 21, 5)).toBeCloseTo(21 - (100 * 4.3 * 5) / 1000, 9);
    expect(o2UnderGlass('kerze', 1, 21, 100)).toBe(O2_MIN);
  });

  it('Glas darüber: Sauerstoff fehlt, Flamme erlischt zur berechneten Zeit', () => {
    const tOut = burnTime('kerze', 1);
    const a = fireState('kerze', 21, 'deckel', 1, 5);
    expect(a.burning).toBe(true);
    expect(a.flame).toBeLessThan(1);
    expect(a.tOut).toBeCloseTo(tOut, 9);
    const b = fireState('kerze', 21, 'deckel', 1, tOut + 0.1);
    expect(b.burning).toBe(false);
    expect(b.tri).toEqual({ fuel: true, oxygen: false, heat: true });
    expect(b.o2).toBe(O2_MIN);
  });

  it('Wasser kühlt unter die Zündtemperatur, Brennstoff weg entzieht den Brennstoff', () => {
    const w = fireState('holz', 21, 'wasser', 1, 2);
    expect(w.burning).toBe(false);
    expect(w.tri).toEqual({ fuel: true, oxygen: true, heat: false });
    const f = fireState('papier', 21, 'weg', 1, 2);
    expect(f.burning).toBe(false);
    expect(f.tri).toEqual({ fuel: false, oxygen: true, heat: true });
    expect(removes('deckel')).toBe('oxygen');
    expect(removes('wasser')).toBe('heat');
    expect(removes('weg')).toBe('fuel');
  });

  it('Fettbrand: Wasser führt zur Fettexplosion, der Deckel löscht', () => {
    const x = fireState('oel', 21, 'wasser', 1, 1);
    expect(x.burst).toBe(true);
    expect(x.danger).toBe(true);
    expect(x.burning).toBe(true);
    expect(x.flame).toBeGreaterThan(2);
    expect(fireState('oel', 21, 'wasser', 1, 5).burst).toBe(false);
    const d = fireState('oel', 21, 'deckel', 0.25, 6);
    expect(d.burning).toBe(false);
    expect(d.danger).toBe(false);
  });

  it('ohne Maßnahme brennt es weiter; unter 16 % zündet nichts', () => {
    for (const f of FUELS) {
      const s = fireState(f, 21, 'keine', 1, 30);
      expect(s.burning).toBe(true);
      expect(s.tri).toEqual({ fuel: true, oxygen: true, heat: true });
      expect(fireState(f, 15, 'keine', 1, 0).burning).toBe(false);
    }
  });

  it('Beobachtungsdauer liegt im Reglerbereich', () => {
    for (const f of FUELS)
      for (const m of MEASURES)
        for (const V of [0.25, 1, 2]) {
          const d = fireDuration(f, 21, m, V);
          expect(d).toBeGreaterThan(0);
          expect(d).toBeLessThanOrEqual(FIRE_T_MAX);
        }
  });

  it('Statustexte passen zum Zustand', () => {
    const de = STRINGS.de as Record<string, string>;
    for (const f of FUELS)
      for (const m of MEASURES)
        for (const t of [0, 1, 5, 30]) {
          const k = fireText({ fuel: f, o2: 21, measure: m }, fireState(f, 21, m, 1, t));
          expect(de[k], k).toBeDefined();
        }
  });

  it('Verbrennungsgleichungen der Brennstoffe sind ausgeglichen', () => {
    for (const f of FUELS) {
      const eq = fuelEquation(f);
      expect(checkBalance(parseEquation(eq)).balanced, eq).toBe(true);
    }
    expect(fuelEquation('spiritus')).toBe('C2H6O + 3 O2 -> 2 CO2 + 3 H2O');
    expect(fuelEquation('kerze')).toBe('C25H52 + 38 O2 -> 25 CO2 + 26 H2O');
    expect(fuelEquation('holz')).toBe('C6H10O5 + 6 O2 -> 6 CO2 + 5 H2O');
  });

  it('Zündtemperaturen als Richtwerte zwischen 200 und 450 °C', () => {
    for (const f of FUELS) {
      expect(FUEL[f].tz).toBeGreaterThanOrEqual(200);
      expect(FUEL[f].tz).toBeLessThanOrEqual(450);
    }
  });
});

describe('Zerteilungsgrad', () => {
  it('Prüfwert: 1 cm³ in 1-mm-Würfel ergibt 60 cm², in 0,1-mm-Würfel 600 cm²', () => {
    expect(surface(1)).toBe(6);
    expect(surface(0.1)).toBeCloseTo(60, 9);
    expect(surface(0.01)).toBeCloseTo(600, 9);
    expect(pieces(0.1)).toBeCloseTo(1000, 6);
    expect(pieces(0.01)).toBeCloseTo(1e6, 3);
    // Oberfläche wächst mit jedem Schritt um den Faktor 10
    for (let i = 1; i < SIZES.length; i++) expect(surface(SIZES[i]!) / surface(SIZES[i - 1]!)).toBeCloseTo(10, 9);
  });

  it('Eisen: Nagel und Späne glühen, Wolle brennt, Pulver sprüht; Mehlstaub verpufft', () => {
    expect(SIZES.map((a) => behaviour('eisen', a))).toEqual(['gluehen', 'gluehen', 'brennt', 'funken']);
    expect(SIZES.map((a) => behaviour('holz', a))).toEqual(['brennt', 'brennt', 'brennt', 'verpuffung']);
  });

  it('Brenndauer: feiner zerteilt, schneller verbrannt', () => {
    for (const m of MATERIALS) {
      const d = SIZES.map((a) => burnDuration(m, a)).filter((x): x is number => x !== null);
      for (let i = 1; i < d.length; i++) expect(d[i]).toBeLessThan(d[i - 1]!);
    }
    expect(burnDuration('eisen', 1)).toBeNull();
    expect(burnedFraction('eisen', 1, 20)).toBeLessThanOrEqual(0.02);
    expect(burnedFraction('holz', 0.001, 1)).toBe(1);
    expect(burnedFraction('holz', 1, 0)).toBe(0);
  });

  it('Anteil der Teilchen an der Oberfläche', () => {
    expect(surfaceShare(2)).toBe(1);
    // 10 × 10 × 10: innen 8 × 8 × 8 = 512, also 48,8 % außen
    expect(surfaceShare(10)).toBeCloseTo(0.488, 3);
    expect(surfaceShare(100)).toBeCloseTo(0.0588, 4);
  });
});

describe('Oxide', () => {
  it('Gleichungen sind ausgeglichen und enthalten das Oxid', () => {
    for (const id of ELEMENTS) {
      const e = ELEMENT[id];
      expect(checkBalance(parseEquation(e.equation)).balanced, e.equation).toBe(true);
      expect(e.equation).toContain(e.oxide);
      expect(e.equation).toContain(e.symbol);
    }
  });

  it('Metalloxide unlöslich oder alkalisch, Nichtmetalloxide sauer', () => {
    for (const id of ELEMENTS) {
      const e = ELEMENT[id];
      if (e.metal) expect(e.water).not.toBe('sauer');
      else expect(e.water).toBe('sauer');
      expect(e.gas).toBe(!e.metal);
      if (e.water === 'sauer') expect(e.ph).toBeLessThan(7);
      if (e.water === 'alkalisch') expect(e.ph).toBeGreaterThan(7);
      if (e.water === 'unloeslich') expect(e.ph).toBe(7);
    }
  });

  it('Prüfwerte: 1,00 g Mg → 1,66 g MgO; 1,20 g C → 4,40 g CO₂; 1,00 g S → 2,00 g SO₂', () => {
    expect(oxideBalance('mg', 1).oxide).toBeCloseTo(1.658, 2);
    expect(oxideBalance('mg', 1).n * 1000).toBeCloseTo(41.1, 1);
    expect(oxideBalance('c', 1.2).oxide).toBeCloseTo(4.4, 2);
    expect(oxideBalance('s', 1).oxide).toBeCloseTo(2.0, 1);
    // 2 Cu + O₂: 1 g Cu bindet 0,252 g O₂
    expect(oxideBalance('cu', 1).o2).toBeCloseTo(0.2518, 3);
    // 3 Fe + 2 O₂ → Fe₃O₄
    expect(oxideBalance('fe', 1).oxide).toBeCloseTo(molarMass('Fe3O4') / (3 * molarMass('Fe')), 9);
  });

  it('Massenbilanz: Element + Sauerstoff = Oxid; Volumen aus dem molaren Volumen', () => {
    for (const id of ELEMENTS)
      for (const m of [0.1, 1, 2.5, 5]) {
        const b = oxideBalance(id, m);
        expect(m + b.o2).toBeCloseTo(b.oxide, 9);
        expect(b.vO2).toBeCloseTo((b.o2 / molarMass('O2')) * VM20, 9);
      }
    expect(VM20).toBeCloseTo(24.055, 2);
  });

  it('Indikatorfarbe ändert sich mit dem pH-Wert', () => {
    const cols = [2, 4, 6, 7, 8, 11].map(indicatorColor);
    expect(new Set(cols).size).toBe(6);
    for (const id of ELEMENTS) expect(indicatorColor(ELEMENT[id].ph)).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('Fortschritt der Verbrennung von 0 bis 1', () => {
    expect(oxProgress(0)).toBe(0);
    expect(oxProgress(OX_T)).toBe(1);
    expect(oxProgress(OX_T / 2)).toBeGreaterThan(0);
    expect(oxProgress(OX_T / 2)).toBeLessThan(1);
  });
});

describe('Kolbenprober', () => {
  it('Prüfwert: 100 mL → 79 mL, 50 mL → 39,5 mL', () => {
    expect(syringeVolume(100, 0)).toBe(100);
    expect(syringeVolume(100, 60)).toBeCloseTo(79, 6);
    expect(syringeVolume(50, 60)).toBeCloseTo(39.5, 6);
    expect(o2Share(100, 79)).toBeCloseTo(21, 9);
    // nach 12 Hüben bis auf 0,01 mL am Ende
    expect(syringeVolume(100, MAX_HUBS) - 79).toBeLessThan(0.01);
  });

  it('Volumen nimmt mit jedem Hub ab, gebundenes O₂ zu', () => {
    for (let n = 1; n <= MAX_HUBS; n++) {
      expect(syringeVolume(100, n)).toBeLessThan(syringeVolume(100, n - 1));
      expect(boundO2(100, n)).toBeGreaterThan(boundO2(100, n - 1));
      expect(boundO2(100, n) + syringeVolume(100, n)).toBeCloseTo(100, 9);
    }
  });

  it('Prüfwert: 21 mL O₂ binden 0,111 g Cu zu 0,139 g CuO', () => {
    expect(copperFor(21)).toBeCloseTo(0.111, 3);
    expect(cuoFrom(21)).toBeCloseTo(0.139, 3);
    expect(cuoFrom(21) - copperFor(21)).toBeCloseTo((21 / 1000 / VM20) * molarMass('O2'), 9);
  });

  it('Glimmspan: an der Luft glimmt er weiter, ohne Sauerstoff erlischt er', () => {
    expect(o2Left(0)).toBeCloseTo(21, 9);
    expect(splint(o2Left(0))).toBe('weiter');
    expect(splint(o2Left(MAX_HUBS))).toBe('aus');
    expect(splint(60)).toBe('auf');
    for (let n = 1; n <= MAX_HUBS; n++) expect(o2Left(n)).toBeLessThan(o2Left(n - 1));
  });
});

describe('Aufgaben', () => {
  it('12 Arten, zwei Niveaus, Lösungen werden erkannt', () => {
    const kinds = new Set<number>();
    for (let n = 1; n <= 3 * TASK_COUNT; n++) {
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
        expect(checkTask(t, t.answer.toFixed(4).replace('.', ',')), t.question.de).toBe('ok');
        expect(checkTask(t, `${t.answer.toFixed(4)} ${t.unit ?? ''}`)).toBe('ok');
        expect(checkTask(t, String(t.answer * 3 + 7))).toBe('wrong');
        expect(checkTask(t, 'abc')).toBe('invalid');
      }
    }
    expect(kinds.size).toBe(TASK_COUNT);
  });

  it('Dezimalkomma im Deutschen, kein „-“ als Minus', () => {
    for (let n = 1; n <= 3 * TASK_COUNT; n++) {
      const t = makeTask(n);
      for (const s of [t.question.de, t.solution.de]) {
        expect(s, s).not.toMatch(/\d\.\d/);
        expect(s, s).not.toMatch(/(^|[ (=])-\d/);
      }
      expect(t.question.en, t.question.en).not.toMatch(/\d,\d/);
    }
  });

  it('Rechenaufgaben stimmen mit dem Modell überein', () => {
    const all = Array.from({ length: 6 * TASK_COUNT }, (_, i) => makeTask(i + 1));
    for (const t of all.filter((x) => x.kind === 8)) expect([0.5, 1, 1.5, 2, 3].some((V) => Math.abs(burnTime('kerze', V) - t.answer) < 1e-9)).toBe(true);
    for (const t of all.filter((x) => x.kind === 9)) expect([50, 60, 80, 100].some((V) => Math.abs(V * 0.79 - t.answer) < 1e-6)).toBe(true);
    for (const t of all.filter((x) => x.kind === 11)) expect([50, 80, 100].some((V) => Math.abs(copperFor(0.21 * V) * 1000 - t.answer) < 1e-9)).toBe(true);
    // Toleranz: 2 % bei der Oxidmasse
    const ox = all.find((x) => x.kind === 10)!;
    expect(checkTask(ox, (ox.answer * 1.015).toFixed(3))).toBe('ok');
    expect(checkTask(ox, (ox.answer * 1.05).toFixed(3))).toBe('wrong');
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
    for (const f of ['index', 'scene-fire', 'scene-split', 'scene-oxide', 'scene-air', 'scene-quiz']) {
      const src = readFileSync(`src/simulations/chemie/verbrennung/${f}.ts`, 'utf8');
      for (const m of src.matchAll(/\btr\('(\w+)'/g)) expect(de[m[1]!], `${f}: ${m[1]}`).toBeDefined();
    }
    for (const b of ['gluehen', 'brennt', 'funken', 'verpuffung']) expect(de[`beh_${b}`], b).toBeDefined();
    for (const w of ['alkalisch', 'sauer', 'unloeslich']) expect(de[`water_${w}`], w).toBeDefined();
    for (const s of ['auf', 'weiter', 'aus']) expect(de[`splint_${s}`], s).toBeDefined();
    for (const id of ELEMENTS) expect(de[`simple_${id}`], id).toBeDefined();
    for (const m of MATERIALS) for (let i = 0; i < SIZES.length; i++) expect(de[`sample_${m}_${i}`], `${m} ${i}`).toBeDefined();
    for (const k of ['canvasF', 'canvasZ', 'canvasO', 'canvasL', 'canvasQ']) expect(de[k], k).toBeDefined();
  });

  it('Lernmaterial DE und EN vorhanden, mit Links in alle Ansichten', () => {
    for (const lang of ['de', 'en'] as const) {
      const md = readFileSync(`src/content/simulations/${lang}/verbrennung.md`, 'utf8');
      expect(md.split('\n').length).toBeGreaterThan(125);
      for (const mode of ['feuer', 'zerteilung', 'oxide', 'luft', 'ueben']) expect(md, mode).toMatch(new RegExp(`mode=${mode}`));
      expect(md).toMatch(/lm=deckel/);
      expect(md).not.toMatch(/(nums|wa|gs)=(true|false)/);
      expect(md).not.toMatch(/TODO/);
    }
  });
});
