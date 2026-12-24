/** Laser: Lehrbuchwerte unabhängig nachgerechnet, Grenzfälle, Tabellen, Aufgaben und Beispiele. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import {
  BARS,
  bestReflectance,
  boltzmannRatio,
  bounded,
  classOf,
  coherenceLength,
  divergence,
  echoTime,
  emissionAngle,
  energyBook,
  GAIN_WIDTH_HZ,
  HC_EV_NM,
  interact,
  inversionPump,
  irradiance,
  lasingModes,
  lineGain,
  modeSpacing,
  MOON_M,
  outputRel,
  percentShares,
  photonEnergy,
  populations,
  powerDensity,
  powerOf,
  POWERS,
  reflectance,
  retinaLaser,
  retinaSun,
  roundFactor,
  roundTripTime,
  roundTrips,
  saturatedGain,
  SPECTRA,
  spectrumRel,
  spotDiameter,
  steadyIntensity,
  thresholdGain,
  TRANSITIONS,
  distanceFromTime,
  systemOf,
  transitionOf,
  type PumpState,
  type System,
} from '../src/simulations/physik/laser/model';
import { atomRows, type AtomState } from '../src/simulations/physik/laser/scene-atom';
import { bandRows, levelPercents, type BandState } from '../src/simulations/physik/laser/scene-besetzung';
import { cavityRows, tripCount, type CavityState } from '../src/simulations/physik/laser/scene-resonator';
import { lengthText, lightRows } from '../src/simulations/physik/laser/scene-licht';
import { useRows } from '../src/simulations/physik/laser/scene-anwendung';
import { safetyRows } from '../src/simulations/physik/laser/scene-sicherheit';
import { quizShots } from '../src/simulations/physik/laser/scene-quiz';
import { checkTask, makeTask, MAX_TASK, TASK_COUNT } from '../src/simulations/physik/laser/tasks';
import { IMAGES } from '../src/simulations/physik/laser/tiles';
import { PRESETS } from '../src/simulations/physik/laser/presets';
import sim from '../src/simulations/physik/laser';

const de = { lang: 'de' as const, fmt: new Formatter('de') };
const num = (s: string): number => Number(s.replace(/\./g, '').replace(',', '.').replace('−', '-').replace(/[^\d.-]/g, ''));

describe('Photonen und Atom', () => {
  it('h·c und Photonenenergien nach Lehrbuch', () => {
    expect(HC_EV_NM).toBeCloseTo(1239.842, 3);
    expect(photonEnergy(632.8)).toBeCloseTo(1.9593, 3);
    expect(photonEnergy(694.3)).toBeCloseTo(1.7857, 3);
    expect(photonEnergy(1064)).toBeCloseTo(1.1653, 3);
  });
  it('unpassendes Photon ändert nichts', () => {
    for (const p of ['abs', 'stim'] as const)
      for (const k of ['high', 'low'] as const) {
        const b = interact(p, 2, k);
        expect(b.happens).toBe(false);
        expect(b.after).toBe(b.before);
        expect(b.photonsOut).toBe(1);
      }
  });
  it('Absorption, spontane und stimulierte Emission', () => {
    expect(interact('abs', 2, 'match')).toMatchObject({ before: false, after: true, photonsIn: 1, photonsOut: 0 });
    expect(interact('spon', 2, 'match')).toMatchObject({ before: true, after: false, photonsIn: 0, photonsOut: 1 });
    expect(interact('stim', 2, 'match')).toMatchObject({ before: true, after: false, photonsIn: 1, photonsOut: 2 });
  });
  it('Energie bleibt erhalten, auch mit gerundeten Zahlen', () => {
    for (const id of Object.keys(TRANSITIONS) as (keyof typeof TRANSITIONS)[])
      for (const p of ['abs', 'spon', 'stim'] as const)
        for (const k of ['match', 'high', 'low'] as const) {
          const b = energyBook(interact(p, photonEnergy(TRANSITIONS[id].nm), k));
          expect(b.totalIn).toBeCloseTo(b.totalOut, 9);
          const rows = atomRows(de, { process: p, transition: id, kind: k, trial: 3, hidden: false });
          expect(num(rows[2]![1]!) + num(rows[3]![1]!)).toBeCloseTo(num(rows[4]![1]!), 9);
          expect(num(rows[2]![2]!) + num(rows[3]![2]!)).toBeCloseTo(num(rows[4]![2]!), 9);
          expect(num(rows[4]![1]!)).toBeCloseTo(num(rows[4]![2]!), 9);
        }
  });
  it('verdeckt zeigt die Tabelle keine Ergebnisse', () => {
    const s: AtomState = { process: 'stim', transition: 'hene', kind: 'match', trial: 1, hidden: true };
    const rows = atomRows(de, s);
    for (const r of rows) expect(r[2]).toBe('?');
  });
  it('spontane Richtungen streuen und sind wiederholbar', () => {
    const angles = Array.from({ length: 200 }, (_, i) => emissionAngle(i + 1));
    expect(emissionAngle(7)).toBe(angles[6]);
    for (const q of [0, 90, 180, 270]) expect(angles.filter((a) => a >= q && a < q + 90).length).toBeGreaterThan(20);
    expect(emissionAngle(Number.NaN)).toBe(emissionAngle(1));
  });
});

describe('Besetzung', () => {
  const s = (sys: System, w: number, g1 = 10): PumpState => ({ sys, w, g1, T: 3000, gap: 1.96 });
  it('Boltzmann: Raumtemperatur praktisch leer, Sonne rund 2 %', () => {
    expect(boltzmannRatio(1.96, 293)).toBeLessThan(1e-30);
    expect(boltzmannRatio(1.96, 5800)).toBeCloseTo(0.0198, 3);
    expect(boltzmannRatio(1.96, 1e9)).toBeCloseTo(1, 3);
  });
  it('Wärme erreicht nie Inversion', () => {
    for (let T = 300; T <= 20000; T += 700) expect(populations({ ...s('therm', 0), T }).inversion).toBeLessThan(0);
  });
  it('zwei Niveaus: höchstens 50 %', () => {
    expect(populations(s('2', 10)).upper).toBeCloseTo(10 / 21, 9);
    for (const w of [0, 0.5, 2, 10, 1e6]) {
      const p = populations(s('2', w));
      expect(p.upper).toBeLessThan(0.5 + 1e-12);
      expect(p.inversion).toBeLessThanOrEqual(1e-12);
    }
    expect(inversionPump('2', 10)).toBeNull();
  });
  it('drei Niveaus: Inversion erst ab w = 1', () => {
    expect(populations(s('3', 1)).inversion).toBeCloseTo(0, 9);
    expect(populations(s('3', 3)).inversion).toBeCloseTo(0.5, 9);
    expect(populations(s('3', 0.5)).inversion).toBeLessThan(0);
    expect(inversionPump('3', 10)).toBe(1);
  });
  it('vier Niveaus: schon wenig genügt, außer wenn unten zu langsam leert', () => {
    expect(populations(s('4', 0.1)).inversion).toBeGreaterThan(0);
    expect(populations(s('4', 3, 0.5)).inversion).toBeLessThan(0);
    expect(populations(s('4', 3, 1)).inversion).toBeCloseTo(0, 9);
    expect(inversionPump('4', 10)).toBe(0);
    expect(inversionPump('4', 0.5)).toBeNull();
    // Rechenprobe: N₂ = 3/(1 + 3·1,1)
    expect(populations(s('4', 3, 10)).upper).toBeCloseTo(3 / 4.3, 9);
  });
  it('Anteile summieren sich zu 1 und die Prozente zu 100', () => {
    for (const sys of ['therm', '2', '3', '4'] as const)
      for (let w = 0; w <= 10; w += 0.7)
        for (const g1 of [0.2, 1, 3.3, 20]) {
          const p = populations(s(sys, w, g1));
          expect(p.ground + p.lower + p.upper).toBeCloseTo(1, 9);
          const q = levelPercents(s(sys, w, g1));
          expect(q.ground + q.lower + q.upper).toBeCloseTo(100, 9);
          expect(q.upper - q.lower).toBeCloseTo(q.inversion, 9);
          const b: BandState = { ...s(sys, w, g1), hidden: false };
          const rows = bandRows(de, b);
          expect(rows.every((r) => !r[1]!.includes('NaN'))).toBe(true);
        }
  });
  it('größte Reste: Summe bleibt 100', () => {
    expect(percentShares([1 / 3, 1 / 3, 1 / 3]).reduce((a, b) => a + b, 0)).toBeCloseTo(100, 9);
    expect(percentShares([0.5, 0.5], 0)).toEqual([50, 50]);
  });
});

describe('Resonator', () => {
  it('Schwelle für R = 99 % mit 0,5 % Verlust: 0,75 %', () => {
    expect(thresholdGain(0.99)).toBeCloseTo(0.00755, 4);
    expect(roundFactor(thresholdGain(0.99), 0.99)).toBeCloseTo(1, 12);
    expect(thresholdGain(1, 0)).toBeCloseTo(0, 12);
    expect(thresholdGain(0.98)).toBeGreaterThan(thresholdGain(0.99));
  });
  it('Sättigung drückt die Verstärkung auf den Schwellenwert', () => {
    const I = steadyIntensity(0.02, 0.99);
    expect(saturatedGain(0.02, I)).toBeCloseTo(thresholdGain(0.99), 12);
    expect(I).toBeCloseTo(0.02 / 0.0075502 - 1, 2);
    expect(steadyIntensity(0.005, 0.98)).toBe(0);
  });
  it('die Umlauf-Folge läuft in den Gleichgewichtswert', () => {
    const series = roundTrips(0.02, 0.99, 3000);
    expect(series.at(-1)!).toBeCloseTo(steadyIntensity(0.02, 0.99), 2);
    for (let i = 1; i < series.length; i++) expect(series[i]!).toBeGreaterThanOrEqual(series[i - 1]! - 1e-12);
    expect(roundTrips(0.005, 0.98, 500).at(-1)!).toBeLessThan(1e-3);
  });
  it('Ausgang: nicht der beste Spiegel gewinnt', () => {
    const best = bestReflectance(0.03)!;
    expect(best).toBeGreaterThan(0.95);
    expect(best).toBeLessThan(0.999);
    expect(outputRel(0.03, best)).toBeGreaterThan(outputRel(0.03, 0.999));
    expect(outputRel(0.03, best)).toBeGreaterThan(outputRel(0.03, 0.93));
    expect(bestReflectance(0)).toBeNull();
  });
  it('Moden: Abstand c/2L, Zahl wächst mit Länge und Verstärkung', () => {
    expect(modeSpacing(0.3) / 1e6).toBeCloseTo(499.654, 2);
    expect(roundTripTime(0.3) * 1e9).toBeCloseTo(2.0014, 3);
    expect(lineGain(0.02, GAIN_WIDTH_HZ / 2)).toBeCloseTo(0.01, 9);
    const short = lasingModes(0.02, 0.99, 0.1).length;
    const long = lasingModes(0.02, 0.99, 1).length;
    expect(long).toBeGreaterThan(short);
    expect(lasingModes(0.04, 0.99, 0.5).length).toBeGreaterThanOrEqual(lasingModes(0.02, 0.99, 0.5).length);
    expect(lasingModes(0.001, 0.99, 0.3)).toEqual([]);
    for (const k of lasingModes(0.02, 0.99, 0.3)) expect(lineGain(0.02, k * modeSpacing(0.3))).toBeGreaterThanOrEqual(thresholdGain(0.99));
  });
  it('Zahl der Umläufe bleibt in Grenzen, Tabelle ohne NaN', () => {
    for (let g = 0; g <= 6; g += 0.5)
      for (const R of [0.9, 0.95, 0.99, 0.999]) {
        const s: CavityState = { gain: g / 100, R, L: 0.3, chart: 'zeit', hidden: false };
        const n = tripCount(s);
        expect(n).toBeGreaterThanOrEqual(100);
        expect(n).toBeLessThanOrEqual(6000);
        const rows = cavityRows(de, s);
        expect(rows.every((r) => !r[1]!.includes('NaN') && !r[1]!.includes('∞'))).toBe(true);
      }
  });
});

describe('Lichtquellen', () => {
  it('He-Ne-Linienbreite und Kohärenzlänge', () => {
    expect(SPECTRA.laser.width).toBeCloseTo(0.002, 3);
    expect(coherenceLength('laser')).toBeCloseTo(0.2, 2);
    expect(coherenceLength('led')).toBeCloseTo(19.8e-6, 7);
    expect(coherenceLength('lamp')).toBeLessThan(1e-6);
  });
  it('Beugung: 1 mm Strahl öffnet sich um 0,81 mrad', () => {
    expect(divergence(632.8e-9, 0.001) * 1000).toBeCloseTo(0.806, 3);
    expect(divergence(632.8e-9, 0.0005)).toBeCloseTo(2 * divergence(632.8e-9, 0.001), 12);
    expect(spotDiameter('laser', 10, 0.001)! * 1000).toBeCloseTo(8.12, 1);
    expect(spotDiameter('lamp', 10, 0.001)).toBeNull();
    expect(spotDiameter('led', 10, 0.001)!).toBeCloseTo(5.364, 2);
  });
  it('gleiche Leistung: Laser am dichtesten, Lampe am dünnsten', () => {
    const [lamp, led, laser] = (['lamp', 'led', 'laser'] as const).map((s) => irradiance(s, 10, 0.001));
    expect(laser!).toBeGreaterThan(led! * 1000);
    expect(led!).toBeGreaterThan(lamp!);
    expect(lamp!).toBeCloseTo(0.005 / (4 * Math.PI * 100), 12);
  });
  it('Spektren: Lampe breit, LED um 630 nm, Laser eine Linie', () => {
    expect(spectrumRel('led', 630)).toBe(1);
    expect(spectrumRel('led', 640)).toBeCloseTo(0.5, 9);
    expect(spectrumRel('laser', 633)).toBe(1);
    expect(spectrumRel('laser', 650)).toBe(0);
    expect(spectrumRel('lamp', 800)).toBeCloseTo(1, 9);
    expect(spectrumRel('lamp', 450)).toBeGreaterThan(0.05);
  });
  it('Längen mit Einheit', () => {
    expect(lengthText(de, 2)).toBe('2 m');
    expect(lengthText(de, 0.0081)).toBe('8,1 mm');
    expect(lightRows(de, { source: 'lamp', D: 5, d0: 0.001, hidden: false })[3]![1]).toBe('alle Richtungen');
  });
});

describe('Anwendungen und Sicherheit', () => {
  it('Laufzeit hin und zurück', () => {
    expect(echoTime(18) * 1e9).toBeCloseTo(120.083, 2);
    expect(echoTime(MOON_M)).toBeCloseTo(2.564, 3);
    expect(distanceFromTime(echoTime(12.5))).toBeCloseTo(12.5, 9);
    const rows = useRows(de, { use: 'dist', d: 18, P: 0, spot: 1e-4, hidden: false });
    expect(num(rows[2]![1]!.replace('ns', ''))).toBeCloseTo(120.1, 1);
  });
  it('Strichcode reflektiert hell oder dunkel', () => {
    expect(reflectance(0)).toBe(BARS[0] ? 0.05 : 0.8);
    expect(reflectance(2)).toBeGreaterThan(0);
    for (let u = 0; u < 1; u += 0.037) expect([0.05, 0.8]).toContain(reflectance(u));
  });
  it('2 kW auf 100 µm: 2,5·10¹¹ W/m²', () => {
    expect(powerDensity(2000, 100e-6)).toBeCloseTo(2.546e11, -8);
  });
  it('Netzhaut: 1 mW Laser ist dichter als der Sonnenblick', () => {
    expect(retinaLaser(1)).toBeCloseTo(3.18e6, -4);
    expect(retinaSun(0.003)).toBeCloseTo(3.6e5, -4);
    expect(retinaLaser(1) / retinaSun(0.003)).toBeGreaterThan(5);
    expect(safetyRows(de, { mW: 1, pupil: 0.003, hidden: false })[1]![1]).toBe('2');
  });
  it('Klassen nach Leistung (vereinfacht)', () => {
    expect(POWERS.map((p) => classOf(Number(p)))).toEqual(['1', '2', '3R', '3B', '3B', '4']);
    expect(classOf(0.39)).toBe('1');
    expect(classOf(501)).toBe('4');
    expect(powerOf('5')).toBe(5);
    expect(powerOf('99999')).toBe(1);
    expect(powerOf(undefined)).toBe(1);
  });
});

describe('Eingaben und Beispiele', () => {
  it('unsinnige Werte werden abgefangen', () => {
    expect(bounded('abc', 1, 5, 3)).toBe(3);
    expect(bounded(-7, 1, 5, 3)).toBe(1);
    expect(bounded(1e9, 1, 5, 3)).toBe(5);
    expect(systemOf('7')).toBe('therm');
    expect(transitionOf('__proto__')).toBe('hene');
    expect(transitionOf('rubin')).toBe('rubin');
  });
  it('mindestens zwölf Beispiele, alle Werte passen zu den Parametern', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    const keys = new Map<string, (typeof sim.params)[number]>(sim.params.map((p) => [p.key, p]));
    for (const preset of PRESETS)
      for (const [k, v] of Object.entries(preset.values)) {
        const p = keys.get(k)!;
        expect(p, `${preset.id}.${k}`).toBeTruthy();
        if (p.type === 'choice') expect(p.options.map((o) => o.value), `${preset.id}.${k}`).toContain(v);
        if (p.type === 'number') {
          expect(v as number).toBeGreaterThanOrEqual(p.min);
          expect(v as number).toBeLessThanOrEqual(p.max);
          const steps = ((v as number) - p.min) / (p.step ?? 1);
          expect(Math.abs(steps - Math.round(steps)), `${preset.id}.${k}`).toBeLessThan(1e-6);
        }
      }
  });
});

describe('Aufgaben 1 bis 999', () => {
  const all = Array.from({ length: MAX_TASK }, (_, i) => makeTask(i + 1));
  it('Niveaus, Arten und eindeutige Antworten', () => {
    for (const t of all) {
      expect(t.kind).toBe((t.n - 1) % TASK_COUNT);
      expect(t.level).toBe(t.kind < 6 ? 'basic' : 'advanced');
      expect(t.photos.length).toBeGreaterThanOrEqual(2);
      for (const p of t.photos) expect(IMAGES[p.key]).toBeTruthy();
      expect(quizShots({ lang: 'de' }, t).length).toBeGreaterThanOrEqual(6);
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(new Set(t.options.map((o) => o.en)).size).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(0);
      } else expect(Number.isFinite(t.answer)).toBe(true);
    }
  });
  it('die Lösung wird angenommen, falsche Werte nicht', () => {
    for (const t of all) {
      if (t.options) {
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        const s = String(t.answer).replace('.', ',');
        expect(checkTask(t, s), `${t.n}`).toBe('ok');
        expect(checkTask(t, `${s} ${t.unit ?? ''}`), `${t.n}`).toBe('ok');
        expect(checkTask(t, String(t.answer * 1.2 + 1)), `${t.n}`).toBe('wrong');
      }
      expect(checkTask(t, 'x')).toBe('invalid');
      expect(checkTask(t, '')).toBe('invalid');
    }
  });
  it('die gerundete Lösung im Text führt zum Ziel, auch mit gerundeten Konstanten', () => {
    for (const t of all.filter((t) => !t.options)) {
      const nums = t.solution.de.match(/\d+,\d+|\d+/g)!;
      expect(nums.some((n) => checkTask(t, n) === 'ok'), `${t.n}: ${t.solution.de}`).toBe(true);
    }
  });
  it('Antworten aus den Zahlen der Frage nachrechenbar', () => {
    for (const t of all) {
      const q = (t.question.de.match(/\d+,\d+|\d+/g) ?? []).map((x) => Number(x.replace(',', '.')));
      if (t.kind === 0) expect(t.answer).toBeCloseTo(1239.84 / q[0]!, 1);
      if (t.kind === 2) expect(t.answer).toBeCloseTo((3e8 * q[0]! * 1e-9) / 2, 1);
      if (t.kind === 4) expect(t.answer).toBeCloseTo(q[0]! + q[1]! * q.at(-1)!, 1);
    }
  });
  it('kein „NaN“ und kein „undefined“ in Texten', () => {
    for (const t of all) expect(`${t.question.de}${t.question.en}${t.solution.de}${t.solution.en}`).not.toMatch(/NaN|undefined|Infinity/);
  });
  it('Nummern außerhalb werden begrenzt', () => {
    expect(makeTask(0).n).toBe(1);
    expect(makeTask(5000).n).toBe(MAX_TASK);
    expect(makeTask(Number.NaN).n).toBe(1);
  });
});
