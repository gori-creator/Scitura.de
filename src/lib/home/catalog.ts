/**
 * Startseite: Simulationskatalog (HomeCatalog.astro).
 *
 * Grundansicht sind Themenreihen (je Bereich eine seitlich wischbare Reihe).
 * Die Fachknöpfe blenden die Reihen der anderen Fächer aus. Sobald gesucht oder
 * nach Klassenstufe gefiltert wird, erscheint stattdessen ein Raster mit den
 * Treffern; gefiltert wird über die data-Attribute der Karten wie im Katalog
 * (src/views/CatalogView.astro).
 *
 * Dazu: Pfeile zum Blättern in den Reihen, eine Themenleiste, die beim Scrollen
 * den aktuellen Bereich markiert, und eine sanfte Einblendung der Reihen
 * (nicht bei pausierter Bewegung).
 */
import { fuzzyBest, matchesGrade, matchesWords, normalizeSearch, parseQuery, textTokens } from '../search';

export function initCatalog(root: HTMLElement): () => void {
  const grid = root.querySelector<HTMLElement>('[data-catalog-grid]')!;
  // Karten der Reihen (jede Simulation steht in genau einer Reihe); das Trefferraster
  // bekommt beim ersten Suchen Kopien davon, statt sie doppelt im HTML auszuliefern.
  const rowCards = [...root.querySelectorAll<HTMLElement>('[data-row] [data-sim-card]')];
  let cards: HTMLElement[] = [];
  const gridCards = (): HTMLElement[] => {
    if (!cards.length) {
      cards = rowCards.map((card) => card.cloneNode(true) as HTMLElement);
      grid.append(...cards);
      texts = new Map(cards.map((card) => [card, normalizeSearch(card.dataset.search ?? '', lang)]));
    }
    return cards;
  };
  const rowsBox = root.querySelector<HTMLElement>('[data-catalog-rows]')!;
  const rows = [...root.querySelectorAll<HTMLElement>('[data-row]')];
  const topicsBar = root.querySelector<HTMLElement>('[data-catalog-topics]')!;
  const topicsTrack = topicsBar.querySelector<HTMLElement>('[data-topics-track]')!;
  const chips = [...topicsBar.querySelectorAll<HTMLAnchorElement>('[data-topic]')];
  const subjects = [...root.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const search = root.querySelector<HTMLInputElement>('[data-catalog-search]')!;
  const grade = root.querySelector<HTMLSelectElement>('[data-catalog-grade]')!;
  const count = root.querySelector<HTMLElement>('[data-catalog-count]')!;
  const empty = root.querySelector<HTMLElement>('[data-catalog-empty]')!;
  const emptyTitle = empty.querySelector<HTMLElement>('[data-empty-title]')!;
  const emptyText = empty.querySelector<HTMLElement>('[data-empty-text]')!;
  const clear = empty.querySelector<HTMLButtonElement>('[data-catalog-clear]')!;
  const total = rowCards.length;
  const lang = document.documentElement.lang || 'de';
  const cleanup: (() => void)[] = [];
  let subject = 'all';

  // Vereinheitlichter Suchtext je Karte (Regel in lib/search.ts, gleich wie im Katalog)
  let texts = new Map<HTMLElement, string>();

  /* ---------- Filter und Ansicht ---------- */
  function apply(): void {
    // „Klasse 8“ usw. im Suchtext wirkt wie die Klassenauswahl (Regel in lib/search.ts)
    const { words, grade: qGrade } = parseQuery(search.value, lang);
    const [from, to] = grade.value ? grade.value.split('-').map(Number) : [];
    const asGrid = words.length > 0 || from !== undefined || qGrade !== null;
    let shown = 0;
    if (asGrid) {
      const base = gridCards().filter((card) => {
        const d = card.dataset;
        const gf = Number(d.gradeFrom);
        const gt = Number(d.gradeTo);
        return (subject === 'all' || d.subject === subject) && (from === undefined || (gf <= (to ?? from) && from <= gt)) && matchesGrade(qGrade, gf, gt);
      });
      let hits = base.filter((card) => matchesWords(texts.get(card) ?? '', words));
      // keine genauen Treffer: ähnliche Schreibweisen
      if (!hits.length && words.length) hits = fuzzyBest(base, (card) => texts.get(card) ?? '', (card) => textTokens(texts.get(card) ?? ''), words);
      const set = new Set(hits);
      for (const card of cards) card.hidden = !set.has(card);
      shown = hits.length;
    } else {
      for (const row of rows) {
        const visible = subject === 'all' || row.dataset.subject === subject;
        row.hidden = !visible;
        if (visible) shown += row.querySelectorAll('[data-sim-card]').length;
      }
      for (const chip of chips) chip.hidden = !(subject === 'all' || chip.dataset.subject === subject);
    }
    grid.hidden = !asGrid || shown === 0;
    rowsBox.hidden = asGrid || shown === 0;
    topicsBar.hidden = asGrid || shown === 0;
    count.textContent = (count.dataset.template ?? '{n}').replace('{n}', String(shown)).replace('{total}', String(total));
    empty.hidden = shown > 0;
    const chemistry = subject === 'chemie';
    emptyTitle.textContent = (chemistry ? empty.dataset.chemTitle : empty.dataset.title) ?? '';
    emptyText.textContent = (chemistry ? empty.dataset.chemText : empty.dataset.text) ?? '';
    // Pfeile: der ResizeObserver unten meldet sich, sobald eine Reihe (wieder) Platz einnimmt
  }

  function choose(id: string): void {
    subject = id;
    for (const button of subjects) button.setAttribute('aria-pressed', String(button.dataset.filter === id));
    apply();
  }

  const onSubject = (event: Event) => choose((event.currentTarget as HTMLButtonElement).dataset.filter ?? 'all');
  const onClear = () => {
    search.value = '';
    grade.value = '';
    choose('all');
  };
  for (const button of subjects) button.addEventListener('click', onSubject);
  search.addEventListener('input', apply);
  grade.addEventListener('change', apply);
  clear.addEventListener('click', onClear);
  cleanup.push(() => {
    for (const button of subjects) button.removeEventListener('click', onSubject);
    search.removeEventListener('input', apply);
    grade.removeEventListener('change', apply);
    clear.removeEventListener('click', onClear);
  });

  /* ---------- Blättern in den Reihen ---------- */
  const calm = () => document.documentElement.classList.contains('motion-paused');

  function updateArrows(row: HTMLElement): void {
    const track = row.querySelector<HTMLElement>('[data-row-track]')!;
    const max = track.scrollWidth - track.clientWidth;
    row.querySelector<HTMLButtonElement>('[data-row-prev]')!.disabled = track.scrollLeft <= 2;
    row.querySelector<HTMLButtonElement>('[data-row-next]')!.disabled = track.scrollLeft >= max - 2;
    row.classList.toggle('is-scrollable', max > 2);
  }

  for (const row of rows) {
    const track = row.querySelector<HTMLElement>('[data-row-track]')!;
    const page = (dir: number) => () => track.scrollBy({ left: dir * track.clientWidth * 0.85, behavior: calm() ? 'auto' : 'smooth' });
    const prev = page(-1);
    const next = page(1);
    const onScroll = () => updateArrows(row);
    row.querySelector('[data-row-prev]')!.addEventListener('click', prev);
    row.querySelector('[data-row-next]')!.addEventListener('click', next);
    track.addEventListener('scroll', onScroll, { passive: true });
    cleanup.push(() => {
      row.querySelector('[data-row-prev]')!.removeEventListener('click', prev);
      row.querySelector('[data-row-next]')!.removeEventListener('click', next);
      track.removeEventListener('scroll', onScroll);
    });
  }
  // Pfeile nach dem Layout prüfen (beim Start, bei Größenänderung, beim Ein- und Ausblenden),
  // statt beim Start für jede Reihe sofort Breiten abzufragen (erzwingt Layout der ganzen Seite)
  const sized = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const row = (entry.target as HTMLElement).closest<HTMLElement>('[data-row]');
      if (row && !row.hidden) updateArrows(row);
    }
  });
  for (const row of rows) sized.observe(row.querySelector('[data-row-track]')!);
  cleanup.push(() => sized.disconnect());

  /* ---------- Themenleiste: aktuellen Bereich markieren ---------- */
  let active = '';
  function mark(id: string): void {
    if (id === active) return;
    active = id;
    for (const chip of chips) {
      const on = chip.dataset.topic === id;
      chip.classList.toggle('is-active', on);
      if (on) {
        chip.setAttribute('aria-current', 'true');
        // nur die Leiste seitlich verschieben, nie die Seite
        const left = chip.offsetLeft - (topicsTrack.clientWidth - chip.offsetWidth) / 2;
        topicsTrack.scrollTo({ left, behavior: calm() ? 'auto' : 'smooth' });
      } else chip.removeAttribute('aria-current');
    }
  }
  const spy = new IntersectionObserver(
    (entries) => {
      // Der oberste Bereich, der die Linie knapp unter der Leiste schneidet
      const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (hit) mark(hit.target.id);
    },
    { rootMargin: '-30% 0px -60% 0px' },
  );
  for (const row of rows) spy.observe(row);
  cleanup.push(() => spy.disconnect());

  /* ---------- Einblenden beim Scrollen ---------- */
  if (!calm() && 'IntersectionObserver' in window) {
    root.classList.add('reveal-rows');
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-in');
          reveal.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    for (const row of rows) reveal.observe(row);
    cleanup.push(() => reveal.disconnect());
  }

  apply();

  return () => {
    for (const fn of cleanup) fn();
  };
}
