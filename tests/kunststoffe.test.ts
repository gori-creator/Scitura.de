/**
 * Tests der Simulation „Kunststoffe: Eigenschaften und Recycling“:
 * Kunststoffklassen (Modul-Temperatur-Kurve, Zustände, Dehnen), Ketten im
 * Teilchenbild, Dichten und Schwimm-Sink-Probe, Trennung eines Gemischs,
 * Recycling (Kettenlänge, Festigkeit), Verbrennung (ausgeglichene Gleichungen,
 * Massenbilanz), Aufgaben, Texte und Lernmaterial. Prüfwerte von Hand
 * gerechnet (Steckbrief docs/chemie/steckbriefe/kunststoffe.md).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { checkBalance, molarMass, parseEquation, parseFormula } from '../src/sim-core/chem';
import {
  BURNABLE,
  burn,
  chainAfter,
  chainSet,
  CHIP_MASS,
  CHIPS_PER,
  chipDepth,
  chipFloats,
  CLASS,
  CLASSES,
  combustionEquation,
  combustionMoles,
  density,
  ethanolDensity,
  floats,
  logModulus,
  MIX,
  mixChips,
  passesUntil,
  PLASTIC,
  PLASTICS,
  purity,
  PYROLYSIS,
  QUALITY_MIN,
  rng,
  SALT_MAX,
  saltDensity,
  saltFor,
  separate,
  SEQUENCES,
  STANDARD,
  stateAt,
  strength,
  stretch,
  T_MAX,
  T_MIN,
  unitAtoms,
  type SequenceId,
} from '../src/simulations/chemie/kunststoffe/model';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/chemie/kunststoffe/tasks';
import { STRINGS } from '../src/simulations/chemie/kunststoffe/strings';
import { formulaText, subDigits, superscript } from '../src/simulations/chemie/kunststoffe/format';
import { fluids } from '../src/simulations/chemie/kunststoffe/scene-identify';
import { sortDuration } from '../src/simulations/chemie/kunststoffe/scene-sort';
import sim from '../src/simulations/chemie/kunststoffe/index';

describe('Kunststoffklassen und Wärme', () => {
  it('vier Klassen mit Glasübergang unter Zersetzung; nur Thermoplaste schmelzen', () => {
    expect(CLASSES).toHaveLength(4);
    for (const c of CLASSES) {
      const k = CLASS[c];
      expect(k.tg).toBeLessThan(k.td);
      if (k.tm !== null) expect(k.tm).toBeGreaterThan(k.tg);
    }
    expect(CLASS.amorph.tm).not.toBeNull();
    expect(CLASS.teilkrist.tm).not.toBeNull();
    expect(CLASS.elastomer.tm).toBeNull();
    expect(CLASS.duroplast.tm).toBeNull();
    // vernetzt sind nur Elastomere und Duroplaste, Duroplaste engmaschig
    expect(CLASS.amorph.links).toBe(0);
    expect(CLASS.teilkrist.links).toBe(0);
    expect(CLASS.elastomer.links).toBeGreaterThan(0);
    expect(CLASS.duroplast.links).toBeGreaterThan(CLASS.elastomer.links);
  });

  it('Modul fällt mit der Temperatur (nie steigend) und liegt zwischen 10³ und 10¹⁰ Pa', () => {
    for (const c of CLASSES) {
      let last = Infinity;
      for (let T = T_MIN; T <= T_MAX; T += 5) {
        const e = logModulus(c, T);
        expect(e).toBeLessThanOrEqual(last + 1e-12);
        expect(e).toBeGreaterThan(3);
        expect(e).toBeLessThan(10);
        last = e;
      }
    }
  });

  it('glasartig etwa GPa, gummielastisch etwa MPa, Schmelze darunter', () => {
    expect(logModulus('amorph', 20)).toBeGreaterThan(9);
    expect(logModulus('elastomer', 20)).toBeGreaterThan(5.8);
    expect(logModulus('elastomer', 20)).toBeLessThan(6.8);
    expect(logModulus('teilkrist', 200)).toBeLessThan(5);
    expect(logModulus('duroplast', 250)).toBeGreaterThan(9);
  });

  it('Zustände bei typischen Temperaturen', () => {
    expect(stateAt('amorph', 20)).toBe('glas');
    expect(stateAt('amorph', 130)).toBe('gummi');
    expect(stateAt('amorph', 200)).toBe('schmelze');
    expect(stateAt('teilkrist', 20)).toBe('zaeh');
    expect(stateAt('teilkrist', 150)).toBe('schmelze');
    expect(stateAt('elastomer', 20)).toBe('gummi');
    expect(stateAt('elastomer', -90)).toBe('glas');
    expect(stateAt('duroplast', 250)).toBe('glas');
    expect(stateAt('duroplast', 320)).toBe('zersetzt');
    // Duroplaste und Elastomere werden nie zur Schmelze
    for (let T = T_MIN; T <= T_MAX; T += 5) {
      expect(stateAt('duroplast', T)).not.toBe('schmelze');
      expect(stateAt('elastomer', T)).not.toBe('schmelze');
    }
  });

  it('Dehnen: Elastomer springt zurück, Thermoplast bleibt länger, Glas bricht', () => {
    expect(stretch('elastomer', 20, 1)).toEqual({ broken: false, permanent: 0 });
    expect(stretch('teilkrist', 20, 1).permanent).toBeCloseTo(0.9, 9);
    expect(stretch('amorph', 20, 0.5).broken).toBe(true);
    expect(stretch('duroplast', 20, 0.1).broken).toBe(true);
    expect(stretch('amorph', 200, 1).permanent).toBe(1);
    expect(stretch('amorph', 20, 0)).toEqual({ broken: false, permanent: 0 });
  });

  it('Teilchenbild: Vernetzungen nur bei Elastomer und Duroplast, Kristallbereiche nur teilkristallin', () => {
    for (const c of CLASSES) {
      const set = chainSet(c);
      expect(set.chains.length).toBeGreaterThan(3);
      for (const ch of set.chains) for (const p of ch) {
        expect(p.x).toBeGreaterThanOrEqual(-0.05);
        expect(p.x).toBeLessThanOrEqual(1.05);
      }
      expect(set.links.length > 0).toBe(c === 'elastomer' || c === 'duroplast');
      expect(set.crystal.some(Boolean)).toBe(c === 'teilkrist');
    }
    // reproduzierbar
    expect(chainSet('amorph', 5)).toEqual(chainSet('amorph', 5));
  });
});

describe('Dichte und Schwimm-Sink-Probe', () => {
  it('Dichten: PP < PE-LD < PE-HD < Wasser < PS < PET < PVC', () => {
    const order = [...PLASTICS].sort((a, b) => PLASTIC[a].rho - PLASTIC[b].rho);
    expect(order).toEqual(['pp', 'peld', 'pehd', 'ps', 'pet', 'pvc']);
    expect(PLASTIC.pehd.rho).toBeLessThan(STANDARD.wasser.rho);
    expect(PLASTIC.ps.rho).toBeGreaterThan(STANDARD.wasser.rho);
  });

  it('Recyclingcodes 1 bis 6 je einmal', () => {
    expect(PLASTICS.map((id) => PLASTIC[id].code).sort()).toEqual([1, 2, 3, 4, 5, 6]);
    expect(PLASTIC.pet.code).toBe(1);
    expect(PLASTIC.pvc.code).toBe(3);
  });

  it('Tabellen: Salzlösung wird dichter, Ethanol-Wasser leichter; Wasser 0,998', () => {
    expect(saltDensity(0)).toBeCloseTo(0.998, 3);
    expect(ethanolDensity(0)).toBeCloseTo(0.998, 3);
    for (let w = 1; w <= SALT_MAX; w++) expect(saltDensity(w)).toBeGreaterThan(saltDensity(w - 1));
    for (let w = 5; w <= 100; w += 5) expect(ethanolDensity(w)).toBeLessThan(ethanolDensity(w - 5));
    expect(ethanolDensity(100)).toBeCloseTo(0.789, 3);
    expect(saltDensity(SALT_MAX)).toBeCloseTo(1.197, 3);
  });

  it('Prüfwert: für ρ = 1,10 g/cm³ braucht man etwa 13,9 % NaCl', () => {
    expect(saltFor(1.1)).toBeCloseTo(13.88, 1);
    expect(saltDensity(saltFor(1.1))).toBeCloseTo(1.1, 6);
  });

  it('Standardflüssigkeiten trennen wie im Erkennungsschlüssel', () => {
    const up = (rho: number) => PLASTICS.filter((id) => floats(id, rho));
    expect(up(STANDARD.wasser.rho)).toEqual(['pp', 'peld', 'pehd']);
    expect(up(STANDARD.ethanol.rho)).toEqual(['pp']);
    expect(up(STANDARD.salz.rho)).toEqual(['pp', 'peld', 'pehd', 'ps']);
  });

  it('Prüfwert: Probe 0,50 g, 0,52 cm³ → 0,96 g/cm³ (PE-HD, schwimmt in Wasser)', () => {
    const rho = density(0.5, 0.52);
    expect(rho).toBeCloseTo(0.9615, 4);
    expect(Math.abs(rho - PLASTIC.pehd.rho)).toBeLessThan(0.01);
    expect(rho).toBeLessThan(STANDARD.wasser.rho);
  });

  it('Schnipsel: leichte steigen, schwere sinken, Lage bleibt in 0 … 1', () => {
    expect(chipDepth(0.9, 1, 10)).toBe(0);
    expect(chipDepth(1.38, 1, 10)).toBe(1);
    expect(chipDepth(1, 1, 10, 0.5)).toBe(0.5);
    expect(chipDepth(1.05, 1, 0.5, 0.5)).toBeGreaterThan(0.5);
  });

  it('Ansicht: drei Flüssigkeiten oder eine selbst gemischte', () => {
    expect(fluids({ fluid: 'drei', ws: 0, we: 0 }).map((f) => f.id)).toEqual(['ethanol', 'wasser', 'salz']);
    expect(fluids({ fluid: 'salz', ws: 10, we: 0 })).toEqual([{ id: 'salz', rho: saltDensity(10), w: 10 }]);
    expect(fluids({ fluid: 'ethanol', ws: 0, we: 30 })[0]!.rho).toBeCloseTo(ethanolDensity(30), 9);
  });
});

describe('Gemisch trennen', () => {
  const total = MIX.length * CHIPS_PER;

  it('Masse bleibt erhalten: Fraktionen zusammen = Gemisch (16 g)', () => {
    expect(total * CHIP_MASS).toBe(16);
    for (const seq of Object.keys(SEQUENCES) as SequenceId[]) {
      for (const wet of [true, false]) {
        const res = separate(seq, wet);
        expect(res.fractions.reduce((s, f) => s + f.chips.length, 0)).toBe(total);
      }
    }
  });

  it('mit drei Flüssigkeiten und Spülmittel: vier sortenreine Fraktionen', () => {
    const res = separate('ews', true);
    expect(res.fractions).toHaveLength(4);
    for (const f of res.fractions) {
      expect(purity(f.chips).share).toBe(1);
      expect(f.chips).toHaveLength(CHIPS_PER);
    }
    expect(res.fractions.map((f) => purity(f.chips).id).sort()).toEqual([...MIX].sort());
  });

  it('nur Wasser: zwei Fraktionen mit je zwei Kunststoffen', () => {
    const res = separate('wasser', true);
    expect(res.fractions).toHaveLength(2);
    for (const f of res.fractions) expect(purity(f.chips).share).toBe(0.5);
  });

  it('Prüfwert ohne Spülmittel (Wasser, dann Salz): oben 18 Schnipsel, 8/18 = 44 % PP', () => {
    const res = separate('ws', false);
    const top = res.fractions.find((f) => f.stage === 0 && f.float)!;
    expect(top.chips).toHaveLength(18);
    expect(purity(top.chips).share).toBeCloseTo(8 / 18, 9);
    expect(mixChips(false).filter((c) => c.bubble)).toHaveLength(MIX.length);
    expect(mixChips(true).some((c) => c.bubble)).toBe(false);
    expect(chipFloats({ id: 'pet', bubble: true }, STANDARD.wasser.rho)).toBe(true);
  });

  it('Dauer: zehn Sekunden je Trennschritt', () => {
    expect(sortDuration('wasser')).toBe(10);
    expect(sortDuration('ews')).toBe(30);
  });
});

describe('Recycling', () => {
  it('Prüfwert: nach 4 Durchgängen 0,85⁴ = 52 % der Kettenlänge', () => {
    expect(chainAfter(0)).toBe(1);
    expect(chainAfter(4)).toBeCloseTo(0.522, 3);
    expect(passesUntil(0.5)).toBe(5);
    expect(passesUntil(0.85)).toBe(1);
    for (const s of [0.7, 0.6, 0.5, 0.4]) {
      const n = passesUntil(s);
      expect(chainAfter(n)).toBeLessThanOrEqual(s + 1e-12);
      expect(chainAfter(n - 1)).toBeGreaterThan(s);
    }
  });

  it('Festigkeit: Neuware 100 %, sinkt mit Durchgängen und Fremdanteil', () => {
    expect(strength(0, 0)).toBeCloseTo(1, 9);
    for (let n = 1; n <= 8; n++) expect(strength(n, 0)).toBeLessThan(strength(n - 1, 0));
    expect(strength(2, 0.1)).toBeLessThan(strength(2, 0));
    expect(strength(4, 0)).toBeGreaterThan(QUALITY_MIN);
    expect(strength(8, 0)).toBeLessThan(QUALITY_MIN);
    expect(strength(0, 0.5)).toBe(0);
  });

  it('Pyrolyse: Anteile ergeben 100 %', () => {
    expect(PYROLYSIS.oil + PYROLYSIS.gas + PYROLYSIS.residue).toBeCloseTo(1, 12);
  });
});

describe('Verbrennung', () => {
  it('Gleichungen ausgeglichen, Wiederholungseinheit = Summenformel', () => {
    for (const id of BURNABLE) {
      const eq = parseEquation(combustionEquation(id));
      expect(checkBalance(eq).balanced, combustionEquation(id)).toBe(true);
      const a = unitAtoms(id);
      const atoms = parseFormula(PLASTIC[id].unit).atoms as Record<string, number>;
      expect(a.C).toBe(atoms.C ?? 0);
      expect(a.H).toBe(atoms.H ?? 0);
      expect(a.O).toBe(atoms.O ?? 0);
      expect(a.Cl).toBe(atoms.Cl ?? 0);
    }
    expect(combustionEquation('pvc')).toBe('2 C2H3Cl + 5 O2 -> 4 CO2 + 2 H2O + 2 HCl');
    expect(combustionEquation('pehd')).toBe('C2H4 + 3 O2 -> 2 CO2 + 2 H2O');
  });

  it('Massenbilanz: Kunststoff + O₂ = CO₂ + H₂O + HCl', () => {
    for (const id of BURNABLE) {
      for (const m of [0.5, 1, 7.5]) {
        const b = burn(id, m);
        expect(m + b.o2).toBeCloseTo(b.co2 + b.h2o + b.hcl, 9);
      }
    }
  });

  it('Stoffmengen je Einheit: C → CO₂, H ohne Cl → H₂O, Cl → HCl', () => {
    const c = combustionMoles('pvc');
    expect(c).toEqual({ o2: 2.5, co2: 2, h2o: 1, hcl: 1 });
    expect(combustionMoles('pet')).toEqual({ o2: 10, co2: 10, h2o: 4, hcl: 0 });
  });

  it('Prüfwerte je kg: PE 3,14 kg CO₂ und 1,28 kg H₂O; PVC 0,583 kg HCl und 1,41 kg CO₂; PS 3,38; PET 2,29', () => {
    const pe = burn('pehd', 1);
    expect(pe.co2).toBeCloseTo(3.138, 2);
    expect(pe.h2o).toBeCloseTo(1.284, 2);
    expect(pe.hcl).toBe(0);
    const pvc = burn('pvc', 1);
    expect(molarMass('C2H3Cl')).toBeCloseTo(62.5, 1);
    expect(pvc.n).toBeCloseTo(16.0, 1);
    expect(pvc.hcl).toBeCloseTo(0.583, 3);
    expect(pvc.co2).toBeCloseTo(1.408, 2);
    expect(burn('ps', 1).co2).toBeCloseTo(3.38, 2);
    expect(burn('pet', 1).co2).toBeCloseTo(2.29, 2);
  });

  it('Energie: Heizwert mal Masse; Polyolefine liefern am meisten', () => {
    expect(burn('pehd', 2).energy).toBe(2 * PLASTIC.pehd.heat);
    expect(PLASTIC.pp.heat).toBeGreaterThan(PLASTIC.pet.heat);
    expect(PLASTIC.pvc.heat).toBeLessThan(PLASTIC.ps.heat);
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
    for (const t of all.filter((x) => x.kind === 7)) expect(BURNABLE.some((id) => [0.5, 1, 2, 5].some((m) => Math.abs(burn(id, m).co2 - t.answer) < 1e-9))).toBe(true);
    for (const t of all.filter((x) => x.kind === 8)) expect([0.5, 1, 2, 4].some((m) => Math.abs(burn('pvc', m).hcl - t.answer) < 1e-9)).toBe(true);
    for (const t of all.filter((x) => x.kind === 9)) expect(PLASTICS.some((id) => Math.abs(PLASTIC[id].rho - t.answer) < 0.01)).toBe(true);
    for (const t of all.filter((x) => x.kind === 11)) expect([0.7, 0.6, 0.5, 0.4].some((s) => passesUntil(s) === t.answer)).toBe(true);
    // Toleranz der Rechenaufgaben: 2 % beim CO₂
    const co2 = all.find((x) => x.kind === 7)!;
    expect(checkTask(co2, (co2.answer * 1.015).toFixed(3))).toBe('ok');
    expect(checkTask(co2, (co2.answer * 1.05).toFixed(3))).toBe('wrong');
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
    for (const f of ['index', 'scene-structure', 'scene-identify', 'scene-recycling', 'scene-sort', 'scene-quiz']) {
      const src = readFileSync(`src/simulations/chemie/kunststoffe/${f}.ts`, 'utf8');
      for (const m of src.matchAll(/\btr\('(\w+)'/g)) expect(de[m[1]!], `${f}: ${m[1]}`).toBeDefined();
    }
    for (const s of ['glas', 'zaeh', 'gummi', 'schmelze', 'zersetzt']) expect(de[`state_${s}`], s).toBeDefined();
    for (const c of CLASSES) expect(de[`simple_${c}`], c).toBeDefined();
    for (const k of ['canvasS', 'canvasE', 'canvasR', 'canvasV', 'canvasQ', 'liq_wasser', 'liq_salz', 'liq_ethanol', 'route_werk', 'route_roh', 'route_energie']) expect(de[k], k).toBeDefined();
  });

  it('Anzeige: hoch- und tiefgestellte Ziffern, Gleichung mit Pfeil', () => {
    expect(superscript(-10)).toBe('⁻¹⁰');
    expect(subDigits('C2H3Cl')).toBe('C₂H₃Cl');
    expect(formulaText('2 C2H3Cl + 5 O2 -> 4 CO2')).toBe('2 C₂H₃Cl + 5 O₂ → 4 CO₂');
  });

  it('Lernmaterial DE und EN vorhanden, mit Links in alle Ansichten', () => {
    for (const lang of ['de', 'en'] as const) {
      const md = readFileSync(`src/content/simulations/${lang}/kunststoffe.md`, 'utf8');
      expect(md.split('\n').length).toBeGreaterThan(125);
      for (const mode of ['erkennen', 'recycling', 'versuch', 'ueben']) expect(md, mode).toMatch(new RegExp(`mode=${mode}`));
      expect(md).toMatch(/cls=duroplast/);
      expect(md).not.toMatch(/(nums|netz|los)=(true|false)/);
      expect(md).not.toMatch(/TODO/);
    }
  });
});
