/**
 * Tests der Chemie-Zeichenbausteine (src/sim-core/chem/draw/): Atomfarben,
 * Teilchengrößen, Molekülbibliothek, Energiediagramm, Laborgeräte-Geometrie,
 * GHS-Piktogramme und Teilchenbewegung. Das Zeichnen selbst prüfen die
 * Bildschirmfotos der Vorschauseite (/dev/chemie-zeichnen/ im Dev-Server).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  diagramActivationEnergy,
  ATOM_COLOR_KEYS,
  ATOM_COLORS_FALLBACK,
  atomColorKey,
  bondOrderSums,
  buretteY,
  ionChargeLabel,
  electronArrowPoint,
  elementBySymbol,
  elementCounts,
  formulaCounts,
  freeDirections,
  GHS_CODES,
  GHS_INFO,
  lonePairs,
  moleculeById,
  MOLECULES,
  ParticleBox,
  partialCharges,
  particleRadius,
  profileEnergy,
  profileHalfWidth,
  reactionEnthalpy,
  readAtomColors,
  INDICATOR_COLOR_KEYS,
  INDICATOR_COLORS_FALLBACK,
  INDICATORS,
  indicatorFormColor,
  indicatorSolutionColor,
  liquidColor,
  readIndicatorColors,
  type ChemTheme,
  stagePosition,
  totalCharge,
  usualValence,
  validProfile,
  type EnergyStage,
  type ParticleSpecies,
} from '../src/sim-core/chem';

const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');

describe('Atomfarben (--atom-*)', () => {
  it('stehen in global.css hell, im System-Dunkelmodus und bei data-theme="dark"', () => {
    for (const key of ATOM_COLOR_KEYS) {
      const found = [...css.matchAll(new RegExp(`--atom-${key}:\\s*(#[0-9a-f]{6});`, 'g'))].map((m) => m[1]);
      expect(found, key).toHaveLength(3);
      // Hell = Ersatzwerte im Code; beide Dunkel-Blöcke gleich
      expect(found[0], key).toBe(ATOM_COLORS_FALLBACK[key]);
      expect(found[1], key).toBe(found[2]);
    }
  });

  it('liefert ohne DOM die Ersatzwerte', () => {
    expect(readAtomColors()).toEqual(ATOM_COLORS_FALLBACK);
  });

  it('ordnet Elemente nach dem CPK-Schema zu', () => {
    expect(atomColorKey('C')).toBe('c');
    expect(atomColorKey('H')).toBe('h');
    expect(atomColorKey('Cl')).toBe('cl');
    expect(atomColorKey('Na')).toBe('alkali');
    expect(atomColorKey('K')).toBe('alkali');
    expect(atomColorKey('Ca')).toBe('alkaline');
    expect(atomColorKey('Fe')).toBe('fe');
    expect(atomColorKey('Cu')).toBe('metal');
    expect(atomColorKey('Al')).toBe('metal');
    expect(atomColorKey('Ar')).toBe('noble');
    expect(atomColorKey('B')).toBe('other');
    expect(atomColorKey('Xx')).toBe('other');
  });
});

describe('Indikatorfarben (--indicator-*)', () => {
  const theme: ChemTheme = { dark: false, bg: '#ffffff', text: '#111111', muted: '#666666', axis: '#333333', grid: '#dddddd', font: 'sans-serif', series: ['#2f63d8', '#e0302a'] };
  const palette = INDICATOR_COLORS_FALLBACK;

  it('stehen in global.css hell, im System-Dunkelmodus und bei data-theme="dark"', () => {
    for (const key of INDICATOR_COLOR_KEYS) {
      const found = [...css.matchAll(new RegExp(`--indicator-${key}:\\s*(#[0-9a-f]{6});`, 'g'))].map((m) => m[1]);
      expect(found, key).toHaveLength(3);
      expect(found[0], key).toBe(INDICATOR_COLORS_FALLBACK[key]);
      expect(found[1], key).toBe(found[2]);
    }
  });

  it('liefert ohne DOM die Ersatzwerte', () => {
    expect(readIndicatorColors()).toEqual(INDICATOR_COLORS_FALLBACK);
  });

  it('deckt alle Farben der Indikatortabelle ab', () => {
    for (const ind of INDICATORS) {
      for (const c of [ind.acidColor, ind.baseColor]) {
        if (c !== 'colorless') expect(INDICATOR_COLOR_KEYS, `${ind.id}: ${c}`).toContain(c);
      }
    }
  });

  it('„farblos“ ist die Farbe des Wassers, farbige Formen mischen Wasser und Farbe', () => {
    expect(indicatorFormColor(palette, 'colorless', theme)).toBe(liquidColor(theme));
    expect(indicatorFormColor(palette, 'red', theme, 1)).toBe('rgb(224, 48, 42)'); // = #e0302a
    expect(indicatorFormColor(palette, 'red', theme, 0)).toBe(liquidColor(theme));
  });

  it('Phenolphthalein: farblos im Sauren, pink im Basischen', () => {
    const php = INDICATORS.find((i) => i.id === 'phenolphthalein')!;
    expect(indicatorSolutionColor(palette, php, 3, theme)).toBe(liquidColor(theme));
    expect(indicatorSolutionColor(palette, php, 13, theme)).toBe(indicatorFormColor(palette, 'pink', theme));
  });

  it('Bromthymolblau: gelb, beim pKs gemischt, blau', () => {
    const btb = INDICATORS.find((i) => i.id === 'bromothymol-blue')!;
    const yellow = indicatorFormColor(palette, 'yellow', theme);
    const blue = indicatorFormColor(palette, 'blue', theme);
    expect(indicatorSolutionColor(palette, btb, 2, theme)).toBe(yellow);
    expect(indicatorSolutionColor(palette, btb, 12, theme)).toBe(blue);
    const mid = indicatorSolutionColor(palette, btb, btb.pKa, theme);
    expect(mid).not.toBe(yellow);
    expect(mid).not.toBe(blue);
  });

  it('ohne Indikator bleibt die Lösung wasserfarben', () => {
    expect(indicatorSolutionColor(palette, null, 7, theme)).toBe(liquidColor(theme));
  });
});

describe('Atome und Ionen', () => {
  it('Kation kleiner als Atom, Anion größer (QUALITAET-CHEMIE Abschnitt 4)', () => {
    for (const [s, q] of [['Li', 1], ['Na', 1], ['K', 1], ['Mg', 2], ['Ca', 2], ['Al', 3]] as const) {
      expect(particleRadius(s, q)!, s).toBeLessThan(particleRadius(s)!);
    }
    for (const [s, q] of [['F', -1], ['Cl', -1], ['Br', -1], ['O', -2], ['S', -2], ['N', -3]] as const) {
      expect(particleRadius(s, q)!, s).toBeGreaterThan(particleRadius(s)!);
    }
  });

  it('nimmt die Radien aus den Elementdaten', () => {
    expect(particleRadius('Na')).toBe(elementBySymbol('Na')!.radius);
    expect(particleRadius('Na', 1)).toBe(102);
    expect(particleRadius('Xx')).toBeNull();
    expect(particleRadius('Na', 5)).toBeNull();
  });

  it('schreibt Ladungen wie in Ionenformeln', () => {
    expect(ionChargeLabel(0)).toBe('');
    expect(ionChargeLabel(1)).toBe('+');
    expect(ionChargeLabel(-1)).toBe('−');
    expect(ionChargeLabel(2)).toBe('2+');
    expect(ionChargeLabel(-3)).toBe('3−');
  });
});

describe('Molekülbibliothek', () => {
  it('hat mindestens 25 Einträge mit eindeutigen Kennungen und zweisprachigen Namen', () => {
    expect(MOLECULES.length).toBeGreaterThanOrEqual(25);
    expect(new Set(MOLECULES.map((m) => m.id)).size).toBe(MOLECULES.length);
    for (const m of MOLECULES) {
      expect(m.name.de.length, m.id).toBeGreaterThan(0);
      expect(m.name.en.length, m.id).toBeGreaterThan(0);
    }
  });

  it('enthält die Moleküle aus dem Auftrag', () => {
    for (const id of ['water', 'ammonia', 'methane', 'ethane', 'propane', 'butane', 'ethene', 'ethanol', 'ethanoic-acid', 'benzene', 'chloromethane', 'ethyl-ethanoate']) {
      expect(moleculeById(id), id).toBeDefined();
    }
  });

  it.each(MOLECULES.map((m) => [m.id, m] as const))('%s: Elemente, Bindungen und Summenformel stimmen', (_, m) => {
    for (const a of m.atoms) expect(elementBySymbol(a.el), a.el).toBeDefined();
    const seen = new Set<string>();
    for (const b of m.bonds) {
      expect(b.a).not.toBe(b.b);
      expect(m.atoms[b.a]).toBeDefined();
      expect(m.atoms[b.b]).toBeDefined();
      const key = [b.a, b.b].sort((p, q) => p - q).join('-');
      expect(seen.has(key), key).toBe(false);
      seen.add(key);
    }
    // Formel und Atome passen zusammen, Ladung passt zur Formel
    expect(elementCounts(m)).toEqual(formulaCounts(m.formula));
    const sign = m.formula.includes('⁺') ? 1 : m.formula.includes('⁻') ? -1 : 0;
    expect(Math.sign(totalCharge(m))).toBe(sign);
  });

  it.each(MOLECULES.map((m) => [m.id, m] as const))('%s: Bindigkeit und Oktettregel', (_, m) => {
    const sums = bondOrderSums(m);
    const pairs = lonePairs(m);
    m.atoms.forEach((a, i) => {
      // Radikale: das Einzelelektron besetzt eine Bindungsstelle, dem Atom fehlt ein Elektron zum Oktett (Cl·: 7)
      const radical = a.radical ?? 0;
      expect(sums[i]! + radical, `${m.id} ${a.el}${i}`).toBe(usualValence(a.el, a.charge ?? 0));
      const electrons = 2 * sums[i]! + 2 * pairs[i]! + radical;
      expect(electrons, `${m.id} ${a.el}${i}`).toBe((a.el === 'H' ? 2 : 8) - radical);
    });
  });

  it.each(MOLECULES.map((m) => [m.id, m] as const))('%s: keine Atome übereinander (Abstand ≥ 0,6 Bindungslängen)', (_, m) => {
    for (let i = 0; i < m.atoms.length; i++) {
      for (let j = i + 1; j < m.atoms.length; j++) {
        const d = Math.hypot(m.atoms[i]!.x - m.atoms[j]!.x, m.atoms[i]!.y - m.atoms[j]!.y);
        expect(d, `${m.id}: ${i}/${j}`).toBeGreaterThanOrEqual(0.6);
      }
    }
  });

  it('zählt freie Elektronenpaare richtig', () => {
    const lp = (id: string, i = 0) => lonePairs(moleculeById(id)!)[i];
    expect(lp('water')).toBe(2);
    expect(lp('ammonia')).toBe(1);
    expect(lp('oxonium')).toBe(1);
    expect(lp('ammonium')).toBe(0);
    expect(lp('hydroxide')).toBe(3);
    expect(lp('nitrogen')).toBe(1);
    expect(lp('hydrogen-chloride', 1)).toBe(3);
    expect(lp('methane')).toBe(0);
  });

  it('setzt Partialladungen nur an polaren Bindungen', () => {
    const water = moleculeById('water')!;
    expect(partialCharges(water)).toEqual([-1, 1, 1]);
    expect(partialCharges(moleculeById('methane')!).every((p) => p === 0)).toBe(true);
    expect(partialCharges(moleculeById('ethane')!).every((p) => p === 0)).toBe(true);
    // Ionen: nur Formalladung, kein δ
    expect(partialCharges(moleculeById('oxonium')!).every((p) => p === 0)).toBe(true);
    const hcl = moleculeById('hydrogen-chloride')!;
    expect(partialCharges(hcl)).toEqual([1, -1]);
  });

  it('zählt Formeln mit Klammern und Ladung', () => {
    expect(formulaCounts('(CH_3)_3CCl')).toEqual({ C: 4, H: 9, Cl: 1 });
    expect(formulaCounts('NH_4⁺')).toEqual({ N: 1, H: 4 });
    expect(formulaCounts('CH_3COOC_2H_5')).toEqual({ C: 4, H: 8, O: 2 });
  });
});

describe('Richtungen um ein Atom', () => {
  it('verteilt ohne Nachbarn gleichmäßig', () => {
    const d = freeDirections([], 4, 0);
    expect(d.map((a) => Math.round((a * 180) / Math.PI))).toEqual([0, 90, 180, 270]);
  });

  it('setzt bei einem Nachbarn drei Richtungen als 120°-Fächer', () => {
    const d = freeDirections([0], 3).map((a) => Math.round((a * 180) / Math.PI));
    expect(d).toEqual([120, 180, 240]);
  });

  it('füllt zuerst die größte Lücke', () => {
    const d = freeDirections([0, Math.PI / 2], 1);
    expect(Math.round((d[0]! * 180) / Math.PI)).toBe(225);
  });
});

describe('Energiediagramm', () => {
  const stages: EnergyStage[] = [
    { kind: 'state', energy: 0 },
    { kind: 'ts', energy: 95 },
    { kind: 'state', energy: 40 },
    { kind: 'ts', energy: 70 },
    { kind: 'state', energy: -55 },
  ];

  it('erkennt gültige und ungültige Abläufe', () => {
    expect(validProfile(stages)).toBe(true);
    expect(validProfile(stages.slice(0, 4))).toBe(false);
    expect(validProfile([{ kind: 'state', energy: 0 }, { kind: 'ts', energy: -5 }, { kind: 'state', energy: -10 }])).toBe(false);
  });

  it('geht genau durch die Stufen, Maximum = höchster Übergangszustand', () => {
    stages.forEach((s, i) => expect(profileEnergy(stages, stagePosition(stages, i))).toBeCloseTo(s.energy, 9));
    let max = -Infinity;
    let min = Infinity;
    for (let k = 0; k <= 2000; k++) {
      const e = profileEnergy(stages, k / 2000);
      max = Math.max(max, e);
      min = Math.min(min, e);
    }
    expect(max).toBeCloseTo(95, 6);
    expect(min).toBeCloseTo(-55, 6);
  });

  it('berechnet E_A und Δ_rH', () => {
    expect(diagramActivationEnergy(stages)).toBe(95);
    expect(reactionEnthalpy(stages)).toBe(-55);
  });
});

describe('Laborgeräte und Pfeile', () => {
  it('Bürette: 0 ml oben, Ablesung wächst nach unten, begrenzt auf das Fassungsvermögen', () => {
    const o = { top: 0, h: 300, capacity: 50 };
    expect(buretteY(o, 0)).toBeLessThan(buretteY(o, 25));
    expect(buretteY(o, 25)).toBeLessThan(buretteY(o, 50));
    expect(buretteY(o, 60)).toBe(buretteY(o, 50));
    expect(buretteY(o, -1)).toBe(buretteY(o, 0));
  });

  it('Gefäßprofil: halbe Breite linear zwischen den Punkten', () => {
    const p = [[20, 0], [20, 10], [5, 40], [5, 60]] as const;
    expect(profileHalfWidth(p, 5)).toBe(20);
    expect(profileHalfWidth(p, 25)).toBeCloseTo(12.5);
    expect(profileHalfWidth(p, 100)).toBe(5);
  });

  it('Elektronenpfeil beginnt und endet an den angegebenen Punkten', () => {
    const a = { x: 0, y: 0 };
    const b = { x: 100, y: 0 };
    expect(electronArrowPoint(a, b, 0)).toEqual(a);
    expect(electronArrowPoint(a, b, 1)).toEqual(b);
    // positive Krümmung: nach oben (y kleiner)
    expect(electronArrowPoint(a, b, 0.5, 0.4).y).toBeLessThan(0);
  });

  it('GHS: neun Piktogramme mit Namen in beiden Sprachen', () => {
    expect(GHS_CODES).toHaveLength(9);
    for (const c of GHS_CODES) {
      for (const field of ['symbol', 'hazard', 'short'] as const) {
        expect(GHS_INFO[c][field].de.length, c).toBeGreaterThan(0);
        expect(GHS_INFO[c][field].en.length, c).toBeGreaterThan(0);
      }
    }
  });
});

describe('Teilchenbewegung', () => {
  const species: ParticleSpecies[] = [
    { symbol: 'N', count: 60, radius: 6, mass: 28 },
    { symbol: 'O', count: 20, radius: 6, mass: 32 },
  ];
  const make = (seed: number, temperature = 300) => new ParticleBox({ width: 400, height: 300, species, temperature, seed });

  it('ist mit gleichem Startwert reproduzierbar', () => {
    const a = make(42);
    const b = make(42);
    for (let k = 0; k < 120; k++) {
      a.step(1 / 60);
      b.step(1 / 60);
    }
    expect(a.particles).toEqual(b.particles);
    expect(make(43).particles).not.toEqual(make(42).particles);
  });

  it('erhält die Energie bei Stößen und hält alle Teilchen im Kasten', () => {
    const box = make(7);
    const e0 = box.kineticEnergy();
    for (let k = 0; k < 300; k++) box.step(1 / 60);
    expect(box.collisionCount).toBeGreaterThan(0);
    expect(box.kineticEnergy() / e0).toBeCloseTo(1, 9);
    for (const p of box.particles) {
      expect(p.x).toBeGreaterThanOrEqual(p.r - 1e-9);
      expect(p.x).toBeLessThanOrEqual(400 - p.r + 1e-9);
      expect(p.y).toBeGreaterThanOrEqual(p.r - 1e-9);
      expect(p.y).toBeLessThanOrEqual(300 - p.r + 1e-9);
    }
  });

  it('startet etwa bei der gewünschten Temperatur', () => {
    const box = make(3, 400);
    expect(box.temperature()).toBeGreaterThan(400 * 0.75);
    expect(box.temperature()).toBeLessThan(400 * 1.25);
  });

  it('wird mit der Temperatur schneller: v ∝ √T', () => {
    const box = make(11);
    const v0 = box.meanSpeed();
    box.setTemperature(box.temperature() * 4);
    expect(box.meanSpeed() / v0).toBeCloseTo(2, 9);
    box.setTemperature(500);
    expect(box.temperature()).toBeCloseTo(500, 6);
  });

  it('leichte Teilchen sind im Mittel schneller als schwere', () => {
    const box = new ParticleBox({
      width: 600,
      height: 600,
      temperature: 300,
      seed: 5,
      species: [
        { symbol: 'H', count: 150, radius: 3, mass: 2 },
        { symbol: 'Cl', count: 150, radius: 3, mass: 71 },
      ],
    });
    expect(box.meanSpeed(0)).toBeGreaterThan(3 * box.meanSpeed(1));
  });
});

describe('Periodensystem-Farben', () => {
  it('jede Kategorie hat eine Farbe, CSS-Variablen in allen drei Blöcken', async () => {
    const { ELEMENT_COLOR_KEYS, ELEMENT_COLORS_FALLBACK, flameColor, glowColor, readElementColors } = await import('../src/sim-core/chem');
    const { ELEMENTS } = await import('../src/sim-core/chem');
    const pal = readElementColors();
    for (const e of ELEMENTS) expect(pal[e.category]).toMatch(/^#[0-9a-f]{6}$/);
    expect(flameColor(pal, 'Na')).toBe(ELEMENT_COLORS_FALLBACK['flame-na']);
    expect(flameColor(pal, 'Fe')).toBeNull();
    expect(glowColor(pal, 'Ne')).not.toBeNull();
    const fs = await import('node:fs');
    const css = fs.readFileSync('src/styles/global.css', 'utf8');
    for (const k of ELEMENT_COLOR_KEYS) expect(css.split(`--el-${k}:`).length - 1, k).toBe(3);
  });
});
