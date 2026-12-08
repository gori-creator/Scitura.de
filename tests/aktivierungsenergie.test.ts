/**
 * Tests der Simulation „Stoßtheorie und Aktivierungsenergie“: Zündversuche
 * (Eisen/Schwefel, Kupfersulfat-Hydrat, Knallgas), Energiediagramm, Stoßtheorie
 * (Energie und Ausrichtung, Geschwindigkeiten), Energieverteilung, Arrhenius-
 * Auswertung der Messreihen, Aufgaben, Texte und Lernmaterial. Prüfwerte von Hand
 * gerechnet (Steckbrief docs/chemie/steckbriefe/aktivierungsenergie.md).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { checkBalance, parseEquation, profileEnergy, validProfile } from '../src/sim-core/chem';
import {
  aboveEa,
  adiabaticRise,
  arrheniusPoints,
  COLLISION,
  collisionFractionAbove,
  collisionProfile,
  COLLISIONS,
  collisionVerdict,
  climbFraction,
  DATA,
  dataset,
  DATASETS,
  eaForFactor,
  eaFromSlope,
  eaTwoPoint,
  effectiveCollision,
  energyQuantile,
  FLAME_T,
  heaterOn,
  heatingLimit,
  igniteAt,
  igniteRun,
  igniteState,
  IGNITE_T,
  K0,
  linearFit,
  mbDensity,
  meanEnergy,
  meanRelativeSpeed,
  MIXTURE,
  MIXTURES,
  MODEL_A,
  mostProbableEnergy,
  ORIENTATIONS,
  particleEnergies,
  peakTemperature,
  perPower,
  randomCollision,
  reducedMass,
  relativeSpeed,
  reverseEa,
  rgtFactor,
  rng,
  tailZoom,
  temperatureForK,
  timeToConversion,
} from '../src/simulations/chemie/aktivierungsenergie/model';
import { ballPosition, climbCoord } from '../src/simulations/chemie/aktivierungsenergie/scene-energy';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/chemie/aktivierungsenergie/tasks';
import { STRINGS } from '../src/simulations/chemie/aktivierungsenergie/strings';

const R = 8.314462618;

/** Integral über f(E) mit der Trapezregel */
function integrate(f: (e: number) => number, a: number, b: number, n = 20000): number {
  const h = (b - a) / n;
  let s = (f(a) + f(b)) / 2;
  for (let i = 1; i < n; i++) s += f(a + i * h);
  return s * h;
}

describe('Gleichungen', () => {
  it('alle Gleichungen sind ausgeglichen', () => {
    const eqs = [
      ...MIXTURES.map((id) => MIXTURE[id].equation),
      ...COLLISIONS.map((id) => COLLISION[id].equation),
      DATA.n2o5.equation,
      DATA.hi.equation,
    ];
    for (const eq of eqs) expect(checkBalance(parseEquation(eq)).balanced, eq).toBe(true);
  });

  it('Reaktionsenthalpien aus der Tabelle (Prüfwerte)', () => {
    expect(COLLISION.no2co.dH).toBeCloseTo(-224.9, 1);
    expect(COLLISION.o3no.dH).toBeCloseTo(-200.8, 1);
    expect(COLLISION.h2i2.dH).toBeCloseTo(-9.4, 1);
    expect(MIXTURE.knallgas.dH).toBeCloseTo(-483.6, 1);
    // je mol Wasser: +299,3 / 5 = +59,9 kJ/mol
    expect(MIXTURE.cuso4.dH).toBeCloseTo(59.86, 1);
    expect(MIXTURE.cuso4.dHSource).toBe('table');
    expect(MIXTURE.cuso4.basis).toBeDefined();
    // E_A liegt über den Produkten, sonst wäre das Energiediagramm unmöglich
    for (const id of MIXTURES) expect(MIXTURE[id].ea, id).toBeGreaterThan(Math.max(0, MIXTURE[id].dH));
    // FeS fehlt in der Tabelle: Literaturwert, gerundet
    expect(MIXTURE.fes.dHSource).toBe('lit');
    expect(MIXTURE.fes.dH).toBe(-100);
  });

  it('exotherm/endotherm passt zum Vorzeichen', () => {
    expect(MIXTURE.fes.dH).toBeLessThan(0);
    expect(MIXTURE.knallgas.dH).toBeLessThan(0);
    expect(MIXTURE.cuso4.dH).toBeGreaterThan(0);
  });
});

describe('Energiediagramm', () => {
  it('Profil ist gültig und hat Gipfel E_A und Endwert Δ_rH', () => {
    for (const [ea, dH] of [
      [134, -224.9],
      [12, -200.8],
      [165, -9.4],
      [MIXTURE.cuso4.ea, MIXTURE.cuso4.dH],
      [MIXTURE.fes.ea, MIXTURE.fes.dH],
      [MIXTURE.knallgas.ea, MIXTURE.knallgas.dH],
    ]) {
      const p = collisionProfile(ea!, dH!);
      expect(validProfile(p)).toBe(true);
      expect(profileEnergy(p, 0)).toBeCloseTo(0, 6);
      expect(profileEnergy(p, 0.5)).toBeCloseTo(ea!, 6);
      expect(profileEnergy(p, 1)).toBeCloseTo(dH!, 6);
      // nirgends höher als der Gipfel
      for (let s = 0; s <= 1; s += 0.01) expect(profileEnergy(p, s)).toBeLessThanOrEqual(ea! + 1e-9);
    }
  });

  it('E_A der Rückreaktion = E_A − Δ_rH (Prüfwert 358,9)', () => {
    expect(reverseEa(134, -224.9)).toBeCloseTo(358.9, 6);
    // endotherm: Rückreaktion braucht weniger als die Hinreaktion, aber mehr als 0
    const back = reverseEa(MIXTURE.cuso4.ea, MIXTURE.cuso4.dH);
    expect(back).toBeGreaterThan(0);
    expect(back).toBeLessThan(MIXTURE.cuso4.ea);
  });

  it('Kugel erreicht auf der Kurve genau den Anteil der Höhe', () => {
    const p = collisionProfile(100, -50);
    for (const c of [0.1, 0.25, 0.5, 0.75, 0.9]) {
      const s = 0.5 * climbCoord(c);
      expect(profileEnergy(p, s) / 100, String(c)).toBeCloseTo(c, 3);
    }
    expect(climbCoord(1)).toBeCloseTo(1, 9);
  });

  it('Kugel: wirksam über den Gipfel, sonst zurück', () => {
    expect(ballPosition(0.5, 1, true)).toBeCloseTo(0.5, 9);
    expect(ballPosition(1, 1, true)).toBeCloseTo(1, 9);
    expect(ballPosition(1, 0.6, false)).toBeCloseTo(0, 9);
    expect(ballPosition(0.5, 0.6, false)).toBeLessThan(0.5);
    expect(climbFraction(67, 134)).toBeCloseTo(0.5, 9);
    expect(climbFraction(500, 134)).toBe(1);
  });
});

describe('Zünden', () => {
  it('Eisen und Schwefel: zündet und glüht ohne Brenner weiter (Prüfwerte)', () => {
    const run = igniteRun({ mix: 'fes', heat: 'kurz', toff: 20 });
    const t = timeToConversion(run, 0.5)!;
    expect(t).toBeGreaterThan(14);
    expect(t).toBeLessThanOrEqual(20);
    const peak = peakTemperature(run) - K0;
    expect(peak).toBeGreaterThan(1100);
    expect(peak).toBeLessThan(1400);
    expect(run[run.length - 1]!.x).toBeCloseTo(1, 6);
    expect(igniteState(run[run.length - 1]!, MIXTURE.fes)).toBe('done');
  });

  it('Eisen und Schwefel: zu kurz erhitzt → keine Zündung', () => {
    const run = igniteRun({ mix: 'fes', heat: 'kurz', toff: 10 });
    expect(timeToConversion(run, 0.5)).toBeNull();
    expect(run[run.length - 1]!.x).toBeLessThan(0.01);
    expect(peakTemperature(run) - K0).toBeLessThan(250);
  });

  it('Kupfersulfat-Hydrat: endotherm, hört ohne Brenner auf', () => {
    const short = igniteRun({ mix: 'cuso4', heat: 'kurz', toff: 20 });
    const last = short[short.length - 1]!;
    expect(last.x).toBeGreaterThan(0.1);
    expect(last.x).toBeLessThan(0.3);
    expect(igniteState(last, MIXTURE.cuso4)).toBe('stopped');
    const long = igniteRun({ mix: 'cuso4', heat: 'dauer', toff: 20 });
    expect(long[long.length - 1]!.x).toBeGreaterThan(0.85);
    // ohne Wärmezufuhr sinkt die Temperatur nach dem Wegnehmen
    const after = short.filter((p) => p.t > 25);
    for (let i = 1; i < after.length; i++) expect(after[i]!.T).toBeLessThanOrEqual(after[i - 1]!.T + 1e-9);
  });

  it('Knallgas: knallt kurz nach dem Zünden, Spitze etwa 3100 °C', () => {
    const run = igniteRun({ mix: 'knallgas', heat: 'kurz', toff: 20 });
    const t = timeToConversion(run, 0.9)!;
    expect(t).toBeGreaterThanOrEqual(3);
    expect(t).toBeLessThan(3.5);
    const peak = peakTemperature(run) - K0;
    expect(peak).toBeGreaterThan(2900);
    expect(peak).toBeLessThan(3300);
    // höchstens Flammentemperatur plus adiabatische Erwärmung
    expect(peakTemperature(run)).toBeLessThanOrEqual(FLAME_T + adiabaticRise(MIXTURE.knallgas) + 1);
  });

  it('Energie bleibt erhalten: kein Gemisch wird heißer als Heizen plus Reaktionswärme', () => {
    for (const mix of MIXTURES) {
      const run = igniteRun({ mix, heat: 'dauer', toff: 20 });
      const m = MIXTURE[mix];
      const start = m.ignition === 'flame' ? FLAME_T : heatingLimit(m);
      const limit = start + Math.max(0, adiabaticRise(m));
      expect(peakTemperature(run), mix).toBeLessThanOrEqual(limit + 1);
      for (const p of run) {
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.x).toBeLessThanOrEqual(1 + 1e-12);
      }
    }
  });

  it('Umsatz steigt nie, Proben alle 0,1 s bis zum Ende', () => {
    const run = igniteRun({ mix: 'fes', heat: 'kurz', toff: 20 });
    expect(run[0]!.t).toBe(0);
    expect(run[run.length - 1]!.t).toBeCloseTo(IGNITE_T, 6);
    for (let i = 1; i < run.length; i++) {
      expect(run[i]!.x).toBeGreaterThanOrEqual(run[i - 1]!.x - 1e-12);
      expect(run[i]!.t - run[i - 1]!.t).toBeCloseTo(0.1, 6);
    }
    expect(igniteAt(run, 12.34).t).toBeCloseTo(12.3, 6);
    expect(igniteAt(run, 1000).t).toBeCloseTo(IGNITE_T, 6);
  });

  it('Wärmequelle: Brenner bis toff, Flamme nur kurz an der Öffnung', () => {
    expect(heaterOn({ mix: 'fes', heat: 'kurz', toff: 20 }, 19.9)).toBe(true);
    expect(heaterOn({ mix: 'fes', heat: 'kurz', toff: 20 }, 20.1)).toBe(false);
    expect(heaterOn({ mix: 'fes', heat: 'dauer', toff: 20 }, 80)).toBe(true);
    expect(heaterOn({ mix: 'knallgas', heat: 'dauer', toff: 20 }, 1)).toBe(false);
    expect(heaterOn({ mix: 'knallgas', heat: 'dauer', toff: 20 }, 3.5)).toBe(true);
    expect(heaterOn({ mix: 'knallgas', heat: 'dauer', toff: 20 }, 10)).toBe(false);
  });
});

describe('Stoßtheorie', () => {
  it('wirksam nur mit genug Energie und passender Ausrichtung', () => {
    const rx = COLLISION.no2co;
    expect(effectiveCollision(rx, 150, 'gut')).toBe(true);
    expect(effectiveCollision(rx, 134, 'gut')).toBe(true);
    expect(effectiveCollision(rx, 130, 'gut')).toBe(false);
    expect(collisionVerdict(rx, 150, 'gut')).toBe('ok');
    expect(collisionVerdict(rx, 100, 'gut')).toBe('energy');
    expect(collisionVerdict(rx, 150, 'seite')).toBe('orientation');
    expect(collisionVerdict(rx, 100, 'ende')).toBe('both');
    for (const o of ORIENTATIONS) expect(effectiveCollision(rx, 300, o)).toBe(o === 'gut');
  });

  it('reduzierte Masse und Geschwindigkeiten (Prüfwerte NO₂ + CO)', () => {
    const rx = COLLISION.no2co;
    // μ = 46,01 · 28,01 / 74,02 g/mol = 17,41 g/mol
    expect(reducedMass(rx) * 1000).toBeCloseTo(17.41, 2);
    // v = √(2E/μ) = √(2 · 134000 / 0,01741) = 3923 m/s
    expect(relativeSpeed(rx, 134)).toBeCloseTo(3923, -1);
    // mittlere Relativgeschwindigkeit √(8RT/(πμ)) bei 25 °C: 602 m/s
    expect(meanRelativeSpeed(rx, 298.15)).toBeCloseTo(602, -1);
    expect(relativeSpeed(rx, 4 * 134) / relativeSpeed(rx, 134)).toBeCloseTo(2, 9);
  });

  it('Zufallsstöße: Anteil mit E ≥ E_A ≈ e^(−E_A/RT), Ausrichtung zu einem Drittel passend', () => {
    const rand = rng(7);
    const T = 1000;
    const ea = 20;
    let high = 0;
    let fit = 0;
    const n = 20000;
    for (let i = 0; i < n; i++) {
      const c = randomCollision(T, rand);
      if (c.e >= ea) high++;
      if (c.o === 'gut') fit++;
    }
    expect(high / n).toBeCloseTo(collisionFractionAbove(ea, T), 1);
    expect(fit / n).toBeCloseTo(1 / 3, 1);
    expect(collisionFractionAbove(ea, T)).toBeCloseTo(Math.exp((-ea * 1000) / (R * T)), 9);
  });

  it('Zufallszahlen sind reproduzierbar und liegen in [0, 1)', () => {
    const a = rng(3);
    const b = rng(3);
    for (let i = 0; i < 100; i++) {
      const x = a();
      expect(x).toBe(b());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});

describe('Energieverteilung', () => {
  it('Dichte ist normiert, Maximum bei RT/2, Mittelwert 3/2 RT', () => {
    for (const T of [250, 298.15, 600]) {
      expect(integrate((e) => mbDensity(e, T), 0, 80 * (R * T) / 1000)).toBeCloseTo(1, 3);
      expect(mostProbableEnergy(T)).toBeCloseTo((R * T) / 2000, 9);
      expect(meanEnergy(T)).toBeCloseTo((1.5 * R * T) / 1000, 9);
      expect(integrate((e) => e * mbDensity(e, T), 0, 80 * (R * T) / 1000)).toBeCloseTo(meanEnergy(T), 3);
    }
  });

  it('Anteil über E_A (Prüfwerte 25 °C / 35 °C, 50 kJ/mol)', () => {
    expect(aboveEa(50, 298.15)).toBeCloseTo(9.03e-9, 10);
    expect(aboveEa(50, 308.15)).toBeCloseTo(1.71e-8, 9);
    expect(aboveEa(50, 308.15) / aboveEa(50, 298.15)).toBeCloseTo(1.89, 2);
    expect(aboveEa(20, 298.15)).toBeCloseTo(1.06e-3, 5);
    // stimmt mit der numerischen Fläche überein
    const T = 400;
    expect(integrate((e) => mbDensity(e, T), 10, 200)).toBeCloseTo(aboveEa(10, T), 4);
  });

  it('Quantile und Teilchenbild', () => {
    const T = 298.15;
    for (const p of [0.1, 0.5, 0.9]) expect(1 - aboveEa(energyQuantile(p, T), T)).toBeCloseTo(p, 5);
    const es = particleEnergies(100, T);
    expect(es).toHaveLength(100);
    for (let i = 1; i < es.length; i++) expect(es[i]!).toBeGreaterThan(es[i - 1]!);
    const mean = es.reduce((a, b) => a + b, 0) / es.length;
    expect(mean).toBeCloseTo(meanEnergy(T), 0);
  });

  it('„x von 10^k Teilchen“ und Vergrößerung des Ausläufers', () => {
    expect(perPower(9.03e-9)).toEqual({ count: expect.closeTo(9.03, 6), power: 9 });
    expect(perPower(0.039).power).toBe(2);
    expect(perPower(0)).toEqual({ count: 0, power: 0 });
    const peak = mbDensity(mostProbableEnergy(308.15), 308.15);
    const z = tailZoom(50, 308.15, peak);
    expect(Math.log10(z) % 1).toBe(0);
    expect(mbDensity(50, 308.15) * z).toBeGreaterThanOrEqual(0.35 * peak);
    expect(tailZoom(1, 308.15, peak)).toBe(1);
  });
});

describe('Arrhenius', () => {
  it('N₂O₅: E_A aus Steigung und aus zwei Punkten (Prüfwert 103,7)', () => {
    const d = DATA.n2o5;
    const fit = linearFit(arrheniusPoints(d));
    expect(eaFromSlope(fit.b)).toBeCloseTo(103.2, 1);
    expect(fit.r2).toBeGreaterThan(0.999);
    expect(eaTwoPoint(d, 0, 4)).toBeCloseTo(103.7, 1);
    // von Hand: R · ln(4,87e-3 / 3,46e-5) / (1/298,15 − 1/338,15)
    const hand = (R * Math.log(4.87e-3 / 3.46e-5)) / (1 / 298.15 - 1 / 338.15) / 1000;
    expect(eaTwoPoint(d, 0, 4)).toBeCloseTo(hand, 9);
  });

  it('HI: E_A nahe dem Literaturwert (etwa 184 kJ/mol)', () => {
    const fit = linearFit(arrheniusPoints(DATA.hi));
    expect(eaFromSlope(fit.b)).toBeGreaterThan(175);
    expect(eaFromSlope(fit.b)).toBeLessThan(190);
    expect(fit.r2).toBeGreaterThan(0.999);
  });

  it('Modellreaktion: Gerade liefert E_A und A exakt zurück', () => {
    for (const ea of [20, 75, 150]) {
      const d = dataset('modell', ea);
      const fit = linearFit(arrheniusPoints(d));
      expect(eaFromSlope(fit.b)).toBeCloseTo(ea, 6);
      expect(Math.exp(fit.a) / MODEL_A).toBeCloseTo(1, 6);
      expect(d.source).toBe('model');
    }
    for (const id of DATASETS) expect(dataset(id, 75).T.length).toBe(dataset(id, 75).k.length);
  });

  it('Messreihen steigen mit der Temperatur', () => {
    for (const d of [DATA.n2o5, DATA.hi]) {
      for (let i = 1; i < d.T.length; i++) {
        expect(d.T[i]!).toBeGreaterThan(d.T[i - 1]!);
        expect(d.k[i]!).toBeGreaterThan(d.k[i - 1]!);
      }
    }
  });

  it('RGT-Regel: E_A für Faktor 2 und 3 (Prüfwerte 51,2 / 81,2)', () => {
    expect(eaForFactor(2, 293.15, 303.15)).toBeCloseTo(51.2, 1);
    expect(eaForFactor(3, 293.15, 303.15)).toBeCloseTo(81.2, 1);
    expect(rgtFactor(eaForFactor(2.5, 293.15, 303.15))).toBeCloseTo(2.5, 9);
    expect(rgtFactor(50)).toBeCloseTo(1.97, 2);
  });

  it('Temperatur für ein vorgegebenes k', () => {
    const T = temperatureForK(1e10, 75, 1e-3);
    expect(1e10 * Math.exp((-75000) / (R * T))).toBeCloseTo(1e-3, 9);
    expect(T - K0).toBeCloseTo(28.2, 1);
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
        const de = t.answer.toFixed(4).replace('.', ',');
        expect(checkTask(t, de), t.question.de).toBe('ok');
        expect(checkTask(t, `${t.answer.toFixed(4)} ${t.unit ?? ''}`)).toBe('ok');
        expect(checkTask(t, String(t.answer * 3 + 7))).toBe('wrong');
        expect(checkTask(t, 'abc')).toBe('invalid');
      }
    }
    expect(kinds.size).toBe(TASK_COUNT);
  });

  it('Aufgaben verwenden Dezimalkomma im Deutschen und kein „-“ als Minus', () => {
    for (let n = 1; n <= 2 * TASK_COUNT; n++) {
      const t = makeTask(n);
      for (const s of [t.question.de, t.solution.de]) {
        expect(s, s).not.toMatch(/\d\.\d/);
        expect(s, s).not.toMatch(/(^|[ (=])-\d/);
      }
      expect(t.question.en, t.question.en).not.toMatch(/\d,\d/);
    }
  });

  it('Aufgabe 5 (Δ_rH NO₂ + CO) und 6 (Rückreaktion) haben die Prüfwerte', () => {
    const t5 = makeTask(5);
    const t6 = makeTask(6);
    expect(t5.kind).toBe(5);
    expect(t6.kind).toBe(6);
    expect(t5.options).toBeNull();
    expect(t5.answer).toBeCloseTo(-224.9, 6);
    expect(t6.answer).toBeGreaterThan(0);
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

  it('Lernmaterial DE und EN vorhanden, mit Links in alle Ansichten', () => {
    for (const lang of ['de', 'en'] as const) {
      const md = readFileSync(`src/content/simulations/${lang}/aktivierungsenergie.md`, 'utf8');
      expect(md.split('\n').length).toBeGreaterThan(lang === 'de' ? 125 : 100);
      for (const mode of ['zuendung', 'stoss', 'verteilung', 'arrhenius', 'ueben']) expect(md, mode).toMatch(new RegExp(`mode=${mode}`));
      expect(md).not.toMatch(/(two|fit|nums)=(true|false)/);
    }
  });
});
