import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import { decodeState } from '../src/sim-core/url-state';
import { checkTask as checkTree, makeTask as makeTreeTask } from '../src/simulations/informatik/binaerbaum/tasks';
import { drawField, fieldView } from '../src/simulations/informatik/dijkstra/scene-field';
import { STRINGS as DIJKSTRA } from '../src/simulations/informatik/dijkstra/strings';
import graphen from '../src/simulations/informatik/graphen';
import { modelGraph, START_EDGES } from '../src/simulations/informatik/graphen/graph';
import { drawTour, tourView } from '../src/simulations/informatik/graphen/scene-tour';
import { STRINGS as GRAPHS } from '../src/simulations/informatik/graphen/strings';
import { drawDots } from '../src/simulations/informatik/laufzeit/scene-count';
import { STRINGS as TIME } from '../src/simulations/informatik/laufzeit/strings';
import { drawCompare } from '../src/simulations/informatik/listen/scene-compare';
import { STRINGS as LISTS } from '../src/simulations/informatik/listen/strings';
import { checkTask as checkList, makeTask as makeListTask } from '../src/simulations/informatik/listen/tasks';
import { playBuild } from '../src/simulations/informatik/stapel-schlange/queue';
import { drawBoth } from '../src/simulations/informatik/stapel-schlange/scene-both';
import { drawBuild } from '../src/simulations/informatik/stapel-schlange/scene-build';
import { drawUndo } from '../src/simulations/informatik/stapel-schlange/scene-undo';
import { playBoth, playUndo } from '../src/simulations/informatik/stapel-schlange/stack';
import { STRINGS as STACKS } from '../src/simulations/informatik/stapel-schlange/strings';

const LANGS = ['de', 'en'] as const;
type Lang = (typeof LANGS)[number];

/** Zeichenfläche, die nur die geschriebenen Texte und die Zahl der Füllungen merkt. */
function canvas(strings: Record<Lang, Record<string, string>>, lang: Lang) {
  const texts: string[] = [];
  const keys: string[] = [];
  let fills = 0;
  const o: Record<string, unknown> = {};
  const g = new Proxy(o, {
    get: (_t, k: string) => {
      if (k in o) return o[k];
      if (k === 'measureText') return (s: string) => ({ width: s.length * 6 });
      if (k === 'fillText') return (s: string) => texts.push(s);
      if (k === 'fill') return () => fills++;
      if (k.startsWith('create')) return () => ({ addColorStop: () => {} });
      return () => {};
    },
    set: (_t, k: string, v) => ((o[k] = v), true),
  });
  const v = {
    g: g as unknown as CanvasRenderingContext2D,
    th: { text: '#000', muted: '#555', bg: '#fff', surface: '#fff', grid: '#ccc', font: 'sans-serif', dark: false, series: Array(8).fill('#123456') },
    lang,
    fmt: new Formatter(lang),
    tr: (key: string, vars: Record<string, string | number> = {}) => {
      const s = strings[lang][key];
      if (s === undefined) throw new Error(`Text fehlt: ${key}`);
      keys.push(key);
      return fill(s, vars);
    },
    hit: () => {},
    still: true,
    compact: false,
    image: () => null,
  } as never;
  return { v, texts, keys, fills: () => fills };
}
const RECT = { x: 0, y: 0, w: 760, h: 460 };

describe('Verdeckte Ansichten verraten nichts', () => {
  it('Laufzeit: Das Punktbild zeigt nur ein Fragezeichen', () => {
    const state = { id: 'halb' as const, n: 13, guess: null, shown: null };
    const hidden = canvas(TIME, 'de');
    drawDots(hidden.v, RECT, { ...state, hidden: true });
    expect(hidden.texts).toEqual(['?']);
    const open = canvas(TIME, 'de');
    drawDots(open.v, RECT, { ...state, hidden: false });
    expect(open.fills()).toBeGreaterThan(hidden.fills());
    expect(open.keys).toContain('cDots_halb');
  });

  /** Zeichnet verdeckt und offen und prüft, welcher Begleittext gefragt wird. */
  function story(strings: Record<Lang, Record<string, string>>, key: string, draw: (v: never, hidden: boolean) => void) {
    for (const lang of LANGS)
      for (const hidden of [true, false]) {
        const c = canvas(strings, lang);
        draw(c.v, hidden);
        expect(c.keys.includes(key), `${lang} ${key} ${hidden}`).toBe(!hidden);
        expect(c.keys.includes('thinkFirst'), `${lang} ${key} ${hidden}`).toBe(hidden);
      }
  }

  it('Liste und Feld: Begleittext erst nach Vorhersage und nicht verdeckt', () => {
    story(LISTS, 'vStory_stelle', (v, hidden) => drawCompare(v, RECT, { job: 'stelle', n: 1000, guesses: { stelle: 'gleich' }, hidden }));
    const before = canvas(LISTS, 'de');
    drawCompare(before.v, RECT, { job: 'stelle', n: 1000, guesses: {}, hidden: false });
    expect(before.keys).not.toContain('vStory_stelle');
    expect(before.keys).toContain('thinkFirst');
  });
  it('Stapel und Schlange: Rückgängig, Umsetzung und Grundbild', () => {
    story(STACKS, 'uStory', (v, hidden) => drawUndo(v, RECT, { job: 'erste', state: playUndo(''), clicks: 0, hidden }));
    story(STACKS, 'iStory_ruecken', (v, hidden) => drawBuild(v, RECT, { state: playBuild('ruecken', '', 1), op: 'take', wrong: null, hidden }));
    story(STACKS, 'gStory', (v, hidden) => drawBoth(v, RECT, { state: playBoth('', 1), wrong: null, hidden }));
  });
  it('Graphen (Euler) und Dijkstra (Gelände)', () => {
    story(GRAPHS, 'wStoryEuler', (v, hidden) => drawTour(v, RECT, { ...tourView('bruecken', 'euler', ''), wrong: null, hidden }));
    story(DIJKSTRA, 'gStory_astern', (v, hidden) => drawField(v, RECT, { ...fieldView('', 'astern', 0), hidden }));
  });
});

describe('Graphen: Links im Lernmaterial', () => {
  it.each(LANGS)('„folgt“ und „Straßen“ zeigen die Kanten der Situation (%s)', (lang) => {
    const md = readFileSync(`src/content/simulations/${lang}/graphen.md`, 'utf8');
    const links = [...md.matchAll(/\]\((\?mode=modell&mk=(folgen|strassen)[^)]*)\)/g)];
    expect(links).toHaveLength(8);
    for (const [, query, kind] of links) {
      const values = decodeState(graphen.params, query!).values;
      const k = kind as 'folgen' | 'strassen';
      const start = modelGraph(k, START_EDGES[k]).edges;
      const shown = modelGraph(k, String(values.me)).edges;
      // Ein Link ergänzt eine Kante zur Ausgangslage, alle anderen zeigen genau diese
      if (query!.includes('BA+CB+BC')) expect(shown).toHaveLength(start.length + 1);
      else expect(shown, query).toEqual(start);
    }
  });
});

describe('Zahlen mit Tausendertrennung', () => {
  it('Listen und Binärbaum nehmen 1.022, 1,022 und 1 022 an', () => {
    for (const [make, check] of [
      [makeListTask, checkList],
      [makeTreeTask, checkTree],
    ] as const) {
      const big = Array.from({ length: 999 }, (_, i) => make(i + 1)).filter((t) => !t.options && Number(t.answer) >= 1000);
      expect(big.length).toBeGreaterThan(0);
      for (const t of big) {
        const s = String(t.answer);
        for (const sep of ['', '.', ',', ' ']) expect(check(t as never, `${s.slice(0, -3)}${sep}${s.slice(-3)}`)).toBe('ok');
      }
    }
  });
});

describe('Begriff „ausgeglichen“', () => {
  it('ein AVL-Baum mit 1023 Werten kann höher als 10 sein', () => {
    // Kleinste Zahl von Knoten eines AVL-Baums der Höhe h: N(h) = N(h−1) + N(h−2) + 1
    const min = [0, 1];
    while (min.at(-1)! <= 1023) min.push(min.at(-1)! + min.at(-2)! + 1);
    expect(min.length - 2).toBe(14);
  });
});
