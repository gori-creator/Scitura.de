/** Röntgenstrahlung: Lehrbuchwerte unabhängig nachgerechnet, Grenzfälle, Aufgaben und Tabellen. */
import { describe, expect, it } from 'vitest';
import { formatNumber, Formatter } from '../src/sim-core';
import {
  ANODES,
  betaClassic,
  betaRel,
  bounded,
  braggAngle,
  braggLambda,
  bremsEnergy,
  bremsLambda,
  comptonElectron,
  comptonLambda,
  comptonShift,
  contrastOf,
  counterRate,
  CRYSTALS,
  currentOf,
  DENSITY,
  efficiency,
  ELEMENTS,
  ENERGIES,
  energyChoice,
  halfValue,
  hasLines,
  HC,
  identify,
  imageAt,
  lambdaMin,
  lambdaOf,
  layersAt,
  lineStrength,
  MASS_ATT,
  moseleyError,
  moseleyKa,
  moseleyZ,
  muOf,
  pathDifference,
  planckFrom,
  powerBalance,
  PROBES,
  probeElement,
  recoilAngle,
  spectrumEnergy,
  spectrumLambda,
  transmission,
  twoWaveAmplitude,
  type Phantom,
} from '../src/simulations/physik/roentgen/model';
import { tubeRows } from '../src/simulations/physik/roentgen/scene-tube';
import { lambdaAxisMax, samples, spectrumRows } from '../src/simulations/physik/roentgen/scene-spectrum';
import { moseleyRows, solved } from '../src/simulations/physik/roentgen/scene-moseley';
import { braggRows } from '../src/simulations/physik/roentgen/scene-bragg';
import { brightness, percent, xrayRows } from '../src/simulations/physik/roentgen/scene-xray';
import { comptonRows } from '../src/simulations/physik/roentgen/scene-compton';
import { quizShots } from '../src/simulations/physik/roentgen/scene-quiz';
import { checkTask, makeTask, MAX_TASK, TASK_COUNT } from '../src/simulations/physik/roentgen/tasks';
import { IMAGES } from '../src/simulations/physik/roentgen/tiles';
import { PRESETS } from '../src/simulations/physik/roentgen/presets';
import sim from '../src/simulations/physik/roentgen';

const de = { lang: 'de' as const, fmt: new Formatter('de') };
const num = (s: string): number => Number(s.replace(/\./g, '').replace(',', '.').replace('−', '-').replace(/[^\d.-]/g, ''));

describe('Konstanten und Röhre', () => {
  it('h·c, Grenzwellenlänge und Planck-Konstante', () => {
    expect(HC).toBeCloseTo(1239.842, 3);
    expect(lambdaMin(30)).toBeCloseTo(41.328, 2);
    expect(lambdaMin(100)).toBeCloseTo(12.398, 2);
    expect(planckFrom(40, lambdaMin(40))).toBeCloseTo(6.62607015e-34, 40);
    expect(lambdaOf(lambdaOf(17.479))).toBeCloseTo(17.479, 10);
  });
  it('relativistisches Tempo liegt unter dem klassischen', () => {
    expect(betaRel(100)).toBeCloseTo(0.5482, 3);
    expect(betaClassic(100)).toBeCloseTo(0.6256, 3);
    expect(betaRel(511)).toBeCloseTo(Math.sqrt(3) / 2, 4);
    for (const U of [5, 40, 150]) expect(betaRel(U)).toBeLessThan(betaClassic(U));
  });
  it('Wirkungsgrad und Leistungsbilanz', () => {
    expect(efficiency(100, 74)).toBeCloseTo(0.00814, 5);
    const b = powerBalance(100, 20, 74);
    expect(b.input).toBe(2000);
    expect(b.xray + b.heat).toBeCloseTo(b.input, 9);
    expect(b.electrons).toBeCloseTo(1.248e17, -14);
    expect(powerBalance(40, 0, 42).input).toBe(0);
    expect(currentOf('off')).toBe(0);
    expect(currentOf('quatsch')).toBe(10);
  });
  it('Zahlen der Tabelle: Strahlung und Wärme ergeben zusammen die Leistung', () => {
    for (const a of Object.values(ANODES))
      for (let U = 5; U <= 150; U += 7)
        for (const I of [0, 5, 10, 20]) {
          const rows = tubeRows(de, { anode: a, U, I, heating: 'mid', hidden: false });
          const P = num(rows[4]![1]!.replace('W', ''));
          const x = num(rows[5]![1]!.replace('W', ''));
          const heat = num(rows[6]![1]!.replace('W', ''));
          expect(P).toBe(U * I);
          expect(Math.abs(x + heat - P)).toBeLessThan(0.011);
          expect(x).toBeCloseTo(powerBalance(U, I, a.Z).xray, 1);
          expect(heat).toBeCloseTo(powerBalance(U, I, a.Z).heat, 1);
        }
  });
  it('im Aufgabenmodus verdeckt', () => {
    const rows = tubeRows(de, { anode: ANODES.w, U: 80, I: 10, heating: 'mid', hidden: true });
    expect(rows[6]![1]).toBe('?');
  });
});

describe('Spektrum', () => {
  it('nichts unterhalb λ_min, Kramers-Maximum bei 1,5·λ_min', () => {
    const U = 40;
    const lm = lambdaMin(U);
    expect(bremsLambda(lm * 0.99, U, 42)).toBe(0);
    let best = 0;
    let at = 0;
    for (let l = lm; l < 6 * lm; l += 0.01) {
      const v = bremsLambda(l, U, 42);
      if (v > best) [best, at] = [v, l];
    }
    expect(at / lm).toBeCloseTo(1.5, 2);
  });
  it('über der Energie eine Gerade', () => {
    expect(bremsEnergy(10, 40, 42) - bremsEnergy(20, 40, 42)).toBe(bremsEnergy(20, 40, 42) - bremsEnergy(30, 40, 42));
    expect(bremsEnergy(41, 40, 42)).toBe(0);
    expect(bremsEnergy(-1, 40, 42)).toBe(0);
  });
  it('Linien erst über der K-Kante, Höhe wächst mit dem Strom', () => {
    expect(hasLines(19, ANODES.mo)).toBe(false);
    expect(hasLines(21, ANODES.mo)).toBe(true);
    expect(lineStrength(19, ANODES.mo)).toBe(0);
    const l = lambdaOf(ANODES.mo.Ka);
    expect(spectrumLambda(l, 35, ANODES.mo)).toBeGreaterThan(2 * spectrumLambda(l * 1.1, 35, ANODES.mo));
    expect(spectrumLambda(l, 35, ANODES.mo, 20)).toBeCloseTo(2 * spectrumLambda(l, 35, ANODES.mo, 10), 9);
    expect(spectrumLambda(l, 35, ANODES.mo, 0)).toBe(0);
    expect(spectrumEnergy(ANODES.mo.Ka, 35, ANODES.mo)).toBeGreaterThan(spectrumEnergy(15, 35, ANODES.mo));
  });
  it('Achse, Abtastung und Tabelle', () => {
    for (const a of Object.values(ANODES))
      for (const U of [5, 20, 40, 100, 150]) {
        const s = { anode: a, U, I: 10, U2: 0, axis: 'l' as const, hidden: false };
        const max = lambdaAxisMax(s);
        expect(max).toBeGreaterThan(1.5 * lambdaMin(U));
        const pts = samples(s, U, max);
        expect(pts.every((q) => Number.isFinite(q[1]) && q[1] >= 0)).toBe(true);
        if (hasLines(U, a)) expect(max).toBeGreaterThan(lambdaOf(a.Ka));
        const rows = spectrumRows(de, s);
        expect(rows[0]![1]).toBe(`${de.fmt.num(lambdaMin(U), 2)} pm`);
        expect(rows[4]![1]).toBe(hasLines(U, a) ? `${de.fmt.num(lambdaOf(a.Ka), 1)} pm` : 'keine');
      }
    expect(spectrumRows(de, { anode: ANODES.mo, U: 30, I: 10, U2: 45, axis: 'l', hidden: false })).toHaveLength(7);
  });
});

describe('Moseley', () => {
  it('Kupfer: 8,00 keV nach der Näherung', () => {
    expect(moseleyKa(29)).toBeCloseTo(8.0, 2);
    expect(moseleyZ(moseleyKa(42))).toBeCloseTo(42, 9);
  });
  it('die Näherung ist nicht exakt: Wolfram rund 8 % daneben', () => {
    const w = ELEMENTS.find((e) => e.Z === 74)!;
    expect(moseleyError(w)).toBeCloseTo(-8.3, 0);
    expect(Math.abs(moseleyError(ELEMENTS.find((e) => e.Z === 29)!))).toBeLessThan(1);
  });
  it('Elemente steigen mit Z, Kα ebenfalls; Identifizieren stimmt', () => {
    for (let i = 1; i < ELEMENTS.length; i++) {
      expect(ELEMENTS[i]!.Z).toBeGreaterThan(ELEMENTS[i - 1]!.Z);
      expect(ELEMENTS[i]!.Ka).toBeGreaterThan(ELEMENTS[i - 1]!.Ka);
    }
    for (const e of ELEMENTS) expect(identify(e.Ka + 0.01).Z).toBe(e.Z);
    for (let n = 1; n <= PROBES.length; n++) expect(PROBES).toContain(probeElement(n).Z);
    expect(probeElement(-3).Z).toBe(PROBES[0]);
    expect(probeElement(999).Z).toBe(PROBES[PROBES.length - 1]);
  });
  it('Probe: erst nach richtiger Wahl aufgelöst', () => {
    const s = { Z: 29, root: true, probe: true, probeNr: 1, hidden: false };
    expect(solved(s)).toBe(false);
    expect(moseleyRows(de, s)[3]![1]).toBe('?');
    const ok = { ...s, Z: probeElement(1).Z };
    expect(solved(ok)).toBe(true);
    expect(moseleyRows(de, ok)[4]![1]).toContain('passt');
  });
});

describe('Bragg', () => {
  it('Molybdän-Kα am LiF: θ = 10,14°', () => {
    const l = lambdaOf(ANODES.mo.Ka);
    expect(l).toBeCloseTo(70.93, 2);
    expect(braggAngle(l, CRYSTALS.lif.d)).toBeCloseTo(10.14, 2);
    expect(braggAngle(l, CRYSTALS.lif.d, 2)).toBeCloseTo(20.61, 1);
    expect(braggAngle(500, CRYSTALS.lif.d)).toBeNull();
  });
  it('Gangunterschied, Verstärkung, Umkehrung', () => {
    expect(pathDifference(30, 200)).toBeCloseTo(200, 9);
    expect(braggLambda(30, 200, 2)).toBeCloseTo(100, 9);
    expect(twoWaveAmplitude(70, 70)).toBeCloseTo(1, 9);
    expect(twoWaveAmplitude(35, 70)).toBeCloseTo(0, 9);
  });
  it('Zählrate hat ihr Maximum beim Bragg-Winkel', () => {
    const th = braggAngle(lambdaOf(ANODES.mo.Ka), CRYSTALS.lif.d)!;
    const at = counterRate(th, CRYSTALS.lif.d, 35, ANODES.mo);
    expect(at).toBeGreaterThan(2 * counterRate(th + 1.5, CRYSTALS.lif.d, 35, ANODES.mo));
    expect(counterRate(th, CRYSTALS.lif.d, 35, ANODES.mo, 0)).toBe(0);
  });
  it('Tabelle passt zum Winkel', () => {
    for (let th = 2; th <= 40; th += 1.7) {
      const rows = braggRows(de, { crystal: CRYSTALS.lif, th, anode: ANODES.mo, U: 35, I: 10, scan: 1, hidden: false });
      const path = num(rows[2]![1]!.replace('pm', ''));
      expect(path).toBeCloseTo(2 * 201.4 * Math.sin((th * Math.PI) / 180), 1);
      expect(rows[3]![1]).toBe(rows[2]![1]);
    }
  });
});

describe('Schwächung und Durchleuchten', () => {
  it('Tabellenwerte sind vollständig und fallen mit der Energie (außer Blei an der K-Kante)', () => {
    for (const [m, list] of Object.entries(MASS_ATT)) {
      expect(list).toHaveLength(ENERGIES.length);
      if (m !== 'lead') for (let i = 1; i < list.length; i++) expect(list[i]!).toBeLessThan(list[i - 1]!);
    }
    expect(MASS_ATT.lead[6]!).toBeGreaterThan(MASS_ATT.lead[5]!);
    expect(DENSITY.bone).toBeGreaterThan(DENSITY.tissue);
  });
  it('Wasser bei 60 keV: μ = 0,206 1/cm, Halbwertsdicke 3,37 cm', () => {
    expect(muOf('water', 60)).toBeCloseTo(0.2059, 4);
    expect(halfValue(muOf('water', 60))).toBeCloseTo(3.37, 2);
    expect(transmission(muOf('tissue', 60), 8)).toBeCloseTo(0.176, 3);
    expect(transmission(1, 0)).toBe(1);
  });
  it('Kontrast Knochen–Gewebe sinkt mit der Energie', () => {
    const c = ENERGIES.map((E) => contrastOf(E, 8, 2).contrast);
    for (let i = 1; i < c.length; i++) expect(c[i]!).toBeLessThan(c[i - 1]!);
    expect(contrastOf(60, 8, 0).contrast).toBeCloseTo(0, 9);
  });
  const p: Phantom = { energy: 60, thickness: 8, bone: 2, obstacle: 'none', obstacleThickness: 0.5 };
  it('Schichten: außen Luft, Knochen ersetzt Gewebe, Blei macht dunkel', () => {
    expect(layersAt(p, 0.9)).toEqual([]);
    expect(imageAt(p, 0.9)).toBe(1);
    const bone = layersAt(p, -0.28).find((l) => l.material === 'bone')!;
    expect(bone.d).toBeCloseTo(2, 6);
    expect(imageAt(p, -0.28)).toBeLessThan(imageAt(p, 0));
    expect(imageAt({ ...p, obstacle: 'pb' }, 0.6)).toBeLessThan(0.1 * imageAt(p, 0.6));
    expect(imageAt({ ...p, obstacle: 'air' }, 0.6)).toBeGreaterThan(imageAt(p, 0.6));
    expect(brightness(p, 0.9)).toBe(0);
    expect(brightness({ ...p, obstacle: 'pb', obstacleThickness: 3 }, 0.6)).toBe(1);
  });
  it('Prozentwerte und Tabelle', () => {
    expect(percent(de, 0.1761)).toBe(`${formatNumber(17.6, 'de', { decimals: 1 })} %`);
    expect(percent(de, 1e-9)).toBe('< 0,001 %');
    for (const obstacle of ['none', 'al', 'pb', 'air'] as const) {
      const rows = xrayRows(de, { ...p, obstacle, hidden: false });
      expect(rows.length).toBe(obstacle === 'none' ? 6 : 7);
      expect(rows.every((r) => !r[1]!.includes('NaN'))).toBe(true);
    }
  });
});

describe('Compton', () => {
  it('90° verschiebt um die Compton-Wellenlänge, 180° doppelt', () => {
    expect(comptonShift(90)).toBeCloseTo(2.4263, 4);
    expect(comptonShift(180)).toBeCloseTo(4.8526, 4);
    expect(comptonShift(0)).toBe(0);
    expect(comptonLambda(20, 90)).toBeCloseTo(22.426, 3);
    expect(comptonElectron(20, 90)).toBeCloseTo(6.71, 2);
    expect(comptonElectron(20, 0)).toBeCloseTo(0, 9);
  });
  it('Impulserhaltung: Elektron auf der anderen Seite', () => {
    for (const phi of [30, 90, 150]) expect(recoilAngle(20, phi)).toBeGreaterThan(0);
    expect(recoilAngle(20, 180)).toBeCloseTo(0, 9);
  });
  it('Tabellenwerte nachrechenbar', () => {
    for (let l0 = 5; l0 <= 100; l0 += 5)
      for (let phi = 0; phi <= 180; phi += 15) {
        const rows = comptonRows(de, { l0, phi, hidden: false });
        expect(num(rows[2]![1]!)).toBeCloseTo(l0 + num(rows[1]![1]!), 6);
        expect(Math.abs(num(rows[3]![1]!) - num(rows[4]![1]!) - num(rows[5]![1]!))).toBeLessThan(0.011);
      }
  });
});

describe('Eingaben und Beispiele', () => {
  it('unsinnige Werte werden abgefangen', () => {
    expect(bounded('abc', 1, 5, 3)).toBe(3);
    expect(bounded(-7, 1, 5, 3)).toBe(1);
    expect(bounded(1e9, 1, 5, 3)).toBe(5);
    expect(energyChoice('37')).toBe(60);
    expect(energyChoice('100')).toBe(100);
  });
  it('mindestens zwölf Beispiele, alle Werte stehen in den Parametern', () => {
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
  it('die gerundete Lösung im Text führt auch zum Ziel', () => {
    for (const t of all.filter((t) => !t.options && t.unit)) {
      const nums = t.solution.de.match(/\d+,\d+|\d+/g)!;
      expect(nums.some((n) => checkTask(t, n) === 'ok'), `${t.n}: ${t.solution.de}`).toBe(true);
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
