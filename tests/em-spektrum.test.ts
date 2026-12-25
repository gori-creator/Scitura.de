import { describe, expect, it } from 'vitest';
import {
  am,
  checkTask,
  dipoleLength,
  fm,
  fmInstantFrequency,
  frequencyOf,
  GADGETS,
  isIonizing,
  makeTask,
  photonEnergyEv,
  regionOf,
  REGIONS,
  TARGETS,
  travelTime,
  wavelengthOf,
  amBandwidth,
  C_LIGHT,
  distanceOf,
  E_CHARGE,
  fmBandwidth,
  ION_EV,
  ION_RANGE_EV,
  lambdaOfEv,
  MARS_RANGE,
  monopoleLength,
  noise,
  PLANCK,
  realDipoleLength,
  SHORTENING,
} from '../src/simulations/physik/em-spektrum/model';
import { MAT_ORDER, passOf, RAY_ORDER, rayEnergy, RAYS, transmission } from '../src/simulations/physik/em-spektrum/effects';
import { KINDS, LEVELS, MAX_TASK, TASK_COUNT } from '../src/simulations/physik/em-spektrum/tasks';
import { IMAGES } from '../src/simulations/physik/em-spektrum/tiles';

describe('Elektromagnetisches Spektrum', () => {
  it('Bereiche schließen lückenlos aneinander an', () => {
    for (let k = 1; k < REGIONS.length; k++) expect(REGIONS[k]!.min).toBe(REGIONS[k - 1]!.max);
  });

  it('ordnet Wellenlängen richtig zu', () => {
    expect(regionOf(550e-9)).toBe('visible');
    expect(regionOf(10e-6)).toBe('ir');
    expect(regionOf(0.12)).toBe('micro');
    expect(regionOf(3)).toBe('radio');
    expect(regionOf(250e-9)).toBe('uv');
    expect(regionOf(0.1e-9)).toBe('xray');
    expect(regionOf(1e-13)).toBe('gamma');
  });

  it('Frequenz und Photonenenergie', () => {
    expect(frequencyOf(3)).toBeCloseTo(99.93e6, -4);
    expect(photonEnergyEv(500e-9)).toBeCloseTo(2.48, 2);
    expect(isIonizing(500e-9)).toBe(false);
    expect(isIonizing(50e-9)).toBe(true);
  });

  it('λ/2-Dipol für UKW 100 MHz ist etwa 1,5 m lang', () => {
    expect(dipoleLength(100e6)).toBeCloseTo(1.499, 3);
  });

  it('AM-Hüllkurve und FM-Momentanfrequenz', () => {
    // Bei sin(ω_s t) = 1 ist die Amplitude 1 + m
    const fs = 1;
    const fc = 20;
    const t = 0.25 + 1 / (4 * fc) - (0.25 / fc) * 0; // in der Nähe des Maximums der Hüllkurve
    expect(Math.abs(am(0.2625, fc, fs, 0.5))).toBeLessThanOrEqual(1.5 + 1e-9);
    expect(Math.abs(fm(t, fc, fs, 5))).toBeLessThanOrEqual(1);
    expect(fmInstantFrequency(0.25, fc, fs, 5)).toBeCloseTo(25, 10);
    expect(fmInstantFrequency(0.75, fc, fs, 5)).toBeCloseTo(15, 10);
  });
});

describe('Alltag und Laufzeit', () => {
  it('Geräte liegen im erwarteten Bereich', () => {
    const region = (id: keyof typeof GADGETS) => regionOf(wavelengthOf(GADGETS[id].f));
    expect(region('ukw')).toBe('radio');
    expect(region('mikro')).toBe('micro');
    expect(region('wlan')).toBe('micro');
    expect(region('fernbed')).toBe('ir');
    expect(region('lampe')).toBe('visible');
    expect(region('uvlampe')).toBe('uv');
    expect(region('roentgen')).toBe('xray');
    expect(isIonizing(wavelengthOf(GADGETS.roentgen.f))).toBe(true);
    expect(isIonizing(wavelengthOf(GADGETS.handy.f))).toBe(false);
  });
  it('Mikrowelle hat etwa 12 cm Wellenlänge', () => {
    expect(wavelengthOf(GADGETS.mikro.f)).toBeCloseTo(0.122, 3);
  });
  it('Licht braucht gut 8 Minuten von der Sonne und gut 1 s vom Mond', () => {
    expect(travelTime(TARGETS.sonne.d) / 60).toBeCloseTo(8.3, 1);
    expect(travelTime(TARGETS.mond.d)).toBeCloseTo(1.28, 2);
    expect(travelTime(TARGETS.gps.d)).toBeCloseTo(0.0674, 3);
  });
});

describe('Übung', () => {
  it('ist reproduzierbar und wechselt die Aufgabenarten', () => {
    expect(makeTask(7)).toEqual(makeTask(7));
    expect(new Set(Array.from({ length: 12 }, (_, i) => makeTask(i + 1).kind)).size).toBe(12);
  });
  it('erkennt die hinterlegte Antwort', () => {
    for (let i = 1; i <= 120; i++) {
      const t = makeTask(i);
      const v = t.tol === 0 ? String(t.answer) : String(Math.round(t.answer * 1000) / 1000).replace('.', ',');
      expect(checkTask(t, v)).toBe(true);
      expect(checkTask(t, String(t.answer * 3 + 1))).toBe(false);
      if (t.choices) expect(t.answer).toBeLessThanOrEqual(t.choices.length);
    }
    expect(checkTask(makeTask(1), 'MHz')).toBeNull();
  });
  it('Texte: deutsch mit Komma, englisch mit Punkt', () => {
    for (let i = 1; i <= 120; i++) {
      const t = makeTask(i);
      expect(t.text.en + t.solution.en).not.toMatch(/\d,\d/);
      expect(t.text.de + t.solution.de).not.toMatch(/\d\.\d/);
    }
  });
});

/* Unabhängig nachgerechnet: Konstanten hier selbst hingeschrieben (SI-Definitionen). */
const c = 299_792_458;
const h = 6.62607015e-34;
const e = 1.602176634e-19;

describe('Formeln, unabhängig nachgerechnet', () => {
  it('c, h und e sind die SI-Werte', () => {
    expect(C_LIGHT).toBe(c);
    expect(PLANCK).toBe(h);
    expect(E_CHARGE).toBe(e);
  });
  it('E = h · f in eV, und zurück zur Wellenlänge', () => {
    for (const lambda of [1e-12, 1e-10, 2.5e-7, 5e-7, 1e-5, 0.12, 3]) {
      expect(photonEnergyEv(lambda) / ((h * c) / lambda / e)).toBeCloseTo(1, 12);
      expect(lambdaOfEv(photonEnergyEv(lambda))).toBeCloseTo(lambda, 14);
      expect(frequencyOf(lambda) * lambda).toBeCloseTo(c, 4);
    }
    expect((h * c) / e / 1e-9).toBeCloseTo(1239.84, 1);
  });
  it('die Ionisationsgrenze liegt im Bereich 8 bis 12 eV, im fernen UV', () => {
    expect(ION_EV).toBeGreaterThanOrEqual(ION_RANGE_EV[0]);
    expect(ION_EV).toBeLessThanOrEqual(ION_RANGE_EV[1]);
    expect(regionOf(lambdaOfEv(ION_EV))).toBe('uv');
    // UV-B und UV-A schädigen die Haut, ionisieren aber nicht
    expect(isIonizing(300e-9)).toBe(false);
    expect(isIonizing(365e-9)).toBe(false);
    expect(isIonizing(wavelengthOf(GADGETS.wlan.f))).toBe(false);
  });
  it('Dipol, Verkürzung und Stabantenne', () => {
    expect(dipoleLength(300e6)).toBeCloseTo(c / 600e6, 10);
    expect(SHORTENING).toBeGreaterThan(0.9);
    expect(SHORTENING).toBeLessThan(1);
    expect(realDipoleLength(100e6)).toBeCloseTo((0.95 * c) / 2 / 100e6, 10);
    expect(monopoleLength(100e6)).toBeCloseTo(c / 4 / 100e6, 10);
  });
  it('Bandbreiten und Störsignal', () => {
    expect(amBandwidth(3)).toBe(6);
    expect(fmBandwidth(3, 5)).toBe(16);
    for (let i = 0; i < 500; i++) expect(Math.abs(noise(i))).toBeLessThanOrEqual(1);
    expect(noise(7)).toBe(noise(7));
  });
  it('AM schwankt in der Höhe, FM nicht', () => {
    const peak = (f: (t: number) => number, from: number, to: number) => Math.max(...Array.from({ length: 400 }, (_, i) => Math.abs(f(from + ((to - from) * i) / 399))));
    // Hüllkurve: bei sin(ω_s t) = ±1 ist die Amplitude 1 ± m
    expect(peak((t) => am(t, 40, 1, 0.6), 0.2, 0.3)).toBeCloseTo(1.6, 1);
    expect(peak((t) => am(t, 40, 1, 0.6), 0.7, 0.8)).toBeCloseTo(0.4, 1);
    expect(peak((t) => fm(t, 40, 1, 12), 0.2, 0.3)).toBeCloseTo(1, 2);
    expect(peak((t) => fm(t, 40, 1, 12), 0.7, 0.8)).toBeCloseTo(1, 2);
  });
  it('Laufzeiten: Mond, Sonne, geostationär, Mars', () => {
    expect(travelTime(384_400e3)).toBeCloseTo(1.282, 2);
    expect(travelTime(35_786e3)).toBeCloseTo(0.1194, 3);
    expect(travelTime(149.6e9) / 60).toBeCloseTo(8.32, 1);
    expect(travelTime(MARS_RANGE[0]) / 60).toBeCloseTo(3.0, 1);
    expect(travelTime(MARS_RANGE[1]) / 60).toBeCloseTo(22.3, 1);
    expect(distanceOf(1e-6)).toBeCloseTo(299.79, 1);
  });
});

describe('Wirkung: was durch welchen Stoff geht', () => {
  it('Schwächungsgesetz I = I₀ · e^(−µ · d)', () => {
    expect(transmission('blei', 'xray')).toBeLessThan(1e-9);
    expect(transmission('blei', 'gamma')).toBeCloseTo(Math.exp(-1.25 * 0.5), 10);
    expect(transmission('luft', 'gamma')).toBeNull();
    for (const mat of MAT_ORDER) {
      const x = transmission(mat, 'xray');
      if (x === null) continue;
      // härtere Strahlung kommt besser durch
      expect(transmission(mat, 'gamma')!).toBeGreaterThan(x);
      expect(x).toBeLessThanOrEqual(1);
    }
  });
  it('Glas, Metall und Atmosphäre', () => {
    expect(passOf('glas', 'light')).toBe(2);
    expect(passOf('glas', 'uv')).toBe(0);
    expect(passOf('glas', 'ir')).toBe(0);
    for (const ray of ['radio', 'micro', 'ir', 'light', 'uv'] as const) expect(passOf('alu', ray)).toBe(0);
    expect(passOf('alu', 'xray')).toBe(2);
    expect(passOf('blei', 'xray')).toBe(0);
    expect(passOf('luft', 'xray')).toBe(0);
    expect(passOf('luft', 'gamma')).toBe(0);
  });
  it('jede Strahlung liegt im passenden Bereich', () => {
    const expected = { radio: 'radio', micro: 'micro', ir: 'ir', light: 'visible', uv: 'uv', xray: 'xray', gamma: 'xray' } as const;
    for (const id of RAY_ORDER) {
      // 662 keV sind 1,9 pm: Gamma nach der Entstehung (Kernzerfall)
      if (id === 'gamma') expect(RAYS[id].lambda).toBeLessThan(1e-11);
      else expect(regionOf(RAYS[id].lambda)).toBe(expected[id]);
    }
    expect(rayEnergy('xray') / 1000).toBeCloseTo(60, 3);
    expect(rayEnergy('gamma') / 1000).toBeCloseTo(662, 2);
  });
});

describe('Übung: alle Aufgaben', () => {
  const all = Array.from({ length: MAX_TASK }, (_, i) => makeTask(i + 1));
  it('jede der zwölf Arten auf ihrem Niveau', () => {
    expect(KINDS.length).toBe(TASK_COUNT);
    expect(KINDS.filter((k) => LEVELS[k] === 'basic').length).toBe(6);
    for (const t of all.slice(0, 48)) expect(t.level).toBe(LEVELS[t.kind]);
  });
  it('Lösungen sind eindeutig und werden angenommen', () => {
    for (const t of all) {
      expect(Number.isFinite(t.answer)).toBe(true);
      expect(t.text.de.length).toBeGreaterThan(10);
      expect(t.photos.length).toBeGreaterThan(0);
      for (const p of t.photos) expect(IMAGES[p]).toBeDefined();
      if (t.choices) {
        expect(new Set(t.choices.map((x) => x.de)).size).toBe(t.choices.length);
        expect(new Set(t.choices.map((x) => x.en)).size).toBe(t.choices.length);
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
      } else {
        expect(checkTask(t, String(Math.round(t.answer * 1000) / 1000))).toBe(true);
        expect(t.answer).toBeGreaterThan(0);
      }
    }
  });
  it('rechnet Frequenz, Länge, Laufzeit, Dipol und Echo selbst nach', () => {
    const val = (s: string, re: RegExp) => Number(re.exec(s)![1]!.replace(/ /g, '').replace(',', '.'));
    for (const t of all.slice(0, 240)) {
      const de = t.text.de;
      if (t.kind === 'freq') {
        const len = val(de, /Wellenlänge ([\d,]+) (?:cm|m)\b/);
        const m = / cm\?|Wellenlänge [\d,]+ cm/.test(de) ? len / 100 : len;
        expect(t.answer).toBeCloseTo(3e8 / m / 1e6, 6);
      }
      if (t.kind === 'lambda') {
        const f = val(de, /mit ([\d,]+) (?:G|M)Hz/) * (de.includes('GHz') ? 1e9 : 1e6);
        expect(t.answer).toBeCloseTo((3e8 / f) * 100, 6);
      }
      if (t.kind === 'photon') expect(t.answer).toBeCloseTo(1240 / val(de, /λ = (\d+) nm/), 6);
      if (t.kind === 'dipole') expect(t.answer).toBeCloseTo((3e8 / (val(de, /für (\d+) MHz/) * 1e6) / 2) * 100, 6);
      if (t.kind === 'echo') expect(t.answer).toBeCloseTo((3e8 * val(de, /Flugzeugs (\d+) µs/) * 1e-6) / 2, 6);
    }
  });
  it('die Skizze nennt nie die Lösung', () => {
    for (const t of all.slice(0, 240)) {
      if (t.choices) continue;
      const sketch = JSON.stringify(t.sketch);
      expect(sketch).toContain('?');
      const shown = String(Math.round(t.answer * 100) / 100).replace('.', ',');
      if (shown.length > 2) expect(sketch).not.toContain(`= ${shown}`);
    }
  });
  it('krumme Eingaben aus Links', () => {
    expect(makeTask(Number.NaN)).toEqual(makeTask(1));
    expect(makeTask(-5)).toEqual(makeTask(1));
    expect(makeTask(1e9)).toEqual(makeTask(MAX_TASK));
    for (const bad of ['', ' ', 'abc', 'MHz', '--2', '2,3,4']) expect(checkTask(makeTask(1), bad)).toBeNull();
  });
});
