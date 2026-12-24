/** Tunneleffekt: Lehrbuchwerte unabhängig nachgerechnet, Grenzfälle, Tabellen, Aufgaben und Beispiele. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import {
  alphaDecay,
  bounded,
  coulomb,
  diodeCurrent,
  diodeExtrema,
  diodeRegion,
  GAMOW_E,
  gamowPeak,
  H2M,
  kappa,
  lnFlash,
  lnTransmission,
  log10Flash,
  NUCLIDES,
  nuclideOf,
  PARTICLES,
  PROTON_WALL,
  resonanceEnergy,
  scanLine,
  shots,
  countThrough,
  solveBarrier,
  standingRange,
  stmCurrent,
  stmFactor,
  setCurrent,
  followTip,
  thermalEnergy,
  timeSpan,
  transmission,
  tunnelLength,
  approxExp,
  approxFull,
  abs2,
  wavelength,
  FOREIGN_X,
  ADATOM_X,
  VACANCY_X,
  CORRUGATION,
  flatTip,
} from '../src/simulations/physik/tunneleffekt/model';
import { html, plain, prob, runs, sci, ticks } from '../src/simulations/physik/tunneleffekt/common';
import { PRESETS } from '../src/simulations/physik/tunneleffekt/presets';
import { alphaMessage, alphaRows, energyOf } from '../src/simulations/physik/tunneleffekt/scene-alpha';
import { dependMessage, dependRows, lgAt, variableOf } from '../src/simulations/physik/tunneleffekt/scene-durchlass';
import { showSolution } from '../src/simulations/physik/tunneleffekt/scene-quiz';
import { stmPoint, stmRows } from '../src/simulations/physik/tunneleffekt/scene-stm';
import { techMessage, techRows, type TechState } from '../src/simulations/physik/tunneleffekt/scene-technik';
import { compareMessage, compareRows, percentPair } from '../src/simulations/physik/tunneleffekt/scene-vergleich';
import { waveMessage, waveRows } from '../src/simulations/physik/tunneleffekt/scene-welle';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/physik/tunneleffekt/tasks';
import sim from '../src/simulations/physik/tunneleffekt';

const de = { lang: 'de' as const, fmt: new Formatter('de') };
const en = { lang: 'en' as const, fmt: new Formatter('en') };
/** Zahl aus einer deutschen Tabellenzelle. */
const num = (s: string) => Number(s.replace(/[^0-9,−-]/g, '').replace(',', '.').replace('−', '-'));

/** Unabhängig nachgerechnet: Stetigkeit an den Rändern als lineares Gleichungssystem (E < V). */
function textbookT(E: number, V: number, d: number, mass = 1): number {
  const hbar2m = 0.0380998 / mass;
  const k = Math.sqrt(E / hbar2m);
  const q = Math.sqrt((V - E) / hbar2m);
  const s = Math.sinh(q * d);
  const c = Math.cosh(q * d);
  return 1 / (c * c + (((q * q - k * k) / (2 * k * q)) * s) ** 2);
}

describe('Rechteckbarriere', () => {
  it('Konstante und Abklingkonstante stimmen', () => {
    expect(H2M).toBeCloseTo(0.0381, 4);
    expect(kappa(3, 5)).toBeCloseTo(7.245, 2);
    expect(wavelength(3)).toBeCloseTo(0.708, 3);
  });

  it('genaue Formel stimmt mit der unabhängigen Rechnung überein', () => {
    for (const E of [0.5, 1, 3, 4.5])
      for (const d of [0.1, 0.4, 1.2])
        for (const m of [1, PARTICLES.mu.mass]) {
          const ref = textbookT(E, 5, d, m);
          expect(transmission(E, 5, d, m) / ref).toBeCloseTo(1, 3);
        }
    expect(transmission(3, 5, 0.4)).toBeCloseTo(0.0116, 4);
    expect(approxExp(3, 5, 0.4)).toBeCloseTo(0.00304, 4);
    expect(approxFull(3, 5, 0.4)).toBeCloseTo(0.0117, 4);
  });

  it('T + R = 1 unter, auf und über der Barriere', () => {
    for (const E of [0.5, 2, 4.99, 5, 5.01, 6.5, 12])
      for (const d of [0.1, 0.5, 1.5]) {
        const b = solveBarrier(E, 5, d);
        expect(b.T + b.R).toBeCloseTo(1, 8);
      }
  });

  it('E = V ist stetig an die Nachbarwerte angeschlossen', () => {
    const at = transmission(5, 5, 0.4);
    const ref = 1 / (1 + (5 * 0.4 * 0.4) / (4 * H2M));
    expect(at).toBeCloseTo(ref, 6);
    expect(transmission(5.0001, 5, 0.4)).toBeCloseTo(at, 3);
    expect(transmission(4.9999, 5, 0.4)).toBeCloseTo(at, 3);
  });

  it('Resonanzen über der Barriere lassen alles durch', () => {
    for (const n of [1, 2]) expect(transmission(resonanceEnergy(5, 0.5, n), 5, 0.5)).toBeCloseTo(1, 8);
    expect(transmission(6, 5, 0.4)).toBeLessThan(0.99);
  });

  it('Welle und Ableitung sind an beiden Rändern stetig', () => {
    for (const E of [2, 7]) {
      const b = solveBarrier(E, 5, 0.6);
      for (const x of [0, 0.6]) {
        const a = b.psi(x - 1e-7);
        const c = b.psi(x + 1e-7);
        expect(a[0]).toBeCloseTo(c[0], 4);
        expect(a[1]).toBeCloseTo(c[1], 4);
        expect(b.dpsi(x - 1e-7)[0]).toBeCloseTo(b.dpsi(x + 1e-7)[0], 3);
      }
      // hinter der Barriere: konstanter Betrag
      expect(abs2(b.psi(2))).toBeCloseTo(b.T, 8);
      expect(abs2(b.psi(3))).toBeCloseTo(b.T, 8);
    }
    const r = standingRange(0.25);
    expect(r.max).toBeCloseTo(2.25, 10);
    expect(r.min).toBeCloseTo(0.25, 10);
  });

  it('sehr dicke Barrieren laufen nicht über', () => {
    expect(Number.isFinite(lnTransmission(0.5, 10, 1.5, PARTICLES.p.mass))).toBe(true);
    expect(lnTransmission(0.5, 10, 1.5, PARTICLES.p.mass)).toBeLessThan(-500);
    expect(Number.isNaN(lnTransmission(-1, 5, 0.4))).toBe(true);
  });

  it('Zählversuch ist wiederholbar und streut um T', () => {
    expect(shots(0.3, 4)).toEqual(shots(0.3, 4));
    const mean = [1, 2, 3, 4, 5, 6, 7, 8].reduce((s, nr) => s + countThrough(shots(0.3, nr)), 0) / 8;
    expect(mean).toBeGreaterThan(45);
    expect(mean).toBeLessThan(75);
    expect(countThrough(shots(0, 1))).toBe(0);
  });

  it('bounded fängt unsinnige Werte', () => {
    expect(bounded('x', 0, 1, 0.5)).toBe(0.5);
    expect(bounded(99, 0, 1, 0.5)).toBe(1);
    expect(bounded(-3, 0, 1, 0.5)).toBe(0);
  });
});

describe('Rastertunnelmikroskop', () => {
  it('Faktor je 0,1 nm liegt bei 4 bis 5 eV zwischen 7,5 und 10', () => {
    expect(stmFactor(4.5)).toBeCloseTo(8.79, 1);
    expect(stmFactor(4)).toBeGreaterThan(7.5);
    expect(stmFactor(5)).toBeLessThan(10);
  });

  it('Strom fällt mit dem Abstand um genau diesen Faktor', () => {
    expect(stmCurrent(0, flatTip(0.5), 4.5) / stmCurrent(0, flatTip(0.6), 4.5)).toBeCloseTo(stmFactor(4.5), 6);
  });

  it('konstanter Strom hält den Sollwert', () => {
    for (const x of [0, VACANCY_X, FOREIGN_X, ADATOM_X]) expect(stmCurrent(x, followTip(x, 0.5, 4.5), 4.5)).toBeCloseTo(setCurrent(0.5, 4.5), 6);
  });

  it('Fremdatom und Leerstelle erscheinen tiefer, das Atom obenauf höher', () => {
    const z = (x: number) => followTip(x, 0.5, 4.5);
    expect(z(ADATOM_X)).toBeGreaterThan(z(0.3) + 0.08);
    expect(z(FOREIGN_X)).toBeLessThan(z(0.3) - 0.03);
    expect(z(VACANCY_X)).toBeLessThan(z(0.3));
    expect(CORRUGATION).toBeCloseTo(0.03, 6);
    expect(scanLine('h', 0.5, 4.5)).toHaveLength(241);
  });

  it('Tabelle: Lücke = Höhe der Spitze minus Profil, in gerundeten Werten', () => {
    for (const mode of ['h', 'i'] as const)
      for (const x of [0, 0.45, 0.9, 1.8, 2.4, 3]) {
        const s = { mode, gap: 0.55, phi: 4.5, x, hidden: false };
        const rows = stmRows(de, s, x);
        expect(num(rows[1]![1]!) - num(rows[2]![1]!)).toBe(num(rows[3]![1]!));
        expect(stmPoint(s, x).I).toBeGreaterThan(0);
      }
  });
});

describe('Alphazerfall, Flash, Diode und Sonne', () => {
  it('Po-212: Umkehrpunkt und Wall', () => {
    const a = alphaDecay(84, 212, 8.954);
    expect(a.turn).toBeCloseTo((2 * 82 * 1.44) / 8.954, 1);
    expect(a.barrier).toBeCloseTo(coulomb(82, a.R), 6);
    expect(a.G).toBeCloseTo(32.3, 0);
  });

  it('Halbwertszeiten treffen die Größenordnung (höchstens Faktor 50)', () => {
    for (const n of NUCLIDES) {
      const f = alphaDecay(n.Z, n.A, n.Q).half / n.half;
      expect(f, n.name).toBeGreaterThan(1 / 50);
      expect(f, n.name).toBeLessThan(50);
    }
  });

  it('mehr Energie verkürzt die Halbwertszeit drastisch', () => {
    const u = nuclideOf('u238');
    expect(alphaDecay(u.Z, u.A, u.Q).half / alphaDecay(u.Z, u.A, u.Q + 1).half).toBeGreaterThan(1e4);
    expect(energyOf({ nuclide: u, dQ: -9, hidden: false })).toBe(3);
    expect(nuclideOf('quatsch').id).toBe('po212');
  });

  it('Zeiteinheiten passen', () => {
    expect(timeSpan(3e-7).unit).toBe('ns');
    expect(timeSpan(7200).unit).toBe('h');
    expect(timeSpan(1e17).unit).toBe('a');
  });

  it('Flash: Feld macht die Barriere kürzer und durchlässiger', () => {
    expect(log10Flash(0, 8)).toBeLessThan(-39);
    expect(lnFlash(11, 8)).toBeGreaterThan(lnFlash(6, 8));
    expect(lnFlash(6, 8)).toBeGreaterThan(lnFlash(0, 8));
    expect(tunnelLength(0, 8)).toBe(8);
    expect(tunnelLength(12.4, 8)).toBeCloseTo(2, 10);
  });

  it('Tunneldiode hat ein Maximum, ein Tal und fallenden Bereich', () => {
    const { peak, valley } = diodeExtrema();
    expect(peak[0]).toBeCloseTo(0.065, 2);
    expect(valley[1]).toBeLessThan(peak[1] / 2);
    expect(diodeCurrent(0.15)).toBeLessThan(diodeCurrent(0.1));
    expect(diodeRegion(0.02)).toBe('rise');
    expect(diodeRegion(0.15)).toBe('fall');
    expect(diodeRegion(0.44)).toBe('normal');
  });

  it('Sonne: kT, Gamow-Energie und Fenster', () => {
    expect(thermalEnergy(15.7)).toBeCloseTo(1.353, 3);
    expect(GAMOW_E).toBeCloseTo(493, 0);
    expect(gamowPeak(thermalEnergy(15.7))).toBeGreaterThan(5);
    expect(gamowPeak(thermalEnergy(15.7))).toBeLessThan(7);
    expect(PROTON_WALL).toBeGreaterThan(1000);
  });
});

describe('Texte und Tabellen', () => {
  it('Prozentwerte ergänzen sich in jeder Einstellung zu 100', () => {
    for (let E = 0.5; E <= 10; E += 0.7)
      for (const d of [0.1, 0.4, 0.9, 1.5]) {
        const p = percentPair(lnTransmission(E, 5, d));
        expect(Number(p.T.toFixed(p.digits)) + Number(p.R.toFixed(p.digits))).toBeCloseTo(100, p.digits);
      }
  });

  it('Vergleich und Welle: keine Lösung bei verdecktem Ergebnis', () => {
    const state = { E: 3, V: 5, d: 0.4, nr: 1, hidden: true };
    expect(compareMessage(de, state).text).not.toContain('1,16');
    expect(JSON.stringify(compareRows(de, state))).not.toContain('1,16');
    const w = { E: 3, V: 5, d: 0.4, show: 're' as const, hidden: true };
    expect(waveMessage(de, w).text).not.toContain('1,16');
    expect(JSON.stringify(waveRows(de, w))).not.toContain('1,16');
    expect(JSON.stringify(waveRows(de, w))).not.toContain('0,14');
    expect(compareMessage(de, { ...state, hidden: false }).text).toContain('1,16');
  });

  it('Grenzfall E = V: klassisch weder durch noch zurück', () => {
    const rows = compareRows(de, { E: 5, V: 5, d: 0.4, nr: 1, hidden: false });
    expect([rows[0]![1], rows[1]![1]]).toEqual(['nie', 'nie']);
  });

  it('Durchlass-Tabelle und Kurve passen zusammen', () => {
    const s = { x: 'd' as const, E: 3, V: 5, d: 0.4, particle: 'e' as const, approx: true, hidden: false };
    expect(10 ** lgAt(s, 0.4)).toBeCloseTo(transmission(3, 5, 0.4), 8);
    for (const x of ['d', 'V', 'E', 'm'] as const) {
      expect(dependRows(de, { ...s, x }).length).toBeGreaterThan(1);
      expect(dependMessage(en, { ...s, x }).text.length).toBeGreaterThan(20);
    }
    expect(variableOf('zz')).toBe('d');
  });

  it('Alphazerfall und Technik verraten im verdeckten Zustand nichts', () => {
    const a = { nuclide: nuclideOf('po212'), dQ: 0, hidden: true };
    expect(JSON.stringify(alphaRows(de, a))).not.toContain('26,4');
    expect(alphaMessage(de, a).text).not.toContain('26,4');
    expect(JSON.stringify(alphaRows(de, { ...a, hidden: false }))).toContain('26,4');
    for (const kind of ['flash', 'diode', 'sonne'] as const) {
      const s: TechState = { kind, U: 0, ox: 8, ud: 0.15, TM: 15.7, hidden: false };
      expect(techRows(de, s).length).toBeGreaterThan(2);
      expect(techMessage(en, s).text.length).toBeGreaterThan(20);
    }
  });

  it('Hoch- und Tiefzahlen werden echt gesetzt', () => {
    expect(runs('10^{−3}').length).toBeGreaterThan(1);
    expect(plain('r_{c}')).not.toContain('_');
    expect(html('10^{2}')).toBe('10<sup>2</sup>');
    expect(sci(de, 2.5e-5)).toBe('2,5·10^{−5}');
    expect(prob(de, Math.log(0.0116))).not.toContain('·');
    expect(ticks(0, 10).length).toBeGreaterThan(2);
  });

  it('keine nackten ^ oder _ in Tabellen nach dem Setzen', () => {
    const all = [
      ...compareRows(de, { E: 3, V: 5, d: 0.4, nr: 1, hidden: false }),
      ...waveRows(de, { E: 3, V: 5, d: 0.4, show: 'rho', hidden: false }),
      ...alphaRows(de, { nuclide: nuclideOf('u238'), dQ: 0, hidden: false }),
    ].flat();
    for (const cell of all) expect(plain(cell)).not.toMatch(/[\^_{}]/);
  });
});

describe('Aufgaben', () => {
  it('die zwölf Arten auf zwei Niveaus, mit vielen Zahlen prüfbar', () => {
    for (let n = 1; n <= TASK_COUNT * 20; n++) {
      const t = makeTask(n);
      expect(t.level).toBe((n - 1) % TASK_COUNT < 6 ? 'basic' : 'advanced');
      const right = t.options ? String(t.answer + 1) : String(t.answer);
      expect(checkTask(t, right), `${n}`).toBe('ok');
      expect(t.photos.length).toBeGreaterThanOrEqual(6);
      expect(new Set(t.photos.map((p) => p.key)).size).toBe(t.photos.length);
      for (const l of ['de', 'en'] as const) {
        expect(t.question[l]).toBeTruthy();
        expect(t.solution[l]).not.toContain('NaN');
      }
      if (t.options) expect(new Set(t.options.map((o) => o.de)).size).toBe(4);
      else expect(t.answer).toBeGreaterThan(0);
    }
  });

  it('falsche und unsinnige Antworten', () => {
    const t = makeTask(7);
    expect(checkTask(t, 'abc')).toBe('invalid');
    expect(checkTask(t, '')).toBe('invalid');
    expect(checkTask(t, String(t.answer * 2))).toBe('wrong');
    expect(checkTask(t, `${String(t.answer).replace('.', ',')} nm⁻¹`)).toBe('ok');
    expect(checkTask(makeTask(1), '9')).toBe('invalid');
    expect(makeTask(Number.NaN).n).toBe(1);
    expect(makeTask(-4).n).toBe(1);
  });

  it('Lösung erst nach Treffer oder zweitem Fehlversuch', () => {
    expect(showSolution({ verdict: 'wrong', tries: 1 })).toBe(false);
    expect(showSolution({ verdict: 'wrong', tries: 2 })).toBe(true);
    expect(showSolution({ verdict: 'ok', tries: 1 })).toBe(true);
  });
});

describe('Beispiele', () => {
  it('mindestens zwölf, jeder Wert passt zu einem Regler', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    for (const p of PRESETS)
      for (const [key, value] of Object.entries(p.values)) {
        const param = sim.params.find((x) => x.key === key);
        expect(param, `${p.id}.${key}`).toBeDefined();
        if (param!.type === 'choice') expect(param!.options.map((o) => o.value)).toContain(value);
        if (param!.type === 'number') {
          expect(value as number).toBeGreaterThanOrEqual(param!.min);
          expect(value as number).toBeLessThanOrEqual(param!.max);
          const steps = ((value as number) - param!.min) / param!.step!;
          expect(Math.abs(steps - Math.round(steps)), `${p.id}.${key}`).toBeLessThan(1e-6);
        }
      }
  });
});
