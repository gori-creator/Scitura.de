/** Zwei erfundene kleine Webs mit je acht Seiten: Titel, Text, Links, Alter und Platz im Bild. */
import { txt, type Txt } from '../../../sim-core/info';
import type { Lang } from './common';

export const NET_IDS = ['tiere', 'rad'] as const;
export type NetId = (typeof NET_IDS)[number];
export const netId = (s: string): NetId => NET_IDS.find((n) => n === s) ?? 'tiere';

export interface Page {
  title: Txt;
  text: Txt;
  /** Seitennummern (ab 1), auf die diese Seite verlinkt. */
  links: readonly number[];
  /** Tage seit der letzten Änderung. */
  age: number;
  /** Platz im Bild des Webs, 0 bis 1. */
  at: readonly [number, number];
  /** Andere Lage auf schmalen Bildschirmen. */
  phone?: readonly [number, number];
}
export const PAGE_COUNT = 8;
export const NETS: Record<NetId, { name: Txt; query: Txt; pages: readonly Page[] }> = {
  tiere: {
    name: txt('Tiere', 'Animals'),
    query: txt('Hund', 'dog'),
    pages: [
      { title: txt('Tierwelt', 'Animal world'), text: txt('Alles über Hund, Katze und Igel.', 'All about dog, cat and hedgehog.'), links: [2, 3, 4], age: 2, at: [0.45, 0] },
      { title: txt('Mein Hund', 'My dog'), text: txt('Ein Hund braucht Auslauf. Ein Hund mag Futter.', 'A dog needs exercise. A dog likes food.'), links: [1, 5], age: 400, at: [0, 0.34] },
      { title: txt('Meine Katze', 'My cat'), text: txt('Die Katze schläft viel. Hund und Katze sind Haustiere.', 'The cat sleeps a lot. Dog and cat are pets.'), links: [1, 5], age: 30, at: [0.7, 0.42], phone: [0.76, 0.48] },
      { title: txt('Der Igel', 'The hedgehog'), text: txt('Der Igel schläft im Winter im Garten.', 'The hedgehog sleeps in the garden in winter.'), links: [1, 6], age: 500, at: [1, 0.24], phone: [1, 0.23] },
      { title: txt('Futter', 'Food'), text: txt('Futter für Hund, Katze und Igel.', 'Food for dog, cat and hedgehog.'), links: [1, 7], age: 3, at: [0.52, 0.8], phone: [0.45, 0.74] },
      { title: txt('Garten', 'Garden'), text: txt('Im Garten lebt der Igel.', 'The hedgehog lives in the garden.'), links: [4, 5], age: 90, at: [1, 0.72] },
      { title: txt('Tierarzt', 'Vet'), text: txt('Der Tierarzt hilft Hund und Katze.', 'The vet helps dog and cat.'), links: [1, 5], age: 10, at: [0.04, 1], phone: [0, 1] },
      { title: txt('Fotos', 'Photos'), text: txt('Hund, Hund, Hund: Fotos vom Hund.', 'Dog, dog, dog: photos of the dog.'), links: [1], age: 1, at: [1, 0] },
    ],
  },
  rad: {
    name: txt('Fahrrad', 'Bikes'),
    query: txt('Rad', 'bike'),
    pages: [
      { title: txt('Radclub', 'Bike club'), text: txt('Touren mit Rad und Helm.', 'Tours with bike and helmet.'), links: [2, 3], age: 5, at: [0.58, 0.36], phone: [0.48, 0.3] },
      { title: txt('Touren', 'Tours'), text: txt('Eine Tour mit Karte. Eine Tour bei gutem Wetter.', 'A tour with a map. A tour in good weather.'), links: [1, 6, 7], age: 20, at: [0.04, 0.42], phone: [0, 0.56] },
      { title: txt('Werkstatt', 'Workshop'), text: txt('Rad reparieren, Kette ölen, Licht prüfen.', 'Repair the bike, oil the chain, check the light.'), links: [1, 4], age: 300, at: [0.5, 1] },
      { title: txt('Helm', 'Helmet'), text: txt('Der Helm schützt. Rad und Helm gehören zusammen.', 'The helmet protects. Bike and helmet belong together.'), links: [1], age: 700, at: [1, 0.78] },
      { title: txt('Verleih', 'Rental'), text: txt('Rad und Helm leihen.', 'Borrow a bike and a helmet.'), links: [1], age: 4, at: [1, 0.36], phone: [1, 0.3] },
      { title: txt('Karte', 'Map'), text: txt('Karte mit allen Wegen.', 'Map with all routes.'), links: [2], age: 100, at: [0, 0.94] },
      { title: txt('Wetter', 'Weather'), text: txt('Wetter für die Tour heute.', 'Weather for the tour today.'), links: [2], age: 1, at: [0.08, 0] },
      { title: txt('Markt', 'Market'), text: txt('Rad kaufen, Rad verkaufen, Rad tauschen.', 'Buy a bike, sell a bike, swap a bike.'), links: [1, 5], age: 6, at: [0.82, 0] },
    ],
  },
};
export const pageOf = (net: NetId, n: number): Page => NETS[net].pages[n - 1]!;

/* ---------------- Links ---------------- */
/** Alle Links des Webs als Liste je Seite, auf Wunsch mit einem zusätzlichen Link. */
export function linkLists(net: NetId, extra: readonly [number, number] | null = null): number[][] {
  const out = NETS[net].pages.map((p) => [...p.links]);
  if (extra) {
    const [a, b] = extra;
    if (a >= 1 && a <= PAGE_COUNT && b >= 1 && b <= PAGE_COUNT && a !== b && !out[a - 1]!.includes(b)) out[a - 1]!.push(b);
  }
  return out;
}
/** Seiten, die auf Seite `n` verlinken. */
export const linkingTo = (lists: readonly (readonly number[])[], n: number): number[] => lists.flatMap((l, i) => (l.includes(n) ? [i + 1] : []));

/* ---------------- Crawler ---------------- */
export type Order = 'schlange' | 'stapel';
export interface CrawlStep {
  /** Seite, die in diesem Schritt an der Reihe war. */
  page: number;
  /** Gesperrt: Der Crawler liest die Seite nicht. */
  blocked: boolean;
  /** Neu entdeckte Seiten. */
  found: number[];
}
export interface Crawl {
  steps: CrawlStep[];
  /** Bekannte, noch nicht besuchte Seiten; die nächste steht vorn. */
  waiting: number[];
  read: number[];
  known: number[];
  /** Schritte bis zum Ende. */
  total: number;
  done: boolean;
}
export function crawl(net: NetId, start: number, steps: number, blocked = 0, order: Order = 'schlange'): Crawl {
  const run = (limit: number): Omit<Crawl, 'total' | 'done'> => {
    const waiting = [start];
    const known = [start];
    const read: number[] = [];
    const out: CrawlStep[] = [];
    while (waiting.length && out.length < limit) {
      const page = waiting.shift()!;
      const stop = page === blocked;
      const found = stop ? [] : pageOf(net, page).links.filter((n) => !known.includes(n));
      known.push(...found);
      if (order === 'stapel') waiting.unshift(...found);
      else waiting.push(...found);
      if (!stop) read.push(page);
      out.push({ page, blocked: stop, found });
    }
    return { steps: out, waiting, read, known };
  };
  const all = run(Infinity).steps.length;
  const now = run(Math.max(0, Math.round(steps) || 0));
  return { ...now, total: all, done: now.waiting.length === 0 };
}
/** Seiten im Index: alles, was der Crawler ab Seite 1 findet, in seiner Reihenfolge. */
export const indexed = (net: NetId): number[] => crawl(net, 1, 99).read;

/* ---------------- Wörter und Index ---------------- */
const STOP: Record<Lang, readonly string[]> = {
  de: ['alles', 'über', 'und', 'ein', 'eine', 'der', 'die', 'das', 'im', 'für', 'vom', 'sind', 'mein', 'meine', 'viel', 'mit', 'bei', 'allen'],
  en: ['all', 'about', 'and', 'a', 'the', 'an', 'in', 'for', 'of', 'are', 'my', 'lot', 'with'],
};
export const isStop = (word: string, lang: Lang): boolean => STOP[lang].includes(word);
/** Text in Wörter zerlegen: kleingeschrieben, ohne Satzzeichen. */
export const wordsOf = (s: string): string[] =>
  s
    .toLowerCase()
    .split(/[^a-z0-9äöüß]+/)
    .filter(Boolean);
export const pageWords = (net: NetId, n: number, lang: Lang): string[] => {
  const p = pageOf(net, n);
  return [...wordsOf(p.title[lang]), ...wordsOf(p.text[lang])];
};
export interface Entry {
  word: string;
  pages: number[];
}
/** Index aus den ersten `count` Seiten in der Reihenfolge des Crawlers, nach dem Alphabet sortiert. */
export function buildIndex(net: NetId, pages: readonly number[], lang: Lang, withStop: boolean): Entry[] {
  const map = new Map<string, Set<number>>();
  for (const n of pages)
    for (const w of pageWords(net, n, lang)) {
      if (!withStop && isStop(w, lang)) continue;
      if (!map.has(w)) map.set(w, new Set());
      map.get(w)!.add(n);
    }
  return [...map].map(([word, set]) => ({ word, pages: [...set].sort((a, b) => a - b) })).sort((a, b) => a.word.localeCompare(b.word, lang));
}

/* ---------------- Suche ---------------- */
export type Join = 'und' | 'oder';
export interface Search {
  words: { word: string; pages: number[]; stop: boolean }[];
  hits: number[];
}
/** Seiten zu einer Anfrage; Füllwörter werden übergangen. */
export function search(net: NetId, query: string, join: Join, lang: Lang, pages: readonly number[] = indexed(net)): Search {
  const index = buildIndex(net, pages, lang, false);
  const words = wordsOf(query)
    .filter((w, i, a) => a.indexOf(w) === i)
    .slice(0, 3)
    .map((word) => ({ word, stop: isStop(word, lang), pages: index.find((e) => e.word === word)?.pages ?? [] }));
  const used = words.filter((w) => !w.stop);
  const hits = !used.length ? [] : pages.filter((n) => (join === 'und' ? used.every((w) => w.pages.includes(n)) : used.some((w) => w.pages.includes(n))));
  return { words, hits: [...hits].sort((a, b) => a - b) };
}

/* ---------------- Rangfolge ---------------- */
export interface Weights {
  words: number;
  title: number;
  links: number;
  fresh: number;
}
export const FACTORS = ['words', 'title', 'links', 'fresh'] as const;
export type Factor = (typeof FACTORS)[number];
/** Punkte für das Alter: diese Woche 3, zwei Monate 2, halbes Jahr 1, sonst 0. */
export const freshPoints = (age: number): number => (age <= 7 ? 3 : age <= 60 ? 2 : age <= 180 ? 1 : 0);
export interface Ranked {
  page: number;
  /** Rohwerte ohne Gewicht. */
  raw: Record<Factor, number>;
  /** Punkte je Faktor mit Gewicht. */
  parts: Record<Factor, number>;
  score: number;
}
export function rank(net: NetId, query: string, w: Weights, lang: Lang, spam: boolean): Ranked[] {
  const pages = spam && !indexed(net).includes(PAGE_COUNT) ? [...indexed(net), PAGE_COUNT] : indexed(net);
  const { words, hits } = search(net, query, 'und', lang, pages);
  const used = words.filter((x) => !x.stop).map((x) => x.word);
  const lists = linkLists(net);
  return hits
    .map((n) => {
      const p = pageOf(net, n);
      const count = (s: string) => wordsOf(s).filter((x) => used.includes(x)).length;
      const raw: Record<Factor, number> = {
        words: count(p.text[lang]),
        title: count(p.title[lang]),
        links: linkingTo(lists, n).filter((k) => pages.includes(k)).length,
        fresh: freshPoints(p.age),
      };
      const parts: Record<Factor, number> = { words: raw.words * w.words, title: raw.title * w.title * 3, links: raw.links * w.links, fresh: raw.fresh * w.fresh };
      return { page: n, raw, parts, score: FACTORS.reduce((a, f) => a + parts[f], 0) };
    })
    .sort((a, b) => b.score - a.score || a.page - b.page);
}

/* ---------------- Gewicht der Links ---------------- */
/** Anteil, der ohne Link an eine zufällige Seite geht. */
export const JUMP = 0.15;
/** Verteilt das Gewicht `steps`-mal über die Links; alle Seiten zusammen haben 1. */
export function linkShares(lists: readonly (readonly number[])[], steps: number, jump: boolean): number[] {
  const n = lists.length;
  const j = jump ? JUMP : 0;
  let share = lists.map(() => 1 / n);
  for (let s = 0; s < steps; s++) {
    const next = lists.map(() => j / n);
    lists.forEach((out, i) => out.forEach((k) => (next[k - 1]! += ((1 - j) * share[i]!) / out.length)));
    share = next;
  }
  return share;
}
