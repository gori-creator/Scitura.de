/**
 * Fachliche Endabnahme Informatik, Teil 8 (halteproblem, aussagenlogik, addierer,
 * flipflop, binaer-rechnen): verdeckte Aufgaben im laufenden Betrieb, die Links
 * im Lernmaterial und je ein Test zu den behobenen Befunden.
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { fill } from '../src/sim-core/info';
import { Formatter } from '../src/sim-core/format';
import { decodeState } from '../src/sim-core/url-state';
import { isReadoutHidden, isTaskHidden } from '../src/sim-core/task-mode';
import addierer from '../src/simulations/informatik/addierer/index';
import { makeTask as addTask } from '../src/simulations/informatik/addierer/tasks';
import aussagenlogik from '../src/simulations/informatik/aussagenlogik/index';
import { STRINGS as LOGIC } from '../src/simulations/informatik/aussagenlogik/strings';
import binaer from '../src/simulations/informatik/binaer-rechnen/index';
import { parseSigned } from '../src/simulations/informatik/binaer-rechnen/model';
import { makeTask as binTask } from '../src/simulations/informatik/binaer-rechnen/tasks';
import flipflop from '../src/simulations/informatik/flipflop/index';
import { makeTask as ffTask } from '../src/simulations/informatik/flipflop/tasks';
import halteproblem from '../src/simulations/informatik/halteproblem/index';

type Lang = 'de' | 'en';
const SIMS = { halteproblem, aussagenlogik, addierer, flipflop, 'binaer-rechnen': binaer } as Record<string, any>;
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
const hiddenLinks = Object.keys(SIMS).flatMap((id) => links('de', id).filter((q) => q.includes('_hide=1')).map((q) => [id, q] as const));

describe('verdeckte Aufgaben im Lernmaterial', () => {
  it('Links sind in beiden Sprachen gleich und jede Ansicht lässt sich zeichnen', () => {
    for (const id of Object.keys(SIMS)) {
      expect(links('en', id), id).toEqual(links('de', id));
      for (const q of links('de', id)) for (const lang of ['de', 'en'] as const) for (const [w, h] of [[760, 500], [390, 850]] as const) expect(open(id, q, { lang, w, h }).draw().length, `${id} ${q}`).toBeGreaterThan(20);
    }
  });

  it('jede verdeckte Aufgabe lässt sich aufdecken', () => {
    for (const [id, q] of hiddenLinks) {
      const s = open(id, q);
      expect(s.hidden(), q).toBe(true);
      expect(s.reveal().length, `${id} ${q}`).toBeGreaterThan(0);
      expect(s.hidden(), q).toBe(false);
      s.draw();
    }
  });

  it('Weiter, Ende und Abspielen sind gesperrt, gemeldet und auf der Zeichnung erklärt', () => {
    let checked = 0;
    for (const [id, q] of hiddenLinks)
      for (const lang of ['de', 'en'] as const) {
        const steps = SIMS[id].actions.filter((a: any) => ['run', 'step', 'back', 'end', 'next', 'last'].includes(a.id));
        const s = open(id, q, { lang });
        const visible = steps.filter((a: any) => !a.visibleIf || a.visibleIf(s.values)).map((a: any) => a.id as string);
        for (const act of [...visible, ...(visible.length ? ['tick'] : [])]) {
          const x = open(id, q, { lang });
          const before = x.draw();
          const values = JSON.stringify(x.values);
          if (act === 'tick') x.tick();
          else x.act(act);
          expect(x.said, `${id} ${act} ${q}`).toEqual([LOCKED[lang]]);
          expect(x.playing()).toBe(false);
          expect(JSON.stringify(x.values), `${id} ${act} ${q}`).toBe(values);
          const after = x.draw();
          expect(after).not.toBe(before);
          expect(after, `${id} ${act} ${q}`).toContain(LOCKED[lang].slice(0, 16));
          x.reveal();
          expect(x.draw()).not.toContain(LOCKED[lang].slice(0, 16));
          checked++;
        }
      }
    expect(checked).toBeGreaterThan(80);
  });

  it('auf dem Handy steht die Meldung ebenfalls da', () => {
    for (const [id, q] of hiddenLinks) {
      const x = open(id, q, { w: 390, h: 850 });
      const act = SIMS[id].actions.find((a: any) => ['step', 'next', 'run'].includes(a.id) && (!a.visibleIf || a.visibleIf(x.values)));
      if (!act) continue;
      x.act(act.id);
      expect(x.draw(), `${id} ${q}`).toContain('Weiter geht es');
    }
  });
});

describe('halteproblem', () => {
  it('Üben verdeckt: weder Zeichnung noch Ergebniszeile zählt richtige Antworten', () => {
    for (const id of ['halteproblem', 'aussagenlogik']) {
      const s = open(id, 'mode=ueben&qn=1&_hide=1&qa=1');
      s.act('check');
      expect(s.readouts.get('info')).toBe('Aufgabe 1');
      expect(s.draw()).not.toMatch(/Richtig|Serie|in Folge/);
      s.reveal();
      expect(String(s.readouts.get('info'))).toMatch(/Richtig/);
    }
  });
  it('Name der Zeichnung verrät die Diagonale nicht; das Bild nicht die Klasse', () => {
    const s = open('halteproblem', 'mode=widerspruch&tl=tabelle&_hide=1');
    expect(s.label()).not.toMatch(/umgedreht|flipped/);
    const src = readFileSync(new URL('../src/simulations/informatik/halteproblem/scene-sort.ts', import.meta.url), 'utf-8');
    expect(src).toContain("c.kind === 'b' && s.checked && !s.hidden");
  });
  it('das Programm zu Eulers Formel hält innerhalb von 5000 Schritten, 3 − x wiederholt sich bis Schritt 20', () => {
    const euler = open('halteproblem', 'mode=halt&pg=euler&lim=5000');
    euler.act('last');
    expect(String(euler.readouts.get('res'))).toMatch(/angehalten|hält/i);
    expect(open('halteproblem', 'mode=halt&pg=swap&k=20').draw()).toMatch(/Zustand/);
  });
});

describe('aussagenlogik', () => {
  it('Einzahl bei einer abweichenden Zeile', () => {
    expect(fill(LOGIC.de.eqNo, { k: 1, n: 4, where: '', l: 0, r: 1 })).toContain('1 von 4 Zeilen weicht ab');
    expect(fill(LOGIC.de.eqNo, { k: 2, n: 4, where: '', l: 0, r: 1 })).toContain('2 von 4 Zeilen weichen ab');
    expect(fill(LOGIC.en.eqNo, { k: 1, n: 4, where: '', l: 0, r: 1 })).toContain('1 of 4 rows differs');
    expect(fill(LOGIC.en.onesRows, { k: 1, n: 1 })).toBe('True in 1 of 1 row.');
  });
  it('verdeckte Verknüpfung: neben der Tafel bleibt keine Lücke', () => {
    expect(open('aussagenlogik', 'mode=verkn&sc=alarm&op=oder&a=0&b=1&_hide=1').draw()).toContain('Überlege zuerst selbst: Welche Zeile');
  });
  it('KV-Diagramm: Aufdecken zeigt die kürzeste Form', () => {
    const s = open('aussagenlogik', 'mode=kv&nv=3&tt=01110111&_hide=1');
    s.reveal();
    expect(s.values.lo).toBe(true);
    expect(String(s.readouts.get('res'))).toMatch(/B.*C|C.*B/);
  });
});

describe('addierer', () => {
  it('Laufzeit verdeckt: weder Balken noch Begründung nennt den Wert', () => {
    const s = open('addierer', 'mode=zeit&n=4&x=15&y=0&c=1&_hide=1');
    const text = s.draw();
    expect(text).not.toMatch(/2n \+ 1|Bei 4 Bit: 9|129/);
    for (let x = 10; x < 760; x += 40) for (let y = 40; y < 260; y += 40) s.tapAt(x, y);
    expect(new Set(s.said)).toEqual(new Set([LOCKED.de]));
    expect(s.draw()).not.toContain('Bei diesen Zahlen');
  });
  it('Volladdierer verdeckt: Merksatz zu den Überträgen fehlt', () => {
    expect(open('addierer', 'mode=voll&a=1&b=1&c=1&_hide=1').draw()).not.toContain('nie gleichzeitig');
    expect(open('addierer', 'mode=voll&a=1&b=1&c=1').draw()).toContain('nie gleichzeitig');
  });
  it('Einzahl und englische Artikel', () => {
    for (let n = 1; n <= 300; n++) {
      const t = addTask(n);
      expect(`${t.question.en} ${t.solution.en}`, `Aufgabe ${n}`).not.toMatch(/\b[Aa] 8-bit|\b[Aa]n (4|16|32)-bit|\bBit\b/);
    }
    expect(open('addierer', 'mode=zeit&n=4', { lang: 'en' }).draw()).not.toMatch(/\bBit\b/);
  });
});

describe('flipflop', () => {
  it('verdeckt steht nicht neben dem Eingang, was er bewirkt', () => {
    expect(open('flipflop', 'mode=rs&g=nand&s=1&r=1&a=1&_hide=1').draw()).not.toContain('zurücksetzen');
    expect(open('flipflop', 'mode=rs&g=nand&s=1&r=1&a=1').draw()).toContain('zurücksetzen');
  });
  it('Eingänge verdeckt umschalten spielt nichts ab', () => {
    const s = open('flipflop', 'mode=rs&s=0&r=0&a=0&_hide=1');
    s.input({ s: true });
    expect(s.playing()).toBe(false);
  });
  it('NAND-Fassung nennt die Eingänge mit Querstrich', () => {
    const s = open('flipflop', 'mode=verb&g=nand&rel=s');
    expect(String(s.readouts.get('note'))).toMatch(/^S\u0304 wurde zuerst losgelassen, R\u0304/);
  });
  it('Englisch: kein „Bit“ und kein Doppelpunkt als Geteiltzeichen', () => {
    const s = open('flipflop', 'mode=zahl&k=4&p=13', { lang: 'en' });
    expect(s.readouts.get('count')).toBe('4 bit');
    expect(s.draw()).toContain('÷16');
    for (let n = 10; n <= 300; n += 12) expect(ffTask(n).solution.en).not.toMatch(/\d : \d/);
  });
});

describe('binaer-rechnen', () => {
  it('unfertige Rechnung: Die Ergebniszeile verrät die Summe nicht', () => {
    const s = open('binaer-rechnen', 'mode=add&x=13&y=7&tr=1&st=0');
    expect(s.readouts.get('calc')).toBe('13 + 7 = ?');
    s.act('end');
    expect(String(s.readouts.get('calc'))).toContain('= 20');
    expect(String(open('binaer-rechnen', 'mode=tc&tv=neg&v=5&ts=0').readouts.get('calc'))).toMatch(/\?$/);
    expect(open('binaer-rechnen', 'mode=tc&tv=sub&a=13&b=20&ts=0').readouts.get('flags')).toBeNull();
    expect(open('binaer-rechnen', 'mode=shift&sv=mal&mx=11&my=5&ms=0').readouts.get('calc')).toBe('11 · 5 = ?');
  });
  it('Überlauf verdeckt: Die Vierfeldertafel zeigt keine Beispiele', () => {
    const s = open('binaer-rechnen', 'mode=over&n=4&sg=1&p=-1&q=-1&_hide=1');
    expect(s.draw()).not.toMatch(/1111\s\+\s1111/);
    expect(s.keys().some((k) => /^f\d\d$/.test(k.id))).toBe(false);
    s.reveal();
    expect(s.draw()).toMatch(/1111\s\+\s1111/);
  });
  it('verdeckt bleibt das Feld für den letzten Übertrag stehen, auch ohne Übertrag', () => {
    const boxes = (q: string) => open('binaer-rechnen', q).draw().split('?').length;
    expect(boxes('mode=over&n=4&sg=1&p=5&q=4&_hide=1')).toBe(boxes('mode=over&n=4&sg=1&p=-1&q=-1&_hide=1'));
  });
  it('Namen der Tippflächen haben keine Lücken', () => {
    for (const lang of ['de', 'en'] as const)
      for (const id of Object.keys(SIMS))
        for (const q of links(lang, id)) {
          const s = open(id, q, { lang });
          s.draw();
          for (const k of s.keys()) expect(k.label, `${id} ${q}`).not.toMatch(/  |undefined|\{|Eingang Eingang/);
        }
  });
  it('Eingaben mit Leerzeichen und Gedankenstrich', () => {
    for (const x of ['-5', '−5', '–5', '− 5', ' -5 ']) expect(parseSigned(x), x).toBe(-5);
    for (const x of ['-5,0', '5.0', '', '-']) expect(parseSigned(x), x).toBeNull();
  });
  it('Lösungen: Einzahl, Mehrzahl und englisches Geteiltzeichen', () => {
    for (let n = 1; n <= 300; n++) {
      const t = binTask(n);
      expect(t.solution.de).not.toMatch(/in Stelle \d, /);
      expect(t.solution.en).not.toMatch(/in place \d, |\d : \d/);
    }
  });
});
