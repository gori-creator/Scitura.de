import { describe, expect, it } from 'vitest';
import {
  LAMPS,
  LAMP_IDS,
  LUMEN,
  co2PerYear,
  colorName,
  efficacy,
  energyPerYear,
  eyeSensitivity,
  filamentKelvin,
  glowStage,
  ledWavelength,
  lightShare,
  mostEfficient,
  phosphorLoss,
  photonEnergy,
  planck,
  powerRatio,
  spectrum,
  thermalEfficacy,
  visibleEfficacy,
  visibleFraction,
  wienPeak,
} from '../src/simulations/chemie/leuchtmittel/model';

describe('Leuchtmittel – Lampenvergleich', () => {
  it('Lichtausbeute aus 806 lm', () => {
    expect(LUMEN).toBe(806);
    expect(efficacy('gluehlampe')).toBeCloseTo(13.43, 2);
    expect(efficacy('led')).toBeCloseTo(100.75, 2);
    expect(powerRatio('led')).toBeCloseTo(7.5, 5);
  });
  it('Energie und CO₂ im Jahr (3 h/Tag, 380 g/kWh)', () => {
    expect(energyPerYear('gluehlampe', 3)).toBeCloseTo(65.7, 5);
    expect(co2PerYear('gluehlampe', 3, 380)).toBeCloseTo(24.97, 2);
    expect(co2PerYear('led', 3, 380)).toBeCloseTo(3.33, 2);
  });
  it('LED ist am sparsamsten, Leistung fällt in der Reihenfolge', () => {
    expect(mostEfficient()).toBe('led');
    const w = LAMP_IDS.map((id) => LAMPS[id].watt);
    expect(w).toEqual([60, 42, 14, 8]);
    expect(LAMPS.leuchtstoff.mercury).toBe(true);
    expect(LAMPS.led.mercury).toBe(false);
  });
  it('Anteil Licht: Glühlampe wenige Prozent, LED deutlich mehr', () => {
    // Steckbrief: etwa 9 %, 12 %, 16 %, 24 %
    expect(lightShare('gluehlampe')).toBeCloseTo(0.092, 2);
    expect(lightShare('halogen')).toBeCloseTo(0.119, 2);
    expect(lightShare('leuchtstoff')).toBeCloseTo(0.158, 2);
    expect(lightShare('led')).toBeCloseTo(0.241, 2);
  });
});

describe('Leuchtmittel – Strahlung', () => {
  it('Wien', () => {
    expect(wienPeak(2700)).toBeCloseTo(1073, 0);
    expect(wienPeak(5800)).toBeCloseTo(500, 0);
  });
  it('Planck hat sein Maximum bei Wien', () => {
    const t = 2700;
    const p = wienPeak(t);
    expect(planck(p, t)).toBeGreaterThan(planck(p - 50, t));
    expect(planck(p, t)).toBeGreaterThan(planck(p + 50, t));
  });
  it('sichtbarer Anteil eines Temperaturstrahlers', () => {
    expect(visibleFraction(2700)).toBeCloseTo(0.084, 3);
    expect(visibleFraction(3000)).toBeCloseTo(0.127, 3);
    expect(visibleFraction(5800)).toBeCloseTo(0.467, 3);
  });
  it('Lichtausbeute der Strahlung eines 2700-K-Strahlers ≈ 12,3 lm/W', () => {
    expect(thermalEfficacy(2700)).toBeCloseTo(12.3, 1);
  });
  it('Augenempfindlichkeit: Maximum bei 555–560 nm, Ränder klein', () => {
    expect(eyeSensitivity(559)).toBeCloseTo(1.019, 3);
    expect(eyeSensitivity(555)).toBeGreaterThan(0.99);
    expect(eyeSensitivity(400)).toBeLessThan(0.01);
    expect(eyeSensitivity(700)).toBeLessThan(0.01);
  });
  it('Spektren sind positiv, LED-Spitzen an der richtigen Stelle', () => {
    expect(spectrum('ledrot', 629)).toBeCloseTo(1, 5);
    expect(spectrum('ledblau', 456)).toBeCloseTo(1, 5);
    expect(spectrum('ledweiss', 450)).toBeGreaterThan(spectrum('ledweiss', 500));
    expect(spectrum('leuchtstoff', 611)).toBeGreaterThan(spectrum('leuchtstoff', 500));
    expect(spectrum('gluehlampe', 700)).toBeGreaterThan(spectrum('gluehlampe', 450));
    expect(visibleEfficacy('ledweiss')).toBeGreaterThan(250);
    expect(visibleEfficacy('ledweiss')).toBeLessThan(450);
  });
});

describe('Leuchtmittel – Photonen und LED', () => {
  it('Photonenenergie', () => {
    expect(photonEnergy(500)).toBeCloseTo(2.48, 2);
    expect(photonEnergy(254)).toBeCloseTo(4.88, 2);
  });
  it('LED-Farbe aus der Bandlücke', () => {
    expect(ledWavelength(1.97)).toBeCloseTo(629, 0);
    expect(colorName(ledWavelength(1.97)).de).toBe('rot');
    expect(colorName(ledWavelength(2.36)).de).toBe('grün');
    expect(colorName(ledWavelength(2.72)).de).toBe('blau');
    expect(colorName(300).de).toBe('ultraviolett');
    expect(colorName(900).de).toBe('infrarot');
  });
  it('Leuchtstoff: Energieverlust UV → rot', () => {
    expect(phosphorLoss(254, 611)).toBeCloseTo(4.881 - 2.029, 2);
  });
  it('Glühdraht: Temperatur und Glühfarbe', () => {
    expect(filamentKelvin(0)).toBe(300);
    expect(filamentKelvin(1)).toBe(3000);
    expect(glowStage(filamentKelvin(0))).toBe('dark');
    expect(glowStage(filamentKelvin(1))).toBe('white');
    expect(filamentKelvin(0.5)).toBeGreaterThan(filamentKelvin(0.4));
  });
});
