/**
 * Fachliche Endabnahme Informatik, Teil 11 (tabellenkalkulation, datenbank-tabellen,
 * html-css, suchmaschine, mikrocontroller): verdeckte Aufgaben im laufenden Betrieb,
 * englische Zeichentexte und je ein Test zu den behobenen Befunden.
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { Formatter } from '../src/sim-core/format';
import { decodeState } from '../src/sim-core/url-state';
import { isReadoutHidden, isTaskHidden } from '../src/sim-core/task-mode';
import datenbank from '../src/simulations/informatik/datenbank-tabellen/index';
import { readInput } from '../src/simulations/informatik/datenbank-tabellen/data';
import { makeTask as dataTask } from '../src/simulations/informatik/datenbank-tabellen/tasks';
import html from '../src/simulations/informatik/html-css/index';
import { makeTask as htmlTask } from '../src/simulations/informatik/html-css/tasks';
import mikro from '../src/simulations/informatik/mikrocontroller/index';
import { makeTask as boardTask } from '../src/simulations/informatik/mikrocontroller/tasks';
import suche from '../src/simulations/informatik/suchmaschine/index';
import { makeTask as webTask } from '../src/simulations/informatik/suchmaschine/tasks';
import tabelle from '../src/simulations/informatik/tabellenkalkulation/index';

type Lang = 'de' | 'en';
const SIMS = { tabellenkalkulation: tabelle, 'datenbank-tabellen': datenbank, 'html-css': html, suchmaschine: suche, mikrocontroller: mikro } as Record<string, any>;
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

const tasks = (make: (n: number) => any, kind: number) => Array.from({ length: 600 }, (_, i) => make(i + 1)).filter((t) => t.kind === kind);

describe('verdeckte Aufgaben im Lernmaterial', () => {
  it('Kennzahl „Idee“ fehlt, die Meldung nennt das Ergebnis nicht, aufgedeckt erscheint es', () => {
    for (const lang of ['de', 'en'] as const)
      for (const id of Object.keys(SIMS))
        for (const q of links(lang, id).filter((s) => s.includes('_hide=1'))) {
          const s = open(id, q, { lang });
          expect(s.hidden(), q).toBe(true);
          expect(s.readouts.get('key'), q).toBeNull();
          const info = s.readouts.get('info');
          expect(s.draw(), q).not.toContain('undefined');
          s.reveal();
          expect(s.hidden(), q).toBe(false);
          if (!q.includes('mode=schreiben')) expect(s.readouts.get('info'), q).not.toBe(info);
        }
  });
});

describe('tabellenkalkulation', () => {
  it('Links ins Diagramm: Der Regler zeigt den Wert der gewählten Zeile, die Daten bleiben', () => {
    for (const [q, dw] of [['mode=diagramm&dd=wetter&da=linie&di=1', 14], ['mode=diagramm&dd=buecher&da=saeulen&dn=0&di=1', 24]] as const) {
      const s = open('tabellenkalkulation', q);
      expect(s.values.dw).toBe(dw);
      expect(s.values.dc).toBe('');
    }
  });
  it('schreibt im Englischen ÷ und % wie dort üblich', () => {
    const q = 'mode=fluss&ff=eigen&fe=%3DB2%2FC3&fs=0';
    expect(open('tabellenkalkulation', q, { lang: 'en' }).draw()).toContain('÷');
    expect(open('tabellenkalkulation', q).draw()).not.toContain('÷');
    const pie = open('tabellenkalkulation', 'mode=diagramm&dd=geld&da=kreis&di=1', { lang: 'en' }).draw();
    expect(pie).toMatch(/\d%/);
    expect(pie).not.toMatch(/\d %/);
  });
  it('rundet auch auf Zehner und nennt den Vergleich bei abgeschnittener Achse', () => {
    expect(open('tabellenkalkulation', 'mode=fluss&ff=eigen&fe=%3DRUNDEN(123%3B-1)').readouts.get('res')).toContain('120');
    expect(open('tabellenkalkulation', 'mode=diagramm&dd=buecher&da=saeulen&dn=0&di=1').readouts.get('info')).toContain('so hoch aus wie die niedrigste');
  });
  it('Zeilen sind mit der Tastatur nur einmal erreichbar', () => {
    for (const q of ['mode=wenn&is=punkte&iz=3', 'mode=diagramm&dd=buecher&da=saeulen']) {
      const s = open('tabellenkalkulation', q);
      s.draw();
      const labels = s.keys().map((k) => k.label);
      expect(labels.length).toBeGreaterThan(3);
      expect(new Set(labels).size).toBe(labels.length);
    }
  });
});

describe('datenbank-tabellen', () => {
  it('Lösungstexte: Einzahl und Mehrzahl passen zur Zahl der Treffer', () => {
    for (const kind of [2, 7])
      for (const t of tasks(dataTask, kind)) {
        expect(t.solution.de.startsWith('Es passen'), t.solution.de).toBe(t.answer > 1);
        expect(t.solution.en.startsWith('This one matches'), t.solution.en).toBe(t.answer === 1);
      }
  });
  it('im Suchfeld steht ja oder yes je nach Sprache, der Treffer bleibt gleich', () => {
    const q = 'mode=suche&fd=buecher&fa=3&fo=gt&fw=2010&fv=und&fb=5&fp=eq&fx=ja&fr=5';
    expect(open('datenbank-tabellen', q).values.fx).toBe('ja');
    const en = open('datenbank-tabellen', q, { lang: 'en' });
    expect(en.values.fx).toBe('yes');
    expect(en.values.fw).toBe('2010');
    const later = open('datenbank-tabellen', 'mode=suche', { lang: 'en' });
    later.input({ fv: 'und' });
    expect(later.values.fx).toBe('yes');
  });
  it('liest Suchwerte mit Tausenderzeichen und echtem Minus', () => {
    for (const s of ['1020', '1.020', '1,020', '1 020', '1 020']) expect(readInput(s, 'number'), s).toBe(1020);
    expect([readInput('0,1', 'number'), readInput('0.125', 'number'), readInput('−2,5', 'number')]).toEqual([0.1, 0.125, -2.5]);
  });
});

describe('html-css', () => {
  it('Regel mit einem Treffer: Einzahl', () => {
    const one = tasks(htmlTask, 11).filter((t) => t.answer === 1);
    expect(one.length).toBeGreaterThan(0);
    for (const t of one) expect([t.solution.de.includes('Das ist 1 Element.'), t.solution.en.includes('That makes 1 element.')]).toEqual([true, true]);
  });
});

describe('suchmaschine', () => {
  const crawl = 'mode=crawler&cn=tiere&cs=1&ck=0&cb=0&cw=schlange&_hide=1';
  it('verdeckt geht der Crawler nicht weiter und sagt, warum', () => {
    for (const lang of ['de', 'en'] as const) {
      const s = open('suchmaschine', crawl, { lang });
      s.act('step');
      expect(s.values.ck).toBe(0);
      expect(s.said.at(-1)).toBe(LOCKED[lang]);
      expect(s.draw()).toContain(LOCKED[lang].slice(0, 20));
      s.reveal();
      expect(s.readouts.get('info')).not.toBe(LOCKED[lang]);
      s.act('step');
      expect(s.values.ck).toBe(1);
    }
  });
  it('verdeckt steht keine Schrittzahl da: Sie verrät, wie viele Seiten gefunden werden', () => {
    const s = open('suchmaschine', crawl.replace('ck=0', 'ck=8'));
    expect(s.draw()).not.toContain('Schritt');
    s.reveal();
    expect(s.draw()).toContain('Schritt 7 von 7');
  });
  it('verdeckt steht der Zufluss auch am Anfang nicht da', () => {
    const s = open('suchmaschine', 'mode=links&pn=tiere&pk=0&pz=0&pw=5&_hide=1');
    expect(s.draw()).not.toMatch(/6,3\s*%/);
    s.reveal();
    expect(s.draw()).toMatch(/6,3\s*%/);
  });
  it('beim Einlesen bleibt dasselbe Wort gewählt', () => {
    for (const [lang, iw, word] of [['de', 2, 'igel'], ['en', 4, 'hedgehog']] as const) {
      const s = open('suchmaschine', `mode=index&in=tiere&ik=1&iw=${iw}&_hide=1`, { lang });
      for (let k = 0; k < 6; k++) s.act('read');
      expect(s.values.ik).toBe(7);
      expect(s.readouts.get('info')).toContain(word);
      expect(s.readouts.get('res')).toContain(`${word}: 1, 4, 5, 6`);
      s.input({ ik: 3 });
      expect(s.readouts.get('info')).toContain(word);
    }
  });
  it('Webs der Aufgaben wechseln, Einzahl und Mehrzahl passen', () => {
    for (const kind of [2, 6, 7]) expect(new Set(tasks(webTask, kind).slice(0, 25).map((t) => t.figure.join())).size).toBeGreaterThan(15);
    const all = JSON.stringify([3, 4, 7, 10].flatMap((k) => tasks(webTask, k)));
    expect(all).not.toMatch(/\b1 (Wörter|Links|words|links|Seiten|pages)\b|Das sind 1\.|That makes 1\./);
  });
});

describe('mikrocontroller', () => {
  it('verdeckt steht statt der Idee ein neutraler Satz', () => {
    const s = open('mikrocontroller', 'mode=programm&lv=herz&pt=2&_hide=1');
    expect(s.draw()).toContain('Überlege zuerst selbst.');
    expect(s.draw()).not.toContain('Endlosschleife');
    s.reveal();
    expect(s.draw()).toContain('Endlosschleife');
  });
  it('verdeckt verrät die Achse beim Heizen den Verlauf nicht', () => {
    const axis = (rs: number) => open('mikrocontroller', `mode=regeln&rm=steuern&rs=${rs}&ro=-10&_hide=1`).draw();
    expect(axis(0)).toBe(axis(10));
  });
  it('Einzahl und Mehrzahl', () => {
    expect(open('mikrocontroller', 'mode=programm&lv=herz').readouts.get('res')).toBe('0 von 1 Tag richtig');
    expect(open('mikrocontroller', 'mode=programm&lv=lauflicht', { lang: 'en' }).readouts.get('res')).toBe('0 of 1 day right');
    const all = JSON.stringify([2, 9, 10].flatMap((k) => tasks(boardTask, k)));
    expect(all).not.toMatch(/\b1 times|Das sind 1\.|There are 1\./);
  });
  it('die Uhr weiß nicht, wie warm es ist', () => {
    expect(open('mikrocontroller', 'mode=regeln&rm=steuern&rs=6&ro=5').readouts.get('info')).toContain('aber das weiß sie nicht');
  });
});
