/**
 * Fachliche Endabnahme Informatik, Teil 15: Tests zu den behobenen Befunden
 * (scheduling, synchronisation, https-hybrid, blockchiffre, lineare-regression, wissensbasis).
 * Die Simulationen laufen hier auf einer Attrappe der Zeichenfläche, die nur die Texte sammelt.
 */
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Formatter } from '../src/sim-core';
import blockchiffre from '../src/simulations/informatik/blockchiffre';
import * as blockModel from '../src/simulations/informatik/blockchiffre/model';
import * as blockTasks from '../src/simulations/informatik/blockchiffre/tasks';
import https from '../src/simulations/informatik/https-hybrid';
import * as httpsModel from '../src/simulations/informatik/https-hybrid/model';
import * as httpsTasks from '../src/simulations/informatik/https-hybrid/tasks';
import regression from '../src/simulations/informatik/lineare-regression';
import * as regressionTasks from '../src/simulations/informatik/lineare-regression/tasks';
import scheduling from '../src/simulations/informatik/scheduling';
import * as schedulingTasks from '../src/simulations/informatik/scheduling/tasks';
import synchronisation from '../src/simulations/informatik/synchronisation';
import * as syncTasks from '../src/simulations/informatik/synchronisation/tasks';
import wissensbasis from '../src/simulations/informatik/wissensbasis';
import * as kbTasks from '../src/simulations/informatik/wissensbasis/tasks';

type Lang = 'de' | 'en';
const md = (lang: Lang, id: string) => readFileSync(new URL(`../src/content/simulations/${lang}/${id}.md`, import.meta.url), 'utf-8');

/* ---------- Attrappe ---------- */
interface Def { params: readonly { key: string; default: unknown }[]; strings?: unknown; mount: (ctx: never) => unknown }
interface Mounted { update(changed: Set<string>, source: string): void; render(): void; tick?(dt: number): void; hiddenChange?(): void }
const SERIES = ['#2c5fd6', '#cc3f76', '#0f6544', '#b8600c', '#7052dc', '#0a7d96'];
const THEME = { dark: false, bg: '#fff', grid: '#ddd', gridMinor: '#eee', axis: '#333', text: '#111', muted: '#666', series: SERIES, font: 'sans-serif', mathFont: 'serif' };
let texts: string[] = [];
const pen = new Proxy({ font: '13px sans-serif' } as Record<string, unknown>, {
  get: (t, k: string) => {
    if (k in t) return t[k];
    if (k === 'measureText') return (s: string) => ({ width: s.length * 6.4, actualBoundingBoxAscent: 9, actualBoundingBoxDescent: 3 });
    if (k === 'fillText') return (s: string) => void texts.push(s);
    if (/Gradient|Pattern/.test(k)) return () => ({ addColorStop: () => undefined });
    return k === 'getLineDash' ? () => [] : () => undefined;
  },
  set: (t, k: string, v) => ((t[k] = v), true),
});
const none = () => undefined;
const element = () => ({
  style: {}, className: '', dataset: {}, parentElement: null, clientWidth: 760, clientHeight: 560,
  setAttribute: none, getAttribute: () => null, getContext: () => pen, addEventListener: none, removeEventListener: none, append: none, remove: none,
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 760, height: 560 }), closest: () => null, classList: { add: none, remove: none, toggle: none },
});
beforeAll(() => {
  vi.stubGlobal('CanvasRenderingContext2D', class {});
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  vi.stubGlobal('document', { createElement: element, documentElement: element() });
  vi.stubGlobal('window', globalThis);
  vi.stubGlobal('devicePixelRatio', 1);
});
afterAll(() => vi.unstubAllGlobals());

function open(def: unknown, over: Record<string, unknown>, lang: Lang = 'de', task = true) {
  const d = def as Def;
  const params: Record<string, unknown> = { ...Object.fromEntries(d.params.map((p) => [p.key, p.default])), ...over };
  let hidden = task;
  let sim: Mounted | null = null;
  const says: string[] = [];
  const reads: Record<string, unknown> = {};
  const ctx = {
    stage: element(), lang, params, locked: false, theme: THEME, fmt: new Formatter(lang), taskMode: task, keyFocus: null,
    clock: { pause: none, play: none, running: true, time: 0 }, images: { get: () => null, has: () => false },
    get hidden() { return hidden; }, isHidden: () => hidden, isHiddenByTask: () => hidden,
    setKeyTargets: none, setViewKeys: none, setAction: none, requestRender: none,
    set(v: Record<string, unknown>) {
      const changed = new Set(Object.keys(v).filter((k) => params[k] !== v[k]));
      Object.assign(params, v);
      if (changed.size) sim?.update(changed, 'set');
    },
    readout: (k: string, v: unknown) => void (reads[k] = v), announce: (m: string) => void says.push(m),
    t: (k: string) => (d.strings as Record<Lang, Record<string, string>>)[lang][k]!,
  };
  const s = (sim = d.mount(ctx as never) as Mounted);
  s.update(new Set(Object.keys(params)), 'init');
  const draw = () => ((texts = []), s.render(), texts.join(' '));
  return { params, says, reads, draw, tick: (dt: number) => s.tick?.(dt), reveal: () => ((hidden = false), s.hiddenChange?.(), draw()) };
}

/* ---------- verdeckter Zustand ---------- */
const VIEWS: [string, unknown, Record<string, unknown>[]][] = [
  ['scheduling', scheduling, [{ mode: 'ablauf', st: '99' }, { mode: 'zahlen' }, { mode: 'scheibe' }, { mode: 'vergleich' }, ...['hunger', 'illusion', 'kerne'].map((fa) => ({ mode: 'fair', fa }))]],
  ['synchronisation', synchronisation, [{ mode: 'wettlauf' }, { mode: 'sperre' }, { mode: 'semaphor' }, { mode: 'semaphor', sa: 'puffer' }, { mode: 'verklemmung' }, { mode: 'verklemmung', va: 'tisch' }, { mode: 'vergleich' }]],
  ['https-hybrid', https, [{ mode: 'prinzip', st: 3 }, { mode: 'warum' }, { mode: 'warum', wt: 'anzahl' }, { mode: 'zertifikat' }, { mode: 'sicht' }, { mode: 'e2e' }]],
  ['blockchiffre', blockchiffre, ['runde', 'lawine', 'wirrung', 'betrieb', 'laenge']
    .map((mode) => ({ mode, st: '99' }))],
  ['lineare-regression', regression, [{ mode: 'fehler' }, { mode: 'abstieg' }, { mode: 'rate' }, { mode: 'vorhersage' }, { mode: 'vorhersage', fall: 'ausreisser' }, { mode: 'vorhersage', fall: 'ursache', gem: true }, { mode: 'kurve' }]],
  ['wissensbasis', wissensbasis, [{ mode: 'fakten' }, { mode: 'anfrage' }, { mode: 'vorwaerts' }, { mode: 'wege' }, ...['welt', 'ausnahme', 'schleife', 'mehr'].map((gr) => ({ mode: 'grenzen', gr }))]],
];
describe.each(VIEWS)('verdeckt und aufgedeckt: %s', (id, def, views) => {
  const all = [...views, ...(id === 'wissensbasis' || id === 'lineare-regression' ? [] : [1, 2, 3, 4, 5, 6].map((ir) => ({ mode: 'irrtum', ir })))];
  it('jede Ansicht hat etwas zum Aufdecken und zeigt danach mehr', () => {
    for (const lang of ['de', 'en'] as const) for (const v of all) {
      const say = `${lang} ${JSON.stringify(v)}`;
      const s = open(def, v, lang);
      const before = s.draw();
      expect(s.reads.res, say).toBeTruthy();
      expect(before, say).not.toBe(s.reveal());
      expect(before + String(s.reads.info), say).not.toMatch(/undefined|NaN|\{\w+[|}]/);
    }
  });
});

describe('Abspielen im verdeckten Zustand', () => {
  const play = (def: unknown, v: Record<string, unknown>, lang: Lang = 'de') => {
    const s = open(def, v, lang);
    const before = { ...s.params };
    s.tick(1);
    s.tick(3);
    expect(s.params).toEqual(before);
    return s.says.join(' ');
  };
  it('bleibt stehen und sagt, wie es weitergeht', () => {
    for (const [def, v] of [
      [scheduling, { mode: 'ablauf' }], [scheduling, { mode: 'fair', fa: 'illusion' }], [synchronisation, { mode: 'wettlauf' }], [synchronisation, { mode: 'sperre' }],
      [regression, { mode: 'abstieg', st: 0 }], [regression, { mode: 'rate' }], [wissensbasis, { mode: 'anfrage' }], [wissensbasis, { mode: 'vorwaerts' }],
    ] as const) {
      expect(play(def, v)).toContain('Aufdecken');
      expect(play(def, v, 'en')).toContain('Reveal');
    }
  });
});

describe('Irrtümer verraten verdeckt nichts', () => {
  it('synchronisation 1, 5 und 6: neutraler Satz statt Bild', () => {
    for (const ir of [1, 5, 6]) {
      const s = open(synchronisation, { mode: 'irrtum', ir });
      expect(s.draw()).toContain('Überlege zuerst selbst.');
      expect(s.reveal()).not.toContain('Überlege zuerst selbst.');
      expect(s.reads.res).toBe('Das stimmt nicht.');
    }
  });
  it('scheduling, https-hybrid und blockchiffre: Hinweis auf „Aufdecken“', () => {
    for (const def of [scheduling, https, blockchiffre]) for (let ir = 1; ir <= 6; ir++) expect(open(def, { mode: 'irrtum', ir }).draw(), String(ir)).toContain('„Aufdecken“');
  });
});

/* ---------- Aufgaben ---------- */
interface AnyTask { question: { de: string; en: string }; options?: { de: string; en: string }[] | null; answer: number; solution: { de: string; en: string } }
const TASKS: [string, (n: number) => AnyTask, (t: never, s: string) => string][] = [
  ['scheduling', schedulingTasks.makeTask, schedulingTasks.checkTask],
  ['synchronisation', syncTasks.makeTask, syncTasks.checkTask],
  ['https-hybrid', httpsTasks.makeTask, httpsTasks.checkTask],
  ['blockchiffre', blockTasks.makeTask, blockTasks.checkTask],
  ['lineare-regression', regressionTasks.makeTask, regressionTasks.checkTask],
  ['wissensbasis', kbTasks.makeTask, kbTasks.checkTask],
];
describe.each(TASKS)('Aufgaben 1 bis 300: %s', (id, make, check) => {
  const all = Array.from({ length: 300 }, (_, i) => make(i + 1));
  it('genau eine Antwort gilt, keine Auswahl doppelt', () => {
    all.forEach((t, i) => {
      const say = `Aufgabe ${i + 1}`;
      if (!t.options) {
        const text = id === 'blockchiffre' ? blockTasks.answerText(t as never) : String(t.answer);
        for (const s of [text, ` ${text} `, text.replace('.', ',')]) expect(check(t as never, s), `${say}: ${s}`).toBe('ok');
        if (id !== 'blockchiffre') expect(check(t as never, String(t.answer + 1)), say).toBe('wrong');
        return;
      }
      for (const l of ['de', 'en'] as const) expect(new Set(t.options.map((o) => o[l])).size, `${say} ${l}`).toBe(t.options.length);
      expect(t.options.filter((_, k) => check(t as never, String(k + 1)) === 'ok').length, say).toBe(1);
      expect(check(t as never, String(t.answer + 1)), say).toBe('ok');
    });
  });
  it('Englisch ohne deutsche Reste, keine offenen Platzhalter', () => {
    for (const t of all) {
      const en = [t.question, t.solution, ...(t.options ?? [])].map((x) => x.en).join(' ');
      expect(en).not.toMatch(/[„ßäöü]| (und|oder|nicht|Schritt|Aufgabe|Runde|Schlüssel) |\d : \d|\d %/);
      expect(en + t.question.de + t.solution.de).not.toMatch(/\{\w+[|}]|undefined|NaN/);
    }
  });
  it('genug Abwechslung', () => {
    expect(new Set(all.map((t) => JSON.stringify([t, t.answer]))).size).toBeGreaterThan(60);
  });
});
it('Regression: Der Trainingsfehler sinkt mit jedem Grad, wie die Lösung sagt', () => {
  let seen = 0;
  for (let n = 1; n <= 999; n++) {
    const t = regressionTasks.makeTask(n);
    if (!t.question.de.startsWith('Fünf Polynome')) continue;
    seen++;
    const [train, test] = [1, 2].map((c) => t.table!.rows.map((r) => Number(r[c]!.de)));
    for (let i = 1; i < 5; i++) expect(train![i], `Aufgabe ${n}`).toBeLessThan(train![i - 1]!);
    expect(test!.indexOf(Math.min(...test!)) + 1).toBe(t.answer);
  }
  expect(seen).toBeGreaterThan(20);
});

/* ---------- einzelne Befunde und Zahlen des Lernmaterials ---------- */
describe('Zahlen und Texte', () => {
  const res = (def: unknown, v: Record<string, unknown>, lang: Lang = 'de') => String(open(def, v, lang, false).reads.res);
  it('scheduling: Tabelle im Lernmaterial', () => {
    for (const [alg, w] of [['fcfs', '5,75'], ['sjf', '4'], ['srtf', '3,5'], ['rr', '7,25']]) expect(res(scheduling, { mode: 'zahlen', alg, q: 2 })).toContain(`mittlere Wartezeit ${w},`);
    expect(res(scheduling, { mode: 'vergleich' })).toContain('(3,5)');
  });
  it('scheduling: Altern, das zu spät kommt, wird auch so beschrieben', () => {
    const info = (al: number, hn: number) => String(open(scheduling, { mode: 'fair', fa: 'hunger', hn, al }, 'de', false).reads.info);
    expect(info(6, 6)).toContain('Das kommt hier zu spät: X beginnt bei 21, genau wie ohne Altern');
    expect(info(3, 4)).toContain('X beginnt schon bei 12');
  });
  it('https-hybrid: Sitzung 327 und englische Adressen', () => {
    expect(httpsModel.sessionKey(327)).toBe(2);
    expect(httpsModel.wrapKey(2, httpsModel.keyPair('a'))).toBe(32);
    const en = open(https, { mode: 'zertifikat', nm: false }, 'en', false);
    expect(en.draw() + String(en.reads.res)).not.toMatch(/gutschein|alt-server/);
    expect(res(https, { mode: 'sicht', ob: 'isp' })).toBe('verborgen: Seitenpfad, Inhalt');
  });
  it('blockchiffre: Zählerbetrieb mit nur einer Runde behauptet kein verschwundenes Muster', () => {
    const near = (rounds: number) => {
      const x = blockModel.modeResult('streifen', 0xcdd6, rounds, 'ctr', 0x5c1b);
      let sum = 0, n = 0;
      x.plain.forEach((a, i) => x.plain.forEach((b, j) => { if (i < j && a === b) { sum += blockModel.popcount(x.received[i]! ^ x.received[j]!); n++; } }));
      return sum / n;
    };
    expect(near(1)).toBeLessThan(5);
    expect(near(4)).toBeGreaterThan(7);
    const text = (r: number) => open(blockchiffre, { mode: 'betrieb', bm: 'ctr', r }, 'de', false).draw();
    expect(text(1)).toContain('schimmert');
    expect(text(1)).not.toContain('verschwunden');
    expect(text(4)).not.toContain('schimmert');
  });
  it('lineare-regression: Ergebnisse nach dem Aufdecken', () => {
    expect(res(regression, { mode: 'fehler' })).toMatch(/5,18.*−20,77.*46,1/);
    expect(res(regression, { mode: 'rate', r1: 1.05, r2: 0.05, r3: 0.6 })).toBe('η = 1,05 (viel zu groß: läuft davon) · η = 0,05 (zu klein: sehr langsam) · η = 0,6 (passend)');
    expect(res(regression, { mode: 'kurve' })).toContain('Grad 2');
    expect([regressionTasks.parseNumber('+4'), regressionTasks.parseNumber('− 4')]).toEqual([4, -4]);
  });
  it('wissensbasis: Zahlen im Lernmaterial', () => {
    expect(res(wissensbasis, { mode: 'fakten' })).toBe('Abgeleitet: 19');
    expect(md('de', 'wissensbasis')).toContain('4 Aussagen über Großelternteile, 4 über Geschwister und 11 über Vorfahren');
    expect(res(wissensbasis, { mode: 'wege', fr: 'vor' })).toContain('rückwärts 7');
    expect(res(wissensbasis, { mode: 'anfrage', q: '3' })).toContain('david, emma, felix');
  });
});
