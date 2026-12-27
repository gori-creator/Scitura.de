/**
 * Fachliche Endabnahme Informatik, Teil 14 (datenspuren, klassifikation,
 * naechste-nachbarn, k-means, sprachmodell, spielbaum): verdeckte Aufgaben im
 * laufenden Betrieb, englische Zeichentexte und Tests zu den behobenen Befunden.
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { Formatter } from '../src/sim-core/format';
import { decodeState } from '../src/sim-core/url-state';
import { isReadoutHidden, isTaskHidden } from '../src/sim-core/task-mode';
import datenspuren from '../src/simulations/informatik/datenspuren/index';
import { checkTask as traceCheck, makeTask as traceTask } from '../src/simulations/informatik/datenspuren/tasks';
import kMeans from '../src/simulations/informatik/k-means/index';
import { checkTask as meansCheck, makeTask as meansTask } from '../src/simulations/informatik/k-means/tasks';
import klassifikation from '../src/simulations/informatik/klassifikation/index';
import { checkTask as classCheck, makeTask as classTask } from '../src/simulations/informatik/klassifikation/tasks';
import nachbarn from '../src/simulations/informatik/naechste-nachbarn/index';
import { checkTask as nearCheck, makeTask as nearTask } from '../src/simulations/informatik/naechste-nachbarn/tasks';
import spielbaum from '../src/simulations/informatik/spielbaum/index';
import { miniSteps, miniTree, moveValues } from '../src/simulations/informatik/spielbaum/model';
import { checkTask as gameCheck, makeTask as gameTask } from '../src/simulations/informatik/spielbaum/tasks';
import sprachmodell from '../src/simulations/informatik/sprachmodell/index';
import { checkTask as wordCheck, makeTask as wordTask } from '../src/simulations/informatik/sprachmodell/tasks';

type Lang = 'de' | 'en';
const SIMS = { datenspuren, klassifikation, 'naechste-nachbarn': nachbarn, 'k-means': kMeans, sprachmodell, spielbaum } as Record<string, any>;
const LOCKED = { de: 'Weiter geht es erst nach „Aufdecken“ (unter „Ergebnisse“).', en: 'You can step on after “Reveal” (under “Results”).' };

/** Zeichenkontext, der nur Texte und Farben annimmt. */
let drawn: string[] = [];
const fakeContext = () =>
  new Proxy({ font: '400 13px sans' } as Record<string, unknown>, {
    get(t, k: string) {
      if (k in t) return t[k];
      if (k === 'measureText') return (s: string) => ({ width: s.length * 6.6, actualBoundingBoxAscent: 9, actualBoundingBoxDescent: 3 });
      if (k === 'fillText') return (s: string) => void drawn.push(s);
      if (/Gradient|Pattern/.test(k)) return () => ({ addColorStop: () => {} });
      return () => {};
    },
    set(t, k: string, v) {
      if (k !== 'fillText') t[k] = v;
      return true;
    },
  });

beforeAll(() => {
  const el = () => ({ style: {}, attrs: {} as Record<string, string>, setAttribute(k: string, v: string) { this.attrs[k] = v; }, append() {}, remove() {}, on: {} as Record<string, (e: unknown) => void>, addEventListener(t: string, f: (e: unknown) => void) { this.on[t] = f; }, removeEventListener() {}, setPointerCapture() {}, getContext: fakeContext, getBoundingClientRect: () => ({ left: 0, top: 0, width: 760, height: 500 }) });
  vi.stubGlobal('document', { createElement: el, documentElement: el() });
  vi.stubGlobal('window', { devicePixelRatio: 1, addEventListener() {}, removeEventListener() {} });
  // Die Mindestschrift setzt an der Klasse an; hier genügt eine leere
  vi.stubGlobal('CanvasRenderingContext2D', class { get font() { return ''; } set font(_v: string) {} });
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: () => '', maxHeight: 'none' }));
});

/** Kleiner Host: Parameter, Ergebnisse, Aufgabenmodus und Ansagen wie auf der Seite. */
function open(id: string, query: string, o: { lang?: Lang; w?: number; h?: number } = {}) {
  const def = SIMS[id];
  const lang = o.lang ?? 'de';
  const w = o.w ?? 760;
  const h = o.h ?? 500;
  const { values, flags } = decodeState(def.params, query) as { values: Record<string, unknown>; flags: { hide: boolean } };
  const revealed = new Set<string>();
  const readouts = new Map<string, unknown>();
  const said: string[] = [];
  const spoilers = def.readouts.filter((r: any) => r.spoiler).map((r: any) => r.key as string);
  const state = () => ({ hideFlag: flags.hide, resultsOff: false, revealed, spoilers: spoilers.filter((k: string) => (readouts.get(k) ?? null) !== null) });
  let pending = new Set<string>();
  let canvas: any;
  let keys: { id: string; label: string; activate: () => void }[] = [];
  let playing = false;
  const ctx: any = {
    stage: { append: (c: any) => (canvas = c), getBoundingClientRect: () => ({ left: 0, top: 0, width: w, height: h }), parentElement: null, style: {} },
    lang,
    params: values,
    locked: false,
    theme: { text: '#111111', muted: '#666666', bg: '#ffffff', grid: '#cccccc', axis: '#333333', series: ['#1111aa', '#aa1111', '#11aa11', '#aa11aa', '#11aaaa', '#aaaa11'], font: 'sans', dark: false },
    fmt: new Formatter(lang),
    clock: { get playing() { return playing; }, play: () => (playing = true), pause: () => (playing = false), reset() {} },
    images: { get: () => null },
    get hidden() { return isTaskHidden(state()); },
    isHidden: (k: string) => isReadoutHidden(state(), k),
    setKeyTargets: (k: any) => (keys = k),
    setViewKeys() {},
    set(v: Record<string, unknown>) {
      for (const [k, x] of Object.entries(v)) if (values[k] !== x && x !== undefined) (values[k] = x), pending.add(k);
    },
    readout: (k: string, v: unknown) => void readouts.set(k, v),
    announce: (m: string) => void said.push(m),
    t: (k: string) => def.strings[lang][k] ?? k,
    setAction() {},
    requestRender() {},
  };
  const sim = def.mount(ctx);
  const flush = (source: string) => {
    for (let guard = 0; pending.size && guard < 10; guard++) {
      const now = pending;
      pending = new Set();
      sim.update(now, source);
      source = 'sim';
    }
  };
  sim.update(new Set(Object.keys(values)), 'init');
  flush('sim');
  const run = (f: () => void) => (f(), flush('sim'));
  return {
    values,
    said,
    readouts,
    hidden: () => ctx.hidden as boolean,
    label: () => canvas.attrs['aria-label'] as string,
    playing: () => playing,
    act: (a: string) => run(() => sim.action(a)),
    input: (v: Record<string, unknown>) => (ctx.set(v), flush('input')),
    tick: () => (ctx.clock.play(), run(() => sim.tick(5))),
    key: (k: string) => run(() => keys.find((x) => x.id === k)!.activate()),
    tapAt: (x: number, y: number) => run(() => canvas.on.pointerdown({ button: 0, pointerId: 1, pointerType: 'mouse', clientX: x, clientY: y, preventDefault() {} })),
    keys: () => keys,
    /** Wie der Knopf „Aufdecken“: nur für angezeigte Ergebnisse. */
    reveal() {
      const list = state().spoilers;
      const before = ctx.hidden;
      for (const k of list) revealed.add(k);
      if (before !== ctx.hidden) run(() => sim.hiddenChange?.(ctx.hidden));
      return list;
    },
    draw() {
      drawn = [];
      sim.render();
      return drawn.join(' ').replace(/\s+/g, ' ');
    },
  };
}

const md = (lang: Lang, id: string) => readFileSync(new URL(`../src/content/simulations/${lang}/${id}.md`, import.meta.url), 'utf-8');
const links = (lang: Lang, id: string) => [...md(lang, id).matchAll(/\]\(\?([^)]*)\)/g)].map((m) => m[1]!);

const TASKS: Record<string, { make: (n: number, lang: Lang) => any; check: (t: any, s: string) => string }> = {
  datenspuren: { make: traceTask, check: traceCheck },
  klassifikation: { make: classTask, check: classCheck },
  'naechste-nachbarn': { make: nearTask, check: nearCheck },
  'k-means': { make: meansTask, check: meansCheck },
  sprachmodell: { make: wordTask, check: wordCheck },
  spielbaum: { make: gameTask, check: gameCheck },
};
const LANGS = ['de', 'en'] as const;

describe('Lernmaterial', () => {
  it('jeder Link setzt genau die genannten Werte, in beiden Sprachen dieselben', () => {
    for (const id of Object.keys(SIMS)) {
      expect(links('en', id), id).toEqual(links('de', id));
      for (const q of links('de', id)) {
        const s = open(id, q);
        for (const [k, v] of new URLSearchParams(q)) {
          if (k.startsWith('_')) continue;
          const got = s.values[k];
          expect(typeof got === 'boolean' ? String(Number(got)) : String(got), `${id} ${q} ${k}`).toBe(v);
        }
      }
    }
  });
  it('jede verdeckte Aufgabe lässt sich aufdecken, breit und schmal', () => {
    for (const lang of LANGS)
      for (const id of Object.keys(SIMS))
        for (const q of links(lang, id).filter((x) => x.includes('_hide=1')))
          for (const [w, h] of [[760, 540], [374, 720]] as const) {
            const s = open(id, q, { lang, w, h });
            expect(s.hidden(), q).toBe(true);
            expect(s.readouts.get('res'), `${id} ${q}`).toBe('?');
            expect(s.draw(), q).not.toMatch(/undefined|NaN|[{}]/);
            expect(s.reveal(), q).toContain('res');
            expect(s.hidden(), q).toBe(false);
            expect(s.draw(), q).not.toMatch(/undefined|NaN|[{}]/);
          }
  });
  it('Englisch: keine deutschen Zeichen in den gezeichneten Texten', () => {
    for (const id of Object.keys(SIMS)) {
      const list = [...links('en', id), ...SIMS[id].presets.map((x: any) => new URLSearchParams(Object.entries(x.values).map(([k, v]) => [k, typeof v === 'boolean' ? String(Number(v)) : String(v)])).toString())];
      for (const q of list) {
        const s = open(id, q, { lang: 'en' });
        const all = `${s.draw()} ${s.readouts.get('info')} ${s.readouts.get('res')} ${s.label()}`;
        expect(all, `${id} ${q}`).not.toMatch(/„|\d[\s\u00a0\u202f]%|\d[\s\u00a0]:[\s\u00a0]\d/);
      }
    }
  });
});

describe('Aufgaben 1 bis 300', () => {
  it('Optionen eindeutig, Musterlösung angenommen, Englisch ohne „ %“ und „ : “', () => {
    for (const [id, { make, check }] of Object.entries(TASKS))
      for (const lang of LANGS)
        for (let n = 1; n <= 300; n++) {
          const t = make(n, lang);
          const word = (x: any): string => (typeof x === 'string' ? x : String(x[lang] ?? ''));
          if (t.options) {
            const list = t.options.map(word);
            expect(new Set(list).size, `${id} ${n}`).toBe(list.length);
            const good = list.filter((_: string, i: number) => check(t, String(i + 1)) === 'ok');
            expect(good.length, `${id} ${n}`).toBe(1);
          }
          if (lang === 'en') expect(`${word(t.question)} ${word(t.solution)}`, `${id} ${n}`).not.toMatch(/„|\d[\s\u00a0\u202f]%|\d : \d|\b1 times/);
        }
  }, 60000);
  it('Sprachmodell: 3 von 8 sind gerundet 38 %, nicht 37 %', () => {
    const t = wordTask(8, 'de');
    expect(t.solution).toContain('3 : 8');
    expect(wordCheck(t, '38')).toBe('ok');
    expect(wordCheck(t, '37')).toBe('wrong');
  });
  it('Spielbaum: Alpha-Beta-Aufgaben enthalten keinen Gleichstand beim Abschneiden', () => {
    for (let n = 1; n <= 999; n++) {
      const t = gameTask(n);
      if (t.kind !== 10 || t.figure?.type !== 'tree') continue;
      const steps = miniSteps(miniTree(t.figure.width, t.figure.depth, t.figure.leaves), true);
      expect(steps.filter((s) => s.kind === 'cut' && s.have === s.bound), `Aufgabe ${n}`).toEqual([]);
    }
  });
});

describe('verdeckt verrät nichts und geht nicht weiter', () => {
  it('„Weiter“, „Ende“ und Abspielen melden, dass erst aufgedeckt werden muss', () => {
    for (const lang of LANGS)
      for (const [id, q, acts] of [
        ['k-means', 'mode=schritt&ds=obst&k=3&st=0&_hide=1', ['next', 'last']],
        ['sprachmodell', 'mode=erzeugen&st=0&_hide=1', ['next']],
        ['spielbaum', 'mode=minimax&md=2&_hide=1', ['next', 'last']],
        ['spielbaum', 'mode=gewinn&_hide=1', ['gnext', 'last']],
        ['spielbaum', 'mode=baum&_hide=1', ['rate']],
      ] as const) {
        for (const a of acts) {
          const s = open(id, q, { lang });
          const before = JSON.stringify(s.values);
          s.act(a);
          expect(s.said.at(-1), `${id} ${a}`).toBe(LOCKED[lang]);
          expect(s.readouts.get('info')).toBe(LOCKED[lang]);
          expect(JSON.stringify(s.values), `${id} ${a}`).toBe(before);
          s.reveal();
          expect(s.readouts.get('info')).not.toBe(LOCKED[lang]);
          s.act(a);
          expect(JSON.stringify(s.values), `${id} ${a}`).not.toBe(before);
        }
        if (acts[0] === 'rate') continue;
        const s = open(id, q, { lang });
        s.tick();
        expect(s.playing(), id).toBe(false);
        expect(s.said.at(-1), id).toBe(LOCKED[lang]);
      }
  });
  it('Sprachmodell: kein erzeugtes Wort, keine Reihenfolge nach Häufigkeit', () => {
    for (const w of [760, 374]) {
      const s = open('sprachmodell', 'mode=erzeugen&tx=wetter&n=1&sd=2&st=99&_hide=1', { w, h: 720 });
      const text = s.draw();
      s.reveal();
      const result = String(s.readouts.get('res'));
      expect(result).toBe('Heute scheint die Sonne lange');
      for (const word of result.split(' ').slice(1)) expect(text).not.toContain(` ${word} `);
      const c = open('sprachmodell', 'mode=zaehlen&tx=wetter&n=1&_hide=1', { w: 760 });
      const at = (t: string, x: string) => t.lastIndexOf(` ${x} `);
      const hidden = c.draw();
      expect(at(hidden, 'Abend')).toBeLessThan(at(hidden, 'Mittag'));
      expect(at(hidden, 'Mittag')).toBeLessThan(at(hidden, 'Morgen'));
      c.reveal();
      const open_ = c.draw();
      expect(at(open_, 'Morgen')).toBeLessThan(at(open_, 'Mittag'));
    }
  });
  it('Sprachmodell: Gedächtnis und einseitiger Text zeigen verdeckt kein Ergebnis', () => {
    const a = open('sprachmodell', 'mode=gedaechtnis&n=3&bs=4&_hide=1').draw();
    expect(a).not.toContain('kommt im Text nicht vor');
    const s = open('sprachmodell', 'mode=grenzen&gf=sport&_hide=1');
    expect(`${s.draw()} ${s.readouts.get('info')}`).not.toMatch(/7 von 8|Fußball/);
    s.reveal();
    expect(s.readouts.get('info')).toContain('in 7 von 8 Sätzen');
  });
  it('k-means: auch bei Schritt 0 und Irrtümern gibt es ein Ergebnis zum Aufdecken', () => {
    for (const q of ['mode=schritt&st=0&_hide=1', 'mode=irrtum&_hide=1']) {
      const s = open('k-means', q);
      expect(s.reveal(), q).toContain('res');
    }
    expect(open('k-means', 'mode=schritt&st=0&_hide=1').readouts.get('res')).toBe('?');
  });
  it('Nächste Nachbarn: Abstandsliste ab „Sortieren“ bleibt verdeckt', () => {
    const q = 'mode=finden&om=190&od=8&k=1&st=99&_hide=1';
    const s = open('naechste-nachbarn', q);
    const before = s.draw();
    s.reveal();
    expect(s.draw()).not.toBe(before);
    expect(s.readouts.get('res')).not.toBe('?');
  });
  it('Spielbaum: Zählen und große Spiele lassen sich aufdecken, beim Turing-Test ist nichts verdeckt', () => {
    for (const th of ['zahlen', 'gross']) {
      const s = open('spielbaum', `mode=mensch&th=${th}&_hide=1`);
      expect(s.reveal(), th).toEqual(['res']);
      expect(s.hidden()).toBe(false);
    }
    expect(open('spielbaum', 'mode=mensch&th=turing&_hide=1').readouts.get('res')).toBeNull();
  });
});

describe('Texte und Zahlen', () => {
  it('Lernmaterial Englisch: „is“ folgt im Wetterbericht zwölfmal, dreimal „shining“', () => {
    expect(md('en', 'sprachmodell')).toContain('3 \\div 12 = 25\\%');
    expect(open('sprachmodell', 'mode=zaehlen', { lang: 'en' }).readouts.get('res')).toMatch(/shining 3\/12 · cold 2\/12 · warm 2\/12/);
  });
  it('Spielbaum: Einzahl bei einem Holz, ein erreichbares Feld', () => {
    const s = open('spielbaum', 'mode=baum&tn=1');
    expect(s.draw()).toMatch(/1 Holz, je Zug/);
    expect(s.draw()).not.toMatch(/1 Hölzer|1 Blätter/);
    expect(open('spielbaum', 'mode=gewinn&gx=1&gs=99').draw()).toContain('erreichbar ist nur 0. 0 ist eine Verluststellung');
  });
  it('Spielbaum: „Zwei Züge verlieren“ stimmt für die Ecken', () => {
    const v = moveValues('x...o...x');
    expect(v.filter((x) => x.value === -1).map((x) => x.cell)).toEqual([2, 6]);
    expect(v.filter((x) => x.value === 0)).toHaveLength(4);
  });
  it('Spielbaum: Blattwerte mit Leerzeichen gelten, eine falsche Anzahl wird gemeldet', () => {
    const s = open('spielbaum', 'mode=minimax&md=2');
    s.input({ lb: '3, 5, 2, 9' });
    s.act('last');
    expect(s.readouts.get('res')).toBe('3');
    s.input({ lb: '3,5' });
    expect(s.readouts.get('info')).toContain('genau 4 Ziffern');
  });
});
