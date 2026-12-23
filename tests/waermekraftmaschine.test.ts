import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { formatNumber } from '../src/sim-core';
import { sanitize, valuesEqual } from '../src/sim-core/params';
import type { ParamDef } from '../src/sim-core/types';
import def, { advanceOtto, OTTO_SECONDS, STROKE_POSITION, strokeStep } from '../src/simulations/physik/waermekraftmaschine';
import type { View } from '../src/simulations/physik/waermekraftmaschine/common';
import * as m from '../src/simulations/physik/waermekraftmaschine/model';
import { PRESETS } from '../src/simulations/physik/waermekraftmaschine/presets';
import { balanceFrom, drawEntropy } from '../src/simulations/physik/waermekraftmaschine/scene-entropy';
import { drawFlow, flowValues } from '../src/simulations/physik/waermekraftmaschine/scene-flow';
import { drawHome, heatingShown } from '../src/simulations/physik/waermekraftmaschine/scene-home';
import { drawOtto, ottoShown } from '../src/simulations/physik/waermekraftmaschine/scene-otto';
import { drawPump, pumpFrom } from '../src/simulations/physik/waermekraftmaschine/scene-pump';
import { drawQuiz } from '../src/simulations/physik/waermekraftmaschine/scene-quiz';
import { drawStirling, stirlingShown } from '../src/simulations/physik/waermekraftmaschine/scene-stirling';
import { STRINGS } from '../src/simulations/physik/waermekraftmaschine/strings';
import { checkTask, makeTask, parseAnswer, TASK_COUNT } from '../src/simulations/physik/waermekraftmaschine/tasks';
import { IMAGES } from '../src/simulations/physik/waermekraftmaschine/tiles';

/** Vergleichswerte stehen als von Hand nachgerechnete Zahlen (Lehrbuchformeln) im Test. */
describe('Energiefluss und Carnot', () => {
  it('Kelvin und Carnot-Wirkungsgrad', () => {
    expect(m.toKelvin(0)).toBe(273.15);
    expect(m.carnotEfficiency(813.15, 303.15)).toBeCloseTo(0.6272, 4);
    expect(m.carnotEfficiency(600, 300)).toBe(0.5);
    expect(m.carnotEfficiency(300, 300)).toBe(0);
    expect(m.carnotEfficiency(200, 300)).toBe(0);
    expect(m.wrongCelsiusEfficiency(540, 30)).toBeCloseTo(0.9444, 4);
  });
  it('Bilanz Q_h = W + Q_k und Grenze', () => {
    const f = m.engineFlow(2500, 0.4, 540, 30);
    expect(f.work).toBeCloseTo(1000, 9);
    expect(f.qc).toBeCloseTo(1500, 9);
    expect(f.possible).toBe(true);
    expect(f.entropy).toBeGreaterThan(0);
    const bad = m.engineFlow(1000, 0.6, 327, 27);
    expect(bad.limit).toBeCloseTo(0.4999, 4);
    expect(bad.possible).toBe(false);
    expect(bad.entropy).toBeLessThan(0);
  });
  it('Flusserwärmung und Kraft-Wärme-Kopplung', () => {
    // 1980 MW in 200 m³/s: 1 980 000 kJ / (200 000 kg · 4,19) = 2,363 K
    expect(m.riverWarming(1980, 200)).toBeCloseTo(2.363, 3);
    const c = m.cogeneration(500, 0.3, 0.7);
    expect(c.power).toBeCloseTo(150, 9);
    expect(c.heat).toBeCloseTo(245, 9);
    expect(c.lost).toBeCloseTo(105, 9);
    expect(c.total).toBeCloseTo(0.79, 9);
  });
  it('Beispielmaschinen bleiben unter der Carnot-Grenze', () => {
    for (const kind of m.ENGINE_KINDS) {
      const e = m.ENGINE_EXAMPLES[kind];
      expect(m.engineFlow(e.qh, e.eta / 100, e.hot, e.cold).possible, kind).toBe(true);
    }
  });
});

describe('Viertaktmotor', () => {
  const c = m.ottoCycle(10, 1800);
  it('Eckwerte für r = 10', () => {
    expect(c.eta).toBeCloseTo(0.6019, 4);
    expect(c.t[1]).toBeCloseTo(753.6, 1);
    expect(c.p[1]).toBeCloseTo(25.12, 2);
    expect(c.vMax / c.vMin).toBeCloseTo(10, 9);
    expect(c.vMax - c.vMin).toBeCloseTo(m.STROKE_VOLUME, 12);
    expect(c.qIn).toBeCloseTo(833, 0);
    expect(c.work).toBeCloseTo(c.qIn * c.eta, 8);
  });
  it('η = 1 − r^(1−κ) und wächst mit r', () => {
    expect(m.ottoCycle(8, 1800).eta).toBeCloseTo(0.5647, 4);
    expect(m.ottoCycle(14, 1800).eta).toBeGreaterThan(m.ottoCycle(5, 1800).eta);
    expect(m.REAL_OTTO_PERCENT / 100).toBeLessThan(c.eta);
  });
  it('Fläche der Kurve ist die Arbeit', () => {
    expect(m.loopWork(m.ottoCurve(c, 400))).toBeCloseTo(c.work, -1);
  });
  it('Kolben, Volumen und Punkt passen immer zusammen', () => {
    for (let s = 0; s <= 6; s += 0.05) {
      const st = m.ottoState(c, s);
      expect(st.V).toBeCloseTo(c.vMin + m.STROKE_VOLUME * st.piston, 12);
      expect(st.piston).toBeCloseTo(m.pistonAt(st.angle), 12);
      expect(st.intake && st.exhaust).toBe(false);
      if (st.phase === 1 || st.phase === 3) expect((st.p * st.V) / st.T).toBeCloseTo((c.n * m.R) / 100, 6);
    }
  });
  it('Zündung und Ventil: Kolben steht', () => {
    expect(m.ottoState(c, 2.1).V).toBeCloseTo(m.ottoState(c, 2.9).V, 12);
    expect(m.ottoState(c, 4.1).V).toBeCloseTo(m.ottoState(c, 4.9).V, 12);
    expect(m.ottoState(c, 2.5).spark).toBe(true);
  });
  it('Ablauf und Takte', () => {
    expect(advanceOtto(0, OTTO_SECONDS[0])).toBeCloseTo(1, 9);
    expect(advanceOtto(5.5, OTTO_SECONDS[5])).toBeCloseTo(0.5, 9);
    expect(strokeStep(STROKE_POSITION[3], 1)).toBe(STROKE_POSITION[0]);
    expect(strokeStep(0.2, -1)).toBe(STROKE_POSITION[3]);
  });
});

describe('Stirling und Carnot', () => {
  const s = m.stirling(600, 300, 2, 1);
  it('Lehrbuchwerte für n = 0,01 mol', () => {
    expect(s.qIso).toBeCloseTo(34.58, 2);
    expect(s.work).toBeCloseTo(17.29, 2);
    expect(s.eta).toBeCloseTo(0.5, 9);
    expect(s.carnot).toBe(0.5);
    const no = m.stirling(600, 300, 2, 0);
    expect(no.qExtra).toBeCloseTo(62.36, 2);
    expect(no.eta).toBeCloseTo(0.178, 3);
    expect(no.qIn - no.qOut).toBeCloseTo(no.work, 9);
  });
  it('Wirkungsgrad wächst mit der Güte des Regenerators und bleibt unter Carnot', () => {
    let last = 0;
    for (let rg = 0; rg <= 1; rg += 0.1) {
      const c = m.stirling(600, 300, 2, rg);
      expect(c.eta).toBeGreaterThan(last);
      expect(c.eta).toBeLessThanOrEqual(c.carnot + 1e-9);
      last = c.eta;
    }
  });
  it('Fläche ist die Arbeit, Zustände erfüllen pV = nRT', () => {
    expect(m.loopWork(m.stirlingCurve(s, 200))).toBeCloseTo(s.work, 1);
    for (let x = 0; x <= 4; x += 0.1) {
      const st = m.stirlingState(s, x);
      expect(st.vHot + st.vCold).toBeCloseTo(st.V, 12);
      expect((st.p * 1e5 * st.V * 1e-3) / (m.STIRLING_N * st.T)).toBeCloseTo(m.R, 6);
    }
  });
  it('Carnot mit denselben Temperaturen leistet dieselbe Arbeit', () => {
    const c = m.carnotCycle(600, 300, 2);
    expect(c.work).toBeCloseTo(s.work, 9);
    expect(c.eta).toBe(0.5);
    expect(m.loopWork(m.carnotCurve(c, 600, 300, 400))).toBeCloseTo(c.work, 1);
    // Adiabate: T·V^(κ−1) bleibt gleich
    expect(300 * c.v[2] ** 0.4).toBeCloseTo(600 * c.v[1] ** 0.4, 8);
  });
});

describe('Wärmepumpe und Kühlschrank', () => {
  it('ideale und wirkliche Leistungszahl', () => {
    expect(m.idealCopHeating(35, 5)).toBeCloseTo(10.272, 3);
    expect(m.idealCopCooling(22, 5)).toBeCloseTo(16.36, 2);
    expect(m.idealCopHeating(5, 5)).toBe(0);
    const h = m.heatPump(5, 35, 0.45, 8);
    expect(h.cop).toBeCloseTo(4.62, 2);
    expect(h.work).toBeCloseTo(1.73, 2);
    expect(h.qc + h.work).toBeCloseTo(h.qh, 12);
    expect(m.heatPump(-15, 35, 0.45, 8).cop).toBeCloseTo(2.77, 2);
  });
  it('Grenzfälle', () => {
    expect(m.heatPump(40, 30, 0.45, 8).valid).toBe(false);
    expect(m.fridge(20, 10, 0.3, 60).valid).toBe(false);
    expect(m.heatPump(-20, 75, 0.1, 8).cop).toBeGreaterThanOrEqual(1);
  });
  it('Kühlschrank gibt mehr Wärme ab, als er holt', () => {
    const f = m.fridge(5, 22, 0.3, 60);
    expect(f.cop).toBeCloseTo(4.91, 2);
    expect(f.work).toBeCloseTo(12.2, 1);
    expect(f.qh).toBeCloseTo(f.qc + f.work, 12);
  });
  it('Kurve fällt mit der Spreizung', () => {
    const k = m.copCurve(35, 0.45);
    expect(k.length).toBeGreaterThan(30);
    for (let i = 1; i < k.length; i++) expect(k[i]!.y).toBeGreaterThan(k[i - 1]!.y);
  });
});

describe('Entropie und Heizen', () => {
  it('Entropiebilanz der vier Vorgänge', () => {
    const leitung = m.entropyBalance('leitung', 1000, 227, -23, false);
    expect(leitung.ds).toBeCloseTo(2, 2);
    expect(leitung.verdict).toBe('irr');
    expect(m.entropyBalance('carnot', 1000, 227, -23, false).ds).toBeCloseTo(0, 9);
    expect(m.entropyBalance('carnot', 1000, 227, -23, true).verdict).toBe('rev');
    const real = m.entropyBalance('real', 1000, 227, -23, false);
    expect(real.ds).toBeGreaterThan(0);
    expect(real.lost).toBeCloseTo(250.15 * real.ds, 6);
    const perfekt = m.entropyBalance('perfekt', 1000, 227, -23, false);
    expect(perfekt.ds).toBeLessThan(0);
    expect(perfekt.verdict).toBe('no');
    expect(m.entropyBalance('leitung', 1000, 227, -23, true).verdict).toBe('no');
  });
  it('Primärenergie der drei Heizungen', () => {
    const h = m.heating({ demand: 15000, boiler: 0.9, jaz: 3.5, pfPower: 1.8, pfGas: 1.1 });
    expect(h.gas.primary).toBeCloseTo(18333, 0);
    expect(h.strom.primary).toBeCloseTo(27000, 6);
    expect(h.pumpe.primary).toBeCloseTo(7714, 0);
    expect(h.pumpe.end + h.pumpe.env).toBeCloseTo(15000, 6);
    expect(m.breakEvenJaz({ boiler: 0.9, pfPower: 1.8, pfGas: 1.1 })).toBeCloseTo(1.473, 3);
  });
});

describe('Aufgaben', () => {
  it('1 bis 999: richtige Antwort wird angenommen, falsche nicht', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      const right = t.options ? String(t.answer + 1) : String(t.answer);
      expect(checkTask(t, right), `Aufgabe ${n}`).toBe('ok');
      const wrong = t.options ? String(((t.answer + 1) % t.options.length) + 1) : String(t.answer + 10 * t.tol + 1);
      expect(checkTask(t, wrong), `Aufgabe ${n}`).toBe('wrong');
      for (const l of ['de', 'en'] as const) {
        expect(t.question[l].length).toBeGreaterThan(20);
        expect(`${t.question[l]} ${t.solution[l]}`).not.toMatch(/undefined|NaN/);
        if (t.options) expect(new Set(t.options.map((o) => o[l])).size).toBe(t.options.length);
      }
    }
  });
  it('zwei Niveaus, zwölf Arten, Grenzen der Nummer', () => {
    const kinds = new Set(Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1).kind));
    expect(kinds.size).toBe(12);
    expect(makeTask(1).level).toBe('basic');
    expect(makeTask(12).level).toBe('advanced');
    expect(makeTask(-5).n).toBe(1);
    expect(makeTask(5000).n).toBe(999);
    expect(makeTask(Number.NaN).n).toBe(1);
  });
  it('Antworten lesen', () => {
    expect(parseAnswer('62,7 %', '%')).toBeCloseTo(62.7, 9);
    expect(parseAnswer('−2', 'J/K')).toBe(-2);
    expect(parseAnswer('abc', '')).toBeNull();
    expect(checkTask(makeTask(1), '')).toBe('invalid');
    expect(checkTask(makeTask(3), '9')).toBe('invalid');
  });
});

describe('Parameter, Beispiele, Bilder, Texte', () => {
  const defs = new Map((def.params as readonly ParamDef[]).map((p) => [p.key, p]));
  it('mindestens 12 Beispiele, jeder Wert bleibt erhalten', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    for (const preset of PRESETS)
      for (const [key, value] of Object.entries(preset.values)) {
        const p = defs.get(key);
        expect(p, `${preset.id}.${key}`).toBeDefined();
        expect(valuesEqual(sanitize(p!, value), value as never), `${preset.id}.${key}`).toBe(true);
      }
  });
  it('kaputte Werte aus Links werden gefangen', () => {
    for (const p of def.params as readonly ParamDef[]) {
      for (const bad of [-1e9, 1e9, Number.NaN, 'Unsinn']) {
        const out = sanitize(p, bad as never);
        if (p.type === 'number') {
          expect(out as number).toBeGreaterThanOrEqual(p.min);
          expect(out as number).toBeLessThanOrEqual(p.max);
        }
        if (p.type === 'choice') expect(p.options.map((o) => o.value)).toContain(out);
      }
    }
  });
  it('jedes Bild steht in docs/BILDER.md, fehlende auch auf der Wunschliste', () => {
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    for (const file of Object.values(IMAGES)) {
      const path = `src/assets/sims/waermekraftmaschine/${file}`;
      expect(doc, file).toContain(path);
      if (!existsSync(path)) expect(wish, file).toContain(file);
    }
  });
  it('Deutsch und Englisch haben dieselben Schlüssel', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
  });
});

/* ---------------- Zeichnen ohne Browser: nichts läuft aus der Fläche ---------------- */
interface Drawn {
  s: string;
  left: number;
  right: number;
  y: number;
  size: number;
}

function fakeView(width: number, lang: 'de' | 'en', out: Drawn[]): View {
  let size = 13;
  let align: CanvasTextAlign = 'left';
  const stack: [number, CanvasTextAlign][] = [];
  const measureText = (s: string) => ({ width: s.length * size * 0.55 });
  const g = new Proxy(
    {
      measureText,
      save: () => stack.push([size, align]),
      restore: () => ([size, align] = stack.pop() ?? [13, 'left']),
      fillText: (s: string, x: number, y: number) => {
        const w = measureText(s).width;
        const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
        out.push({ s, left, right: left + w, y, size });
      },
      createLinearGradient: () => ({ addColorStop: () => {} }),
    } as Record<string, unknown>,
    {
      get: (target, prop: string) => (prop in target ? target[prop] : () => {}),
      set: (_t, prop, value) => {
        if (prop === 'font') size = Number(/(\d+(\.\d+)?)px/.exec(String(value))![1]);
        if (prop === 'textAlign') align = value as CanvasTextAlign;
        return true;
      },
    },
  ) as unknown as CanvasRenderingContext2D;
  const series = ['#2c5fd6', '#cc3f76', '#0f6544', '#b8600c', '#7052dc', '#0a7d96'];
  return {
    lang,
    fmt: { num: (x: number, d = 1) => formatNumber(x, lang, { decimals: d }) } as View['fmt'],
    tr: (key, vars = {}) => (STRINGS[lang] as Record<string, string>)[key]!.replace(/\{(\w+)\}/g, (all, k: string) => (k in vars ? String(vars[k]) : all)),
    g,
    th: { dark: false, bg: '#ffffff', grid: '#ddd', gridMinor: '#eee', axis: '#333', text: '#111111', muted: '#555555', series, font: 'sans-serif', mathFont: 'serif' } as View['th'],
    hit: () => {},
    compact: width < 600,
    image: () => null,
    flow: 0,
  };
}

const SIZES: [string, number, number][] = [
  ['Handy', 340, 607],
  ['Schreibtisch', 760, 584],
];

describe.each(SIZES)('Zeichnen %s', (_name, w, h) => {
  const r = { x: 0, y: 0, w, h };
  const score = { right: 1, total: 2, streak: 0 };
  const scenes: [string, (v: View, hidden: boolean) => void][] = [
    ...m.ENGINE_KINDS.map((kind): [string, (v: View, hidden: boolean) => void] => {
      const e = m.ENGINE_EXAMPLES[kind];
      return [`fluss-${kind}`, (v, hidden) => drawFlow(v, r, { kind, hot: e.hot, cold: e.cold, eta: e.eta / 100, qh: e.qh, unit: e.unit, use: 0.7, river: 200, hidden })];
    }),
    ...[0.5, 1.5, 2.5, 3.5, 4.5, 5.5].map((s): [string, (v: View, hidden: boolean) => void] => [`otto-${s}`, (v, hidden) => drawOtto(v, r, { r: 10, heat: 1800, s, hidden })]),
    ...[0.5, 1.5, 2.5, 3.5].map((s): [string, (v: View, hidden: boolean) => void] => [`stirling-${s}`, (v, hidden) => drawStirling(v, r, { hot: 327, cold: 27, ratio: 2, regen: 0.5, s, carnot: true, hidden })]),
    ...(['wp', 'ks'] as const).map((device): [string, (v: View, hidden: boolean) => void] => [
      `pumpe-${device}`,
      (v, hidden) => drawPump(v, r, { device, source: 5, flow: 35, grade: 0.45, heat: 8, inside: 5, room: 22, fgrade: 0.3, cooling: 60, open: true, hidden }),
    ]),
    ...m.PROCESSES.map((process): [string, (v: View, hidden: boolean) => void] => [`satz-${process}`, (v, hidden) => drawEntropy(v, r, { process, hot: 227, cold: -23, q: 1000, reversed: true, hidden })]),
    ['heizen', (v, hidden) => drawHome(v, r, { demand: 15000, jaz: 3.5, boiler: 0.9, pfPower: 1.8, pfGas: 1.1, hidden })],
    ...Array.from({ length: 24 }, (_, i): [string, (v: View, hidden: boolean) => void] => [
      `aufgabe-${i + 1}`,
      (v) => drawQuiz(v, r, { n: i + 1, task: makeTask(i + 1), answer: '2', verdict: 'wrong', tries: 2, score }),
    ]),
  ];
  it.each(scenes)('%s bleibt in der Fläche, Schrift mindestens 12 px', (_scene, draw) => {
    for (const lang of ['de', 'en'] as const)
      for (const hidden of [false, true]) {
        const out: Drawn[] = [];
        draw(fakeView(w, lang, out), hidden);
        expect(out.length).toBeGreaterThan(3);
        for (const d of out) {
          // tiefgestellte Indizes sind bewusst kleiner
          if (d.s.length > 2) expect(d.size, d.s).toBeGreaterThanOrEqual(12);
          expect(d.left, d.s).toBeGreaterThanOrEqual(-6);
          expect(d.right, d.s).toBeLessThanOrEqual(w + 6);
          expect(d.y, d.s).toBeLessThanOrEqual(h + 2);
          expect(d.s).not.toMatch(/undefined|NaN|\{\w+\}/);
        }
      }
  });
});

/* ---------------- Angezeigte Zahlen gehen auf ---------------- */
/** Wie in der Anzeige: auf d Stellen formatieren und wieder als Zahl lesen. */
const shown = (x: number, d: number): number => Number(formatNumber(x, 'en', { decimals: d }).replace(/[^\d.\u2212-]/g, '').replace('\u2212', '-'));
const same = (a: number, b: number, note: string) => expect(Math.abs(a - b), note).toBeLessThan(1e-6);

describe('Gerundete Bilanzen gehen über viele Einstellungen auf', () => {
  it('Energiefluss und Fernwärme', () => {
    for (let qh = 1; qh <= 5000; qh += 37)
      for (let eta = 1; eta <= 100; eta += 3) {
        const v = flowValues({ kind: 'fernwaerme', hot: 540, cold: 100, eta: eta / 100, qh, unit: 'MW', use: 0.7, river: 100, hidden: false });
        same(shown(v.qh, 0), shown(v.work, 0) + shown(v.qc, 0), `${qh}/${eta}`);
        same(shown(v.qc, 0), shown(v.co!.heat, 0) + shown(v.co!.lost, 0), `KWK ${qh}/${eta}`);
      }
  });
  it('Otto', () => {
    for (let r = 5; r <= 14; r++)
      for (let heat = 500; heat <= 2500; heat += 50) {
        const o = ottoShown(m.ottoCycle(r, heat));
        same(shown(o.qIn, 1) - shown(o.qOut, 1), shown(o.work, 1), `${r}/${heat}`);
      }
  });
  it('Stirling', () => {
    for (let th = 50; th <= 900; th += 23)
      for (const ratio of [1.5, 2, 2.5, 3, 4])
        for (let rg = 0; rg <= 1; rg += 0.25) {
          const c = m.stirling(m.toKelvin(th), 300, ratio, rg);
          const s = stirlingShown(c);
          same(shown(s.iso, 1) - shown(s.cold, 1), shown(s.work, 1), `${th}/${ratio}/${rg}`);
          if (rg === 0) expect(Math.abs(shown(s.iso, 1) + shown(s.change, 1) - shown(s.qIn, 1))).toBeLessThan(1e-6);
          if (rg === 1) same(shown(s.qIn, 1), shown(s.iso, 1), 'Regenerator');
        }
  });
  it('Wärmepumpe und Kühlschrank', () => {
    const base = { source: 5, flow: 35, grade: 0.45, heat: 8, inside: 5, room: 22, fgrade: 0.3, cooling: 60, open: false, hidden: false };
    for (let t = -20; t <= 20; t++)
      for (let g = 20; g <= 60; g += 3) {
        const wp = pumpFrom({ ...base, device: 'wp', source: t, grade: g / 100, heat: 3 + (g % 7) });
        same(shown(wp.qh, 2), shown(wp.qc, 2) + shown(wp.work, 2), `WP ${t}/${g}`);
        const ks = pumpFrom({ ...base, device: 'ks', room: 15 + (t + 20) / 2, fgrade: g / 100, cooling: 20 + g });
        same(shown(ks.qh, 1), shown(ks.qc, 1) + shown(ks.work, 1), `KS ${t}/${g}`);
      }
  });
  it('Entropiebilanz', () => {
    for (const process of m.PROCESSES)
      for (let hot = 20; hot <= 900; hot += 31)
        for (let q = 100; q <= 5000; q += 700)
          for (const reversed of [false, true]) {
            const b = balanceFrom({ process, hot, cold: -23, q, reversed, hidden: false });
            same(shown(b.qHot, 0), shown(b.work, 0) + shown(b.qCold, 0), `${process} ${hot}/${q}`);
            same(shown(b.dsHot, 2) + shown(b.dsCold, 2), shown(b.ds, 2), `ΔS ${process} ${hot}/${q}`);
          }
  });
  it('Heizen', () => {
    for (let demand = 2000; demand <= 40000; demand += 1500)
      for (let jaz = 1.5; jaz <= 6; jaz += 0.3) {
        const h = heatingShown({ demand, jaz, boiler: 0.93, pfPower: 1.8, pfGas: 1.1, hidden: false });
        for (const k of m.HEATERS) same(shown(h[k].end, 0) + shown(h[k].env, 0), shown(h[k].useful, 0) + shown(h[k].loss, 0), `${k} ${demand}/${jaz}`);
      }
  });
});

/* ---------------- Handy: Jede Ansicht hat eine Fotoreihe mit Unterschriften ---------------- */
describe('Handy zeigt mindestens zwei Fotokacheln mit Unterschrift', () => {
  const captions = new Set((['de', 'en'] as const).flatMap((l) => Object.entries(STRINGS[l]).filter(([k]) => k.startsWith('ph_')).map(([, v]) => v as string)));
  const r = { x: 0, y: 0, w: 340, h: 607 };
  const count = (draw: (v: View) => void, lang: 'de' | 'en') => {
    const out: Drawn[] = [];
    draw(fakeView(340, lang, out));
    // umbrochene Unterschriften zählen mit ihrer ersten Zeile
    return out.filter((d) => [...captions].some((c) => c === d.s || (d.s.length > 5 && c.startsWith(`${d.s} `)))).length;
  };
  const scenes: [string, (v: View) => void][] = [
    ...[0.5, 1.5, 2.5, 3.5, 4.5, 5.5].map((s): [string, (v: View) => void] => [`otto ${s}`, (v) => drawOtto(v, r, { r: 10, heat: 1800, s, hidden: false })]),
    ...[0.5, 1.5, 2.5, 3.5].flatMap((s) => [false, true].map((carnot): [string, (v: View) => void] => [`stirling ${s} ${carnot}`, (v) => drawStirling(v, r, { hot: 327, cold: 27, ratio: 2, regen: 0.5, s, carnot, hidden: false })])),
    ...(['wp', 'ks'] as const).flatMap((device) =>
      [false, true].map((open): [string, (v: View) => void] => [`${device} ${open}`, (v) => drawPump(v, r, { device, source: -15, flow: 55, grade: 0.4, heat: 8, inside: 5, room: 22, fgrade: 0.3, cooling: 60, open, hidden: false })]),
    ),
    ...m.PROCESSES.flatMap((process) => [false, true].map((reversed): [string, (v: View) => void] => [`satz ${process} ${reversed}`, (v) => drawEntropy(v, r, { process, hot: 227, cold: -23, q: 1000, reversed, hidden: false })])),
    ...m.ENGINE_KINDS.map((kind): [string, (v: View) => void] => {
      const e = m.ENGINE_EXAMPLES[kind];
      return [`fluss ${kind}`, (v) => drawFlow(v, r, { kind, hot: e.hot, cold: e.cold, eta: e.eta / 100, qh: e.qh, unit: e.unit, use: 0.7, river: 200, hidden: false })];
    }),
  ];
  it.each(scenes)('%s', (_n, draw) => {
    for (const lang of ['de', 'en'] as const) expect(count(draw, lang)).toBeGreaterThanOrEqual(2);
  });
});
