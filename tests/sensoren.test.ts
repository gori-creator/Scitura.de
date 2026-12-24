/** Sensoren: Kennlinien unabhängig nachgerechnet, Grenzfälle, Tabellen, Aufgaben und Beispiele. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import {
  APPS,
  bounded,
  course,
  datasheetTemperature,
  divider,
  dividerOutput,
  echoTime,
  fitLine,
  gaugeDelta,
  gaugeVoltageChange,
  indicated,
  KELVIN,
  ldrLux,
  ldrResistance,
  LOADS,
  loadOf,
  measurements,
  ntcResistance,
  ntcSlope,
  ntcTemperature,
  parallel,
  probeVoltage,
  ptResistance,
  ptSlope,
  pulsePeriod,
  quantityAt,
  reading,
  runSwitch,
  series,
  sensitivity,
  shownDistance,
  shownVoltages,
  soundSpeed,
  speedFromPeriod,
  upperFromOutput,
  worstError,
  type App,
  type CalSetup,
} from '../src/simulations/physik/sensoren/model';
import { curveMessage, curveTable, straightLine, TABLE_T, type CurveState } from '../src/simulations/physik/sensoren/scene-kennlinie';
import { dividerMessage, dividerRows, type DividerState } from '../src/simulations/physik/sensoren/scene-teiler';
import { simulate, switchMessage, switchRows, type SwitchState } from '../src/simulations/physik/sensoren/scene-schalten';
import { moreMessage, moreRows, type MoreState } from '../src/simulations/physik/sensoren/scene-mehr';
import { measureMessage, measureRows, quality, type MeasureState } from '../src/simulations/physik/sensoren/scene-messen';
import { chain, DEVICE_KEYS, sensorMessage } from '../src/simulations/physik/sensoren/scene-sensor';
import { quizShots } from '../src/simulations/physik/sensoren/scene-quiz';
import { checkTask, makeTask, MAX_TASK, TASK_COUNT, TASK_SOUND } from '../src/simulations/physik/sensoren/tasks';
import { IMAGES } from '../src/simulations/physik/sensoren/tiles';
import { PRESETS } from '../src/simulations/physik/sensoren/presets';
import sim from '../src/simulations/physik/sensoren';

const de = { lang: 'de' as const, fmt: new Formatter('de') };
const en = { lang: 'en' as const, fmt: new Formatter('en') };
/** Deutsche Zahl mit Einheit zurücklesen. */
const num = (s: string): number => Number(s.replace('−', '-').replace(/\./g, '').replace(',', '.').replace(/[^\d.\-]/g, ''));

describe('Heißleiter', () => {
  it('Werte mit R25 = 10 kΩ und B = 3950 K', () => {
    const own = (t: number) => 10000 * Math.exp(3950 / (t + 273.15) - 3950 / 298.15);
    for (const t of [-20, 0, 25, 50, 100]) expect(ntcResistance(t)).toBeCloseTo(own(t), 6);
    expect(ntcResistance(0) / 1000).toBeCloseTo(33.62, 2);
    expect(ntcResistance(25)).toBeCloseTo(10000, 6);
    expect(ntcResistance(50) / 1000).toBeCloseTo(3.588, 3);
    expect(ntcResistance(100)).toBeCloseTo(697.5, 0);
    expect(KELVIN).toBe(273.15);
  });
  it('Umkehrung und Steigung passen', () => {
    for (let t = -20; t <= 100; t += 10) {
      expect(ntcTemperature(ntcResistance(t))).toBeCloseTo(t, 6);
      expect(ntcSlope(t)).toBeCloseTo((ntcResistance(t + 0.01) - ntcResistance(t - 0.01)) / 0.02, 1);
      expect(ntcSlope(t)).toBeLessThan(0);
    }
  });
  it('ist keine Gerade', () => {
    expect(straightLine(0)).toBeCloseTo(ntcResistance(0) / 1000, 9);
    expect(straightLine(100)).toBeCloseTo(ntcResistance(100) / 1000, 9);
    expect(straightLine(50)).toBeGreaterThan((4 * ntcResistance(50)) / 1000);
  });
});

describe('PT100 und Fotowiderstand', () => {
  it('Stützwerte nach DIN EN IEC 60751', () => {
    expect(ptResistance(0)).toBe(100);
    expect(ptResistance(100)).toBeCloseTo(138.51, 2);
    expect(ptResistance(50)).toBeCloseTo(119.4, 2);
    expect(ptResistance(-50)).toBeCloseTo(80.31, 2);
  });
  it('steigt fast gleichmäßig', () => {
    for (let t = -20; t <= 100; t += 20) {
      expect(ptSlope(t)).toBeGreaterThan(0.37);
      expect(ptSlope(t)).toBeLessThan(0.4);
    }
  });
  it('LDR: heller heißt kleiner, Umkehrung', () => {
    expect(ldrResistance(10)).toBeCloseTo(10000, 6);
    expect(ldrResistance(1000)).toBeCloseTo(10000 * 100 ** -0.7, 6);
    expect(ldrResistance(1)).toBeCloseTo(50119, 0);
    for (const e of [0.1, 1, 33, 500, 10000]) expect(ldrLux(ldrResistance(e))).toBeCloseTo(e, 6);
    expect(ldrResistance(1000)).toBeLessThan(ldrResistance(100));
  });
});

describe('Spannungsteiler', () => {
  it('Teilspannungen addieren sich, der größere Widerstand bekommt mehr', () => {
    for (const U of [3.3, 5, 9])
      for (const a of [100, 2500, 10000, 47000])
        for (const b of [330, 10000, 100000]) {
          const d = divider(U, a, b);
          expect(d.u1 + d.u2).toBeCloseTo(U, 9);
          expect(d.u2).toBeCloseTo((U * b) / (a + b), 9);
          if (a > b) expect(d.u1).toBeGreaterThan(d.u2);
          expect(upperFromOutput(U, d.u2, b)).toBeCloseTo(a, 6);
        }
  });
  it('Belastung senkt die Ausgangsspannung', () => {
    expect(parallel(10, 10)).toBeCloseTo(5, 12);
    expect(dividerOutput(5, 10000, 10000, 1000)).toBeCloseTo(0.417, 3);
    expect(dividerOutput(5, 10000, 10000, 10000)).toBeCloseTo(1.667, 3);
    expect(dividerOutput(5, 10000, 10000, LOADS.m10)).toBeCloseTo(2.499, 3);
    expect(loadOf('k1')).toBe('k1');
    expect(loadOf('__proto__')).toBe('none');
  });
  it('angezeigte Spannungen ergeben in jeder Einstellung genau U', () => {
    const base: DividerState = { kind: 'ntc', T: 25, lg: 2, rFixed: 10000, position: 'oben', U: 5, load: 'none', hidden: false };
    for (const U of [3.3, 5, 9])
      for (const load of ['none', 'm10', 'k10', 'k1'] as const)
        for (const position of ['oben', 'unten'] as const)
          for (let T = -20; T <= 100; T += 7) {
            const rows = dividerRows(de, { ...base, U, load, position, T });
            expect(num(rows[0]![2]!) + num(rows[1]![2]!)).toBeCloseTo(num(rows.at(-1)![2]!), 9);
          }
    expect(shownVoltages(5, 2.0049).u1).toBeCloseTo(3, 9);
  });
  it('Sensor oben: wärmer heißt mehr Spannung unten, vertauscht weniger', () => {
    const at = (T: number, pos: 'oben' | 'unten') => num(dividerRows(de, { kind: 'ntc', T, lg: 2, rFixed: 10000, position: pos, U: 5, load: 'none', hidden: false })[1]![2]!);
    expect(at(60, 'oben')).toBeCloseTo(4, 2);
    expect(at(25, 'oben')).toBeCloseTo(2.5, 2);
    expect(at(60, 'unten')).toBeLessThan(at(10, 'unten'));
  });
  it('verdeckt: keine Spannungen in Tabelle und Text', () => {
    const s: DividerState = { kind: 'ntc', T: 60, lg: 2, rFixed: 10000, position: 'oben', U: 5, load: 'k1', hidden: true };
    const rows = dividerRows(de, s);
    expect(rows.slice(0, -1).every((r) => r[2] === '?')).toBe(true);
    expect(dividerMessage(de, s).text).not.toMatch(/\d,\d\d V/);
  });
});

describe('Schalten mit Hysterese', () => {
  it('ein fester Verlauf, einfache Schwelle ohne Störung: zweimal schalten', () => {
    for (const app of ['licht', 'heizen', 'luefter'] as App[]) {
      expect(runSwitch(series(app, 0), APPS[app].us, 0, APPS[app].onBelow).count).toBe(2);
      expect(course(app, 0)).toBeCloseTo(course(app, 1), 9);
    }
  });
  it('mit Störung flattert die einfache Schwelle, die Hysterese nicht', () => {
    for (const [app, z] of [['licht', 0.2], ['heizen', 0.12], ['luefter', 0.12]] as const) {
      const u = series(app, z);
      expect(runSwitch(u, APPS[app].us, 0, APPS[app].onBelow).count).toBeGreaterThan(2);
      expect(runSwitch(u, APPS[app].us, APPS[app].h, APPS[app].onBelow).count).toBe(2);
    }
  });
  it('zwischen den Schwellen bleibt der Zustand', () => {
    const r = runSwitch([3, 2.6, 2.1, 2.6, 2.9, 2.6], 2.5, 0.4, true);
    expect(r.states).toEqual([false, false, true, true, false, false]);
    expect(r.count).toBe(2);
    expect(r.low).toBeCloseTo(2.3, 12);
    expect(r.high).toBeCloseTo(2.7, 12);
  });
  it('quantityAt ist die Umkehrung der Signalspannung', () => {
    expect(quantityAt('heizen', probeVoltage(20))).toBeCloseTo(20, 4);
    expect(quantityAt('licht', 2.5)).toBeCloseTo(10, 6);
    expect(quantityAt('licht', 0)).toBeNull();
    expect(quantityAt('licht', 5)).toBeNull();
  });
  it('Tabelle und Text passen zur Zahl der Umschaltungen', () => {
    for (const app of ['licht', 'heizen', 'luefter'] as App[])
      for (const h of [0, 0.2, 0.4])
        for (const z of [0, 0.1, 0.2]) {
          const s: SwitchState = { app, us: APPS[app].us, h, z, hidden: false };
          const n = simulate(s).count;
          expect(switchRows(de, s)[2]![1]).toBe(String(n));
          if (n > 2) expect(switchMessage(de, s).text).toContain(`${n} Umschaltungen`);
        }
    const hidden: SwitchState = { app: 'licht', us: 2.5, h: 0.4, z: 0.1, hidden: true };
    expect(switchRows(de, hidden).map((r) => r[2]).slice(0, 2)).toEqual(['?', '?']);
    expect(switchRows(de, hidden)[2]![1]).toBe('?');
  });
});

describe('Ultraschall, Dehnung, Impulse', () => {
  it('Schallgeschwindigkeit und Laufzeit hin und zurück', () => {
    expect(soundSpeed(0)).toBeCloseTo(331.3, 9);
    expect(soundSpeed(20)).toBeCloseTo(343.2, 1);
    expect(soundSpeed(-20)).toBeCloseTo(318.9, 1);
    expect(echoTime(2, 20) * 1000).toBeCloseTo(11.65, 2);
    expect(shownDistance(3, -20, 20)).toBeCloseTo(3.228, 3);
    expect(shownDistance(3, 20, 20)).toBeCloseTo(3, 12);
  });
  it('Messstreifen: winzige Änderung', () => {
    expect(gaugeDelta(1000)).toBeCloseTo(0.24, 12);
    expect(gaugeVoltageChange(1000) * 1000).toBeCloseTo(2.5, 1);
    expect(gaugeDelta(0)).toBe(0);
  });
  it('Impulsgeber', () => {
    expect(pulsePeriod(18, 2.1)).toBeCloseTo(0.42, 12);
    for (const v of [5, 18, 45]) expect(speedFromPeriod(2.1, pulsePeriod(v, 2.1))).toBeCloseTo(v, 9);
  });
  it('Tabellen: verdeckt ohne Ergebnis und ohne Abstand', () => {
    const s: MoreState = { w: 'us', d: 2, air: 20, komp: false, eps: 1000, kmh: 18, um: 2.1, hidden: true };
    const rows = moreRows(de, s).rows;
    expect(rows.filter((r) => r[1] === '?').length).toBeGreaterThanOrEqual(2);
    expect(rows.some((r) => r[1]!.startsWith('2,000'))).toBe(false);
    expect(moreMessage(de, s).text).not.toMatch(/2,0/);
    for (const w of ['us', 'dms', 'reed'] as const)
      for (const hidden of [true, false]) {
        const all = moreRows(en, { ...s, w, hidden }).rows.flat().join(' ');
        expect(all).not.toMatch(/NaN|undefined|Infinity/);
      }
  });
  it('mit Temperaturmessung stimmt die Anzeige', () => {
    const rows = moreRows(de, { w: 'us', d: 3, air: -20, komp: true, eps: 0, kmh: 18, um: 2.1, hidden: false }).rows;
    expect(rows[3]![1]).toBe('3,000 m');
  });
});

describe('Messen und Kalibrieren', () => {
  const base: CalSetup = { range: 'schmal', points: 5, noise: 0.005, resolution: 0.01, offset: 0.06 };
  it('Ausgleichsgerade durch exakte Punkte', () => {
    const l = fitLine([{ u: 1, t: 12 }, { u: 2, t: 22 }, { u: 3, t: 32 }]);
    expect(l.m).toBeCloseTo(10, 12);
    expect(l.c).toBeCloseTo(2, 12);
    expect(indicated(4, l)).toBeCloseTo(42, 12);
    expect(fitLine([{ u: 1, t: 5 }, { u: 1, t: 7 }]).m).toBe(0);
  });
  it('Ablesung auf die Stufe gerundet, Datenblatt ohne Fehler exakt', () => {
    expect(reading(25, { offset: 0, resolution: 0.1 })).toBeCloseTo(2.5, 12);
    expect(reading(25, { offset: 0.06, resolution: 0.01 })).toBeCloseTo(2.56, 12);
    for (const t of [-20, 10, 50, 90]) expect(datasheetTemperature(probeVoltage(t))).toBeCloseTo(t, 6);
    expect(Number.isFinite(datasheetTemperature(99))).toBe(true);
  });
  it('Kalibrieren gleicht den festen Fehler aus, im weiten Bereich bleibt die Krümmung', () => {
    const fitted = (s: CalSetup) => worstError(s, fitLine(measurements(s)));
    expect(fitted(base)).toBeLessThan(worstError(base, null));
    expect(fitted({ ...base, range: 'weit' })).toBeGreaterThan(5 * fitted(base));
    expect(sensitivity(25)).toBeGreaterThan(0.05);
    expect(sensitivity(25)).toBeLessThan(0.06);
  });
  it('Abweichungen in der Tabelle sind die Differenz der angezeigten Zahlen und nie größer als das Maximum', () => {
    for (const range of ['schmal', 'weit'] as const)
      for (const cal of [true, false])
        for (const noise of [0, 0.02, 0.04])
          for (const offset of [-0.2, 0, 0.15])
            for (const points of [2, 5, 9]) {
              const s: MeasureState = { range, points, noise, resolution: 0.01, offset, cal, hidden: false };
              const rows = measureRows(s);
              expect(rows.length).toBe(points);
              const { worst, step } = quality(s);
              expect(step).toBeGreaterThan(0);
              for (const r of rows) {
                expect(r.diff).toBeCloseTo(r.shown - r.t, 9);
                expect(worst).toBeGreaterThanOrEqual(Math.abs(r.diff) - 1e-9);
              }
            }
    expect(measureMessage(de, { ...base, cal: true, hidden: true }).text).not.toMatch(/\d,\d K/);
  });
});

describe('Kennlinien-Ansicht und Gerätekette', () => {
  it('Tabelle und Text mit denselben Stellen, verdeckt ohne Werte', () => {
    const s: CurveState = { s: 'ntc', T: 25, lg: 2, lin: true, hidden: false };
    const t = curveTable(de, s);
    expect(t.rows.length).toBe(TABLE_T.length);
    expect(t.head.length).toBe(3);
    expect(t.rows.every((r) => /^\d+,\d\d$/.test(r[1]!))).toBe(true);
    for (const kind of ['ntc', 'pt', 'ldr'] as const) {
      const veiled = curveTable(de, { ...s, s: kind, hidden: true });
      expect(veiled.rows.every((r) => r[1] === '?')).toBe(true);
      expect(curveMessage(en, { ...s, s: kind }).text).not.toMatch(/NaN|undefined/);
    }
  });
  it('fünf Stationen je Gerät in beiden Sprachen', () => {
    for (const dev of DEVICE_KEYS) {
      for (const v of [de, en]) {
        const c = chain(v as never, dev);
        expect(c).toHaveLength(5);
        expect(c.every((x) => x.role && x.value)).toBe(true);
      }
      expect(sensorMessage(de, { dev }).text.length).toBeGreaterThan(20);
    }
  });
});

describe('Eingaben und Beispiele', () => {
  it('unsinnige Werte werden abgefangen', () => {
    expect(bounded('abc', 1, 5, 3)).toBe(3);
    expect(bounded(-7, 1, 5, 3)).toBe(1);
    expect(bounded(1e9, 1, 5, 3)).toBe(5);
    expect(bounded(NaN, 1, 5, 3)).toBe(3);
    expect(Number.isFinite(makeTask(NaN).answer)).toBe(true);
    expect(makeTask(1e9).n).toBe(MAX_TASK);
    expect(makeTask(-3).n).toBe(1);
  });
  it('mindestens zwölf Beispiele, alle Werte passen zu den Parametern', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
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
  it('Niveaus, Arten, Fotos und Texte', () => {
    for (const t of all) {
      expect(t.kind).toBe((t.n - 1) % TASK_COUNT);
      expect(t.level).toBe(t.kind < 6 ? 'basic' : 'advanced');
      for (const p of t.photos) expect(IMAGES[p.key]).toBeTruthy();
      expect(quizShots({ lang: 'de' }, t).length).toBeGreaterThanOrEqual(6);
      for (const s of [t.question, t.solution]) expect(`${s.de} ${s.en}`).not.toMatch(/NaN|undefined|Infinity|\^/);
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
      } else {
        expect(Number.isFinite(t.answer)).toBe(true);
        expect(t.answer).toBeGreaterThan(0);
        expect(t.unit).toBeTruthy();
      }
    }
  });
  it('die Lösung wird angenommen, falsche Werte nicht', () => {
    for (const t of all) {
      if (t.options) {
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        if (t.symbols) expect(checkTask(t, 'abcd'[t.answer]!)).toBe('ok');
      } else {
        expect(checkTask(t, String(t.answer).replace('.', ','))).toBe('ok');
        expect(checkTask(t, `${t.answer} ${t.unit}`)).toBe('ok');
        expect(checkTask(t, String(t.answer * 1.2 + 1))).toBe('wrong');
      }
      expect(checkTask(t, '')).toBe('invalid');
      expect(checkTask(t, 'abcde')).toBe('invalid');
    }
  });
  it('Rechenergebnisse unabhängig nachgerechnet', () => {
    const numbers = (s: string): number[] => [...s.matchAll(/−?\d+(?:,\d+)?/g)].map((m) => num(m[0]));
    for (const t of all) {
      const q = t.question.de;
      const n = numbers(q.replace(/[₀-₉]/g, ''));
      if (t.kind === 3) expect(t.answer).toBeCloseTo(n[0]! - n[1]!, 6);
      if (t.kind === 4) expect(t.answer).toBeCloseTo((n[0]! * TASK_SOUND) / 2000, 1);
      if (t.kind === 6) expect(t.answer).toBeCloseTo((n[2]! * n[1]!) / (n[0]! + n[1]!), 1);
      if (t.kind === 7) expect(t.answer).toBeCloseTo((n[1]! * (n[0]! - n[2]!)) / n[2]!, 1);
    }
  });
});
