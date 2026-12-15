import { describe, expect, it } from 'vitest';
import { checkBalance, parseEquation } from '../src/sim-core/chem';
import type { View } from '../src/simulations/chemie/leuchtmittel/common';
import { thermalFacts, type SpektrumState } from '../src/simulations/chemie/leuchtmittel/scene-spektrum';
import { checkTask, makeTask } from '../src/simulations/chemie/leuchtmittel/tasks';
import {
  HALOGEN_EQ,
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
    expect(w).toEqual([60, 52, 14, 8]);
    expect(LAMPS.leuchtstoff.mercury).toBe(true);
    expect(LAMPS.led.mercury).toBe(false);
  });
  it('Anteil Licht: Glühlampe wenige Prozent, LED deutlich mehr', () => {
    // Steckbrief: etwa 9 %, 10 %, 16 %, 24 %
    expect(lightShare('gluehlampe')).toBeCloseTo(0.092, 2);
    expect(lightShare('halogen')).toBeCloseTo(0.096, 2);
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

describe('Leuchtmittel – Halogen-Kreisprozess und Modellgrenzen', () => {
  it('die angezeigte Gleichung ist ausgeglichen (W + 2 Br₂ → WBr₄)', () => {
    const eq = parseEquation(HALOGEN_EQ);
    expect(checkBalance(eq).balanced).toBe(true);
    expect(HALOGEN_EQ).toBe('W + 2 Br2 -> WBr4');
  });
  it('Halogenlampe: 52 W, 15,5 lm/W, Licht etwa 10 %', () => {
    expect(LAMPS.halogen.watt).toBe(52);
    expect(efficacy('halogen')).toBeCloseTo(15.5, 1);
    expect(powerRatio('halogen')).toBeCloseTo(60 / 52, 5);
  });
  it('Lichtanteil der Lampe liegt unter dem sichtbaren Anteil des Strahlers bei 3000 K', () => {
    expect(lightShare('halogen')).toBeLessThan(visibleFraction(3000));
    // Glühlampe: Lampenwert 9 % liegt über den 8,4 % des idealen Strahlers (Modellgrenze)
    expect(lightShare('gluehlampe')).toBeGreaterThan(visibleFraction(2700));
  });
  it('Lichtausbeute der sichtbaren Strahlung: Leuchtstoff 364, LED 418 lm/W', () => {
    expect(visibleEfficacy('leuchtstoff')).toBeCloseTo(364, -1);
    expect(visibleEfficacy('ledweiss')).toBeCloseTo(418, -1);
  });
});

describe('Leuchtmittel – Aufgabenmodus verrät nichts', () => {
  const view = { lang: 'de', fmt: { num: (x: number, d = 0) => x.toFixed(d).replace('.', ',') } } as unknown as View;
  const state = (hideKey: boolean): SpektrumState => ({ id: 'gluehlampe', kelvin: 2700, ask: false, guess: 'offen', shown: true, simple: false, warn: false, sel: null, hideKey, geo: { current: null } });
  it('Text der Spektren-Karte nennt das Maximum nur ohne Aufgabenmodus', () => {
    expect(thermalFacts(view, state(false))).toContain('1073');
    const hidden = thermalFacts(view, state(true));
    expect(hidden).not.toContain('1073');
    expect(hidden).not.toMatch(/\d{3}/);
  });
  it('Text der Spektren-Karte weist auf die gestauchte Achse hin', () => {
    expect(thermalFacts(view, state(false))).toContain('gestaucht');
  });
});

describe('Leuchtmittel – Übungsaufgabe Lichtausbeute', () => {
  it('Aufgabe 10 nutzt nur realistische Lampen (höchstens 120 lm/W)', () => {
    for (let k = 0; k < 40; k++) {
      const t = makeTask(10 + 12 * k);
      const lm = Number(t.question.de.match(/gibt (\d+) lm/)![1]);
      const w = Number(t.question.de.match(/nimmt (\d+) W/)![1]);
      expect(lm / w, `${lm} lm / ${w} W`).toBeLessThanOrEqual(120);
      expect(t.answer).toBeCloseTo(lm / w, 6);
    }
  });
  it('Antwort „1073 nm“ mit Einheit wird für 2700 K akzeptiert', () => {
    const t = Array.from({ length: 30 }, (_, i) => makeTask(7 + 12 * i)).find((x) => x.question.de.includes('2700 K'));
    expect(t).toBeDefined();
    expect(checkTask(t!, '1073 nm')).toBe('ok');
    expect(checkTask(t!, '1073,3')).toBe('ok');
    expect(checkTask(t!, '1073.3')).toBe('ok');
  });
});
