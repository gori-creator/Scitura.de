/**
 * Schnellsuche: Treffer erscheinen schon beim Tippen (Lupe in der Kopfleiste auf jeder
 * Seite, Suchfeld im Einstieg der Startseite). Der Index (`/<lang>/search.json`) wird
 * erst beim ersten Fokus geladen. Ohne JavaScript schickt das Formular die Suche an den
 * Katalog (`?q=`), der dieselbe Suchregel nutzt (src/lib/search.ts).
 */
import { fuzzyBest, fuzzyScore, matchesGrade, matchesWords, normalizeSearch, parseQuery, textTokens } from './search';

interface Entry {
  t: string;
  m: string;
  h: string;
  f: string;
  k: string[] | string;
  s: string;
  g?: [number, number];
}

interface Indexed extends Entry {
  title: string;
  keys: string[];
  all: string;
  tokens: string[];
  titleTokens: string[];
  order: number;
}

/** Index der Sprache; null, wenn er nicht geladen werden konnte (z. B. offline). */
const cache = new Map<string, Promise<Indexed[] | null>>();

/** Index aus der Liste von `/<lang>/search.json` aufbauen. */
export function buildIndex(list: Entry[], lang: string): Indexed[] {
  return list.map((e, order) => {
    const title = normalizeSearch(e.t, lang);
    // Liste; ein älterer, noch zwischengespeicherter Index hatte einen String mit „ · “
    const rawKeys = Array.isArray(e.k) ? e.k : e.k ? e.k.split(' · ') : [];
    const keys = rawKeys.map((k) => normalizeSearch(k, lang));
    // gleicher Text wie im Katalog: Titel, Stichwörter, Rest (Beschreibung, Bereich, Fach, Klassen)
    const all = `${title} ${keys.join(' ')} ${normalizeSearch(e.s, lang)}`;
    return { ...e, title, keys, all, tokens: textTokens(all), titleTokens: textTokens(title), order };
  });
}

function loadIndex(url: string, lang: string): Promise<Indexed[] | null> {
  let p = cache.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<Entry[]>;
      })
      .then((list) => buildIndex(list, lang))
      .catch(() => {
        // beim nächsten Tippen neu versuchen
        cache.delete(url);
        return null;
      });
    cache.set(url, p);
  }
  return p;
}

/**
 * Rang eines Treffers (kleiner = weiter oben): Titel beginnt mit dem Suchwort < Wort im Titel
 * beginnt damit < im Titel < Stichwort genau gleich < Stichwort beginnt damit < Stichwort
 * enthält es < nur in Beschreibung/Bereich. Gleichstand: eindrucksvollere Simulation zuerst.
 */
function rank(e: Indexed, words: string[]): number {
  if (!words.length) return 6;
  const first = words[0]!;
  const query = words.join(' ');
  if (matchesWords(e.title, words)) {
    if (e.title.startsWith(first)) return 0;
    if (e.title.split(/[\s\-–·,]+/).some((w) => w.startsWith(first))) return 1;
    return 2;
  }
  if (e.keys.some((k) => k === query)) return 3;
  if (e.keys.some((k) => k.startsWith(first))) return 4;
  if (e.keys.some((k) => k.includes(first))) return 5;
  return 6;
}

export function search(
  index: Indexed[],
  query: string,
  lang: string,
  max = 8,
  subject = '',
): { hits: Indexed[]; total: number; fuzzy: boolean } {
  const { words, grade } = parseQuery(query, lang);
  if (!words.length && grade === null) return { hits: [], total: 0, fuzzy: false };
  const pool = index.filter((e) => (!subject || e.f === subject) && (!e.g || matchesGrade(grade, e.g[0], e.g[1])));
  let found = pool.filter((e) => matchesWords(e.all, words));
  // keine genauen Treffer: ähnliche Schreibweisen („Pendl“, „Parabell“)
  const fuzzy = !found.length && words.length > 0;
  if (fuzzy) {
    found = fuzzyBest(pool, (e) => e.all, (e) => e.tokens, words);
    // ähnlich im Titel zuerst
    const inTitle = (e: Indexed) => (fuzzyScore(e.title, e.titleTokens, words) < Infinity ? 0 : 1);
    found.sort((a, b) => inTitle(a) - inTitle(b) || a.order - b.order);
  } else found.sort((a, b) => rank(a, words) - rank(b, words) || a.order - b.order);
  return { hits: found.slice(0, max), total: found.length, fuzzy };
}

let uid = 0;

export interface SearchStrings {
  empty: string;
  all: string;
  count: string;
  countOne: string;
  fuzzy: string;
  failed: string;
}

/**
 * Verbindet ein Suchformular (`[data-site-search]`) mit seiner Trefferliste.
 * Erwartet im Formular: input[type=search], `[data-search-results]` (ul) und
 * `[data-search-status]` (Ansage für Bildschirmleser).
 */
export function attachSearch(form: HTMLFormElement): { focus(): void; clear(): void } {
  const input = form.querySelector<HTMLInputElement>('input[type="search"]')!;
  const list = form.querySelector<HTMLUListElement>('[data-search-results]')!;
  const status = form.querySelector<HTMLElement>('[data-search-status]');
  const lang = document.documentElement.lang || 'de';
  const url = form.dataset.index!;
  // auf den Fachseiten nur dieses Fach
  const subject = form.dataset.subject ?? '';
  const d = form.dataset;
  const S: SearchStrings = {
    empty: d.empty ?? '',
    all: d.all ?? '',
    count: d.count ?? '',
    countOne: d.countOne ?? d.count ?? '',
    fuzzy: d.fuzzy ?? '',
    failed: d.failed ?? '',
  };
  const id = `site-search-${++uid}`;
  list.id = `${id}-list`;
  list.setAttribute('role', 'listbox');
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', list.id);
  input.setAttribute('aria-expanded', 'false');

  // Bereich, der beim Aufklappen über seinen Rand hinaus zeigen darf (Einstieg der Startseite)
  const host = form.closest<HTMLElement>('[data-search-host]');
  const setOpen = (open: boolean) => {
    form.classList.toggle('has-results', open);
    host?.classList.toggle('search-open', open);
    input.setAttribute('aria-expanded', String(open && links.length > 0));
  };

  let active = -1;
  let links: HTMLAnchorElement[] = [];
  let seq = 0;

  const setActive = (i: number) => {
    links.forEach((a, k) => a.setAttribute('aria-selected', String(k === i)));
    active = i;
    if (i >= 0 && links[i]) {
      input.setAttribute('aria-activedescendant', links[i].id);
      links[i].scrollIntoView({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  };

  const catalogUrl = (q: string) => {
    const u = new URL(form.action, location.href);
    u.searchParams.set('q', q);
    if (subject) u.searchParams.set('subject', subject);
    return u.pathname + u.search;
  };

  const render = async () => {
    const q = input.value.trim();
    const my = ++seq;
    const index = q ? await loadIndex(url, lang) : [];
    if (my !== seq) return;
    list.replaceChildren();
    links = [];
    active = -1;
    input.removeAttribute('aria-activedescendant');
    if (!q) {
      setOpen(false);
      input.setAttribute('aria-expanded', 'false');
      if (status) status.textContent = '';
      return;
    }
    const { hits, total, fuzzy } = index ? search(index, q, lang, 8, subject) : { hits: [], total: 0, fuzzy: false };
    // Hinweis über der Liste: ähnliche Schreibweisen bzw. Index nicht ladbar
    const note = !index ? S.failed : fuzzy && hits.length ? S.fuzzy : '';
    if (note) {
      const li = document.createElement('li');
      li.setAttribute('role', 'presentation');
      li.className = 'site-search__note';
      li.textContent = note;
      list.append(li);
    }
    hits.forEach((e, k) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'presentation');
      const a = document.createElement('a');
      a.href = e.h;
      a.id = `${id}-${k}`;
      a.className = 'site-search__hit';
      a.setAttribute('role', 'option');
      a.setAttribute('aria-selected', 'false');
      const tt = document.createElement('span');
      tt.className = 'site-search__title';
      tt.textContent = e.t;
      const mm = document.createElement('span');
      mm.className = 'site-search__meta';
      mm.textContent = e.m;
      a.append(tt, mm);
      li.append(a);
      list.append(li);
      links.push(a);
    });
    const li = document.createElement('li');
    li.setAttribute('role', 'presentation');
    li.className = 'site-search__more';
    if (!hits.length && index) {
      const p = document.createElement('span');
      p.textContent = S.empty;
      li.append(p);
    }
    const all = document.createElement('a');
    all.href = catalogUrl(q);
    all.textContent = S.all;
    li.append(all);
    list.append(li);
    setOpen(true);
    if (status) {
      const count = (total === 1 ? S.countOne : S.count).replace('{n}', String(total));
      status.textContent = !index ? S.failed : hits.length ? (fuzzy ? `${S.fuzzy} ${count}` : count) : S.empty;
    }
  };

  input.addEventListener('focus', () => void loadIndex(url, lang), { once: true });
  input.addEventListener('input', () => void render());
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && links.length) {
      e.preventDefault();
      setActive((active + 1) % links.length);
    } else if (e.key === 'ArrowUp' && links.length) {
      e.preventDefault();
      setActive(active <= 0 ? links.length - 1 : active - 1);
    }
  });
  form.addEventListener('submit', (e) => {
    // Enter: markierten oder besten Treffer öffnen; ohne Treffer zum Katalog
    const target = links[active] ?? links[0];
    if (target) {
      e.preventDefault();
      location.href = target.href;
    }
  });
  // Klick außerhalb schließt die Liste (Suchfeld der Startseite)
  document.addEventListener('pointerdown', (e) => {
    if (!form.contains(e.target as Node)) setOpen(false);
  });
  input.addEventListener('focus', () => {
    if (input.value.trim() && list.children.length) setOpen(true);
  });

  return {
    focus: () => input.focus(),
    clear: () => {
      input.value = '';
      void render();
    },
  };
}
