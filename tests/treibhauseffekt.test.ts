import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { formatNumber, type Formatter } from '../src/sim-core';
import treibhauseffekt, { animatedModes } from '../src/simulations/physik/treibhauseffekt';
import * as m from '../src/simulations/physik/treibhauseffekt/model';
import { PRESETS } from '../src/simulations/physik/treibhauseffekt/presets';
import { absorbersText, shownGas } from '../src/simulations/physik/treibhauseffekt/scene-gases';
import { budgetRows, flows, shownTemperature } from '../src/simulations/physik/treibhauseffekt/scene-layer';
import { roundRows } from '../src/simulations/physik/treibhauseffekt/scene-feedback';
import { planetRows } from '../src/simulations/physik/treibhauseffekt/scene-compare';
import { showSolution } from '../src/simulations/physik/treibhauseffekt/scene-quiz';
import { STRINGS } from '../src/simulations/physik/treibhauseffekt/strings';
import { acceptedInput, checkTask, makeTask, MORE, parseNumber, PHOTOS, TASK_COUNT } from '../src/simulations/physik/treibhauseffekt/tasks';
import { IMAGES } from '../src/simulations/physik/treibhauseffekt/tiles';

/** Unabhängig gerechnete Referenz: Stefan-Boltzmann mit gerundetem σ. */
const SIGMA_REF = 5.6704e-8;
const tempRef = (flux: number) => Math.pow(flux / SIGMA_REF, 0.25);

const fmt = {
  num: (x: number, d = 2) => formatNumber(x, 'de', { decimals: d }),
  signed: (x: number, d = 2) => `${x < 0 ? '−' : '+'}${formatNumber(Math.abs(x), 'de', { decimals: d })}`,
} as unknown as Formatter;
const view = { fmt, tr: (k: string) => (STRINGS.de as Record<string, string>)[k] ?? k, th: { series: ['a', 'b', 'c', 'd', 'e'] } } as never;

describe('Strahlungsbilanz', () => {
  it('Mittelwert S/4 und Gleichgewicht ohne Atmosphäre (Lehrbuch: rund 255 K)', () => {
    expect(m.meanIrradiance(1361)).toBeCloseTo(340.25, 6);
    expect(m.absorbedFlux(1361, 0.3)).toBeCloseTo(238.175, 6);
    const t = m.equilibriumTemperature(1361, 0.3);
    expect(t).toBeCloseTo(254.6, 1);
    expect(t).toBeCloseTo(tempRef(238.175), 1);
    expect(m.celsius(t)).toBeCloseTo(-18.6, 1);
  });

  it('dunkler heißt wärmer, Grenzfälle ohne Absturz', () => {
    expect(m.equilibriumTemperature(1361, 0)).toBeGreaterThan(m.equilibriumTemperature(1361, 0.3));
    expect(m.equilibriumTemperature(1361, 1)).toBe(0);
    expect(m.temperatureOf(-5)).toBe(0);
    expect(m.clamp(Number.NaN, 0, 1)).toBe(0);
    expect(m.emissionOf(288)).toBeCloseTo(390.1, 0);
  });
});

describe('Ein-Schicht-Modell', () => {
  it.each([
    [0, 254.6],
    [0.78, 288.1],
    [1, 302.8],
  ])('ε = %s ergibt %s K (T_eff · (2/(2−ε))^¼)', (eps, kelvin) => {
    const b = m.layerBudget(0.3, eps);
    expect(b.surfaceK).toBeCloseTo(kelvin, 0);
    expect(b.surfaceK).toBeCloseTo(m.equilibriumTemperature(1361, 0.3) * Math.pow(2 / (2 - eps), 0.25), 8);
  });

  it('Schichttemperatur ist T_Boden / 2^¼', () => {
    const b = m.layerBudget(0.3, 0.6);
    expect(b.layerK).toBeCloseTo(b.surfaceK / 2 ** 0.25, 8);
    expect(m.layerBudget(0.3, 0).layerK).toBe(0);
  });

  it('die Flüsse gehen an jeder Grenze auf, exakt und gerundet', () => {
    for (let e = 0; e <= 1.0001; e += 0.01)
      for (const a of [0, 0.3, 0.6, 0.9]) {
        const b = m.layerBudget(a, e);
        expect(b.window + b.layerEach).toBeCloseTo(b.absorbed, 8);
        expect(b.absorbed + b.layerEach).toBeCloseTo(b.surfaceEmission, 8);
        expect(b.layerAbsorbs).toBeCloseTo(2 * b.layerEach, 8);
        const r = m.roundedFlows(b);
        expect(r.window + r.each).toBe(r.absorbed);
        expect(r.absorbed + r.each).toBe(r.emission);
        expect(r.layer).toBe(2 * r.each);
        expect(r.window + r.layer).toBe(r.emission);
        expect(r.reflected + r.absorbed).toBe(r.incoming);
        expect(Math.abs(r.emission - b.surfaceEmission)).toBeLessThanOrEqual(1);
        expect(Math.abs(r.window - b.window)).toBeLessThanOrEqual(1);
      }
  });

  it('heutiger Wert: ε = 0,78 ergibt etwa 390 W/m² Abstrahlung', () => {
    expect(m.roundedFlows(m.layerBudget(0.3, 0.78))).toEqual({ incoming: 340, reflected: 102, absorbed: 238, emission: 390, layer: 304, window: 86, each: 152 });
  });

  it('ε aus der Temperatur, sonst null', () => {
    const e = m.epsForTemperature(0.3, 288)!;
    expect(e).toBeCloseTo(0.777, 2);
    expect(m.layerBudget(0.3, e).surfaceK).toBeCloseTo(288, 6);
    expect(m.epsForTemperature(0.3, 100)).toBeNull();
    expect(m.epsForTemperature(0.3, 500)).toBeNull();
    expect(m.epsForTemperature(0.3, -1)).toBeNull();
  });

  it('Spiegel-Vorstellung: ε = 0,78 ergibt rund 99 °C, ε = 1 kein Gleichgewicht', () => {
    expect(m.celsius(m.mirrorTemperature(0.3, 0.78)!)).toBeCloseTo(98.6, 0);
    expect(m.mirrorTemperature(0.3, 1)).toBeNull();
    expect(m.mirrorTemperature(0.3, 0)).toBeCloseTo(m.equilibriumTemperature(1361, 0.3), 8);
    expect(shownTemperature({ albedo: 0.3, eps: 1, mirror: true, hidden: false })).toBeNull();
  });

  it('die Tabelle im Bild zeigt genau die Zahlen der Pfeile', () => {
    const rows = budgetRows(view, { albedo: 0.3, eps: 0.78, mirror: false, hidden: false });
    expect(rows[0]).toEqual(['oben', '238', '86 + 152 = 238']);
    expect(rows[1]).toEqual(['Schicht', '304', '152 + 152 = 304']);
    expect(rows[2]).toEqual(['Boden', '238 + 152 = 390', '304 + 86 = 390']);
    expect(budgetRows(view, { albedo: 0.3, eps: 0.78, mirror: true, hidden: false })[1]![1]).toContain('= 1083');
    expect(budgetRows(view, { albedo: 0.3, eps: 0.5, mirror: false, hidden: true }).flat().filter((c) => /\d/.test(c))).toEqual([]);
    expect(flows(view, { albedo: 0.3, eps: 0.78, mirror: false, hidden: false }).map((f) => f.n)).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe('Planck, Wien und Gase', () => {
  it('Wien: Sonne 0,50 µm, Erde 10,1 µm', () => {
    expect(m.wienPeak(5772)).toBeCloseTo(0.502, 2);
    expect(m.wienPeak(288)).toBeCloseTo(10.06, 1);
  });

  it('das Planck-Maximum liegt dort, wo Wien es sagt', () => {
    for (const t of [255, 288, 5772]) {
      const l = m.wienPeak(t);
      expect(m.planck(l, t)).toBeGreaterThan(m.planck(l * 0.97, t));
      expect(m.planck(l, t)).toBeGreaterThan(m.planck(l * 1.03, t));
      expect(m.planckNormalized(l, t)).toBeCloseTo(1, 10);
    }
  });

  it('das Planck-Gesetz ergibt numerisch σT⁴ (π · ∫B dλ)', () => {
    let sum = 0;
    for (let l = 0.5; l < 1000; l *= 1.002) sum += m.planck(l, 288) * l * 0.002 * 1e-6;
    expect((Math.PI * sum) / m.emissionOf(288)).toBeCloseTo(1, 2);
  });

  it('Absorptionsschema: CO₂ bei 15 µm, N₂/O₂ in der Wärmestrahlung nicht', () => {
    expect(m.absorption('co2', 15)).toBe(2);
    expect(m.absorption('co2', 11)).toBe(0);
    expect(m.absorption('o3', 9.6)).toBe(2);
    expect(m.absorption('o3', 0.25)).toBe(2);
    expect(m.absorption('h2o', 11)).toBe(1);
    for (let l = 0.3; l <= 50; l += 0.5) expect(m.absorption('n2', l)).toBe(0);
    for (const g of m.GASES)
      for (const b of m.BANDS[g]) {
        expect(b.from).toBeGreaterThanOrEqual(m.LAMBDA_MIN);
        expect(b.to).toBeLessThanOrEqual(m.LAMBDA_MAX);
        expect(b.to).toBeGreaterThan(b.from);
      }
  });

  it('Achse und Bereiche', () => {
    for (const l of [0.2, 0.5, 10, 50]) expect(m.unitToLambda(m.lambdaToUnit(l))).toBeCloseTo(l, 8);
    expect(m.unitToLambda(5)).toBeCloseTo(50, 8);
    expect([m.rangeOf(0.25), m.rangeOf(0.5), m.rangeOf(2), m.rangeOf(15)]).toEqual(['uv', 'visible', 'nir', 'thermal']);
    expect(absorbersText(view, 15)).toBe('CO₂ (stark)');
    expect(absorbersText(view, 0.6)).toContain('keines');
    expect(shownGas({ gas: 'all', lambda: 15 })).toBe('co2');
    expect(shownGas({ gas: 'ch4', lambda: 15 })).toBe('ch4');
  });

  it('über 1 m² stehen bei 420 ppm rund 6,6 kg CO₂', () => {
    expect(m.gasColumn(420, 44.01)).toBeCloseTo(6.6, 1);
    expect(m.co2PerParts(420, 2500)).toBeCloseTo(1.05, 8);
  });
});

describe('CO₂ und Rückkopplungen', () => {
  it('ΔF = 5,35 · ln(C/C₀): Verdopplung 3,71 W/m²', () => {
    expect(m.forcing(560)).toBeCloseTo(3.708, 3);
    expect(m.forcing(280)).toBe(0);
    expect(m.forcing(420)).toBeCloseTo(2.17, 2);
  });

  it('logarithmisch: jede Verdopplung bringt dieselbe Stufe', () => {
    for (const s of m.SENSITIVITIES) {
      expect(m.warming(560, s)).toBeCloseTo(s, 10);
      expect(m.warming(1120, s)).toBeCloseTo(2 * s, 10);
    }
    expect(m.warming(420, 3)).toBeCloseTo(1.755, 3);
    expect(m.sensitivityOf('2.5')).toBe(2.5);
    expect(m.sensitivityOf('99')).toBe(3);
  });

  it('natürlicher Effekt rund 33 K', () => {
    expect(m.naturalEffect()).toBeCloseTo(33.4, 1);
  });

  it('Rückkopplung: die Runden nähern sich ΔT₀/(1 − f)', () => {
    const steps = m.feedbackSteps(1, 0.5, 3);
    expect(steps.map((s) => s.total)).toEqual([1, 1.5, 1.75, 1.875]);
    expect(m.feedbackLimit(1, 0.5)).toBe(2);
    expect(m.feedbackLimit(1, 1)).toBeNull();
    expect(m.feedbackSteps(1, 0.64, 60).at(-1)!.total).toBeCloseTo(1 / 0.36, 8);
    expect(m.BASE_WARMING).toBeCloseTo(1.15, 2);
  });

  it('Richtwerte führen auf etwa 3 °C je Verdopplung', () => {
    expect(m.feedbackLimit(m.BASE_WARMING, m.totalFactor(m.DEFAULT_FACTORS))!).toBeCloseTo(3.2, 1);
    expect(m.totalFactor({ water: 0.5, ice: 0.25, clouds: 0.2 })).toBeLessThanOrEqual(m.F_LIMIT + 1e-9);
  });

  it('Rundentabelle: erste Runden und aktuelle Runde', () => {
    const rows = roundRows(view, { factors: m.DEFAULT_FACTORS, rounds: 12, hidden: false });
    expect(rows.map((r) => r[0])).toEqual(['0', '1', '2', '12']);
    expect(roundRows(view, { factors: m.DEFAULT_FACTORS, rounds: 1, hidden: true }).map((r) => r[2])).toEqual(['?', '?']);
  });
});

describe('Planeten', () => {
  it.each([
    ['venus', 226.6],
    ['earth', 254.6],
    ['mars', 209.8],
    ['moon', 270.3],
  ] as const)('%s: Gleichgewicht %s K (NASA-Werte)', (p, kelvin) => {
    expect(m.planetEquilibrium(p)).toBeCloseTo(kelvin, 0);
  });

  it('Sonneneinstrahlung folgt 1/d²', () => {
    expect(m.solarAt(0.723)).toBeCloseTo(2604, -1);
    expect(m.solarAt(1.524)).toBeCloseTo(586, 0);
  });

  it('Treibhauseffekt: Venus sehr groß, Mars klein, Mond darunter', () => {
    expect(m.planetDifference('venus')).toBeGreaterThan(400);
    expect(m.planetDifference('earth')).toBeGreaterThan(30);
    expect(Math.abs(m.planetDifference('mars'))).toBeLessThan(5);
    expect(m.planetDifference('moon')).toBeLessThan(0);
  });

  it('die Tabelle verdeckt die Lösung', () => {
    const rows = planetRows(view, { topic: 'planeten', planet: 'venus', open: false, hidden: true });
    expect(rows.find((r) => r[0] === 'berechnet')![1]).toBe('?');
    expect(rows.find((r) => r[0] === 'Differenz')![1]).toBe('?');
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 999 }, (_, i) => makeTask(i + 1));

  it('999 Nummern: richtige Lösung wird angenommen, keine doppelten Antworten', () => {
    for (const t of all) {
      expect(checkTask(t, acceptedInput(t)), `Aufgabe ${t.n}`).toBe('ok');
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size, `Aufgabe ${t.n}`).toBe(t.options.length);
        expect(new Set(t.options.map((o) => o.en)).size).toBe(t.options.length);
        t.options.forEach((_, i) => expect(checkTask(t, String(i + 1))).toBe(i === t.answer ? 'ok' : 'wrong'));
      } else {
        expect(Number.isFinite(t.answer)).toBe(true);
        expect(t.tolerance).toBeGreaterThan(0);
        expect(checkTask(t, String(t.answer + 3 * t.tolerance + 1))).toBe('wrong');
      }
      expect(t.solution.de.length).toBeGreaterThan(20);
      expect(t.question.de + t.solution.de + t.question.en).not.toMatch(/NaN|undefined|Infinity/);
    }
  });

  it('zwölf Arten auf zwei Niveaus, reproduzierbar, Nummern begrenzt', () => {
    expect(new Set(all.slice(0, TASK_COUNT).map((t) => t.kind)).size).toBe(12);
    expect(all.slice(0, 12).filter((t) => t.level === 'basic')).toHaveLength(6);
    expect(makeTask(17)).toEqual(makeTask(17));
    expect(makeTask(-4).n).toBe(1);
    expect(makeTask(5000).n).toBe(999);
    expect(makeTask(Number.NaN).n).toBe(1);
    expect(PHOTOS).toHaveLength(12);
    MORE.forEach((more, i) => {
      expect(more).toHaveLength(3);
      expect(more).not.toContain(PHOTOS[i]);
    });
  });

  it('der Lösungstext nennt die Zahl der Lösung (Rechenaufgaben)', () => {
    for (const t of all.filter((x) => !x.options)) {
      const numbers = [...t.solution.de.matchAll(/\d+(?:\.\d{3})*(?:,\d+)?/g)].map((x) => Number(x[0].replace(/\.(?=\d{3})/g, '').replace(',', '.')));
      expect(numbers.some((v) => Math.abs(v - t.answer) <= t.tolerance + 0.051), `Aufgabe ${t.n}: ${t.solution.de}`).toBe(true);
    }
  });

  it('Eingaben mit Komma, Einheit und Unsinn', () => {
    expect(parseNumber('238,2 W/m²')).toBe(238.2);
    expect(parseNumber('−18.6 °C')).toBe(-18.6);
    expect(parseNumber('abc')).toBeNull();
    expect(checkTask(makeTask(5), '9')).toBe('invalid');
    expect(checkTask(makeTask(1), '')).toBe('invalid');
  });

  it('Lösung erst nach richtiger Antwort oder zwei Versuchen', () => {
    expect(showSolution({ verdict: 'wrong', tries: 1 })).toBe(false);
    expect(showSolution({ verdict: 'wrong', tries: 2 })).toBe(true);
    expect(showSolution({ verdict: 'ok', tries: 1 })).toBe(true);
    expect(showSolution({ verdict: null, tries: 0 })).toBe(false);
  });
});

describe('Aufbau der Simulation', () => {
  it('Texte in beiden Sprachen mit denselben Schlüsseln', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
  });

  it('Beispiele setzen nur gültige Werte vorhandener Regler', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    for (const preset of PRESETS)
      for (const [key, value] of Object.entries(preset.values)) {
        const def = treibhauseffekt.params.find((p) => p.key === key)!;
        expect(def, `${preset.id}.${key}`).toBeDefined();
        if (def.type === 'number') {
          expect(value as number).toBeGreaterThanOrEqual(def.min);
          expect(value as number).toBeLessThanOrEqual(def.max);
          expect(Math.abs((value as number) / def.step - Math.round((value as number) / def.step))).toBeLessThan(1e-6);
        }
        if (def.type === 'choice') expect(def.options.map((o) => o.value)).toContain(value);
      }
  });

  it('bewegt nur Ansichten mit Animation', () => {
    expect(animatedModes({ mode: 'schicht' })).toBe(true);
    expect(animatedModes({ mode: 'co2' })).toBe(false);
    expect(animatedModes({ mode: 'vergleich', vt: 'haus' })).toBe(true);
    expect(animatedModes({ mode: 'vergleich', vt: 'planeten' })).toBe(false);
  });

  it('jedes Bild steht mit Pfad in docs/BILDER.md; neue Bilder stehen in der Wunschliste', () => {
    const docs = readFileSync('docs/BILDER.md', 'utf8');
    const wishes = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const file of Object.values(IMAGES)) {
      const path = `src/assets/sims/treibhauseffekt/${file}`;
      expect(docs).toContain(path);
      if (!existsSync(path)) expect(wishes).toContain(file);
    }
  });
});
