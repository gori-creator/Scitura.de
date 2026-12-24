import { describe, expect, it } from 'vitest';
import * as M from '../src/simulations/mathematik/uneigentliche-integrale/model';
import { ADVANCED_FACTS, BASIC, BASIC_FACTS, CASES, checkTask, makeTask, MAX_TASK, parseNumber, TASK_COUNT } from '../src/simulations/mathematik/uneigentliche-integrale/tasks';
import { PRESETS } from '../src/simulations/mathematik/uneigentliche-integrale/presets';
import { drawApp } from '../src/simulations/mathematik/uneigentliche-integrale/scene-app';
import { drawBoth } from '../src/simulations/mathematik/uneigentliche-integrale/scene-both';
import { drawHorn } from '../src/simulations/mathematik/uneigentliche-integrale/scene-horn';
import { drawLimit } from '../src/simulations/mathematik/uneigentliche-integrale/scene-limit';
import { colBig, drawPole } from '../src/simulations/mathematik/uneigentliche-integrale/scene-pole';
import { drawPower } from '../src/simulations/mathematik/uneigentliche-integrale/scene-power';
import { drawQuiz } from '../src/simulations/mathematik/uneigentliche-integrale/scene-quiz';
import { drawSketch, value } from '../src/simulations/mathematik/uneigentliche-integrale/sketch';
import { plain } from '../src/simulations/mathematik/uneigentliche-integrale/math';
import { column } from '../src/simulations/mathematik/uneigentliche-integrale/common';
import type { View } from '../src/simulations/mathematik/uneigentliche-integrale/common';
import simulation from '../src/simulations/mathematik/uneigentliche-integrale/index';

/** Unabhängige Referenz: Simpson-Regel. */
function simpson(f: (x: number) => number, a: number, b: number, n = 4000): number {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
}
/** Dasselbe mit x = e^u, für lange Intervalle und Werte nahe am Pol. */
const simpsonLog = (f: (x: number) => number, a: number, b: number) => simpson((u) => f(Math.exp(u)) * Math.exp(u), Math.log(a), Math.log(b));

describe('Modell: offene Grenze', () => {
  it('stimmt mit der Quadratur überein', () => {
    for (const id of M.GRENZE_IDS) {
      const g = M.GRENZEN[id];
      for (const b of [2, 10, 50]) expect(M.grenzeValue(id, b), `${id} bis ${b}`).toBeCloseTo(simpson(g.f, g.a, b), 6);
    }
  });
  it('hat die Grenzwerte aus dem Lehrbuch', () => {
    expect(M.GRENZEN.invq.limit).toBe(1);
    expect(M.GRENZEN.exp.limit).toBe(1);
    expect(M.GRENZEN.xexp.limit).toBe(1);
    expect(M.GRENZEN.lor.limit).toBeCloseTo(1.5707963, 6);
    expect(M.GRENZEN.inv.limit).toBeNull();
    expect(M.GRENZEN.wurzel.limit).toBeNull();
    expect(M.grenzeValue('inv', 1e6)).toBeCloseTo(13.8155106, 6);
    expect(M.grenzeValue('wurzel', 1e6)).toBeCloseTo(1998, 9);
    for (const id of M.GRENZE_IDS) {
      const lim = M.GRENZEN[id].limit;
      if (lim !== null) expect(M.grenzeValue(id, 1e8), id).toBeCloseTo(lim, 6);
      else expect(M.grenzeValue(id, 1e8)).toBeGreaterThan(M.grenzeValue(id, 1e6) + 4);
    }
  });
});

describe('Modell: Potenzfunktionen', () => {
  it('rechnet Teilintegrale und Grenzwerte', () => {
    expect(M.powerIntegral(2, 1, 4)).toBeCloseTo(0.75, 12);
    expect(M.powerIntegral(1, 1, Math.E)).toBeCloseTo(1, 12);
    expect(M.powerIntegral(1.1, 1, 1e6)).toBeCloseTo(7.488114, 5);
    expect(M.tailLimit(1.1)).toBeCloseTo(10, 9);
    expect(M.tailLimit(3)).toBeCloseTo(0.5, 12);
    expect(M.tailLimit(1)).toBeNull();
    expect(M.tailLimit(0.5)).toBeNull();
    expect(M.poleLimit(0.5)).toBeCloseTo(2, 12);
    expect(M.poleLimit(0.8)).toBeCloseTo(5, 12);
    expect(M.poleLimit(1)).toBeNull();
    expect(M.poleLimit(2)).toBeNull();
  });
  it('Zehnerabschnitte bilden eine geometrische Folge und ergeben die Summe', () => {
    for (const p of [0.25, 0.5, 1, 1.1, 2, 3]) {
      let sum = 0;
      for (let k = 0; k < 6; k++) {
        sum += M.decadeTail(p, k);
        expect(M.decadeTail(p, k + 1) / M.decadeTail(p, k)).toBeCloseTo(M.tailRatio(p), 9);
        expect(M.decadePole(p, k + 1) / M.decadePole(p, k)).toBeCloseTo(M.poleRatio(p), 9);
      }
      expect(sum).toBeCloseTo(M.powerIntegral(p, 1, 1e6), 6);
      expect(M.decadeTail(p, 0)).toBeCloseTo(simpsonLog((x) => x ** -p, 1, 10), 6);
      expect(M.decadePole(p, 2)).toBeCloseTo(simpsonLog((x) => x ** -p, 0.001, 0.01), 6);
    }
    expect(M.decadeTail(1, 5)).toBeCloseTo(Math.LN10, 12);
  });
});

describe('Modell: Polstellen und beide Seiten', () => {
  it('Stücke am inneren Pol', () => {
    for (const id of M.INNER_IDS) {
      const d = M.INNER[id];
      for (const e of [0.5, 0.1, 0.01]) {
        expect(d.right(e)).toBeCloseTo(simpsonLog(d.f, e, 1), 5);
        expect(d.left(e)).toBeCloseTo(simpsonLog((x) => d.f(-x), e, 1), 5);
      }
    }
    expect(M.innerLimit('quad')).toBeNull();
    expect(M.innerLimit('inv')).toBeNull();
    expect(M.innerLimit('wurzel')).toBe(4);
    expect(M.INNER.quad.naive).toBe(-2);
  });
  it('linke und rechte Hälfte', () => {
    for (const id of M.BOTH_IDS) {
      const d = M.BOTH[id];
      // e^(−|x|) hat bei 0 einen Knick, die Hälften enden dort
      expect(M.bothLeft(id, 3)).toBeCloseTo(simpson(d.f, -3, 0), 6);
      expect(M.bothRight(id, 5)).toBeCloseTo(simpson(d.f, 0, 5), 6);
    }
    expect(M.bothLimit('lor')).toBeCloseTo(Math.PI, 12);
    expect(M.bothLimit('betrag')).toBe(2);
    expect(M.bothLimit('glocke')).toBe(0);
    expect(M.bothLimit('linear')).toBeNull();
    expect(M.bothLimit('bruch')).toBeNull();
  });
  it('symmetrische Grenzen täuschen: b = 2a liefert etwas anderes', () => {
    for (const a of [1, 10, 100]) {
      expect(M.bothLeft('linear', a) + M.bothRight('linear', a)).toBeCloseTo(0, 9);
      expect(M.bothLeft('bruch', a) + M.bothRight('bruch', a)).toBeCloseTo(0, 9);
    }
    expect(M.bothLeft('linear', 10) + M.bothRight('linear', 20)).toBeCloseTo(150, 9);
    expect(M.bothLeft('bruch', 1000) + M.bothRight('bruch', 2000)).toBeCloseTo(Math.LN2, 5);
    expect(M.doubledLimit('bruch')).toBeCloseTo(0.693147, 6);
    expect(M.doubledLimit('linear')).toBeNull();
  });
  it('angezeigte Summen gehen auf', () => {
    for (const id of M.BOTH_IDS)
      for (let a = 0; a <= 20; a += 0.5)
        for (const b of [a, 2 * a, 7.5]) {
          const h = M.roundedSum(M.bothLeft(id, a), M.bothRight(id, b), 4);
          expect(h.sum).toBeCloseTo(h.left + h.right, 9);
        }
    for (const id of M.INNER_IDS)
      for (const e of M.EPS_LIST) {
        const h = M.roundedSum(M.INNER[id].left(e), M.INNER[id].right(e), 4);
        expect(h.sum).toBeCloseTo(h.left + h.right, 6);
      }
  });
});

describe('Modell: Gabriels Horn und Anwendungen', () => {
  it('Volumen und Mantelfläche', () => {
    expect(M.hornVolume(10)).toBeCloseTo(0.9 * Math.PI, 12);
    expect(M.hornSurface(10)).toBeCloseTo(15.1774, 3);
    for (const b of [2, 10, 100]) {
      expect(M.hornVolume(b)).toBeCloseTo(Math.PI * simpsonLog((x) => x ** -2, 1, b), 6);
      expect(M.hornSurface(b)).toBeCloseTo(2 * Math.PI * simpsonLog((x) => Math.sqrt(1 + x ** -4) / x, 1, b), 5);
    }
    for (const b of M.HORN_B) {
      expect(M.hornSurface(b)).toBeGreaterThan(M.hornBound(b));
      expect(M.hornVolume(b)).toBeLessThan(Math.PI);
    }
    expect(M.hornSurface(1)).toBeCloseTo(0, 12);
  });
  it('Wartezeit: Dichte hat Fläche 1, Erwartungswert τ', () => {
    expect(M.waitProbability(2)).toBeCloseTo(1 - 1 / Math.E, 12);
    expect(M.waitProbability(100)).toBeCloseTo(1, 12);
    expect(M.waitProbability(6)).toBeCloseTo(simpson((t) => M.waitDensity(t), 0, 6), 8);
    expect(M.waitMean(6)).toBeCloseTo(simpson((t) => t * M.waitDensity(t), 0, 6), 8);
    expect(M.waitMean(200)).toBeCloseTo(M.TAU, 9);
  });
  it('Fluchtenergie und -geschwindigkeit', () => {
    expect(M.liftLimit('erde') / 1e6).toBeCloseTo(62.56, 2);
    expect(M.escapeSpeed('erde')).toBeCloseTo(11186, -1);
    expect(M.escapeSpeed('mond') / 1000).toBeCloseTo(2.38, 2);
    expect(M.escapeSpeed('mars') / 1000).toBeCloseTo(5.03, 2);
    const e = M.BODIES.erde;
    expect(M.liftWork('erde', 5)).toBeCloseTo(simpson((r) => e.gm / (r * r), e.r, 5 * e.r), -1);
    expect(M.liftWork('erde', 2)).toBeCloseTo(M.liftLimit('erde') / 2, 3);
  });
  it('Fläche unter der Konzentrationskurve', () => {
    expect(M.C0).toBe(12.5);
    expect(M.areaLimit(4)).toBeCloseTo(72.1348, 3);
    expect(M.areaUnder(4, 4)).toBeCloseTo(M.areaLimit(4) / 2, 9);
    expect(M.areaUnder(8, 2)).toBeCloseTo(simpson((t) => M.concentration(t, 2), 0, 8), 8);
  });
});

describe('Übungsaufgaben', () => {
  const all = Array.from({ length: MAX_TASK }, (_, i) => makeTask(i + 1));
  it('gleiche Nummer, gleiche Aufgabe; 12 Arten auf zwei Niveaus', () => {
    expect(makeTask(37)).toEqual(makeTask(37));
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of all) expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
  });
  it('die Lösung wird angenommen, andere Werte nicht', () => {
    for (const t of all) {
      const good = t.options ? String(t.answer + 1) : t.answer.toFixed(t.decimals);
      expect(checkTask(t, good), `Nr. ${t.n}`).toBe('ok');
      expect(checkTask(t, good.replace('.', ',')), `Nr. ${t.n}`).toBe('ok');
      const bad = t.options ? String(((t.answer + 1) % t.options.length) + 1) : (t.answer + 1).toFixed(t.decimals);
      expect(checkTask(t, bad), `Nr. ${t.n}`).toBe('wrong');
    }
  });
  it('keine doppelten Antwortmöglichkeiten, Zahlen sind endlich und positiv', () => {
    for (const t of all) {
      if (t.options) {
        for (const l of ['de', 'en'] as const) expect(new Set(t.options.map((o) => o[l])).size, `Nr. ${t.n}`).toBe(t.options.length);
        expect(t.answer).toBeGreaterThanOrEqual(0);
        expect(t.answer).toBeLessThan(t.options.length);
      } else {
        expect(Number.isFinite(t.answer), `Nr. ${t.n}`).toBe(true);
        expect(t.answer, `Nr. ${t.n}`).toBeGreaterThan(0);
      }
      expect(t.question.de.length).toBeGreaterThan(10);
      expect(t.question.en.length).toBeGreaterThan(10);
      expect(t.solution.de).not.toMatch(/undefined|NaN|Infinity/);
      expect(t.solution.en).not.toMatch(/undefined|NaN|Infinity/);
    }
  });
  it('der Lösungstext nennt das Ergebnis', () => {
    for (const t of all.filter((x) => !x.options)) {
      const s = t.solution.en.replace(/(\d)[\s,](?=\d{3})/g, '$1');
      const found = [...s.matchAll(/-?\d+(\.\d+)?/g)].some((m) => Math.abs(Number(m[0]) - t.answer) < 0.51 * 10 ** -t.decimals);
      expect(found, `Nr. ${t.n}: ${t.solution.en}`).toBe(true);
    }
  });
  it('Zahlaufgaben gegen die Quadratur', () => {
    for (const t of all.filter((x) => x.kind === 1 && x.n < 300)) {
      const m = /f\(x\) = (?:(\d+)·)?x\^\{−(\d+)\}/.exec(t.figure![0]!.de)!;
      const c = Number(m[1] ?? 1);
      const p = Number(m[2]);
      // x = 1/u macht aus dem unendlichen Intervall (0; 1]
      expect(simpson((u) => c * u ** (p - 2), 0, 1)).toBeCloseTo(t.answer, 2);
    }
    for (const t of all.filter((x) => x.kind === 10 && x.n < 300)) {
      const m = /τ = (\d+) s, {2}t ≤ (\d+) s/.exec(t.figure![0]!.de)!;
      expect(100 * simpson((s) => M.waitDensity(s, Number(m[1])), 0, Number(m[2]))).toBeCloseTo(t.answer, 0);
    }
  });
  it('Konvergenzfälle stimmen mit dem Modell überein', () => {
    for (const c of CASES) {
      const m = /\\i\{\d\}\{(.)\} x\^\{−([\d,]+)\}/.exec(c.expr);
      if (!m) continue;
      const p = Number(m[2]!.replace(',', '.'));
      expect((m[1] === '∞' ? M.tailLimit(p) : M.poleLimit(p)) !== null, c.expr).toBe(c.conv);
    }
  });
  it('Fragen verraten die verlangte Formel nicht', () => {
    for (const t of all.filter((x) => x.kind === 1 || x.kind === 2)) expect(t.question.de).not.toMatch(/1\/\(|p − 1|1 − p/);
    expect(BASIC_FACTS.length).toBeGreaterThanOrEqual(5);
    expect(ADVANCED_FACTS.length).toBeGreaterThanOrEqual(5);
  });
  it('liest Eingaben mit Komma, Minus, Bruch und Einheit', () => {
    expect(parseNumber('2,5')).toBe(2.5);
    expect(parseNumber('−3')).toBe(-3);
    expect(parseNumber('5/3')).toBeCloseTo(1.6667, 3);
    expect(parseNumber('72,1 mg·h/L')).toBe(72.1);
    expect(parseNumber('63 %')).toBe(63);
    expect(parseNumber('1/0')).toBeNull();
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('')).toBeNull();
  });
  it('unsinnige Nummern aus Links werden begrenzt', () => {
    expect(makeTask(-5).n).toBe(1);
    expect(makeTask(1e9).n).toBe(MAX_TASK);
    expect(makeTask(Number.NaN).n).toBe(1);
  });
});

describe('Beispiele', () => {
  it('mindestens 12, jeder Wert gehört zu einem Parameter und ist gültig', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    const params = new Map(simulation.params.map((p) => [p.key, p]));
    for (const preset of PRESETS)
      for (const [key, value] of Object.entries(preset.values)) {
        const def = params.get(key as never) as { type: string; min?: number; max?: number; step?: number; options?: { value: string }[] } | undefined;
        expect(def, `${preset.id}: ${key}`).toBeDefined();
        if (def!.type === 'choice') expect(def!.options!.map((o) => o.value), preset.id).toContain(value);
        if (def!.type === 'number') {
          const x = value as number;
          expect(x).toBeGreaterThanOrEqual(def!.min!);
          expect(x).toBeLessThanOrEqual(def!.max!);
          const k = (x - def!.min!) / def!.step!;
          expect(Math.abs(k - Math.round(k)), `${preset.id}: ${key}`).toBeLessThan(1e-9);
        }
      }
  });
});

/** Zeichenfläche, die nur die geschriebenen Texte mitschreibt. */
function recorder(veiled: boolean, compact: boolean): { v: View; texts: string[] } {
  const texts: string[] = [];
  const noop = () => undefined;
  const gradient = { addColorStop: noop };
  const g = new Proxy({} as Record<string, unknown>, {
    get: (t, k: string) => {
      if (k in t) return t[k];
      if (k === 'fillText') return (s: string) => texts.push(s);
      if (k === 'measureText') return (s: string) => ({ width: s.length * 6 });
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => gradient;
      return noop;
    },
    set: (t, k: string, value) => ((t[k] = value), true),
  });
  const th = { series: ['#111111', '#222222', '#333333', '#444444', '#555555'], text: '#000000', muted: '#666666', bg: '#ffffff', surface: '#ffffff', axis: '#333333', grid: '#cccccc', font: 'sans-serif', dark: false };
  const v = {
    g,
    th,
    lang: 'de',
    fmt: { num: (x: number, d = 2) => String(Math.round(x * 10 ** d) / 10 ** d).replace('.', ','), fixed: (x: number, d = 2) => x.toFixed(d).replace('.', ',') },
    say: (de: string) => de,
    hit: noop,
    compact,
    veiled,
    image: () => null,
  } as unknown as View;
  return { v, texts };
}

describe('Aufgabenlinks verraten die Lösung nicht', () => {
  const scenes: [string, (v: View, r: { x: number; y: number; w: number; h: number }) => void, string[]][] = [
    ['Potenzen p = 3', (v, r) => drawPower(v, r, { p: 3, m: 4 }), ['0,5', '0,495']],
    ['Pol am Rand p = 0,75', (v, r) => drawPole(v, r, { inside: false, p: 0.75, f: 'quad', k: 4 }), ['3,8735']],
    ['Pol innen', (v, r) => drawPole(v, r, { inside: true, p: 0.5, f: 'quad', k: 2 }), ['existiert nicht', 'keiner']],
    ['Beide Seiten', (v, r) => drawBoth(v, r, { id: 'bruch', a: 8, b: 16 }), ['0,6931', 'ln 2']],
    ['Horn', (v, r) => drawHorn(v, r, { k: 5, paint: false }), ['3,141', 'π']],
    ['Mond', (v, r) => drawApp(v, r, { app: 'flucht', k: 5, body: 'mond', half: 4 }), ['2,82']],
    ['Wirkstoff', (v, r) => drawApp(v, r, { app: 'dosis', k: 4, body: 'erde', half: 8 }), ['144,25', '144,3']],
    ['Offene Grenze', (v, r) => drawLimit(v, r, { id: 'wurzel', k: 6 }), ['1998']],
  ];
  it.each(scenes)('%s', (_, draw, secrets) => {
    for (const compact of [false, true]) {
      const { v, texts } = recorder(true, compact);
      draw(v, { x: 0, y: 0, w: compact ? 380 : 780, h: compact ? 860 : 550 });
      expect(texts.join(' '), 'Hinweis auf die ausgeblendeten Werte').toContain('ausgeblendet');
      for (const s of secrets) expect(texts, s).not.toContain(s);
    }
  });
  it('zeigt die Werte ohne Verdeckung', () => {
    const { v, texts } = recorder(false, false);
    drawBoth(v, { x: 0, y: 0, w: 780, h: 550 }, { id: 'bruch', a: 8, b: 16 });
    expect(texts).toContain('ln 2');
    expect(texts.join(' ')).not.toContain('ausgeblendet');
  });
});

describe('Tabellenspalten', () => {
  it('haben einheitliche Nachkommastellen', () => {
    const { v } = recorder(false, false);
    expect(column(v, [1.3675, 1.8, 2])).toEqual(['1,3675', '1,8000', '2,0000']);
    expect(column(v, [62.5, 62.56, 'keiner'], 2)).toEqual(['62,50', '62,56', 'keiner']);
    expect(column(v, [9, 9, 18])).toEqual(['9', '9', '18']);
  });
  it('wechseln bei sehr großen Werten ganz in Zehnerpotenzen', () => {
    const { v } = recorder(false, false);
    expect(colBig(v, [100, 1e4, 1e12], 1)).toEqual(['10²', '10⁴', '10¹²']);
    expect(colBig(v, [10, 1.8e6], 1)).toEqual(['1,0·10¹', '1,8·10⁶']);
    expect(colBig(v, [3.2, 1000], 1)).toEqual(['3,2', '1000,0']);
  });
});

describe('Tabelle zur Wartezeit', () => {
  it('rechnet die mittlere Wartezeit je Zeile mit τ = 2 s', () => {
    const { v, texts } = recorder(false, false);
    drawApp(v, { x: 0, y: 0, w: 780, h: 550 }, { app: 'warte', k: 4, body: 'erde', half: 4 });
    for (const s of ['0,180', '0,528', '1,188', '1,919', '1,999', '2,000']) expect(texts, s).toContain(s);
  });
});

describe('Formelsatz', () => {
  const typed = /\^\(|\^\{|\\[fir]\{|\$/;
  it('macht aus Formeln lesbaren Text', () => {
    expect(plain('$f(x) = x^{−2}$')).toBe('f(x) = x⁻²');
    expect(plain('$\\f{1}{p − 1}$')).toBe('1/(p − 1)');
    expect(plain('$\\i{1}{∞} x \\t{d}x$')).toBe('Integral von 1 bis ∞ über x dx');
    expect(plain('$\\i{0}{1} x^{−0,5} \\t{d}x$', 'de')).toContain('x hoch (−0,5)');
    expect(plain('$\\r{|x|}$')).toBe('√|x|');
  });
  it('Aufgaben, Beispiele und Hinweise kommen ohne getippte Formeln aus', () => {
    for (let n = 1; n <= 240; n++) {
      const t = makeTask(n);
      for (const lang of ['de', 'en'] as const) {
        const all = [t.question, t.solution, ...(t.figure ?? []), ...(t.options ?? [])].map((x) => x[lang]);
        for (const s of all) {
          expect(s.split('$').length % 2, `Nr. ${n}: ${s}`).toBe(1);
          expect(plain(s, lang), `Nr. ${n}`).not.toMatch(typed);
          expect(s.replace(/\$[^$]*\$/g, ''), `Nr. ${n}: Formel außerhalb von $`).not.toMatch(/\^|∫ |\\/);
        }
      }
    }
    for (const p of PRESETS) expect(p.label.de + p.label.en).not.toMatch(typed);
  });
  it('die Zeichenfläche zeigt nirgends die Kurzschrift', () => {
    for (let n = 1; n <= 24; n++) {
      for (const compact of [false, true]) {
        const { v, texts } = recorder(false, compact);
        drawQuiz(v, { x: 0, y: 0, w: compact ? 380 : 780, h: compact ? 860 : 550 }, { n, task: makeTask(n), answer: '', verdict: 'wrong', tries: 2, score: { right: 0, total: 1, streak: 0 } });
        expect(texts.join(''), `Nr. ${n}`).not.toMatch(typed);
      }
    }
  });
});

describe('Skizzen im Üben', () => {
  const tasks = Array.from({ length: 240 }, (_, i) => makeTask(i + 1));
  it('jede Aufgabe hat eine', () => {
    for (const t of tasks) expect(t.sketch, `Nr. ${t.n}`).not.toBeNull();
  });
  it('beschriften nur Stellen der x-Achse, nie das Ergebnis', () => {
    for (const t of tasks) {
      for (const compact of [false, true]) {
        const { v, texts } = recorder(false, compact);
        drawSketch(v, { x: 0, y: 0, w: compact ? 360 : 500, h: 220 }, t.sketch!);
        const allowed = [...t.sketch!.marks.map((m) => t.sketch!.labels?.[m] ?? v.fmt.num(m, 2)), ...t.sketch!.marks.map((m) => `x = ${v.fmt.num(m, 2)}`), 'Skizze', '→ ∞', '−∞ ←', 'x', 't', 'r'];
        for (const s of texts) expect(allowed, `Nr. ${t.n}: ${s}`).toContain(s);
      }
    }
  });
  it('rechnen mit denselben Funktionen wie die Aufgaben', () => {
    expect(value({ id: 'pow', c: 3, p: 2 }, 2)).toBeCloseTo(0.75, 12);
    expect(value({ id: 'exp', c: 4, k: 2 }, 0)).toBe(4);
    expect(value({ id: 'lor', c: 2 }, 1)).toBe(1);
    expect(value({ id: 'eabs', c: 2, m: 3 }, -3)).toBeCloseTo(2 / Math.E, 12);
    expect(value({ id: 'shift' }, 5)).toBeCloseTo(0.1, 12);
    for (let x = 1; x <= 5; x += 0.25) expect(value({ id: 'under' }, x)).toBeLessThanOrEqual(1 / (x * x));
  });
});
