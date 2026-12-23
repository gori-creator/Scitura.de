/** Tests zur Simulation „Systemdynamik“: Bilanz, Rückkopplung, Euler-Verfahren, Wachstum und Modellbau. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import { axis, niceStep } from '../src/simulations/informatik/systemdynamik/chart';
import { built, course, deviation, FITS, measured, SETS, setOf } from '../src/simulations/informatik/systemdynamik/data';
import {
  balance,
  basin,
  CAP,
  doubling,
  EULER,
  EULER_IDS,
  eulerAt,
  exact,
  gains,
  GROWTHS,
  growthSystem,
  IN_KINDS,
  loopOf,
  MAX_ROUND,
  net,
  OUT_KINDS,
  peakYear,
  rate,
  run,
  STEPS,
  SYSTEMS,
  T_CHECK,
  T_END,
  varied,
  VARIANTS,
  withoutLoop,
  YEARS,
} from '../src/simulations/informatik/systemdynamik/model';
import { PRESETS } from '../src/simulations/informatik/systemdynamik/presets';
import { buildMessage, buildState } from '../src/simulations/informatik/systemdynamik/scene-build';
import { growthMessage, growthPipes, growthState } from '../src/simulations/informatik/systemdynamik/scene-growth';
import { changeAt, loopMessage, loopState } from '../src/simulations/informatik/systemdynamik/scene-loop';
import { quality, stepMessage, stepState } from '../src/simulations/informatik/systemdynamik/scene-step';
import { tankMessage, tankState } from '../src/simulations/informatik/systemdynamik/scene-tank';
import { STRINGS } from '../src/simulations/informatik/systemdynamik/strings';
import { BASIC, checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/systemdynamik/tasks';

const tv = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (k: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[k];
    if (s === undefined) throw new Error(`Text fehlt: ${k}`);
    return fill(s, vars);
  },
});
const v = tv('de');

describe('Wasserbecken', () => {
  it('rechnet die Prüfwerte aus dem Steckbrief', () => {
    expect(basin(20, 8, 'fest', 3, 5).at(-1)!.after).toBe(45);
    expect(balance(8, 'anteil', 10)).toBe(80);
    expect(balance(8, 'fest', 10)).toBeNull();
    expect(balance(8, 'anteil', 0)).toBeNull();
  });
  it('bleibt immer zwischen leer und voll, und die Bilanz stimmt', () => {
    for (const mode of ['fest', 'anteil'] as const)
      for (let start = 0; start <= CAP; start += 40)
        for (let zu = 0; zu <= 20; zu += 5)
          for (let ab = 0; ab <= 20; ab += 4)
            for (const m of basin(start, zu, mode, ab, 30)) {
              expect(m.after).toBeGreaterThanOrEqual(0);
              expect(m.after).toBeLessThanOrEqual(CAP);
              expect(m.before + m.zu - m.ab - m.over).toBeCloseTo(m.after, 9);
              expect(m.ab).toBeGreaterThanOrEqual(0);
            }
  });
  it('findet mit anteiligem Abfluss von oben und unten dasselbe Gleichgewicht', () => {
    for (const start of [0, 100, 200]) expect(basin(start, 15, 'anteil', 15, 200).at(-1)!.after).toBeCloseTo(100, 6);
  });
  it('erklärt steigen, sinken, gleich, leer und voll', () => {
    const msg = (b0: number, zu: number, mode: 'fest' | 'anteil', ab: number, n: number, hidden = false) => tankMessage(v, tankState(b0, zu, mode, ab, n, hidden)).text;
    expect(msg(20, 8, 'fest', 3, 5)).toBe('Minute 5: 40 + 8 − 3 = 45 l. Es fließt mehr zu als ab: Der Bestand steigt.');
    expect(msg(100, 3, 'fest', 8, 1)).toContain('Der Bestand sinkt');
    expect(msg(100, 12, 'fest', 12, 5)).toContain('bleibt gleich');
    expect(msg(100, 0, 'fest', 0, 5)).toContain('Nichts fließt');
    expect(msg(10, 0, 'fest', 20, 1)).toContain('leer');
    expect(msg(190, 20, 'fest', 0, 1)).toContain('10 l laufen über');
    expect(msg(20, 8, 'fest', 3, 0)).toBe(msg(20, 8, 'fest', 3, 5, true));
    expect(tankState(20, 8, 'fest', 3, 999).n).toBe(30);
  });
});

describe('Rückkopplung', () => {
  it('erkennt verstärkend und ausgleichend an der Formel', () => {
    expect(loopOf('anteil', 'in')).toBe('plus');
    expect(loopOf('anteil', 'out')).toBe('minus');
    expect(loopOf('abstand', 'out')).toBe('minus');
    expect(loopOf('frei', 'in')).toBe('minus');
    expect(loopOf('fest', 'in')).toBe('keine');
    expect(loopOf('logi', 'in')).toBe('beide');
  });
  it('lässt Kaninchen immer schneller wachsen, Tee immer langsamer abkühlen', () => {
    for (let p = 5; p <= 50; p += 5) {
      const [k, t] = [loopState('kaninchen', p, 5), loopState('tee', p, 5)];
      for (let n = 2; n <= MAX_ROUND; n++) {
        expect(changeAt(k, n)).toBeGreaterThan(changeAt(k, n - 1));
        expect(Math.abs(changeAt(t, n))).toBeLessThan(Math.abs(changeAt(t, n - 1)));
        expect(t.list[n]).toBeGreaterThan(20);
      }
    }
  });
  it('bleibt beim Gerücht unter allen 500 Personen', () => {
    for (let p = 5; p <= 50; p += 5) {
      const s = loopState('geruecht', p, 20);
      for (let n = 1; n <= MAX_ROUND; n++) {
        expect(s.list[n]).toBeGreaterThan(s.list[n - 1]!);
        expect(s.list[n]).toBeLessThan(500);
      }
    }
  });
  it('ohne Rückkopplung ist die Änderung in jedem Schritt gleich', () => {
    for (const id of SYSTEMS) {
      const s = loopState(id, 20, 3);
      const flat = gains(run(withoutLoop(s.sys), 1, 10));
      for (const g of flat) expect(g).toBeCloseTo(net(s.sys, s.sys.start), 9);
      expect(s.flat[1]).toBeCloseTo(s.list[1]!, 9);
    }
  });
  it('meldet jeden Schritt in beiden Sprachen und verdeckt nur die Frage', () => {
    for (const lang of ['de', 'en'] as const)
      for (const id of SYSTEMS)
        for (let n = 0; n <= MAX_ROUND; n++) {
          expect(loopMessage(tv(lang), loopState(id, 30, n)).text).not.toMatch(/[{}]|NaN|undefined/);
          expect(loopMessage(tv(lang), loopState(id, 30, n, true)).text).toBe(loopMessage(tv(lang), loopState(id, 30, 0)).text);
        }
    expect(loopMessage(v, loopState('geruecht', 50, 5)).text).toContain('immer schneller');
    expect(loopMessage(v, loopState('geruecht', 50, 16)).text).toContain('wieder langsamer');
  });
});

describe('Zeitschritt', () => {
  it('rechnet die Prüfwerte aus dem Steckbrief', () => {
    expect(exact('tee', 30)).toBeCloseTo(20.78, 2);
    expect(eulerAt('tee', 10, 30)).toBeCloseTo(11.25, 6);
    // 20 + 70 · 1,5625 (kälter und heißer im Wechsel)
    expect(eulerAt('tee', 15, 30)).toBeCloseTo(129.375, 6);
    expect(exact('bakterien', 30)).toBeCloseTo(448.17, 2);
    expect(eulerAt('bakterien', 15, 30)).toBeCloseTo(306.25, 6);
  });
  it('trifft Vergleichszeit und Ende mit jedem Schritt genau', () => {
    for (const d of STEPS) {
      expect(Number.isInteger(T_CHECK / Number(d))).toBe(true);
      expect(Number.isInteger(T_END / Number(d))).toBe(true);
    }
  });
  it('wird mit kleineren Schritten immer genauer', () => {
    for (const id of EULER_IDS) {
      const errors = STEPS.map((d) => Math.abs(eulerAt(id, Number(d), T_CHECK) - exact(id, T_CHECK)));
      for (let i = 1; i < errors.length; i++) expect(errors[i], `${id} ${STEPS[i]}`).toBeGreaterThan(errors[i - 1]!);
      expect(run(EULER[id], 0.001, 30000).at(-1)!).toBeCloseTo(exact(id, 30), id === 'tee' ? 1 : 0);
    }
  });
  it('beurteilt jeden Schritt richtig', () => {
    const q = (id: 'tee' | 'bakterien') => STEPS.map((d) => quality(stepState(id, Number(d))));
    expect(q('tee').slice(-2)).toEqual(['cold', 'hot']);
    expect(q('tee')).toEqual(['good', 'good', 'near', 'far', 'cold', 'hot']);
    expect(q('bakterien')).toEqual(['good', 'near', 'near', 'far', 'far', 'far']);
    // Nach 5 min: 37,5 °C gerechnet, 53,1 °C genau
    expect(stepState('tee', 5).worst).toBeCloseTo(15.57, 1);
    expect(stepMessage(v, stepState('tee', 15)).text).toContain('129,4 °C');
    expect(stepMessage(v, stepState('tee', 15, true)).text).not.toContain('129');
  });
});

describe('Wachstum', () => {
  it('hat je Art die richtige Form des Zuwachses', () => {
    const g = (id: (typeof GROWTHS)[number]) => gains(run(growthSystem(id, 50, 20, 600), 1, YEARS));
    expect(new Set(g('linear').map((x) => Math.round(x * 1e6))).size).toBe(1);
    g('expo').forEach((x, i, l) => i && expect(x).toBeGreaterThan(l[i - 1]!));
    g('beschr').forEach((x, i, l) => i && expect(x).toBeLessThan(l[i - 1]!));
    const peak = peakYear(run(growthSystem('logi', 50, 20, 600), 1, YEARS));
    g('logi').forEach((x, i, l) => i && (i < peak ? expect(x).toBeGreaterThan(l[i - 1]!) : expect(x).toBeLessThan(l[i - 1]!)));
  });
  it('rechnet logistisch wie r · B · (1 − B/G)', () => {
    const s = growthSystem('logi', 50, 20, 600);
    for (const b of [0, 50, 300, 600]) expect(net(s, b)).toBeCloseTo(0.2 * b * (1 - b / 600), 9);
    expect(rate({ kind: 'kein', c: 9 }, 5, 5)).toBe(0);
  });
  it('bleibt bei allen Einstellungen zwischen null und der Grenze', () => {
    for (const id of ['beschr', 'logi'] as const)
      for (let w0 = 0; w0 <= 200; w0 += 50)
        for (let r = 5; r <= 50; r += 5)
          for (const k of [200, 600, 1000])
            for (const x of VARIANTS) {
              const s = x === 'aus' ? growthSystem(id, w0, r, k) : varied(id, w0, r, k, x)!;
              const top = Math.max(s.k, s.start);
              for (const b of run(s, 1, YEARS)) expect(b >= -1e-9 && b <= top + 1e-9, `${id} ${w0} ${r} ${k} ${x}: ${b}`).toBe(true);
            }
  });
  it('findet Verdopplung und größten Zuwachs', () => {
    expect(doubling(run(growthSystem('expo', 100, 20, 600), 1, YEARS))).toBe(4);
    expect(doubling([0, 0, 0])).toBeNull();
    const list = run(growthSystem('logi', 20, 25, 600), 1, YEARS);
    expect(Math.abs(list[peakYear(list) - 1]! - 300)).toBeLessThan(60);
  });
  it('sagt nur dann „nahe der halben Grenze“, wenn es stimmt', () => {
    for (let w0 = 0; w0 <= 200; w0 += 10)
      for (let r = 5; r <= 50; r++)
        for (let k = 200; k <= 1000; k += 100) {
          const s = growthState('logi', w0, r, k, 'aus');
          const t = growthMessage(v, s).text;
          expect(t).not.toMatch(/[{}]|NaN/);
          if (!t.includes('nahe der halben Grenze')) continue;
          expect(Math.abs(s.list[peakYear(s.list) - 1]! - k / 2) / k, `${w0} ${r} ${k}`).toBeLessThan(0.15);
        }
  });
  it('meldet Sonderfälle', () => {
    const msg = (...a: Parameters<typeof growthState>) => growthMessage(v, growthState(...a)).text;
    expect(msg('expo', 0, 20, 600, 'aus')).toContain('Aus nichts');
    expect(msg('beschr', 0, 20, 600, 'aus')).toContain('vom freien Platz');
    expect(msg('logi', 200, 20, 200, 'aus')).toContain('genau an der Grenze');
    expect(msg('expo', 50, 20, 600, 'aus')).toContain('Nach 4 Jahren');
    expect(msg('expo', 50, 20, 600, 'rate')).toContain('Rate verdoppelt');
    // Ohne Grenze gibt es nichts zu verdoppeln
    expect(growthState('expo', 50, 20, 600, 'grenze').other).toBeNull();
    for (const id of GROWTHS) expect(growthPipes(v, { id, r: 20, k: 600 }).inn.formula).not.toMatch(/[{}]/);
  });
});

describe('Modell bauen', () => {
  it('passt je Messreihe nur mit genau einer Wahl', () => {
    for (const d of SETS) {
      const fit = IN_KINDS.flatMap((a) => OUT_KINDS.filter((b) => deviation(d, a, b) <= FITS).map((b) => `${a}/${b}`));
      expect(fit, d.id).toEqual([`${d.is.in}/${d.is.out}`]);
      for (const a of IN_KINDS)
        for (const b of OUT_KINDS) {
          // Deutlich daneben, damit „4 %“ nie „passt nicht“ heißt
          if (a !== d.is.in || b !== d.is.out) expect(deviation(d, a, b), `${d.id} ${a}/${b}`).toBeGreaterThan(FITS + 0.5);
          // Ein Abfluss bringt nie etwas herein, der Bestand wird nie negativ
          for (const x of course(d, a, b)) {
            expect(x).toBeGreaterThanOrEqual(0);
            if (x >= d.low) expect(rate(built(d, a, b).outflow, x, d.k)).toBeGreaterThanOrEqual(0);
          }
        }
    }
  });
  it('hat glaubwürdige Messwerte', () => {
    for (const d of SETS) {
      const list = measured(d);
      expect(list.length).toBeGreaterThan(9);
      expect(list.at(-1)![0]).toBe(d.steps);
      const model = course(d, d.is.in, d.is.out);
      for (const [t, y] of list) expect(Math.abs(y / model[t]! - 1)).toBeLessThan(0.02);
    }
    expect(setOf('gibt es nicht')).toBe(SETS[0]);
  });
  it('meldet passend, daneben und verdeckt', () => {
    expect(buildMessage(v, buildState('tee', 'kein', 'abstand')).tone).toBe('ok');
    expect(buildMessage(v, buildState('tee', 'kein', 'fest')).tone).toBe('no');
    expect(buildMessage(v, buildState('tee', 'kein', 'kein')).text).toBe(STRINGS.de.bNone);
    expect(buildMessage(v, buildState('tee', 'kein', 'abstand', true)).text).toBe(STRINGS.de.bAsk);
  });
});

describe('Achsen', () => {
  it('haben glatte Schritte und schließen alle Werte ein', () => {
    expect(niceStep(100, 5)).toBe(20);
    expect(niceStep(7, 7)).toBe(1);
    for (const list of [[0], [3, 900], [-55, 130], [0.2, 0.7], [1e6]]) {
      const a = axis(list, 5);
      expect(a.max).toBeGreaterThanOrEqual(Math.max(...list));
      expect(a.min).toBeLessThanOrEqual(Math.min(0, ...list));
      expect(a.max).toBeGreaterThan(a.min);
    }
  });
});

describe('Texte, Beispiele und Aufgaben', () => {
  it('hat alle Texte in beiden Sprachen und gültige Beispiele', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
  });
  it('sind lösbar, eindeutig und in beiden Sprachen vorhanden', () => {
    for (let n = 1; n <= 600; n++) {
      const t = makeTask(n);
      expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
      for (const s of [t.question, t.solution]) expect(s.de + s.en).not.toMatch(/undefined|NaN|--/);
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(Number.isInteger(t.answer) && t.answer >= 0, `Aufgabe ${n}: ${t.answer}`).toBe(true);
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      expect(checkTask(t, 'x')).toBe('invalid');
      expect(makeTask(n)).toEqual(t);
    }
  });
  it('haben nachgerechnete Lösungen', () => {
    const numbers = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
    for (let k = 0; k < 40; k++) {
      const at = (kind: number) => makeTask(k * TASK_COUNT + kind);
      const [b, zu, ab, n] = numbers(at(1).question.de) as [number, number, number, number];
      expect(at(1).answer).toBe(b + n * (zu - ab));
      const [z, p] = numbers(at(7).question.de) as [number, number];
      expect((at(7).answer * p) / 100).toBeCloseTo(z, 9);
      const [t0, room, share, , dt] = numbers(at(8).question.de.replace('zwei', '2')) as [number, number, number, number, number];
      const two = run({ start: t0, inflow: { kind: 'kein', c: 0 }, outflow: { kind: 'abstand', c: share / 100 }, k: room }, dt, 2);
      expect(two.at(-1)).toBeCloseTo(at(8).answer, 9);
    }
  });
});
