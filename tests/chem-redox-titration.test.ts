import { describe, expect, it } from 'vitest';
import {
  nernstSlope,
  redoxEquivalencePotential,
  redoxEquivalenceVolume,
  redoxIndicatorOxFraction,
  redoxTitrationCurve,
  redoxTitrationPotential,
  redoxTitrationState,
  redoxVolumeAtPotential,
  type RedoxPair,
  type RedoxTitrationSetup,
} from '../src/sim-core/chem';

const fe: RedoxPair = { E0: 0.77, z: 1, r: 1, h: 0 };
const mno4: RedoxPair = { E0: 1.51, z: 5, r: 1, h: 8 };
const ce: RedoxPair = { E0: 1.44, z: 1, r: 1, h: 0 };
const cr: RedoxPair = { E0: 1.33, z: 6, r: 2, h: 14 };
const setup = (titrant: RedoxPair, cTitrant: number, pH = 0): RedoxTitrationSetup => ({ analyte: fe, titrant, cAnalyte: 0.1, vAnalyte: 20, cTitrant, pH });
const close = (a: number, b: number, tol: number) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThanOrEqual(tol);
const s = nernstSlope();

describe('Äquivalenzvolumen', () => {
  it('folgt aus der Elektronenbilanz', () => {
    // 2 mmol Fe²⁺ geben 2 mmol e⁻ ab; MnO₄⁻ nimmt 5 e⁻ auf: 0,4 mmol, bei 0,02 mol/L also 20 mL
    expect(redoxEquivalenceVolume(setup(mno4, 0.02))).toBeCloseTo(20, 10);
    expect(redoxEquivalenceVolume(setup(ce, 0.1))).toBeCloseTo(20, 10);
    // Dichromat nimmt 6 e⁻ auf
    expect(redoxEquivalenceVolume(setup(cr, 1 / 60))).toBeCloseTo(20, 10);
    // Iod als Probe (r = 2): 1 mmol I⁻ … hier als Red gezählt
    const iod: RedoxTitrationSetup = { analyte: { E0: 0.54, z: 2, r: 2, h: 0 }, titrant: ce, cAnalyte: 0.1, vAnalyte: 10, cTitrant: 0.1 };
    expect(redoxEquivalenceVolume(iod)).toBeCloseTo(10, 10);
  });
});

describe('Potenzial im Verlauf', () => {
  it('Halbäquivalenzpunkt: E = E°(Fe³⁺/Fe²⁺)', () => {
    for (const [t, c] of [
      [mno4, 0.02],
      [ce, 0.1],
      [cr, 1 / 60],
    ] as const)
      close(redoxTitrationPotential(setup(t, c), 10), 0.77, 0.002);
  });

  it('Pufferbereich nach Nernst: 90 % titriert → E° + s · lg 9', () => {
    close(redoxTitrationPotential(setup(ce, 0.1), 18), 0.77 + s * Math.log10(9), 0.001);
    close(redoxTitrationPotential(setup(ce, 0.1), 2), 0.77 + s * Math.log10(1 / 9), 0.001);
  });

  it('Äquivalenzpunkt nach der Schulformel (r = 1)', () => {
    close(redoxTitrationPotential(setup(ce, 0.1), 20), (0.77 + 1.44) / 2, 0.002);
    close(redoxTitrationPotential(setup(mno4, 0.02), 20), (0.77 + 5 * 1.51) / 6, 0.002);
    close(redoxEquivalencePotential(setup(mno4, 0.02)), 1.3867, 0.0005);
    close(redoxEquivalencePotential(setup(ce, 0.1)), 1.105, 0.0005);
  });

  it('pH verschiebt den Äquivalenzpunkt bei Permanganat um 8s/6 je pH-Stufe', () => {
    const e0 = redoxTitrationPotential(setup(mno4, 0.02, 0), 20);
    const e1 = redoxTitrationPotential(setup(mno4, 0.02, 1), 20);
    close(e0 - e1, (8 * s) / 6, 0.002);
    close(redoxEquivalencePotential(setup(mno4, 0.02, 1)), e1, 0.002);
    // Cer hängt nicht vom pH ab
    close(redoxTitrationPotential(setup(ce, 0.1, 1), 20), redoxTitrationPotential(setup(ce, 0.1, 0), 20), 1e-6);
  });

  it('doppeltes Äquivalenzvolumen: E = E° der Maßlösung (r = 1)', () => {
    close(redoxTitrationPotential(setup(ce, 0.1), 40), 1.44, 0.002);
    close(redoxTitrationPotential(setup(mno4, 0.02), 40), 1.51, 0.002);
  });

  it('Dichromat: Äquivalenzpunkt mit Konzentrationsglied etwas über der Näherung', () => {
    const e = redoxTitrationPotential(setup(cr, 1 / 60), 20);
    expect(e).toBeGreaterThan(redoxEquivalencePotential(setup(cr, 1 / 60)));
    close(e, 1.2625, 0.003);
  });

  it('Kurve steigt monoton, Sprung am Äquivalenzpunkt', () => {
    for (const [t, c] of [
      [mno4, 0.02],
      [ce, 0.1],
      [cr, 1 / 60],
    ] as const) {
      const curve = redoxTitrationCurve(setup(t, c), 40, 200);
      expect(curve).toHaveLength(201);
      for (let i = 1; i < curve.length; i++) expect(curve[i]!.E).toBeGreaterThanOrEqual(curve[i - 1]!.E - 1e-9);
      const jump = redoxTitrationPotential(setup(t, c), 20.2) - redoxTitrationPotential(setup(t, c), 19.8);
      expect(jump).toBeGreaterThan(0.3);
    }
  });

  it('Startwert aus der Spur Fe³⁺ (0,1 %)', () => {
    close(redoxTitrationPotential(setup(ce, 0.1), 0), 0.77 + s * Math.log10(0.001), 0.002);
    const more = { ...setup(ce, 0.1), preOxidized: 0.01 };
    close(redoxTitrationPotential(more, 0), 0.77 + s * Math.log10(0.01), 0.002);
    // Die Spur ändert das Äquivalenzvolumen nicht
    close(redoxTitrationPotential(more, 20), 1.105, 0.01);
  });
});

describe('Stoffmengen', () => {
  it('Teilchen am Halbäquivalenzpunkt und nach dem Äquivalenzpunkt', () => {
    const half = redoxTitrationState(setup(mno4, 0.02), 10);
    // Volumen 30 mL: je 1 mmol Fe²⁺ und Fe³⁺, 0,2 mmol Mn²⁺
    close(half.analyteRed, 1 / 30, 1e-4);
    close(half.analyteOx, 1 / 30, 1e-4);
    close(half.titrantRed, 0.2 / 30, 1e-6);
    expect(half.titrantOx).toBeLessThan(1e-12);
    expect(half.degree).toBeCloseTo(0.5, 10);
    const after = redoxTitrationState(setup(mno4, 0.02), 25);
    // 0,1 mmol MnO₄⁻ Überschuss in 45 mL
    close(after.titrantOx, 0.1 / 45, 1e-6);
    close(after.titrantRed, 0.4 / 45, 1e-6);
    expect(after.analyteRed).toBeLessThan(1e-9);
  });

  it('Dichromat: zwei Cr³⁺ je Dichromat', () => {
    const st = redoxTitrationState(setup(cr, 1 / 60), 10);
    close(st.titrantRed, ((2 * 10) / 60 / 30) * 1, 1e-6);
  });
});

describe('Indikatoren', () => {
  it('Umschlag symmetrisch um E°', () => {
    expect(redoxIndicatorOxFraction(1.06, 1.06, 1)).toBeCloseTo(0.5, 10);
    close(redoxIndicatorOxFraction(1.06 + s, 1.06, 1), 10 / 11, 1e-6);
    close(redoxIndicatorOxFraction(0.85 - s / 2, 0.85, 2), 1 / 11, 1e-6);
  });

  it('Ferroin bei Cer: Umschlag am Äquivalenzpunkt; Diphenylaminsulfonat bei Dichromat zu früh', () => {
    close(redoxVolumeAtPotential(setup(ce, 0.1), 1.06, 40)!, 20, 0.02);
    const early = redoxVolumeAtPotential(setup(cr, 1 / 60), 0.85, 40)!;
    expect(early).toBeLessThan(19.3);
    expect(early).toBeGreaterThan(18.9);
    // Phosphorsäure senkt das Formalpotenzial von Fe³⁺/Fe²⁺: Umschlag rückt an den Äquivalenzpunkt
    const phos = { ...setup(cr, 1 / 60), analyte: { ...fe, E0: 0.44 } };
    close(redoxVolumeAtPotential(phos, 0.85, 40)!, 20, 0.02);
    expect(redoxVolumeAtPotential(setup(ce, 0.1), 2, 40)).toBeNull();
    expect(redoxVolumeAtPotential(setup(ce, 0.1), 0.1, 40)).toBe(0);
  });
});
