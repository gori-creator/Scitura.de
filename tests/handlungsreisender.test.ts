import { describe, expect, it } from 'vitest';
import { formatNumber } from '../src/sim-core';
import { fill, runSource } from '../src/sim-core/info';
import def, { pace } from '../src/simulations/informatik/handlungsreisender';
import { mapGeo, mapRect, toCity, toStage } from '../src/simulations/informatik/handlungsreisender/draw-map';
import { bestPack, greedy, ITEM_KEYS, itemsOf, orderBy, ratio, RULES, sumV, sumW } from '../src/simulations/informatik/handlungsreisender/pack';
import { codeIn, NEAREST, nearestProgram, PACK, packProgram } from '../src/simulations/informatik/handlungsreisender/programs';
import { allMessage, allView, big, duration, GROWTH } from '../src/simulations/informatik/handlungsreisender/scene-all';
import { nearMessage, nearView, startLengths } from '../src/simulations/informatik/handlungsreisender/scene-near';
import { packMessage, readSet } from '../src/simulations/informatik/handlungsreisender/scene-pack';
import { crosses, tourMessage, tourView } from '../src/simulations/informatik/handlungsreisender/scene-tour';
import { STRINGS } from '../src/simulations/informatik/handlungsreisender/strings';
import { BASIC, checkTask, FACTS, ITEM_NAMES, makeTask, mapFor, TASK_COUNT } from '../src/simulations/informatik/handlungsreisender/tasks';
import {
  allTours,
  bestSwap,
  bestTour,
  cityMap,
  distance,
  far,
  histogram,
  matrixOf,
  MAX_CITIES,
  MIN_CITIES,
  moveCity,
  names,
  nearest,
  openFrom,
  parseCities,
  pathLength,
  percentMore,
  RATE,
  scanTours,
  tourCount,
  tourLength,
  writeCities,
  type Matrix,
} from '../src/simulations/informatik/handlungsreisender/tour';

const LANGS = ['de', 'en'] as const;
const view = (lang: 'de' | 'en') => ({
  lang,
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[key];
    if (s === undefined) throw new Error(`Text fehlt: ${key}`);
    const out = fill(s, vars);
    if (/[{}]|undefined|NaN|Infinity/.test(out)) throw new Error(`Lücke in ${key}: ${out}`);
    return out;
  },
  fmt: { num: (x: number, d = 0) => formatNumber(x, lang, { decimals: d }) } as never,
});
const SEEDS = Array.from({ length: 99 }, (_, i) => i + 1);
const SIZES = Array.from({ length: MAX_CITIES - MIN_CITIES + 1 }, (_, i) => MIN_CITIES + i);
/** Unabhängig: kürzeste Rundreise mit dynamischer Programmierung über Teilmengen (Held-Karp). */
function heldKarp(m: Matrix): number {
  const n = m.length;
  const d = Array.from({ length: 1 << n }, () => Array<number>(n).fill(Infinity));
  d[1]![0] = 0;
  for (let set = 1; set < 1 << n; set += 2) for (let k = 0; k < n; k++) for (let x = 1; x < n; x++) if (!(set & (1 << x)) && d[set]![k]! < Infinity) d[set | (1 << x)]![x] = Math.min(d[set | (1 << x)]![x]!, d[set]![k]! + m[k]![x]!);
  return Math.min(...m.map((row, k) => d[(1 << n) - 1]![k]! + row[0]!));
}
/** Unabhängig: größter Nutzen je freiem Kilogramm, Gegenstand für Gegenstand. */
function bagTable(items: readonly { w: number; v: number }[], cap: number): number {
  const best = Array<number>(cap + 1).fill(0);
  for (const it of items) for (let c = cap; c >= it.w; c--) best[c] = Math.max(best[c]!, best[c - it.w]! + it.v);
  return best[cap]!;
}

describe('Karten', () => {
  it('Städte liegen im Raster, weit genug auseinander und mit eindeutigen Entfernungen', () => {
    for (const no of SEEDS) {
      const c = cityMap(no, MAX_CITIES);
      expect(c).toHaveLength(MAX_CITIES);
      c.forEach((a, i) => c.forEach((b, j) => i !== j && expect(far(a, b)).toBe(true)));
      for (const row of matrixOf(c)) expect(new Set(row).size).toBe(row.length);
      expect(cityMap(no, 5)).toEqual(c.slice(0, 5));
    }
  });
  it('Lage im Link: hin und zurück, Unsinn wird abgelehnt', () => {
    for (const no of SEEDS) expect(parseCities(writeCities(cityMap(no, 7)), 7)).toEqual(cityMap(no, 7));
    expect(parseCities('', 7)).toBeNull();
    expect(parseCities('00', 7)).toBeNull();
    expect(parseCities('00110050', 4)).toBeNull();
    expect(parseCities('zz005090', 4)).toBeNull();
    expect(parseCities('00509?90', 4)).toBeNull();
  });
  it('Ziehen: rastet ein, bleibt auf der Karte und stößt an keine andere Stadt', () => {
    const c = cityMap(1, 7);
    expect(moveCity(c, 4, { x: 3.4, y: 11.6 })[4]).toEqual({ x: 3, y: 12 });
    expect(moveCity(c, 4, { x: -5, y: 40 })[4]).toEqual({ x: 0, y: 12 });
    expect(moveCity(c, 0, c[1]!)).toEqual(c);
  });
  it('Bildschirm und Raster passen zusammen', () => {
    for (const compact of [true, false]) {
      const geo = mapGeo(mapRect({ compact }, compact ? 344 : 760));
      expect(3 * geo.cell).toBeGreaterThanOrEqual(compact ? 49.5 : 54);
      const p = toStage(geo, { x: 5, y: 7 });
      const back = toCity(geo, p.x, p.y);
      expect([Math.round(back.x), Math.round(back.y)]).toEqual([5, 7]);
    }
  });
  it('Entfernung ist die gerundete Luftlinie', () => {
    expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(50);
    expect(distance({ x: 0, y: 0 }, { x: 1, y: 1 })).toBe(14);
  });
});

describe('Rundreisen', () => {
  it('Anzahl: (n − 1)! : 2, alle verschieden, jede Richtung nur einmal', () => {
    expect(SIZES.map(tourCount)).toEqual([3, 12, 60, 360, 2520, 20160]);
    for (const n of SIZES.slice(0, 5)) {
      const tours = allTours(n);
      expect(tours).toHaveLength(tourCount(n));
      const keys = tours.map((t) => {
        const back = [0, ...t.slice(1).reverse()];
        return [t.join(''), back.join('')].sort()[0]!;
      });
      expect(new Set(keys).size).toBe(tours.length);
      for (const t of tours) expect([...t].sort((a, b) => a - b)).toEqual(Array.from({ length: n }, (_, i) => i));
    }
  });
  it('Brute Force stimmt mit einer unabhängigen Rechnung überein', () => {
    for (const no of SEEDS.slice(0, 40)) for (const n of [4, 5, 6, 7]) expect(bestTour(matrixOf(cityMap(no, n))).length).toBe(heldKarp(matrixOf(cityMap(no, n))));
    for (const no of [1, 2, 3]) expect(bestTour(matrixOf(cityMap(no, 9))).length).toBe(heldKarp(matrixOf(cityMap(no, 9))));
  });
  it('Prüfwerte Karte 1', () => {
    const m7 = matrixOf(cityMap(1, 7));
    const s = scanTours(m7, Infinity);
    expect([names(s.best!, ''), s.bestLength, s.worstLength]).toEqual(['ABFDGCE', 416, 696]);
    expect(names(nearest(m7, 0), '')).toBe('ABDGCEF');
    expect(startLengths(m7)).toEqual([511, 493, 592, 500, 552, 500, 464]);
    expect(percentMore(511, 416)).toBe(23);
    const m9 = matrixOf(cityMap(1, 9));
    expect(bestTour(m9).length).toBe(504);
    expect(tourLength(m9, nearest(m9, 7))).toBe(594);
  });
  it('Zwischenstand: der kürzeste Wert fällt nur, die Verteilung zählt jede Rundreise', () => {
    const m = matrixOf(cityMap(1, 6));
    let last = Infinity;
    for (let k = 1; k <= 60; k++) {
      const s = scanTours(m, k);
      expect(s.bestLength).toBeLessThanOrEqual(last);
      last = s.bestLength;
    }
    expect(scanTours(m, 0)).toMatchObject({ step: 0, current: null, best: null });
    expect(scanTours(m, 999).step).toBe(60);
    for (const n of [6, 7, 8]) {
      const h = histogram(matrixOf(cityMap(1, n)), Infinity, 12);
      expect(h.counts.reduce((a, b) => a + b, 0)).toBe(tourCount(n));
      expect(h.counts).toHaveLength(12);
    }
  });
  it('Abspielen dauert höchstens etwa 20 Sekunden', () => {
    for (const n of SIZES) {
      const { wait, jump } = pace(tourCount(n));
      expect((tourCount(n) / jump) * wait).toBeLessThan(20);
    }
  });
  it('Verbessern macht kürzer und endet; Kreuzungen lassen sich immer auflösen', () => {
    for (const no of SEEDS) {
      const c = cityMap(no, 8);
      const m = matrixOf(c);
      let t = nearest(m, no % 8);
      for (let s = bestSwap(m, t); s; s = bestSwap(m, t)) {
        expect(tourLength(m, t) - tourLength(m, s.tour)).toBe(s.gain);
        expect(s.gain).toBeGreaterThan(0);
        for (const [a, b] of s.out) expect(Math.abs(t.indexOf(a) - t.indexOf(b)) % 6).toBe(1);
        t = s.tour;
      }
      expect(crosses(c, t)).toBe(false);
      expect(tourLength(m, t)).toBeGreaterThanOrEqual(bestTour(m).length);
      expect(crosses(c, bestTour(m).tour)).toBe(false);
    }
  });
});

describe('Ansichten', () => {
  it('Rundreise: Meldungen für jeden Stand', () => {
    for (const lang of LANGS) {
      const v = view(lang);
      const say = (raw: string, n = 7) => tourMessage(v, { ...tourView(cityMap(1, n), raw, false), held: null, hidden: false });
      expect(say('').tone).toBe('info');
      expect(say('BDG').text).toContain('132');
      expect(say('BFDGCE')).toMatchObject({ tone: 'ok' });
      expect(say('BDGCEF')).toMatchObject({ tone: 'no' });
      expect(say('BDGCEF').text).toContain(lang === 'de' ? '23 %' : ' 23% ');
      expect(say('DBFGCE').text).toMatch(/kreuzen|cross/);
    }
    expect(tourMessage(view('de'), { ...tourView(cityMap(1, 7), 'BDGCE', false), held: null, hidden: false }).text).toContain('Noch 1 Stadt fehlt.');
    expect(tourView(cityMap(1, 7), 'BBAZ?H', false).path).toEqual([0, 1]);
  });
  it('Alle probieren: Anfang, Mitte, Ende', () => {
    const v = view('de');
    const say = (n: number, k: number) => allMessage(v, { ...allView(cityMap(1, n), k), hidden: false });
    expect(say(5, 0).text).toContain('(5 − 1)! : 2 = 12');
    expect(say(5, 7).text).toContain('362');
    expect(say(5, 12)).toMatchObject({ tone: 'ok' });
    expect(say(5, 12).text).toContain('309');
    for (const n of SIZES) for (const k of [1, 2, tourCount(n)]) for (const lang of LANGS) expect(allMessage(view(lang), { ...allView(cityMap(2, n), k), hidden: false }).text).not.toBe('');
  });
  it('Wachstum: Zahlen und Zeiten der Tabelle', () => {
    const v = view('de');
    expect(RATE).toBe(1_000_000);
    expect(GROWTH.map((n) => big(v, tourCount(n)))).toEqual(['12', formatNumber(181440, 'de', { decimals: 0 }), '4,4 · 10¹⁰', '6,1 · 10¹⁶', '3,1 · 10²³']);
    expect(GROWTH.map((n) => duration(v, tourCount(n)).replace(/[\u202f\u00a0]/g, ' '))).toEqual(['sofort', '0,18 s', '12 h', expect.stringMatching(/^1.?900 Jahre$/), '9,8 Mrd. Jahre']);
    // Unabhängig nachgerechnet
    expect(tourCount(20) / 1e6 / 3600 / 24 / 365.25).toBeGreaterThan(1900);
    expect(tourCount(20) / 1e6 / 3600 / 24 / 365.25).toBeLessThan(1950);
    expect(duration(v, 90e6)).toBe('1,5 min');
    expect(big(v, 99_999_999)).toBe('1 · 10⁸');
  });
  it('Nearest Neighbour: nächste Stadt, falscher Tipp, Verbessern, Festhängen', () => {
    for (const lang of LANGS) {
      const v = view(lang);
      const say = (n: number, start: number, raw: string, fixes = 0, wrong: number | null = null) => nearMessage(v, { ...nearView(cityMap(1, n), start, raw, fixes), wrong, hidden: false });
      expect(say(7, 0, 'BDG', 0, 5).text).toMatch(/120.*54/);
      expect(say(7, 0, 'BDG', 0, 1)).toMatchObject({ tone: 'no' });
      expect(say(7, 0, 'BDGCEF').text).toMatch(lang === 'de' ? /511.*23 %.*416.*47/ : /511.*23% .*416.*47/);
      expect(say(7, 0, 'BDGCEF', 1).text).toContain('464');
      expect(say(7, 0, 'BDGCEF', 3)).toMatchObject({ tone: 'ok' });
      expect(say(4, 0, 'BDC')).toMatchObject({ tone: 'ok' });
      expect(say(9, 7, 'DBACGIEF', 9).text).toMatch(lang === 'de' ? /525.*4 %.*504/ : /525.*4% .*504/);
    }
    // Startort, den es bei wenigen Städten nicht gibt
    expect(nearView(cityMap(1, 4), 8, '', 0).start).toBe(0);
    expect(nearView(cityMap(1, 7), 0, 'BDGCEF', 99).fixes).toBe(3);
  });
  it('offene Städte sind nach Entfernung geordnet', () => {
    const m = matrixOf(cityMap(1, 7));
    expect(openFrom(m, [0, 1, 3, 6]).map((o) => o.d)).toEqual([54, 108, 120]);
    expect(pathLength(m, [0, 1, 3, 6])).toBe(132);
  });
  it('bei verdeckten Ergebnissen verrät keine Meldung etwas', () => {
    const v = view('de');
    const c = cityMap(1, 7);
    const all = [
      tourMessage(v, { ...tourView(c, 'BFDGCE', true), held: null, hidden: true }),
      allMessage(v, { ...allView(c, 99), hidden: true }),
      nearMessage(v, { ...nearView(c, 0, 'BDGCEF', 0), wrong: null, hidden: true }),
      packMessage(v, { items: itemsOf(1), cap: 10, rule: 'nutzen', set: [0, 2], compare: true, wrong: null, hidden: true }),
    ];
    for (const m of all) expect(m.text).toBe(STRINGS.de.hiddenMsg);
  });
});

describe('Rucksack', () => {
  it('Gegenstände: Gewichte 1 bis 7 kg, Punkte und Quoten eindeutig', () => {
    for (const no of SEEDS) {
      const items = itemsOf(no);
      expect(items.map((i) => i.key)).toEqual([...ITEM_KEYS]);
      for (const i of items) {
        expect(i.w).toBeGreaterThanOrEqual(1);
        expect(i.w).toBeLessThanOrEqual(7);
      }
      expect(new Set(items.map((i) => i.v)).size).toBe(6);
      expect(new Set(items.map(ratio)).size).toBe(6);
    }
  });
  it('Prüfwerte Nr. 1: keine Regel erreicht das Beste', () => {
    const items = itemsOf(1);
    expect(bestPack(items, 10)).toEqual([1, 3, 4]);
    expect(sumV(items, [1, 3, 4])).toBe(29);
    expect(RULES.map((r) => sumV(items, greedy(items, 10, r)))).toEqual([26, 25, 25]);
    expect(orderBy(items, 'quote').map((i) => items[i]!.key)[0]).toBe('kamera');
  });
  it('bestes Ergebnis stimmt mit unabhängiger Rechnung, Greedy bleibt im Rahmen', () => {
    for (const no of SEEDS)
      for (let cap = 4; cap <= 16; cap++) {
        const items = itemsOf(no);
        const best = bestPack(items, cap);
        expect(sumV(items, best)).toBe(bagTable(items, cap));
        expect(sumW(items, best)).toBeLessThanOrEqual(cap);
        for (const r of RULES) {
          const g = greedy(items, cap, r);
          expect(sumW(items, g)).toBeLessThanOrEqual(cap);
          expect(sumV(items, g)).toBeLessThanOrEqual(sumV(items, best));
          // Nichts, was noch passt, bleibt liegen
          items.forEach((it, i) => !g.includes(i) && expect(sumW(items, g) + it.w).toBeGreaterThan(cap));
        }
      }
  });
  it('Auswahl aus dem Link und Meldungen', () => {
    const items = itemsOf(1);
    expect(readSet(items, 10, '0129x4')).toEqual([0, 2]);
    const base = { items, cap: 10, rule: 'nutzen' as const, compare: false, wrong: null, hidden: false };
    for (const lang of LANGS) {
      const v = view(lang);
      const say = (o: object) => packMessage(v, { ...base, set: [], ...o });
      expect(say({}).tone).toBe('info');
      expect(say({ set: [0, 2] }).text).toMatch(/Regel|Rule/);
      expect(say({ set: [5] }).text).toMatch(/^1 (Punkt|point) /);
      expect(say({ set: [0, 2], wrong: 4 })).toMatchObject({ tone: 'no' });
      expect(say({ set: [0, 2], compare: true }).text).toMatch(/26.*29/);
      expect(say({ set: [1, 3, 4], compare: true })).toMatchObject({ tone: 'ok' });
    }
  });
});

describe('Programme laufen im Interpreter', () => {
  it('Nearest Neighbour', () => {
    for (const no of SEEDS.slice(0, 12))
      for (const lang of LANGS) {
        const m = matrixOf(cityMap(no, 7));
        const run = runSource(codeIn(nearestProgram(m, no % 7), lang));
        expect(run.output.join('\n').trim()).toBe(`[${nearest(m, no % 7).join(', ')}]`);
      }
  });
  it('Greedy für den Rucksack', () => {
    for (const no of SEEDS.slice(0, 12))
      for (const lang of LANGS)
        for (const rule of RULES) {
          const items = itemsOf(no);
          const run = runSource(codeIn(packProgram(items, 10, orderBy(items, rule)), lang));
          const got = JSON.parse(run.output.join('')) as number[];
          expect(got.sort((a, b) => a - b)).toEqual(greedy(items, 10, rule));
        }
  });
  it('englische Fassung enthält keine deutschen Namen', () => {
    for (const s of [NEAREST, PACK]) expect(codeIn(s, 'en')).not.toMatch(/weg|ziel|frei|platz|rucksack|folge|gewicht/);
  });
});

describe('Aufgaben', () => {
  const tasks = Array.from({ length: TASK_COUNT * 40 }, (_, i) => makeTask(i + 1));
  it('zwölf Arten, je sechs Grund- und erhöhtes Niveau, wiederholbar', () => {
    expect(tasks.slice(0, 12).map((t) => t.level)).toEqual([...Array(BASIC).fill('basic'), ...Array(6).fill('advanced')]);
    expect(makeTask(17)).toEqual(makeTask(17));
  });
  it('genau eine richtige Antwort; Auswahl ohne Dopplung; Zahlen sind ganz und positiv', () => {
    for (const t of tasks) {
      if (t.options) {
        expect(t.options.length).toBeGreaterThanOrEqual(3);
        for (const lang of LANGS) expect(new Set(t.options.map((o) => o[lang])).size).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
        expect(checkTask(t, String(t.options.length + 1))).toBe('invalid');
      } else {
        expect(Number.isInteger(t.answer) && t.answer > 0).toBe(true);
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      for (const lang of LANGS) for (const s of [t.question[lang], t.solution[lang]]) expect(s).not.toMatch(/undefined|NaN|\{|\}/);
      expect(checkTask(t, 'x')).toBe('invalid');
    }
  });
  const kind = (k: number) => tasks.filter((t) => t.kind === k);
  it('Antworten unabhängig nachgerechnet', () => {
    for (const t of kind(7)) expect(t.answer).toBe(heldKarp(t.matrix!));
    for (const t of kind(9)) {
      const cap = Number(/(\d+) kg/.exec(t.question.de)![1]);
      expect(t.answer).toBe(bagTable(t.items!, cap));
      expect(sumV(t.items!, greedy(t.items!, cap, 'nutzen'))).toBeLessThan(t.answer);
    }
    for (const t of kind(8)) {
      const [len, best] = [...t.question.de.matchAll(/(\d+) km/g)].map((x) => Number(x[1])) as [number, number];
      expect((100 * (len - best)) / best).toBeCloseTo(t.answer, 9);
    }
    for (const t of kind(2)) expect([3, 12, 60, 360, 2520]).toContain(t.answer);
    for (const t of kind(6)) expect(t.answer).toBeGreaterThan(5);
    for (const t of kind(11)) expect(t.answer).toBeGreaterThan(heldKarp(t.matrix!));
    for (const t of kind(12))
      for (const lang of LANGS) {
        const run = runSource(t.code![lang]);
        expect(run.output.join('').trim()).toBe(t.options![t.answer]![lang]);
      }
  });
  it('nächste Stadt: die insgesamt nächste ist schon besucht und steht als falsche Antwort da', () => {
    for (const t of kind(3)) {
      const m = /sind ([A-F, ]+), du bist in ([A-F])/.exec(t.question.de)!;
      const seen = m[1]!.split(', ').map((c) => c.charCodeAt(0) - 65);
      const row = t.matrix![m[2]!.charCodeAt(0) - 65]!;
      const open = row.map((d, k) => ({ d, k })).filter((o) => !seen.includes(o.k));
      expect(t.options![t.answer]!.de.charCodeAt(0) - 65).toBe(open.sort((a, b) => a.d - b.d)[0]!.k);
      expect(t.options!.some((o) => seen.includes(o.de.charCodeAt(0) - 65))).toBe(true);
    }
  });
  it('Greedy-Aufgabe: Antwort passt in den Rucksack', () => {
    for (const t of kind(4)) {
      const cap = Number(/für (\d+) kg/.exec(t.question.de)![1]);
      const set = t.options![t.answer]!.de.split(', ').map((n) => t.items!.findIndex((i) => ITEM_NAMES[i.key].de === n));
      expect([...set].sort((a, b) => a - b)).toEqual(greedy(t.items!, cap, 'nutzen'));
    }
  });
  it('alle Wissensfragen kommen vor', () => {
    expect(new Set(kind(5).map((t) => t.question.de)).size).toBe(FACTS.length);
    expect(mapFor(3, 4)).toHaveLength(4);
  });
});

describe('Beschreibung', () => {
  it('jeder Text gibt es auf Deutsch und Englisch mit denselben Platzhaltern', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    for (const [k, s] of Object.entries(STRINGS.de)) {
      const marks = (x: string) => [...new Set([...x.matchAll(/\{(\w+)/g)].map((m) => m[1]))].sort();
      expect(marks((STRINGS.en as Record<string, string>)[k]!), k).toEqual(marks(s));
    }
  });
  it('Voreinstellungen zeigen, was ihr Name sagt', () => {
    expect(def.presets!.length).toBeGreaterThanOrEqual(6);
    const of = (id: string) => def.presets!.find((p) => p.id === id)!.values as Record<string, string | number>;
    const c = cityMap(1, Number(of('crossing').kn));
    expect(crosses(c, tourView(c, String(of('crossing').tw), false).path)).toBe(true);
    const stuck = nearView(cityMap(1, 9), 7, String(of('stuck').nw), 99);
    expect(names(stuck.path, '')).toBe(names(nearest(stuck.m, 7), ''));
    expect(stuck.swap).toBeNull();
    expect(tourLength(stuck.m, stuck.tour!)).toBeGreaterThan(bestTour(stuck.m).length);
  });
});

describe('Prüfpunkte: Schreibweise der Antwort', () => {
  const task = { ...makeTask(1), options: null, answer: 10000 };
  it('liest keine Kommazahl als ganze Zahl', () => {
    for (const bad of ['1.5', '1,5', '1 5', '10.00', '10,00']) {
      expect(checkTask({ ...task, answer: 15 }, bad, 'de'), bad).toBe('invalid');
      expect(checkTask({ ...task, answer: 15 }, bad, 'en'), bad).toBe('invalid');
    }
  });
  it('nimmt Tausendertrennung je Sprache an', () => {
    for (const ok of ['10000', '10 000', '10\u202f000']) expect(checkTask(task, ok, 'de')).toBe('ok');
    expect(checkTask(task, '10.000', 'de')).toBe('ok');
    expect(checkTask(task, '10,000', 'en')).toBe('ok');
    expect(checkTask(task, '10,000', 'de')).toBe('invalid');
    expect(checkTask(task, '10.000', 'en')).toBe('invalid');
  });
});
