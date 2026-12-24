import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { formatNumber } from '../src/sim-core';
import simulation from '../src/simulations/physik/minkowski';
import type { View } from '../src/simulations/physik/minkowski/common';
import { fitRange, segmentHitsBox, tickStep, type Placed } from '../src/simulations/physik/minkowski/diagram';
import {
  ACCEL,
  addVelocities,
  axisAngle,
  C_M_PER_S,
  canCause,
  classify,
  clockReading,
  deltaPrime,
  doppler,
  earthSignals,
  gamma,
  hyperbola,
  interval,
  inverseLorentz,
  lorentz,
  movingLength,
  onTPrime,
  onXPrime,
  perpendicularReading,
  positionAt,
  properMagnitude,
  properTime,
  round,
  shipAge,
  shipSignals,
  shipX,
  signalCount,
  simultaneityBeta,
  strikeDifference,
  strikes,
  twins,
  unitLength,
  velocityAt,
  type Motion,
} from '../src/simulations/physik/minkowski/model';
import { PRESETS } from '../src/simulations/physik/minkowski/presets';
import { causalRows, drawCausal, type CausalState } from '../src/simulations/physik/minkowski/scene-causal';
import { drawFrame, eventRows, speedSum, type FrameState } from '../src/simulations/physik/minkowski/scene-frame';
import { drawMeasure, measureValues, type MeasureState } from '../src/simulations/physik/minkowski/scene-measure';
import { drawQuiz } from '../src/simulations/physik/minkowski/scene-quiz';
import { drawRead, readRows, type ReadState } from '../src/simulations/physik/minkowski/scene-read';
import { drawSimul, simulRows, timeRange, type SimulState } from '../src/simulations/physik/minkowski/scene-simul';
import { drawTwins, twinRows, twinTimes, type TwinState } from '../src/simulations/physik/minkowski/scene-twins';
import { checkTask, makeTask, MAX_TASK, TASK_COUNT } from '../src/simulations/physik/minkowski/tasks';
import { IMAGES } from '../src/simulations/physik/minkowski/tiles';

const range = (from: number, to: number, step: number): number[] => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => round(from + i * step, 6));
const parse = (s: string): number => Number(s.replace(/[^\d,.\-−]/g, '').replace('−', '-').replace(',', '.'));

describe('Lorentz-Transformation und Intervall', () => {
  it('Lehrbuchwerte bei β = 0,6: γ = 1,25 und (2; 3) → (0,25; 2,25)', () => {
    expect(gamma(0.6)).toBeCloseTo(1.25, 12);
    const e = lorentz(2, 3, 0.6);
    expect(e.x).toBeCloseTo(0.25, 12);
    expect(e.ct).toBeCloseTo(2.25, 12);
  });
  it('γ bei 0,8 ist 5/3, bei 0 ist 1', () => {
    expect(gamma(0.8)).toBeCloseTo(5 / 3, 12);
    expect(gamma(0)).toBe(1);
  });
  it('das Intervall ist in allen Systemen gleich, Hin- und Rücktransformation heben sich auf', () => {
    for (const beta of range(-0.9, 0.9, 0.15)) {
      for (const [x, ct] of [[2, 3], [-4, 1], [3, -2], [5, 5]] as const) {
        const e = lorentz(x, ct, beta);
        expect(interval(e.x, e.ct)).toBeCloseTo(interval(x, ct), 8);
        const back = inverseLorentz(e.x, e.ct, beta);
        expect(back.x).toBeCloseTo(x, 8);
        expect(back.ct).toBeCloseTo(ct, 8);
      }
    }
  });
  it('Licht bleibt Licht und die Lichtlinie halbiert die gekippten Achsen', () => {
    for (const beta of [-0.7, 0.3, 0.9]) {
      const e = lorentz(2, 2, beta);
      expect(e.x).toBeCloseTo(e.ct, 10);
      const onX = onXPrime(1, beta);
      const onT = onTPrime(1, beta);
      expect(onX.ct / onX.x).toBeCloseTo(beta, 10);
      expect(onT.x / onT.ct).toBeCloseTo(beta, 10);
      expect(onX.x).toBeCloseTo(onT.ct, 10);
      expect(onX.ct).toBeCloseTo(onT.x, 10);
    }
  });
  it('Lichtgeschwindigkeit ist der SI-Wert', () => expect(C_M_PER_S).toBe(299792458));
});

describe('Einheiten auf den gekippten Achsen', () => {
  it('Länge √((1+β²)/(1−β²)), bei 0,6 etwa 1,458', () => {
    expect(unitLength(0.6)).toBeCloseTo(Math.sqrt(1.36 / 0.64), 12);
    expect(unitLength(0.6)).toBeCloseTo(1.4577, 4);
    expect(unitLength(0)).toBe(1);
  });
  it('entspricht dem Abstand des Punktes x′ = 1 bzw. ct′ = 1 vom Ursprung im Diagramm', () => {
    for (const beta of [-0.8, -0.3, 0.5, 0.8]) {
      expect(Math.hypot(onXPrime(1, beta).x, onXPrime(1, beta).ct)).toBeCloseTo(unitLength(beta), 10);
      expect(Math.hypot(onTPrime(1, beta).x, onTPrime(1, beta).ct)).toBeCloseTo(unitLength(beta), 10);
    }
  });
  it('die Einheitspunkte liegen auf den Hyperbeln x² − (ct)² = ±1', () => {
    for (const beta of [0.2, 0.6, 0.8]) {
      expect(interval(onXPrime(1, beta).x, onXPrime(1, beta).ct)).toBeCloseTo(-1, 10);
      expect(interval(onTPrime(1, beta).x, onTPrime(1, beta).ct)).toBeCloseTo(1, 10);
    }
    for (const p of hyperbola(2, 'space', -1, 1)) expect(interval(p.x, p.ct)).toBeCloseTo(-4, 8);
    for (const p of hyperbola(3, 'time', -1, 1)) expect(interval(p.x, p.ct)).toBeCloseTo(9, 8);
  });
  it('Kippwinkel: tan α = β', () => {
    expect(Math.tan((axisAngle(0.6) * Math.PI) / 180)).toBeCloseTo(0.6, 12);
    expect(axisAngle(1)).toBeCloseTo(45, 10);
  });
  it('das Lot gibt andere Werte als die Parallele (außer bei β = 0)', () => {
    const e = { x: 3, ct: 2 };
    const right = lorentz(e.x, e.ct, 0.5);
    const wrong = perpendicularReading(e, 0.5);
    expect(Math.abs(wrong.x - right.x)).toBeGreaterThan(0.3);
    const rest = perpendicularReading(e, 0);
    expect(rest.x).toBeCloseTo(3, 10);
    expect(rest.ct).toBeCloseTo(2, 10);
  });
});

describe('Weltlinien und Eigenzeit', () => {
  const kinds: Motion[] = ['ruhe', 'gleich', 'licht', 'umkehr', 'anfahr'];
  it('die Geschwindigkeit ist die Ableitung des Ortes und bleibt höchstens c', () => {
    for (const kind of kinds) {
      for (const beta of [-0.8, 0.4]) {
        for (const t of [0.4, 1.7, 2.6, 4.5]) {
          const h = 1e-6;
          const num = (positionAt(kind, 0, beta, t + h) - positionAt(kind, 0, beta, t - h)) / (2 * h);
          expect(velocityAt(kind, beta, t), `${kind} ${beta} ${t}`).toBeCloseTo(num, 5);
          expect(Math.abs(velocityAt(kind, beta, t))).toBeLessThanOrEqual(1);
        }
      }
    }
  });
  it('die Eigenzeit ist das Integral von √(1 − v²)', () => {
    for (const kind of kinds) {
      let sum = 0;
      const n = 4000;
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.5) / n) * 5;
        sum += (Math.sqrt(Math.max(0, 1 - velocityAt(kind, 0.6, t) ** 2)) * 5) / n;
      }
      expect(properTime(kind, 0.6, 5)).toBeCloseTo(sum, 3);
    }
    expect(properTime('licht', 1, 5)).toBe(0);
    expect(ACCEL).toBeGreaterThan(0);
  });
  it('beschleunigt: nach langer Zeit fast c, nie darüber', () => {
    expect(velocityAt('anfahr', 0.5, 100)).toBeGreaterThan(0.99);
    expect(velocityAt('anfahr', 0.5, 100)).toBeLessThan(1);
  });
  it('Tabelle: immer die Zeiten 0, 2, 4, 6 und der gewählte Zeitpunkt, ohne Doppel', () => {
    for (const now of [0, 0.5, 2, 3.3, 6]) {
      const rows = readRows({ obj: 'gleich', beta: 0.5, x0: -1, now, cone: false, hidden: false });
      const times = rows.map((r) => r.ct);
      expect(new Set(times).size).toBe(times.length);
      expect(times).toContain(now);
      for (const r of rows) expect(r.x).toBeCloseTo(-1 + 0.5 * r.ct, 10);
    }
  });
});

describe('Geschwindigkeitsaddition', () => {
  it('0,6 c + 0,6 c ≈ 0,882 c und 0,9 c + 0,9 c ≈ 0,994 c', () => {
    expect(addVelocities(0.6, 0.6)).toBeCloseTo(0.88235, 5);
    expect(addVelocities(0.9, 0.9)).toBeCloseTo(0.99448, 5);
    expect(addVelocities(1, 0.5)).toBeCloseTo(1, 12);
    expect(addVelocities(0.001, 0.002)).toBeCloseTo(0.003, 6);
  });
  it('stimmt mit der Lorentz-Transformation überein und bleibt unter c', () => {
    for (const u of range(-0.95, 0.95, 0.19)) {
      for (const v of range(-0.8, 0.8, 0.2)) {
        const p = inverseLorentz(u * 3, 3, v);
        expect(addVelocities(u, v)).toBeCloseTo(p.x / p.ct, 9);
        expect(Math.abs(addVelocities(u, v))).toBeLessThan(1);
      }
    }
    expect(speedSum({ u: 0.6, beta: 0.6 }).classic).toBeCloseTo(1.2, 10);
  });
});

describe('Gleichzeitigkeit im Zug', () => {
  it('am Bahnsteig gleichzeitig: im Zug ist vorn um β·L₀ früher', () => {
    const d = strikeDifference(0.6, 4, false);
    expect(d.s).toBeCloseTo(0, 12);
    expect(d.z).toBeCloseTo(-2.4, 10);
  });
  it('im Zug gleichzeitig: am Bahnsteig ist hinten um γ·β·L₀ früher', () => {
    const d = strikeDifference(0.6, 4, true);
    expect(d.z).toBeCloseTo(0, 12);
    expect(d.s).toBeCloseTo(3, 10);
  });
  it('Empfangszeiten passen zur Sicht im Zug (unabhängige Rechnung in S′)', () => {
    for (const inTrain of [false, true]) {
      for (const beta of [0.3, 0.6, 0.8]) {
        for (const l0 of [2, 4, 6]) {
          for (const e of strikes(beta, l0, inTrain)) {
            // In S′ steht die Person bei x′ = 0: Empfang bei ct′ = ct′ des Blitzes + |x′|.
            expect(e.atTrain / gamma(beta)).toBeCloseTo(e.z.ct + Math.abs(e.z.x), 8);
            expect(Math.abs(e.z.x)).toBeCloseTo(l0 / 2, 8);
            expect(e.atPlatform).toBeCloseTo(e.s.ct + Math.abs(e.s.x), 10);
          }
        }
      }
    }
  });
  it('die Animationszeit umfasst alle Blitze und Empfänge; Δ in der Tabelle geht mit den gerundeten Zahlen auf', () => {
    for (const inTrain of [false, true]) {
      for (const beta of range(0, 0.8, 0.05)) {
        for (const l0 of [2, 3, 4, 5, 6]) {
          const s: SimulState = { beta, l0, inTrain, now: 0, signals: true, hidden: false };
          const r = timeRange(s);
          for (const e of strikes(beta, l0, inTrain)) {
            expect(r.from).toBeLessThan(e.s.ct);
            expect(r.to).toBeGreaterThan(Math.max(e.atPlatform, e.atTrain));
          }
          expect(r.from).toBeGreaterThanOrEqual(-6);
          expect(r.to).toBeLessThanOrEqual(16);
          const rows = simulRows({ lang: 'de', fmt: fmt('de') }, s);
          for (const col of [1, 2]) {
            expect(parse(rows[2]![col]!)).toBeCloseTo(parse(rows[1]![col]!) - parse(rows[0]![col]!), 9);
          }
        }
      }
    }
  });
});

describe('Zeit und Länge', () => {
  it('bewegte Uhr: Δt = γτ, in beide Richtungen', () => {
    const a = clockReading(0.6, 2, true);
    expect(a.s).toBeCloseTo(2.5, 10);
    expect(a.z).toBeCloseTo(2, 10);
    const b = clockReading(0.6, 2, false);
    expect(b.z).toBeCloseTo(2.5, 10);
    expect(b.s).toBeCloseTo(2, 10);
  });
  it('Längenkontraktion L₀/γ', () => {
    expect(movingLength(0.6, 3)).toBeCloseTo(2.4, 10);
    expect(movingLength(0.8, 5)).toBeCloseTo(3, 10);
    expect(measureValues({ what: 'stab', inPrime: true, beta: 0.6, size: 3 }).other).toBeCloseTo(2.4, 10);
  });
  it('die Kontraktion folgt aus den Weltlinien der Stabenden', () => {
    for (const beta of [0.3, 0.6, 0.8]) {
      const l0 = 3;
      // Stab in S: Enden bei x = 0 und x = l0. In S′ bei ct′ = 0 liegt das rechte Ende auf ct = βx.
      expect(lorentz(l0, beta * l0, beta).x).toBeCloseTo(movingLength(beta, l0), 10);
      expect(lorentz(l0, beta * l0, beta).ct).toBeCloseTo(0, 10);
    }
  });
});

describe('Kausalität', () => {
  it('klassifiziert und kennt die Ursachenbedingung', () => {
    expect(classify(2, 4)).toBe('zeit');
    expect(classify(3, 3)).toBe('licht');
    expect(classify(4, 2)).toBe('raum');
    expect(canCause(2, 4)).toBe(true);
    expect(canCause(3, 3)).toBe(true);
    expect(canCause(4, 2)).toBe(false);
    expect(canCause(1, -3)).toBe(false);
    expect(properMagnitude(2, 4)).toBeCloseTo(Math.sqrt(12), 10);
  });
  it('raumartig: bei β₀ gleichzeitig, jenseits davon umgekehrt', () => {
    const b0 = simultaneityBeta(4, 2)!;
    expect(b0).toBeCloseTo(0.5, 12);
    expect(deltaPrime(4, 2, b0).ct).toBeCloseTo(0, 10);
    expect(deltaPrime(4, 2, 0.8).ct).toBeCloseTo(-2, 10);
    expect(deltaPrime(4, 2, 0.8).x).toBeCloseTo(4, 10);
    expect(simultaneityBeta(2, 4)).toBeNull();
  });
  it('zeitartig und lichtartig: Reihenfolge ändert sich nie', () => {
    for (const [dx, dct] of [[2, 4], [-3, 5], [3, 3], [1, -4]] as const) {
      for (const beta of range(-0.95, 0.95, 0.05)) expect(Math.sign(deltaPrime(dx, dct, beta).ct)).toBe(Math.sign(dct));
    }
  });
  it('Tabelle zeigt dasselbe Intervall in beiden Spalten', () => {
    for (const beta of range(-0.95, 0.95, 0.1)) {
      const rows = causalRows({ lang: 'de', fmt: fmt('de') }, { dx: 3.5, dct: -2, beta, hidden: false });
      expect(rows[2]![1]).toBe(rows[2]![2]);
    }
  });
});

describe('Zwillinge', () => {
  it('β = 0,8, 4 Lj: Erde 10 Jahre, Reisende 6 Jahre', () => {
    const t = twins(0.8, 4);
    expect(t.earth).toBeCloseTo(10, 10);
    expect(t.ship).toBeCloseTo(6, 10);
    expect(t.nowBefore).toBeCloseTo(1.8, 10);
    expect(t.nowAfter).toBeCloseTo(8.2, 10);
  });
  it('die Eigenzeit folgt aus den Abschnitten der geknickten Weltlinie', () => {
    for (const beta of [0.4, 0.6, 0.95]) {
      const d = 4;
      const t = twins(beta, d);
      expect(2 * Math.sqrt(interval(d, d / beta))).toBeCloseTo(t.ship, 10);
      expect(t.ship).toBeLessThan(t.earth);
      expect(shipX(beta, d, t.turn.ct)).toBeCloseTo(d, 10);
      expect(shipX(beta, d, t.earth)).toBeCloseTo(0, 10);
      expect(shipAge(beta, d, t.earth)).toBeCloseTo(t.ship, 10);
    }
  });
  it('Signale: alle erreichen ihr Ziel unter 45° und auf der Weltlinie', () => {
    for (const beta of [0.4, 0.6, 0.8, 0.95]) {
      for (const d of [2, 3, 4.5, 6]) {
        const t = twins(beta, d);
        const e = earthSignals(beta, d);
        expect(e.length).toBe(Math.floor(t.earth + 1e-9));
        for (const s of e) {
          expect(s.to.x - s.from.x).toBeCloseTo(s.to.ct - s.from.ct, 8);
          expect(s.to.x).toBeCloseTo(shipX(beta, d, s.to.ct), 8);
        }
        const r = shipSignals(beta, d);
        expect(r.length).toBe(Math.floor(t.ship + 1e-9));
        for (const s of r) expect(s.to.ct - s.from.ct).toBeCloseTo(s.from.x, 8);
      }
    }
  });
  it('β = 0,6, 3 Lj: 2 Erdsignale auf dem Hinflug, 8 auf dem Rückflug', () => {
    expect(signalCount(0.6, 3)).toEqual({ outbound: 2, inbound: 8 });
    expect(doppler(0.6)).toBeCloseTo(0.5, 12);
  });
  it('Zahlen in der Tabelle: Differenz aus den gerundeten Werten, für alle Einstellungen', () => {
    for (const beta of range(0.4, 0.95, 0.05)) {
      for (const d of range(2, 6, 0.5)) {
        const t = twinTimes(beta, d);
        expect(t.diff).toBeCloseTo(t.earth - t.ship, 9);
        const rows = twinRows({ lang: 'de', fmt: fmt('de') }, { beta, d, now: 0, lines: 'none', hidden: false });
        expect(parse(rows[3]![2]!)).toBeCloseTo(parse(rows[2]![1]!) - parse(rows[2]![2]!), 9);
      }
    }
  });
});

describe('Diagramm: Maßstab, Raster und Hindernisse', () => {
  it('x und ct haben denselben Maßstab und der gewünschte Bereich passt hinein', () => {
    for (const [w, h] of [[300, 400], [600, 300], [340, 250]] as const) {
      const req = { x0: -2, x1: 5, t0: -1, t1: 5 };
      const r = fitRange(req, w, h);
      expect((r.x1 - r.x0) * r.scale).toBeCloseTo(w, 6);
      expect((r.t1 - r.t0) * r.scale).toBeCloseTo(h, 6);
      expect(r.x0).toBeLessThanOrEqual(req.x0 + 1e-9);
      expect(r.x1).toBeGreaterThanOrEqual(req.x1 - 1e-9);
      expect(r.t1).toBeGreaterThanOrEqual(req.t1 - 1e-9);
    }
    const c = fitRange({ x0: -5, x1: 5, t0: -5, t1: 5, center: true }, 300, 600);
    expect(c.t0 + c.t1).toBeCloseTo(0, 9);
  });
  it('Rasterschritte halten mindestens 24 px Abstand', () => {
    for (const scale of [3, 10, 24, 60, 200]) expect(tickStep(scale) * scale).toBeGreaterThanOrEqual(24);
  });
  it('Schnitttest Strecke gegen Rechteck', () => {
    const box = { x: 10, y: 10, w: 10, h: 10 };
    expect(segmentHitsBox([0, 0, 30, 30], box)).toBe(true);
    expect(segmentHitsBox([0, 30, 5, 0], box)).toBe(false);
    expect(segmentHitsBox([0, 15, 40, 15], box)).toBe(true);
    expect(segmentHitsBox([15, 0, 15, 5], box)).toBe(false);
  });
});

/* ---------------- Zeichnen ohne Browser ---------------- */

const fmt = (lang: 'de' | 'en') => ({ num: (x: number, d = 2) => formatNumber(x, lang, { decimals: d }), fixed: (x: number, d = 2) => formatNumber(x, lang, { decimals: d, fixed: true }) }) as View['fmt'];

interface Drawn {
  s: string;
  x: number;
  y: number;
}
function fakeView(width: number, lang: 'de' | 'en'): { v: View; texts: Drawn[] } {
  const texts: Drawn[] = [];
  let size = 13;
  const state: Record<string, unknown> = {
    measureText: (s: string) => ({ width: s.length * size * 0.55 }),
    createLinearGradient: () => ({ addColorStop: () => {} }),
    fillText: (s: string, x: number, y: number) => texts.push({ s, x, y }),
  };
  const g = new Proxy(state, {
    get: (t, k: string) => (k in t ? t[k] : () => {}),
    set: (t, k: string, value) => {
      if (k === 'font') size = Number(/(\d+(\.\d+)?)px/.exec(String(value))?.[1] ?? 13);
      t[k] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  const series = ['#111111', '#222222', '#333333', '#444444', '#555555', '#666666'];
  const th = { dark: false, bg: '#fff', grid: '#ddd', gridMinor: '#eee', axis: '#333', text: '#111', muted: '#555', series, font: 'sans-serif', mathFont: 'serif' };
  const v: View = { g, th, lang, fmt: fmt(lang), tr: (k) => k, hit: () => {}, compact: width < 560, image: () => null };
  return { v, texts };
}

const SIZES = [[356, 790], [760, 608], [900, 640]] as const;

function check(name: string, draw: (v: View, w: number, h: number) => Placed[] | void, strict = true): void {
  for (const [w, h] of SIZES) {
    for (const lang of ['de', 'en'] as const) {
      const { v, texts } = fakeView(w, lang);
      const placed = draw(v, w, h) ?? [];
      if (strict) for (const p of placed) expect(p.free, `${name} ${w} ${lang}: „${p.s}“ ohne freien Platz`).toBe(true);
      for (const t of texts) {
        expect(t.y, `${name} ${w} ${lang}: „${t.s}“ unter dem Rand (${t.y.toFixed(0)} > ${h})`).toBeLessThanOrEqual(h + 1);
        expect(t.x).toBeGreaterThanOrEqual(-1);
        expect(t.s).not.toContain('NaN');
        expect(t.s).not.toContain('undefined');
      }
    }
  }
}

const value = <T>(key: string, fallback: T, values: Record<string, unknown>): T => (values[key] ?? simulation.params.find((p) => p.key === key)!.default ?? fallback) as T;

describe('Ansichten zeichnen: Beschriftungen finden freien Platz, nichts läuft unten heraus', () => {
  it.each(PRESETS.filter((p) => p.values.mode !== 'ueben').map((p) => [p.id, p] as const))('Beispiel %s', (_id, preset) => {
    const vals = preset.values as Record<string, unknown>;
    const g = <T>(k: string) => value<T>(k, undefined as T, vals);
    check(preset.id, (v, w, h) => {
      const r = { x: 0, y: 0, w, h };
      switch (vals.mode) {
        case 'lesen':
          return drawRead(v, r, { obj: g('ob'), beta: g('vb'), x0: g('x0'), now: g('tn'), cone: g('lk'), hidden: false });
        case 'system':
          return drawFrame(v, r, { topic: g('th'), beta: g('b'), ex: g('ex'), et: g('et'), par: g('pa'), lot: g('lot'), hyp: g('hy'), eq: g('eq'), u: g('u'), hidden: false });
        case 'gleich':
          return drawSimul(v, r, { beta: g('gb'), l0: g('gl'), inTrain: g<string>('gw') === 'zug', now: g('gt'), signals: g('gs'), hidden: false });
        case 'masse':
          return drawMeasure(v, r, { what: g('mw'), inPrime: g<string>('mr') === 'sp', beta: g('mb'), size: g('ml'), hyp: g('mh'), hidden: false });
        case 'kausal':
          return drawCausal(v, r, { dx: g('kx'), dct: g('kt'), beta: g('kb'), hidden: false });
        default:
          return drawTwins(v, r, { beta: g('zb'), d: g('zd'), now: g('zt'), lines: g('zl'), hidden: false });
      }
    });
  });

  it('Extremwerte und verdeckte Ergebnisse', () => {
    const r = (w: number, h: number) => ({ x: 0, y: 0, w, h });
    for (const hidden of [false, true]) {
      for (const beta of [-0.9, 0, 0.9]) {
        const read: ReadState[] = (['ruhe', 'gleich', 'licht', 'umkehr', 'anfahr'] as const).map((obj) => ({ obj, beta, x0: beta > 0 ? 3 : -3, now: 6, cone: true, hidden }));
        for (const s of read) check(`lesen ${s.obj} ${beta}`, (v, w, h) => drawRead(v, r(w, h), s), false);
      }
      const frames: FrameState[] = (['ereignis', 'einheiten', 'addition'] as const).flatMap((topic) => [-0.8, 0.8].map((beta) => ({ topic, beta, ex: 5, et: -2, par: true, lot: true, hyp: true, eq: true, u: 0.95, hidden })));
      for (const s of frames) check(`system ${s.topic} ${s.beta}`, (v, w, h) => drawFrame(v, r(w, h), s), false);
      for (const s of [{ beta: 0.8, l0: 6, inTrain: true }, { beta: 0, l0: 2, inTrain: false }, { beta: 0.8, l0: 6, inTrain: false }]) check('gleich', (v, w, h) => drawSimul(v, r(w, h), { ...s, now: -5, signals: true, hidden }), false);
      for (const s of [{ what: 'uhr', inPrime: true }, { what: 'uhr', inPrime: false }, { what: 'stab', inPrime: true }, { what: 'stab', inPrime: false }] as const) {
        for (const beta of [0, 0.8]) check('masse', (v, w, h) => drawMeasure(v, r(w, h), { ...s, beta, size: 4, hyp: true, hidden } as MeasureState), false);
      }
      for (const [dx, dct] of [[0, 0], [-5, 5], [5, -5], [5, 0], [0, 5]] as const) check('kausal', (v, w, h) => drawCausal(v, r(w, h), { dx, dct, beta: 0.95, hidden } as CausalState), false);
      for (const lines of ['none', 'gleich', 'erde', 'schiff'] as const) {
        for (const [beta, d] of [[0.4, 6], [0.95, 2]] as const) check(`zwillinge ${lines}`, (v, w, h) => drawTwins(v, r(w, h), { beta, d, now: 30, lines, hidden } as TwinState), false);
      }
    }
  });

  it('jede Aufgabenart zeichnet ohne Überlauf, mit und ohne Lösung', () => {
    for (let n = 1; n <= 2 * TASK_COUNT; n++) {
      const task = makeTask(n);
      for (const verdict of [null, 'wrong'] as const) {
        for (const [w, h] of [[356, 900], [760, 800]] as const) {
          const { v } = fakeView(w, 'de');
          expect(() => drawQuiz(v, { x: 0, y: 0, w, h }, { n, task, answer: '1', verdict, tries: 2, score: { right: 0, total: 0, streak: 0 } })).not.toThrow();
        }
      }
    }
  });

  it('die Ereignistabelle zeigt s² in beiden Spalten gleich', () => {
    for (const beta of range(-0.8, 0.8, 0.05)) {
      const rows = eventRows({ lang: 'de', fmt: fmt('de') }, { topic: 'ereignis', beta, ex: 2.5, et: -1.5, par: true, lot: false, hyp: true, eq: false, u: 0, hidden: false });
      expect(rows[2]![1]).toBe(rows[2]![2]);
    }
  });
});

describe('Aufgaben', () => {
  it('Nummern 1–999: Lösung wird angenommen, Antworten eindeutig, falsche abgelehnt', () => {
    for (let n = 1; n <= MAX_TASK; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe((n - 1) % TASK_COUNT);
      expect(t.level).toBe(t.kind < 6 ? 'basic' : 'advanced');
      if (t.options) {
        for (const l of ['de', 'en'] as const) expect(new Set(t.options.map((o) => o[l])).size).toBe(4);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % 4) + 1))).toBe('wrong');
      } else {
        expect(checkTask(t, String(t.answer).replace('.', ','))).toBe('ok');
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 0.5))).toBe('wrong');
        expect(checkTask(t, 'viel')).toBe('invalid');
      }
    }
  }, 60_000);
  it('Lösungstext nennt das Ergebnis', () => {
    for (let n = 1; n <= MAX_TASK; n++) {
      const t = makeTask(n);
      if (t.options) continue;
      for (const l of ['de', 'en'] as const) {
        const numbers = (t.solution[l].replace(/−/g, '-').match(/-?\d+([.,]\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.')));
        expect(numbers.some((x) => Math.abs(x - t.answer) <= 0.006), `${n} ${l}: ${t.solution[l]} ≠ ${t.answer}`).toBe(true);
      }
    }
  }, 60_000);
  it('gleiche Nummer, gleiche Aufgabe; unsinnige Nummern werden begrenzt', () => {
    expect(makeTask(77)).toEqual(makeTask(77));
    expect(makeTask(0).n).toBe(1);
    expect(makeTask(1e9).n).toBe(MAX_TASK);
    expect(makeTask(Number.NaN).n).toBe(1);
    expect(makeTask(2.7).n).toBe(2);
  });
  it('die Diagramme zur Aufgabe enthalten die Angaben, nicht die Lösung', () => {
    for (let n = 7; n <= MAX_TASK; n += 12) {
      const t = makeTask(n);
      expect(t.figure!.points).toHaveLength(1);
      expect(t.figure!.points[0]!.label).toBe('E');
    }
  });
});

describe('Beispiele, Bilder und Texte', () => {
  it('Beispiele benutzen nur bekannte Parameter und gültige Werte', () => {
    const params = new Map<string, (typeof simulation.params)[number]>(simulation.params.map((p) => [p.key, p]));
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const preset of PRESETS) {
      for (const [key, v] of Object.entries(preset.values)) {
        const p = params.get(key)!;
        expect(p, `${preset.id}.${key}`).toBeDefined();
        if (p.type === 'choice') expect(p.options.map((o) => o.value)).toContain(v);
        if (p.type === 'number') {
          expect(v as number).toBeGreaterThanOrEqual(p.min);
          expect(v as number).toBeLessThanOrEqual(p.max);
          const steps = ((v as number) - p.min) / p.step;
          expect(Math.abs(steps - Math.round(steps)), `${preset.id}.${key}`).toBeLessThan(1e-9);
        }
      }
    }
  });
  it('hat sieben Ansichten', () => {
    const mode = simulation.params.find((p) => p.key === 'mode')!;
    expect(mode.type === 'choice' && mode.options).toHaveLength(7);
  });
  it('jedes Bild steht mit vollem Pfad in docs/BILDER.md, neue auch in der Wunschliste', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const file of Object.values(IMAGES)) {
      expect(doc, file).toContain(`src/assets/sims/minkowski/${file}`);
      let exists = true;
      try {
        readFileSync(`src/assets/sims/minkowski/${file}`);
      } catch {
        exists = false;
      }
      if (!exists) expect(wish, file).toContain(`\`${file}\``);
    }
  });
});
