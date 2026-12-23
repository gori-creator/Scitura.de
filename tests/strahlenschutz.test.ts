import { describe, expect, it } from 'vitest';
import {
  alphaRangeAir,
  alphaRangeTissue,
  alphaTransmission,
  BACKGROUND,
  balance,
  betaRange,
  betaRangeMass,
  betaTransmission,
  bremsFraction,
  CT_DOSE,
  DENSITY,
  deterministicEffect,
  distanceFactor,
  DOSE_STEPS,
  doseChain,
  EXAM,
  expectedRate,
  GAMMA_ENERGY,
  gammaTransmission,
  halfValueLayer,
  heating,
  LIMITS,
  massAttenuation,
  measure,
  modelCases,
  NATURAL,
  NATURAL_TOTAL,
  ORGANS,
  poisson,
  pointDoseRate,
  radonDose,
  round2,
  ruleDose,
  SERIES_CM,
  series,
  thicknessFor,
  W_R,
  W_T,
  type Organ,
  type Radiation,
} from '../src/simulations/physik/strahlenschutz/model';
import { seededRandom, formatNumber } from '../src/sim-core';
import { checkTask, makeTask, MAX_TASK, TASK_COUNT } from '../src/simulations/physik/strahlenschutz/tasks';
import { PRESETS } from '../src/simulations/physik/strahlenschutz/presets';
import { IMAGES } from '../src/simulations/physik/strahlenschutz/tiles';
import simulation from '../src/simulations/physik/strahlenschutz';
import { steps } from '../src/simulations/physik/strahlenschutz/scene-dose';
import { factRows } from '../src/simulations/physik/strahlenschutz/scene-shield';
import { sampleRates } from '../src/simulations/physik/strahlenschutz/scene-rules';
import { guessRate, shownRate } from '../src/simulations/physik/strahlenschutz/scene-distance';
import { caseInfo } from '../src/simulations/physik/strahlenschutz/scene-effect';

const fmt = (lang: 'de' | 'en') => ({ num: (x: number, d = 2) => formatNumber(x, lang, { decimals: d }), fixed: (x: number, d = 2) => formatNumber(x, lang, { decimals: d, fixed: true }) });

describe('Abstandsgesetz und A-Regeln', () => {
  it('doppelter Abstand: ein Viertel, dreifacher: ein Neuntel', () => {
    expect(distanceFactor(20, 10)).toBeCloseTo(0.25, 12);
    expect(distanceFactor(30, 10)).toBeCloseTo(1 / 9, 12);
    expect(distanceFactor(5, 10)).toBeCloseTo(4, 12);
    expect(distanceFactor(0, 10)).toBe(0);
  });
  it('multipliziert die Faktoren der Regeln', () => {
    const f = ruleDose({ h0: 20, r: 2, t: 3, layers: 2, activity: 50 });
    // 20 · 1/4 · 1/4 · 1/2 = 0,625 µSv/h, mal 3 h = 1,875 µSv
    expect(f.rate).toBeCloseTo(0.625, 12);
    expect(f.dose).toBeCloseTo(1.875, 12);
  });
  it('Punktquelle: 370 kBq Cs-137 in 10 cm etwa 2,9 µSv/h', () => {
    expect(pointDoseRate('cs137', 0.37, 0.1)).toBeCloseTo(2.85, 1);
    expect(pointDoseRate('co60', 1, 1)).toBeCloseTo(0.306, 6);
    expect(pointDoseRate('tc99m', 1, 0)).toBe(0);
  });
});

describe('Zählrohr und Statistik', () => {
  it('erwartete Rate mit Nullrate', () => {
    expect(expectedRate(400, 10)).toBeCloseTo(400 + BACKGROUND, 12);
    expect(expectedRate(400, 20)).toBeCloseTo(100 + BACKGROUND, 12);
    expect(expectedRate(400, 40, 0)).toBeCloseTo(25, 12);
  });
  it('Poisson: Mittelwert und Varianz stimmen ungefähr', () => {
    for (const mean of [3, 200]) {
      const random = seededRandom(5);
      const data = Array.from({ length: 4000 }, () => poisson(mean, random));
      const m = data.reduce((a, b) => a + b, 0) / data.length;
      const variance = data.reduce((a, b) => a + (b - m) ** 2, 0) / data.length;
      expect(Math.abs(m - mean)).toBeLessThan(mean * 0.05);
      expect(Math.abs(variance - mean)).toBeLessThan(mean * 0.12);
    }
    expect(poisson(0, seededRandom(1))).toBe(0);
  });
  it('Messungen sind reproduzierbar und nachrechenbar', () => {
    const a = measure(400, 20, 60, 3);
    expect(measure(400, 20, 60, 3)).toEqual(a);
    expect(a.rate).toBeCloseTo(a.counts / 60, 12);
    expect(a.net).toBeCloseTo(a.rate - BACKGROUND, 12);
    expect(a.error).toBeCloseTo(Math.sqrt(a.counts) / 60, 12);
    expect(measure(400, 20, 60, 4).counts).not.toBe(a.counts);
    expect(series(400, 60, 1).map((m) => m.r)).toEqual([...SERIES_CM]);
  });
  it('Messreihe folgt 1/r², nicht 1/r', () => {
    for (const m of series(400, 60, 7)) {
      const law = expectedRate(400, m.r, 0);
      const guess = guessRate({ c0: 400, net: true }, m.r);
      if (m.r > 10) expect(Math.abs(shownRate({ net: true }, m) - law)).toBeLessThan(Math.abs(shownRate({ net: true }, m) - guess));
    }
  });
});

describe('Gammaschwächung', () => {
  it('Halbwertsdicken bei 662 keV (NIST-Werte, schmales Bündel)', () => {
    expect(halfValueLayer('lead', 'cs137')).toBeCloseTo(5.5, 0);
    expect(halfValueLayer('concrete', 'cs137') / 10).toBeCloseTo(3.8, 1);
    expect(halfValueLayer('water', 'cs137') / 10).toBeCloseTo(8.1, 1);
    expect(halfValueLayer('lead', 'co60')).toBeCloseTo(10.4, 1);
    expect(halfValueLayer('lead', 'tc99m')).toBeLessThan(0.4);
  });
  it('interpoliert zwischen den Tabellenwerten und trifft Stützstellen', () => {
    expect(massAttenuation('lead', 1.0)).toBeCloseTo(0.07102, 8);
    expect(massAttenuation('water', 0.662)).toBeLessThan(0.08956);
    expect(massAttenuation('water', 0.662)).toBeGreaterThan(0.07865);
    expect(massAttenuation('lead', 9)).toBeCloseTo(0.05222, 8);
    expect(GAMMA_ENERGY.co60).toBe(1.25);
    expect(DENSITY.lead).toBe(11.35);
  });
  it('halbiert je Halbwertsdicke und wird nie null', () => {
    const h = halfValueLayer('lead', 'cs137');
    for (const n of [0, 1, 2, 5, 10]) expect(gammaTransmission('lead', 'cs137', n * h)).toBeCloseTo(0.5 ** n, 10);
    expect(gammaTransmission('lead', 'co60', 500)).toBeGreaterThan(0);
    expect(gammaTransmission('lead', 'cs137', -3)).toBe(1);
  });
  it('rechnet die nötige Dicke aus', () => {
    expect(thicknessFor(5, 0.5)).toBeCloseTo(5, 12);
    expect(thicknessFor(5, 0.01)).toBeCloseTo(5 * 6.644, 2);
    expect(thicknessFor(5, 1)).toBe(0);
    expect(thicknessFor(5, 0)).toBe(0);
  });
});

describe('Beta und Alpha', () => {
  it('Reichweite nach Katz und Penfold', () => {
    expect(betaRangeMass(2.28)).toBeCloseTo(1.095, 2);
    expect(betaRange('sr90', 'aluminium')).toBeCloseTo(4.06, 1);
    expect(betaRange('sr90', 'air') / 1000).toBeCloseTo(9.1, 0);
    expect(betaRange('c14', 'water')).toBeLessThan(0.4);
    expect(betaRangeMass(3)).toBeCloseTo((530 * 3 - 106) / 1000, 9);
    expect(betaRangeMass(0)).toBe(0);
  });
  it('lässt ab der Reichweite nichts mehr durch', () => {
    const r = betaRange('sr90', 'aluminium');
    expect(betaTransmission('sr90', 'aluminium', 0)).toBe(1);
    expect(betaTransmission('sr90', 'aluminium', r)).toBe(0);
    expect(betaTransmission('sr90', 'aluminium', r * 0.99)).toBeGreaterThan(0);
  });
  it('erzeugt in Blei mehr Bremsstrahlung als in Plexiglas', () => {
    expect(bremsFraction('sr90', 'lead')).toBeGreaterThan(bremsFraction('sr90', 'plexiglass') * 10);
    expect(bremsFraction('sr90', 'aluminium')).toBeCloseTo(3.5e-4 * 13 * 2.28, 12);
  });
  it('Alphateilchen: etwa 4 cm in Luft, Bruchteile eines Millimeters in Gewebe', () => {
    expect(alphaRangeAir('am241')).toBeCloseTo(4.1, 1);
    expect(alphaRangeTissue('am241')).toBeGreaterThan(0.03);
    expect(alphaRangeTissue('am241')).toBeLessThan(0.07);
    expect(alphaTransmission('am241', 2, false)).toBe(1);
    expect(alphaTransmission('am241', 5, false)).toBe(0);
    expect(alphaTransmission('am241', 1, true)).toBe(0);
  });
});

describe('Dosisgrößen', () => {
  it('Wichtungsfaktoren nach ICRP 103', () => {
    expect(W_R).toEqual({ gamma: 1, beta: 1, proton: 2, alpha: 20 });
    expect(Object.values(W_T).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(W_T.lung).toBe(0.12);
    expect(W_T.gonads).toBe(0.08);
    expect(W_T.skin).toBe(0.01);
    expect(ORGANS).toHaveLength(16);
  });
  it('rechnet die Kette D → H → E', () => {
    const c = doseChain(2, 1.5, 'alpha', 'lung');
    expect(c.energy).toBeCloseTo(3, 12);
    expect(c.equivalent).toBeCloseTo(40, 12);
    expect(c.effective).toBeCloseTo(4.8, 12);
    expect(doseChain(1, 70, 'gamma', 'body').effective).toBe(1);
    expect(doseChain(-5, 70, 'gamma', 'body').effective).toBe(0);
  });
  it('die Organbeiträge ergeben bei gleicher Dosis die Ganzkörperdosis', () => {
    const sum = (Object.keys(W_T) as Exclude<Organ, 'body'>[]).reduce((s, o) => s + doseChain(3, 1, 'gamma', o).effective, 0);
    expect(sum).toBeCloseTo(3, 12);
  });
  it('4 Gy erwärmen Wasser nur um rund ein Tausendstel Grad', () => {
    expect(heating(4)).toBeCloseTo(0.00096, 5);
  });
  it('Anzeige: Die Schritte der Ansicht passen zu den gezeigten Zahlen', () => {
    for (const radiation of ['gamma', 'beta', 'proton', 'alpha'] as Radiation[]) {
      const s = { d: 2.5, mass: 1.2, radiation, organ: 'lung' as Organ, hidden: false };
      const list = steps({ lang: 'de', fmt: fmt('de') as never, th: { series: ['', '', '', '', '', ''] } as never }, s);
      expect(list).toHaveLength(4);
      expect(list[0]!.value).toBe('3 mJ');
      expect(list[2]!.calc).toContain(String(W_R[radiation]));
    }
  });
});

describe('Alltag und Grenzwerte', () => {
  const personal = { radon: 50, flights: 0, dental: 0, chest: 0, ct: 'none' as const };
  it('natürliche Dosis 2,1 mSv', () => {
    expect(NATURAL.radon + NATURAL.cosmic + NATURAL.ground + NATURAL.food).toBeCloseTo(NATURAL_TOTAL, 12);
    expect(balance(personal).total).toBe(2.1);
    expect(radonDose(100)).toBeCloseTo(2.2, 12);
  });
  it('die angezeigte Summe geht mit den gerundeten Zeilen auf', () => {
    const random = seededRandom(11);
    for (let i = 0; i < 500; i++) {
      const b = balance({
        radon: 10 + Math.round(random() * 59) * 10,
        flights: Math.floor(random() * 21),
        dental: Math.floor(random() * 11),
        chest: Math.floor(random() * 6),
        ct: (['none', 'head', 'chest', 'abdomen'] as const)[Math.floor(random() * 4)]!,
      });
      expect(round2(b.rows.reduce((s, r) => s + r.dose, 0))).toBe(b.total);
      expect(round2(b.natural + b.travel + b.medical)).toBe(b.total);
    }
  });
  it('Werte für Untersuchungen und Grenzwerte', () => {
    expect(CT_DOSE).toEqual({ none: 0, head: EXAM.ctHead, chest: EXAM.ctChest, abdomen: EXAM.ctAbdomen });
    expect(LIMITS).toEqual({ public: 1, worker: 20, career: 400 });
  });
});

describe('Wirkung', () => {
  it('Schwellen: unter 500 mSv keine sofortigen Beschwerden', () => {
    expect(deterministicEffect(100)).toBe('none');
    expect(deterministicEffect(500)).toBe('blood');
    expect(deterministicEffect(1000)).toBe('sickness');
    expect(deterministicEffect(6000)).toBe('severe');
  });
  it('lineares Modell: 5 % je Sievert', () => {
    expect(modelCases(100)).toBeCloseTo(50, 10);
    expect(modelCases(20)).toBeCloseTo(10, 10);
    expect(modelCases(0)).toBe(0);
    expect(caseInfo(1)).toBe('tooSmall');
    expect(caseInfo(100)).toBe('model');
    expect(caseInfo(4000)).toBe('tooHigh');
    expect(DOSE_STEPS).toContain(100);
  });
});

describe('Anzeige und Aufgaben', () => {
  it('Tabelle der Abschirmung nennt bei verdeckter Lösung keine Ergebnisse', () => {
    const state = { ray: 'gamma' as const, alpha: 'am241' as const, air: 2, paper: false, beta: 'sr90' as const, betaMat: 'aluminium' as const, betaD: 1, gamma: 'cs137' as const, gammaMat: 'lead' as const, gammaD: 11, hidden: true };
    const rows = factRows({ lang: 'de', fmt: fmt('de') as never }, state);
    expect(rows.filter((r) => r[1] === '?')).toHaveLength(3);
    const open = factRows({ lang: 'de', fmt: fmt('de') as never }, { ...state, hidden: false });
    expect(open[1]![1]).toContain('mm');
  });
  it('Bestrahlter Apfel zeigt ohne Quelle nur die Nullrate', () => {
    expect(sampleRates({ source: false, washed: false }).irradiated).toBe(BACKGROUND);
    expect(sampleRates({ source: false, washed: false }).contaminated).toBeGreaterThan(BACKGROUND);
    expect(sampleRates({ source: false, washed: true }).contaminated).toBe(BACKGROUND);
  });
  it('alle Aufgaben 1–999: Lösung wird angenommen, Antworten eindeutig', () => {
    for (let n = 1; n <= MAX_TASK; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe((n - 1) % TASK_COUNT);
      expect(t.level).toBe(t.kind < 6 ? 'basic' : 'advanced');
      expect(t.photos.length).toBeGreaterThanOrEqual(2);
      for (const lang of ['de', 'en'] as const) {
        expect(t.question[lang].length).toBeGreaterThan(10);
        expect(t.solution[lang].length).toBeGreaterThan(10);
      }
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(new Set(t.options.map((o) => o.en)).size).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(Number.isFinite(t.answer)).toBe(true);
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer).replace('.', ','))).toBe('ok');
        expect(checkTask(t, String(t.answer * 1.2 + 1))).toBe('wrong');
      }
      expect(checkTask(t, '')).toBe('invalid');
      expect(checkTask(t, 'x')).toBe('invalid');
    }
  });
  it('Lösungstexte nennen die verlangte Zahl', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      if (t.options) continue;
      const shown = formatNumber(t.answer, 'de', { decimals: 4 });
      const two = formatNumber(t.answer, 'de', { decimals: 2 });
      expect(t.solution.de.includes(shown) || t.solution.de.includes(two), `${n}: ${t.solution.de}`).toBe(true);
    }
  });
  it('fängt unsinnige Aufgabennummern ab', () => {
    expect(makeTask(-5).n).toBe(1);
    expect(makeTask(1e9).n).toBe(MAX_TASK);
    expect(makeTask(Number.NaN).n).toBe(1);
  });
  it('Beispiele benutzen nur bekannte Parameter und gültige Werte', () => {
    const params = new Map<string, (typeof simulation.params)[number]>(simulation.params.map((p) => [p.key, p]));
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    for (const preset of PRESETS) {
      for (const [key, value] of Object.entries(preset.values)) {
        const p = params.get(key)!;
        expect(p, `${preset.id}.${key}`).toBeDefined();
        if (p.type === 'choice') expect(p.options.map((o) => o.value)).toContain(value);
        if (p.type === 'number') {
          expect(value as number).toBeGreaterThanOrEqual(p.min);
          expect(value as number).toBeLessThanOrEqual(p.max);
          const steps = ((value as number) - p.min) / p.step;
          expect(Math.abs(steps - Math.round(steps)), `${preset.id}.${key}`).toBeLessThan(1e-9);
        }
      }
    }
  });
  it('hat sieben Ansichten und Bilder mit WebP-Namen', () => {
    const mode = simulation.params.find((p) => p.key === 'mode')!;
    expect(mode.type === 'choice' && mode.options).toHaveLength(7);
    for (const file of Object.values(IMAGES)) expect(file).toMatch(/\.webp$/);
  });
});
