/**
 * Schnellsuche: Treffer erscheinen schon beim Tippen (Lupe in der Kopfleiste auf jeder
 * Seite, Suchfeld im Einstieg der Startseite). Der Index (`/<lang>/search.json`) wird
 * erst beim ersten Fokus geladen. Ohne JavaScript schickt das Formular die Suche an den
 * Katalog (`?q=`), der dieselbe Suchregel nutzt (src/lib/search.ts).
 */
import { matchesWords, normalizeSearch, searchWords } from './search';

interface Entry {
  t: string;
  m: string;
  h: string;
  f: string;
  k: string;
  s: string;
}

interface Indexed extends Entry {
  title: string;
  keys: string[];
  all: string;
  order: number;
}

const cache = new Map<string, Promise<Indexed[]>>();

function loadIndex(url: string, lang: string): Promise<Indexed[]> {
  let p = cache.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => (r.ok ? (r.json() as Promise<Entry[]>) : []))
      .then((list) =>
        list.map((e, order) => {
          const title = normalizeSearch(e.t, lang);
          const keys = e.k ? e.k.split(' · ').map((k) => normalizeSearch(k, lang)) : [];
          return { ...e, title, keys, all: `${title} ${keys.join(' ')} ${normalizeSearch(`${e.m} ${e.s}`, lang)}`, order };
        }),
      )
      .catch(() => {
        cache.delete(url);
        return [];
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
  const first = words[0] ?? '';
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
): { hits: Indexed[]; total: number } {
  const words = searchWords(query, lang);
  if (!words.length) return { hits: [], total: 0 };
  const found = index.filter((e) => (!subject || e.f === subject) && matchesWords(e.all, words));
  found.sort((a, b) => rank(a, words) - rank(b, words) || a.order - b.order);
  return { hits: found.slice(0, max), total: found.length };
}

let uid = 0;

export interface SearchStrings {
  empty: string;
  all: string;
  count: string;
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
  const S: SearchStrings = { empty: form.dataset.empty ?? '', all: form.dataset.all ?? '', count: form.dataset.count ?? '' };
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
    const { hits, total } = search(index, q, lang, 8, subject);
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
    if (!hits.length) {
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
    input.setAttribute('aria-expanded', String(hits.length > 0));
    if (status) status.textContent = hits.length ? S.count.replace('{n}', String(total)) : S.empty;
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
