/**
 * Fachliche Endabnahme Informatik, Teil 16 (quantenbit, 3d-modellierung,
 * digitaler-fussabdruck, rechenmaschinen, steganografie, systemdynamik,
 * zellulaere-automaten): verdeckte Aufgaben im laufenden Betrieb, englische
 * Zeichentexte und Tests zu den behobenen Befunden.
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { Formatter } from '../src/sim-core/format';
import { decodeState } from '../src/sim-core/url-state';
import { isReadoutHidden, isTaskHidden } from '../src/sim-core/task-mode';
import quanten from '../src/simulations/informatik/quantenbit/index';
import { checkTask as quantenCheck, makeTask as quantenTask } from '../src/simulations/informatik/quantenbit/tasks';
import modell from '../src/simulations/informatik/3d-modellierung/index';
import { checkTask as modellCheck, makeTask as modellTask } from '../src/simulations/informatik/3d-modellierung/tasks';
import fussabdruck from '../src/simulations/informatik/digitaler-fussabdruck/index';
import { checkTask as fussabdruckCheck, makeTask as fussabdruckTask } from '../src/simulations/informatik/digitaler-fussabdruck/tasks';
import rechner from '../src/simulations/informatik/rechenmaschinen/index';
import { checkTask as rechnerCheck, makeTask as rechnerTask } from '../src/simulations/informatik/rechenmaschinen/tasks';
import stego from '../src/simulations/informatik/steganografie/index';
import { checkTask as stegoCheck, makeTask as stegoTask } from '../src/simulations/informatik/steganografie/tasks';
import system from '../src/simulations/informatik/systemdynamik/index';
import { checkTask as systemCheck, makeTask as systemTask } from '../src/simulations/informatik/systemdynamik/tasks';
import automaten from '../src/simulations/informatik/zellulaere-automaten/index';
import { checkTask as automatenCheck, makeTask as automatenTask } from '../src/simulations/informatik/zellulaere-automaten/tasks';
import { MAX_TRY, RULES, digits, flowAt, lineStart, runGrid, runLine, alive, tryStart } from '../src/simulations/informatik/zellulaere-automaten/model';

type Lang = 'de' | 'en';
const SIMS = { quantenbit: quanten, '3d-modellierung': modell, 'digitaler-fussabdruck': fussabdruck, rechenmaschinen: rechner, steganografie: stego, systemdynamik: system, 'zellulaere-automaten': automaten } as Record<string, any>;
const LOCKED = { de: 'Weiter geht es erst nach „Aufdecken“ (unter „Ergebnisse“).', en: 'You can step on after “Reveal” (under “Results”).' };

/** Zeichenkontext, der nur Texte und Farben annimmt. */
let drawn: string[] = [];
const fakeContext = () =>
  new Proxy({ font: '400 13px sans' } as Record<string, unknown>, {
    get(t, k: string) {
      if (k in t) return t[k];
      if (k === 'measureText') return (s: string) => ({ width: s.length * 6.6, actualBoundingBoxAscent: 9, actualBoundingBoxDescent: 3 });
      if (k === 'fillText') return (s: string) => void drawn.push(s);
      if (k === 'createImageData' || k === 'getImageData') return (a: number, b: number, c?: number, d?: number) => ({ data: new Uint8ClampedArray(4 * Math.ceil(c ?? a) * Math.ceil(d ?? b)), width: c ?? a, height: d ?? b });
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
const TASKS: Record<string, { make: (n: number) => any; check: (t: any, s: string) => string }> = {
  quantenbit: { make: quantenTask, check: quantenCheck },
  '3d-modellierung': { make: modellTask, check: modellCheck },
  'digitaler-fussabdruck': { make: fussabdruckTask, check: fussabdruckCheck },
  rechenmaschinen: { make: rechnerTask, check: rechnerCheck },
  steganografie: { make: stegoTask, check: stegoCheck },
  systemdynamik: { make: systemTask, check: systemCheck },
  'zellulaere-automaten': { make: automatenTask, check: automatenCheck },
};
const LANGS = ['de', 'en'] as const;
const BAD = /undefined|NaN|Infinity|[{}]/;

describe.each(Object.keys(SIMS))('Lernmaterial %s', (id) => {
  it('jeder Link setzt genau die genannten Werte, in beiden Sprachen dieselben', () => {
    // Steganografie: englischer Geheimtext „Hello Mia“ und ein längeres englisches Wort (56 statt 40 Bits)
    const same = (q: string) => q.replace('tx=Hello%20Mia&', '').replace('fb=d&rs=56', 'fb=d&rs=40');
    expect(links('en', id).map(same)).toEqual(links('de', id));
    for (const q of [...links('de', id), ...links('en', id)]) {
      const { values } = open(id, q);
      for (const [k, v] of new URLSearchParams(q)) {
        if (k.startsWith('_')) continue;
        const got = values[k];
        expect(typeof got === 'boolean' ? String(Number(got)) : String(got), `${q} ${k}`).toBe(v);
      }
    }
  }, 60000);
  it('jede verdeckte Aufgabe lässt sich aufdecken, breit und schmal', () => {
    for (const lang of LANGS)
      for (const q of links(lang, id).filter((x) => x.includes('_hide=1')))
        for (const [w, h] of [[760, 540], [374, 720]] as const) {
          const s = open(id, q, { lang, w, h });
          expect(s.hidden(), q).toBe(true);
          expect(s.draw(), q).not.toMatch(BAD);
          expect(s.reveal(), q).toContain('res');
          expect(s.hidden(), q).toBe(false);
          expect(s.draw(), q).not.toMatch(BAD);
        }
  }, 60000);
  it('Englisch: keine deutschen Zeichen in den gezeichneten Texten', () => {
    const presets = SIMS[id].presets.map((x: any) => new URLSearchParams(Object.entries(x.values).map(([k, v]) => [k, typeof v === 'boolean' ? String(Number(v)) : String(v)])).toString());
    for (const q of [...links('en', id), ...presets]) {
      const s = open(id, q, { lang: 'en' });
      const all = `${s.draw()} ${s.readouts.get('info')} ${s.readouts.get('res')} ${s.label()} ${s.keys().map((k) => k.label).join(' ')}`;
      expect(all, q).not.toMatch(/„|\d[\s\u00a0\u202f]%|\d[\s\u00a0]:[\s\u00a0]\d/);
      expect(all, q).not.toMatch(BAD);
    }
  }, 60000);
  it('Aufgaben 1 bis 300: Optionen eindeutig, Musterlösung angenommen, Englisch ohne „ %“ und „ : “', () => {
    const { make, check } = TASKS[id]!;
    for (let n = 1; n <= 300; n++) {
      const t = make(n);
      for (const lang of LANGS) {
        const word = (x: any): string => (typeof x === 'string' ? x : String(x?.[lang] ?? ''));
        const all = `${word(t.question)} ${word(t.solution)} ${(t.options ?? []).map(word).join(' ')}`;
        expect(all, `${id} ${n}`).not.toMatch(BAD);
        if (t.options) expect(new Set(t.options.map(word)).size, `${id} ${n}`).toBe(t.options.length);
        if (lang === 'en') expect(all, `${id} ${n}`).not.toMatch(/„|\d[\s\u00a0\u202f]%|\d : \d|\b1 times?\b/);
      }
      if (t.options) expect(t.options.filter((_: unknown, i: number) => check(t, String(i + 1)) === 'ok').length, `${id} ${n}`).toBe(1);
      else {
        for (const s of new Set([String(t.answer).replace('.', ','), ` ${String(t.answer).replace('.', ',')} `])) expect(check(t, s), `${id} ${n} „${s}“`).toBe('ok');
        if (Number.isInteger(t.answer) && t.answer >= 1000) for (const lang of LANGS) expect(check(t, new Formatter(lang).num(t.answer, 0)), `${id} ${n}`).toBe('ok');
        expect(check(t, String(t.answer + 1)), `${id} ${n}`).toBe('wrong');
      }
    }
  }, 60000);
});

describe('verdeckt verrät nichts und geht nicht weiter', () => {
  it('„Weiter“ meldet, dass erst aufgedeckt werden muss', () => {
    for (const lang of LANGS)
      for (const [id, q, acts] of [
        ['rechenmaschinen', 'mode=abakus&aa=587&ab=246&at=0&_hide=1', ['step']],
        ['systemdynamik', 'mode=bestand&b0=40&zu=6&af=fest&ab=4&n=10&_hide=1', ['step', 'five', 'all']],
        ['systemdynamik', 'mode=rueck&sy=tee&rt=20&rn=5&_hide=1', ['step', 'five', 'all']],
        ['zellulaere-automaten', 'mode=leben&mu=blinker&ra=ring&n=1&_hide=1', ['step', 'five']],
        ['zellulaere-automaten', 'mode=regel&nb=111000000&gb=3&gs=23&rn=0&_hide=1', ['step', 'five']],
        ['zellulaere-automaten', 'mode=zeichnen&mz=00001810000000&zn=1&_hide=1', ['step', 'five']],
        ['zellulaere-automaten', 'mode=reihe&rr=90&ln=3&_hide=1', ['step', 'five']],
        ['zellulaere-automaten', 'mode=stau&sd=40&st=20&_hide=1', ['step', 'five']],
      ] as const)
        for (const a of acts) {
          const s = open(id, q, { lang });
          const before = JSON.stringify(s.values);
          s.act(a);
          expect(s.said.at(-1), `${q} ${a}`).toBe(LOCKED[lang]);
          expect(s.readouts.get('info')).toBe(LOCKED[lang]);
          expect(JSON.stringify(s.values), `${q} ${a}`).toBe(before);
          s.reveal();
          expect(s.readouts.get('info')).not.toBe(LOCKED[lang]);
          s.act(a);
          expect(JSON.stringify(s.values), `${q} ${a}`).not.toBe(before);
        }
  });
  it('Abspielen hält an und sagt es an', () => {
    const s = open('zellulaere-automaten', 'mode=leben&mu=gleiter&ra=tot&n=90&_hide=1');
    s.tick();
    expect(s.playing()).toBe(false);
    expect(s.said.at(-1)).toBe(LOCKED.de);
    expect(s.values.n).toBe(90);
    const g = open('quantenbit', 'mode=gatter&gw=0&gc=HZH&_hide=1');
    g.tick();
    expect(g.playing()).toBe(false);
    expect(g.said.at(-1)).toContain('Aufdecken');
  });
  it('Quantenbit: „Messen“ nennt verdeckt kein Ergebnis und ändert den Zustand nicht', () => {
    for (const [q, a] of [['mode=zwei&zs=HCH&zc=1&_hide=1', 'zmeasure'], ['mode=zwei&zs=HC&_hide=1', 'zmany'], ['mode=messen&w=45&_hide=1', 'measure']] as const) {
      const s = open('quantenbit', q);
      const before = JSON.stringify(s.values);
      s.act(a);
      expect(s.said.join(' '), a).toContain('Aufdecken');
      expect(s.said.join(' '), a).not.toMatch(/gemessen: |ergab/);
      expect(JSON.stringify(s.values), a).toBe(before);
      s.reveal();
      s.act(a);
      expect(JSON.stringify(s.values), a).not.toBe(before);
    }
  });
  it('Quantenbit: auch Störungen, Eignung und Irrtümer lassen sich aufdecken', () => {
    for (const lang of LANGS)
      for (const q of ['mode=kann&kt=stoer&sm=100', 'mode=kann&kt=eignung', 'mode=irrtum&ir=2']) {
        const s = open('quantenbit', `${q}&_hide=1`, { lang });
        const before = s.draw();
        expect(s.readouts.get('res')).toBeTruthy();
        expect(s.reveal(), q).toEqual(['res']);
        expect(s.draw(), q).not.toBe(before);
        expect(String(s.readouts.get('res')), q).not.toMatch(BAD);
      }
    expect(open('quantenbit', 'mode=kann&kt=stoer&sm=100').readouts.get('res')).toBe('Nach 100 Gattern: 36,6 % der Durchläufe ohne Fehler.');
  });
  it('Fragen passen zu jeder verdeckten Aufgabe', () => {
    const drum = open('rechenmaschinen', 'mode=walze&wd=23&wv=0&_hide=1');
    expect(drum.readouts.get('info')).toBe('Eingestellt ist 23. Dreh die Kurbel: Jede Umdrehung addiert.');
    const glider = open('zellulaere-automaten', 'mode=leben&mu=gleiter&ra=tot&n=90&_hide=1');
    expect(glider.readouts.get('info')).not.toContain('vier Generationen');
    for (const [id, q] of [['zellulaere-automaten', 'mode=stau&sd=40&st=30&_hide=1'], ['systemdynamik', 'mode=rueck&sy=tee&rn=5&_hide=1']] as const) expect(String(open(id, q).readouts.get('info'))).not.toContain('geh weiter');
  });
});

describe('Texte und Zahlen', () => {
  it('Steganografie: die Links zu Bild D enden genau hinter dem Wort', () => {
    for (const lang of LANGS) {
      const s = open('steganografie', links(lang, 'steganografie').find((q) => /fb=d&rs=[45]/.test(q))!, { lang });
      s.reveal();
      expect(String(s.readouts.get('res')), lang).toContain(lang === 'de' ? 'NLQR' : 'FLQHPD');
    }
  });
  it('3D-Modell: Einzahl bei einem Schritt, volle Liste wird angesagt', () => {
    const s = open('3d-modellierung', 'mode=bauen');
    for (let i = 0; i < 12; i++) s.act('add');
    const last = s.said.at(-1)!;
    s.act('add');
    expect(s.said.at(-1)).toBe(last);
    expect(last).toMatch(/8/);
  }, 60000);
  it('Digitaler Fußabdruck: Strommix 0 ohne Herstellung ergibt keine sinnlosen Prozente', () => {
    for (const lang of LANGS) expect(open('digitaler-fussabdruck', 'mode=stunde&mx=0', { lang }).draw()).not.toMatch(BAD);
  });
  it('Rechenmaschinen: Summe und Überträge stehen nach dem Aufdecken im Ergebnis, ein Jahr in der Einzahl', () => {
    const s = open('rechenmaschinen', 'mode=abakus&aa=587&ab=246&at=0');
    expect(s.readouts.get('res')).toBe('Zahl auf dem Abakus: 587. Zusammen: 587 + 246 = 833, Stellen mit Übertrag: 2');
    expect(open('rechenmaschinen', 'mode=zeit&zt=transistor').readouts.get('info')).toContain('Das ist etwa ein Jahr nach');
  });
  it('Steganografie: mehr als ein Bit hat einen passenden Merksatz', () => {
    expect(open('steganografie', 'mode=verstecken&im=himmel&kb=6&px=2').readouts.get('key')).toContain('Je mehr Bits');
    expect(open('steganografie', 'mode=verstecken&im=strand&kb=1&px=1').readouts.get('key')).toContain('Das letzte Bit');
  });
  it('Systemdynamik: gerundete Rechnung mit „≈“, Überlauf und ein Schritt', () => {
    expect(open('systemdynamik', 'mode=rueck&sy=kaninchen&rt=20&rn=5').readouts.get('info')).toContain('207 + 41 ≈ 249');
    expect(open('systemdynamik', 'mode=bestand&b0=20&zu=8&af=fest&ab=3&n=5').readouts.get('info')).toContain('40 + 8 − 3 = 45 l');
    expect(open('systemdynamik', 'mode=bestand&b0=190&zu=20&af=fest&ab=0&n=1').readouts.get('info')).toContain('190 + 20 − 0 = 210 l. 10 l laufen über.');
    expect(open('systemdynamik', 'mode=rueck&sy=kaninchen&rt=20&rn=1').readouts.get('res')).toBe('Nach einem Schritt: 120');
  });
  it('Verkehr: Einzahl bei einem fahrenden oder stehenden Auto', () => {
    for (const lang of LANGS)
      for (const sd of [40, 50, 80, 90])
        for (let st = 0; st <= 30; st += 2) {
          const s = open('zellulaere-automaten', `mode=stau&sd=${sd}&st=${st}`, { lang });
          expect(`${s.draw()} ${s.readouts.get('info')} ${s.readouts.get('res')}`).not.toMatch(/\b1 (von \d+ Autos )?(fahren|stehen)|\b1 (of \d+ cars )?(drive|stand)\b/);
        }
  });
  it('Zelluläre Automaten: Einzahl bei einer Zelle, Tabellen des Lernmaterials stimmen', () => {
    expect(open('zellulaere-automaten', 'mode=reihe&rr=184&ls=eine&ln=31').readouts.get('res')).toBe('Reihe 31: 1 Zelle');
    const counts = RULES.map((r) => alive(runGrid(tryStart(), MAX_TRY, { birth: digits(r.birth), stay: digits(r.stay) }, 'ring')[30]!));
    expect(counts).toEqual([43, 4, 265, 131]);
    expect([10, 20, 30, 40, 50, 60, 70, 80, 90].map(flowAt)).toEqual([3, 6, 9, 12, 15, 12, 9, 6, 3]);
    const ones = (rule: number) => runLine(lineStart('eine'), rule, 31).map((r) => r.reduce((a, b) => a + b, 0));
    expect(ones(30).slice(0, 5)).toEqual([1, 3, 3, 6, 4]);
    expect([ones(90)[8], ones(90)[31], ones(150)[15]]).toEqual([2, 32, 21]);
  });
});
