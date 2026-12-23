/** Suchmaschine: Crawler, Index, Suche, Rangfolge, Gewicht der Links und Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import type { Lang } from '../src/simulations/informatik/suchmaschine/common';
import sim, { MAX_WORDS } from '../src/simulations/informatik/suchmaschine/index';
import { pictureOf } from '../src/simulations/informatik/suchmaschine/pictures';
import { PRESETS } from '../src/simulations/informatik/suchmaschine/presets';
import { crawlMessage, crawlView } from '../src/simulations/informatik/suchmaschine/scene-crawl';
import { indexMessage, indexView } from '../src/simulations/informatik/suchmaschine/scene-index';
import { MAX_ROUNDS, shareMessage, shareView } from '../src/simulations/informatik/suchmaschine/scene-links';
import { rankMessage, rankView } from '../src/simulations/informatik/suchmaschine/scene-rank';
import { searchMessage, searchView } from '../src/simulations/informatik/suchmaschine/scene-search';
import { STRINGS } from '../src/simulations/informatik/suchmaschine/strings';
import { checkTask, makeTask, points, readWeb, TASK_COUNT, visit, type Task } from '../src/simulations/informatik/suchmaschine/tasks';
import { IMAGES } from '../src/simulations/informatik/suchmaschine/tiles';
import { buildIndex, crawl, freshPoints, indexed, isStop, JUMP, linkingTo, linkLists, linkShares, NET_IDS, NETS, PAGE_COUNT, pageWords, rank, search, wordsOf, type Weights } from '../src/simulations/informatik/suchmaschine/web';

const LANGS = ['de', 'en'] as const;
const tv = (lang: Lang) => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = STRINGS[lang][key as keyof (typeof STRINGS)['de']];
    if (s === undefined) throw new Error(`Text fehlt: ${key}`);
    return fill(s, vars);
  },
});
const de = tv('de');
const clean = (s: string) => expect(s).not.toMatch(/undefined|NaN|null|[{}|]/);
const ALL = Array.from({ length: PAGE_COUNT }, (_, i) => i + 1);
const only = (w: Partial<Weights>): Weights => ({ words: 0, title: 0, links: 0, fresh: 0, ...w });

describe('suchmaschine: die beiden Webs', () => {
  it('haben je acht Seiten mit gültigen Links und eigenem Bild', () => {
    for (const id of NET_IDS) {
      const pages = NETS[id].pages;
      expect(pages).toHaveLength(PAGE_COUNT);
      pages.forEach((p, i) => {
        // Jede Seite verlinkt mindestens eine andere: Beim Verteilen geht kein Gewicht verloren
        expect(p.links.length).toBeGreaterThan(0);
        expect(p.links).not.toContain(i + 1);
        expect(new Set(p.links).size).toBe(p.links.length);
        for (const n of p.links) expect(ALL).toContain(n);
        expect(Object.keys(IMAGES)).toContain(pictureOf(id, i + 1));
      });
      expect(new Set(ALL.map((n) => pictureOf(id, n))).size).toBe(PAGE_COUNT);
      // Seite 8 ist die unauffindbare Seite
      expect(linkingTo(linkLists(id), 8)).toEqual([]);
    }
  });
  it('sind in beiden Sprachen gleich gebaut: gleiche Seiten zur Beispielsuche', () => {
    for (const id of NET_IDS) {
      const hits = LANGS.map((l) => search(id, NETS[id].query[l], 'und', l).hits);
      expect(hits[0]).toEqual(hits[1]);
      const pair = LANGS.map((l) => search(id, STRINGS[l][`example_${id}`], 'und', l).hits);
      expect(pair[0]).toEqual(pair[1]);
      expect(pair[0]!.length).toBeGreaterThan(1);
    }
  });
});

describe('suchmaschine: Crawler', () => {
  it('findet die Seiten aus dem Steckbrief', () => {
    expect(crawl('tiere', 1, 99).read).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(crawl('tiere', 1, 99, 5).read).toEqual([1, 2, 3, 4, 6]);
    expect(crawlView('tiere', 1, 99, 5, 'schlange').lost).toEqual([7, 8]);
    expect(crawl('rad', 1, 99).read).toEqual([1, 2, 3, 6, 7, 4]);
    expect(crawl('rad', 8, 99).read).toHaveLength(8);
  });
  it('liest mit Stapel erst in die Tiefe, findet am Ende aber dieselben Seiten', () => {
    expect(crawl('rad', 1, 3, 0, 'stapel').read).toEqual([1, 2, 6]);
    expect(crawl('rad', 1, 3, 0, 'schlange').read).toEqual([1, 2, 3]);
    for (const id of NET_IDS)
      for (const from of ALL)
        for (const stop of [0, ...ALL]) {
          const sorted = (o: 'schlange' | 'stapel') => crawl(id, from, 99, stop, o).read.sort((a, b) => a - b);
          expect(sorted('stapel')).toEqual(sorted('schlange'));
        }
  });
  it('kennt nach jedem Schritt genau die gelesenen, wartenden und gesperrten Seiten', () => {
    for (const id of NET_IDS)
      for (const stop of [0, 1, 5])
        for (let k = 0; k <= 9; k++) {
          const c = crawl(id, 1, k, stop);
          const visited = c.steps.map((s) => s.page);
          expect([...visited, ...c.waiting].sort()).toEqual([...c.known].sort());
          expect(new Set(c.known).size).toBe(c.known.length);
          expect(c.read).toEqual(visited.filter((n) => n !== stop));
          expect(c.done).toBe(k >= c.total);
        }
  });
  it('kommt mit unsinnigen Werten zurecht und beschreibt jeden Stand', () => {
    expect(crawlView('x', 99, -3, 77, '?')).toMatchObject({ net: 'tiere', start: 8, read: [], waiting: [8] });
    expect(crawlView('tiere', NaN, NaN, NaN, '').start).toBe(1);
    for (const l of LANGS) for (const id of NET_IDS) for (const stop of [0, 1, 5]) for (let k = 0; k <= 8; k++) for (const hidden of [true, false]) clean(crawlMessage(tv(l), { ...crawlView(id, 1, k, stop, 'schlange'), hidden }).text);
    // Verdeckt verrät die Meldung nicht, welche Seiten fehlen
    const asks = new Set([0, 5].map((stop) => crawlMessage(de, { ...crawlView('tiere', 1, 8, stop, 'schlange'), hidden: true }).text));
    expect(asks.size).toBe(1);
  });
});

describe('suchmaschine: Index', () => {
  it('zerlegt Text in Wörter ohne Satzzeichen und Großbuchstaben', () => {
    expect(wordsOf('Hund, Hund: Fotos VOM Hund.')).toEqual(['hund', 'hund', 'fotos', 'vom', 'hund']);
    expect(wordsOf('  – !? ')).toEqual([]);
    expect(wordsOf('Öl über Füße')).toEqual(['öl', 'über', 'füße']);
  });
  it('nennt zu jedem Wort genau die Seiten, auf denen es steht', () => {
    for (const l of LANGS)
      for (const id of NET_IDS) {
        const index = buildIndex(id, ALL, l, true);
        for (const e of index) expect(e.pages, e.word).toEqual(ALL.filter((n) => pageWords(id, n, l).includes(e.word)));
        expect(index.length).toBeLessThanOrEqual(99);
        expect(buildIndex(id, ALL, l, false)).toEqual(index.filter((e) => !isStop(e.word, l)));
      }
  });
  it('hat die Werte aus dem Steckbrief', () => {
    const pages = (w: string) => buildIndex('tiere', indexed('tiere'), 'de', false).find((e) => e.word === w)?.pages;
    expect(pages('hund')).toEqual([1, 2, 3, 5, 7]);
    expect(pages('igel')).toEqual([1, 4, 5, 6]);
    expect(pages('und')).toBeUndefined();
  });
  it('bleibt mit dem Regler „Wort“ vollständig erreichbar', () => {
    let most = 0;
    for (const l of LANGS)
      for (const id of NET_IDS)
        for (const stop of [true, false])
          for (let k = 0; k <= 7; k++) {
            const s = indexView(id, k, 1, stop, l);
            most = Math.max(most, s.entries.length);
            expect(s.pages).toHaveLength(Math.min(k, s.all));
            for (const sel of [0, 1, 99]) for (const hidden of [true, false]) clean(indexMessage(tv(l), { ...indexView(id, k, sel, stop, l), hidden }).text);
          }
    expect(most).toBe(MAX_WORDS);
  });
});

describe('suchmaschine: Suche', () => {
  const hits = (q: string, join: 'und' | 'oder' = 'und', id: 'tiere' | 'rad' = 'tiere') => search(id, q, join, 'de').hits;
  it('verbindet Listen mit UND und ODER', () => {
    expect(hits('Hund Igel')).toEqual([1, 5]);
    expect(hits('Hund Igel', 'oder')).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(hits('hund katze')).toEqual([1, 3, 5, 7]);
    for (const [a, b] of [
      ['hund', 'katze'],
      ['igel', 'garten'],
      ['futter', 'winter'],
    ] as const) {
      const both = hits(`${a} ${b}`);
      expect(both).toEqual(hits(a).filter((n) => hits(b).includes(n)));
      expect(hits(`${a} ${b}`, 'oder').length).toBe(hits(a).length + hits(b).length - both.length);
    }
  });
  it('übergeht Füllwörter und doppelte Wörter und kennt nur gleiche Schreibung', () => {
    expect(hits('der Igel schläft')).toEqual([4]);
    expect(hits('Hund hund HUND')).toEqual(hits('hund'));
    expect(hits('hunde')).toEqual([]);
    expect(hits('hunde katze', 'oder')).toEqual(hits('katze'));
    expect(hits('und der')).toEqual([]);
    expect(search('tiere', 'a b c d e', 'und', 'de').words).toHaveLength(3);
  });
  it('findet Seite 8 nie, weil kein Crawler sie kennt', () => {
    for (const id of NET_IDS) for (const e of buildIndex(id, [8], 'de', false)) expect(hits(e.word, 'oder', id)).not.toContain(8);
    expect(hits('fotos')).toEqual([]);
  });
  it('beschreibt jede Anfrage und verrät verdeckt nichts', () => {
    const asks = new Set<string>();
    for (const l of LANGS)
      for (const q of ['', '  ', 'und', 'hund', 'dog', 'xyz', 'hund xyz', 'hund futter igel', '{k}'.replace(/[{}]/g, '')])
        for (const join of ['und', 'oder']) {
          const s = searchView('tiere', q, join, 3, l);
          clean(searchMessage(tv(l), { ...s, hidden: false }).text);
          if (l === 'de' && s.words.some((w) => !w.stop)) asks.add(searchMessage(de, { ...s, hidden: true }).text);
        }
    expect(asks.size).toBe(1);
    expect(searchMessage(de, { ...searchView('tiere', 'winter futter', 'und', 1, 'de'), hidden: false }).text).toBe(STRINGS.de.sNoHit);
  });
});

describe('suchmaschine: Rangfolge', () => {
  const order = (w: Partial<Weights>, spam = false) => rank('tiere', 'hund', only(w), 'de', spam).map((e) => e.page);
  it('hat die Werte aus dem Steckbrief', () => {
    expect(rank('tiere', 'hund', only({ words: 1 }), 'de', false)[0]).toMatchObject({ page: 2, score: 2 });
    expect(rank('tiere', 'hund', only({ words: 1 }), 'de', true)[0]).toMatchObject({ page: 8, score: 4 });
    expect(order({ words: 1, title: 1, links: 2 }, true)[0]).toBe(1);
    expect(order({ title: 1 })[0]).toBe(2);
  });
  it('gibt für das Alter 3, 2, 1 oder 0 Punkte', () => {
    expect([0, 7, 8, 60, 61, 180, 181, 700].map(freshPoints)).toEqual([3, 3, 2, 2, 1, 1, 0, 0]);
  });
  it('zählt die Teile zusammen und sortiert nach Punkten, dann nach Seitennummer', () => {
    for (const l of LANGS)
      for (const id of NET_IDS)
        for (const spam of [true, false])
          for (const w of [only({ words: 1 }), only({ links: 3, fresh: 1 }), { words: 3, title: 2, links: 1, fresh: 2 }]) {
            const list = rank(id, NETS[id].query[l], w, l, spam);
            for (const e of list) {
              expect(e.score).toBe(e.raw.words * w.words + 3 * e.raw.title * w.title + e.raw.links * w.links + e.raw.fresh * w.fresh);
              expect(e.parts.words + e.parts.title + e.parts.links + e.parts.fresh).toBe(e.score);
            }
            for (let i = 1; i < list.length; i++) {
              const [a, b] = [list[i - 1]!, list[i]!];
              expect(a.score > b.score || (a.score === b.score && a.page < b.page)).toBe(true);
            }
            expect(list.some((e) => e.page === 8)).toBe(spam);
          }
  });
  it('lässt mit allen Gewichten auf 0 die Seitennummer entscheiden', () => {
    expect(order({})).toEqual([1, 2, 3, 5, 7]);
  });
  it('beschreibt jede Liste und verrät verdeckt nichts', () => {
    const asks = new Set<string>();
    for (const l of LANGS)
      for (const id of NET_IDS)
        for (const q of ['', 'xyz', 'und'])
          for (let n = 0; n < 32; n++) {
            const w = { words: n & 1, title: (n >> 1) & 1, links: ((n >> 2) & 1) * 2, fresh: (n >> 3) & 1 };
            const s = rankView(id, q, w, n >= 16, true, l);
            clean(rankMessage(tv(l), { ...s, hidden: false }).text);
            if (!q && l === 'de' && id === 'tiere') asks.add(rankMessage(de, { ...s, hidden: true }).text);
          }
    expect(asks.size).toBe(1);
    expect(rankView('tiere', '', { words: 99, title: -1, links: NaN, fresh: 1.4 }, false, false, 'de').weights).toEqual({ words: 3, title: 0, links: 0, fresh: 1 });
  });
});

describe('suchmaschine: Gewicht der Links', () => {
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  it('verteilt das ganze Gewicht, ohne etwas zu verlieren', () => {
    for (const id of NET_IDS)
      for (const jump of [true, false])
        for (let k = 0; k <= MAX_ROUNDS; k++) {
          const s = linkShares(linkLists(id), k, jump);
          expect(sum(s)).toBeCloseTo(1, 10);
          for (const x of s) expect(x).toBeGreaterThanOrEqual(0);
          if (k === 0) expect(new Set(s)).toEqual(new Set([1 / PAGE_COUNT]));
        }
  });
  it('gibt einer Seite ohne Links nur den Anteil der Zufallssprünge', () => {
    expect(linkShares(linkLists('tiere'), 5, true)[7]).toBeCloseTo(JUMP / PAGE_COUNT, 12);
    expect(linkShares(linkLists('tiere'), 1, false)[7]).toBe(0);
  });
  it('rechnet die erste Runde wie von Hand', () => {
    // Seite 5 bekommt von 2, 3, 6 und 7 je die Hälfte von 12,5 %
    expect(linkShares(linkLists('tiere'), 1, false)[4]).toBeCloseTo(0.25, 12);
    expect(linkShares(linkLists('tiere'), 1, true)[4]).toBeCloseTo(0.85 * 0.25 + 0.15 / 8, 12);
  });
  it('nennt als Zufluss genau das Gewicht der nächsten Runde', () => {
    for (const id of NET_IDS)
      for (const jump of [true, false])
        for (const sel of ALL) {
          const s = shareView(id, 3, jump, 1, 8, sel);
          const next = linkShares(s.lists, 4, jump)[sel - 1]!;
          expect(sum(s.inflow.map((x) => x.part)) + (jump ? JUMP / PAGE_COUNT : 0)).toBeCloseTo(next, 12);
        }
  });
  it('stärkt eine Seite durch einen Link von der Startseite', () => {
    const at8 = (from: number) => shareView('tiere', 20, true, from, 8, 8).shares[7]!;
    expect(at8(1)).toBeGreaterThan(at8(7));
    expect(at8(7)).toBeGreaterThan(at8(0));
    expect(shareView('tiere', 20, true, 1, 8, 8).extra).toEqual([1, 8]);
    // Vorhandene Links, Links auf sich selbst und Unsinn ändern nichts
    for (const [a, b] of [
      [1, 2],
      [3, 3],
      [0, 8],
      [9, 1],
    ] as const)
      expect(shareView('tiere', 2, true, a, b, 1).extra).toBeNull();
  });
  it('beschreibt jede Runde und verrät verdeckt nichts', () => {
    for (const l of LANGS) for (const id of NET_IDS) for (const k of [0, 1, 20]) for (const hidden of [true, false]) clean(shareMessage(tv(l), { ...shareView(id, k, true, 0, 1, 1), hidden }).text);
    expect(shareMessage(de, { ...shareView('tiere', 1, true, 0, 1, 1), hidden: true })).toEqual(shareMessage(de, { ...shareView('rad', 20, false, 0, 1, 1), hidden: true }));
  });
});

describe('suchmaschine: Aufgaben', () => {
  const tasks = Array.from({ length: 180 }, (_, i) => makeTask(i + 1));
  const of = (kind: number) => tasks.filter((t) => t.kind === kind);
  const lines = (t: Task, l: Lang = 'de') => t.figure!.map((s) => (typeof s === 'string' ? s : s[l]));
  const num = (s: string) => Number(s.match(/(\d+)\D*$/)![1]);
  /** Index aus der Angabe wieder einlesen. */
  const read = (t: Task, l: Lang) => new Map(lines(t, l).map((s) => [s.split(':')[0]!.trim(), s.split(':')[1]!.split(',').map(Number)]));
  it('haben genau eine richtige Antwort und vollständige Texte', () => {
    for (const t of tasks) {
      expect(t.kind).toBe(((t.n - 1) % TASK_COUNT) + 1);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      const n = t.options?.length ?? 99;
      const right = Array.from({ length: n + 1 }, (_, i) => i).filter((i) => checkTask(t, String(i)) === 'ok');
      expect(right).toEqual([t.options ? t.answer + 1 : t.answer]);
      for (const bad of ['', 'x', '-1', '1,5']) expect(checkTask(t, bad)).toBe('invalid');
      for (const l of LANGS) {
        for (const s of [t.question[l], t.solution[l]]) clean(s);
        if (t.options) expect(new Set(t.options.map((o) => o[l])).size, `${t.n}`).toBe(t.options.length);
      }
    }
  });
  it('folgen den Links richtig', () => {
    for (const t of of(2)) {
      const links = readWeb(lines(t));
      // Unabhängig gezählt: so lange ergänzen, bis nichts Neues dazukommt
      let known = new Set(['A']);
      for (let i = 0; i < 9; i++) known = new Set([...known, ...[...known].flatMap((p) => links[p]!)]);
      expect(t.answer).toBe(known.size);
    }
    for (const t of of(6)) expect(t.options![t.answer]!.de).toBe(visit(lines(t))[num(t.question.de) - 1]);
    for (const t of of(7)) {
      const goal = t.question.de.match(/Seite (\w)\?/)![1]!;
      expect(lines(t).filter((s) => s.split('→')[1]!.includes(goal))).toHaveLength(t.answer);
    }
  });
  it('lesen den Index in beiden Sprachen gleich', () => {
    for (const l of LANGS) {
      for (const t of of(3)) expect(read(t, l).get(t.question[l].match(/[„“](\w+)[“”]/)![1]!)).toHaveLength(t.answer);
      for (const t of of(4)) {
        const [a, b] = t.question[l].match(/[„“](\w+ \w+)[“”]/)![1]!.split(' ');
        expect(
          read(t, l)
            .get(a!)!
            .filter((n) => read(t, l).get(b!)!.includes(n)),
        ).toHaveLength(t.answer);
      }
      for (const t of of(8)) {
        const [, a, b] = t.question[l].match(/(\w+) (?:ODER|OR) (\w+)/)!;
        expect(new Set([...read(t, l).get(a!)!, ...read(t, l).get(b!)!]).size).toBe(t.answer);
      }
    }
  });
  it('rechnen Punkte und Anteile richtig', () => {
    expect(points(2, true, 3, [1, 5, 2])).toBe(13);
    for (const t of of(9)) {
      const f = lines(t);
      expect(t.answer).toBe(points(num(f[4]!), f[5]!.endsWith('ja'), num(f[6]!), [num(f[0]!), num(f[1]!), num(f[2]!)]));
    }
    for (const t of of(10)) {
      const w = Number(t.question.de.match(/Seite (\d+) Punkte/)![1]);
      const score = lines(t)
        .map((s) => s.match(/\d+/g)!.map(Number))
        .map(([a, b]) => a! + b! * w);
      expect(score.filter((x) => x >= score[t.answer]!)).toHaveLength(1);
    }
    for (const t of of(11)) {
      const [a, b, c] = t.question.de.match(/\d+/g)!.map(Number);
      expect(t.answer).toBe(a! / b! + (c ?? 0));
    }
  });
});

describe('suchmaschine: Texte und Beispiele', () => {
  it('haben gleiche Schlüssel in beiden Sprachen', () => {
    expect(Object.keys(STRINGS.de)).toEqual(Object.keys(STRINGS.en));
    expect(sim.id).toBe('suchmaschine');
  });
  it('zeigen in den Voreinstellungen, was sie versprechen', () => {
    const get = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, string | number | boolean>;
    const lost = (id: string) => crawlView('tiere', 1, Number(get(id).ck), Number(get(id).cb), 'schlange').lost;
    expect([lost('crawl-end'), lost('crawl-block')]).toEqual([[8], [7, 8]]);
    const first = (id: string) => {
      const p = get(id);
      return rankView('tiere', '', { words: Number(p.rw), title: Number(p.rt), links: Number(p.rl), fresh: Number(p.ra) }, Boolean(p.rs), Boolean(p.rd), 'de').list[0]!.page;
    };
    expect([first('rank-words'), first('rank-spam')]).toEqual([2, 8]);
    expect(first('rank-links')).not.toBe(8);
    expect(PRESETS.length).toBeGreaterThanOrEqual(6);
  });
});
