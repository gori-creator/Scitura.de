import { describe, expect, it } from 'vitest';
import { readySimulations } from '../src/curriculum';
import { editDistance, matchesGrade, matchesWords, matchesWordsFuzzy, normalizeSearch, parseQuery, searchWords, textTokens } from '../src/lib/search';
import { simSearchParts, simSearchText } from '../src/lib/sim-search-text';
import { buildIndex, search } from '../src/lib/site-search';
import { GET } from '../src/pages/[lang]/search.json';

describe('Suche (Schnellsuche und Katalog, gleiche Regel)', () => {
  const find = (text: string, query: string) => matchesWords(normalizeSearch(text), searchWords(query));

  it('ignoriert Groß/klein, ß und Umlaut-Punkte', () => {
    expect(find('Gesetz der großen Zahlen', 'grosse zahlen')).toBe(true);
    expect(find('Gesetz der großen Zahlen', 'GROSSEN')).toBe(true);
    expect(find('Brüche rechnen', 'bruche')).toBe(true);
    expect(find('Brüche rechnen', 'brüche')).toBe(true);
  });

  it('ae/oe/ue gelten wie ä/ö/ü, π wie pi', () => {
    expect(find('Brüche rechnen', 'Brueche')).toBe(true);
    expect(find('Flächeninhalt', 'Flaeche')).toBe(true);
    expect(find('Größen und Einheiten', 'Groesse')).toBe(true);
    expect(find('Kräfte addieren', 'Kraefte')).toBe(true);
    expect(find('Die Zahl π', 'pi')).toBe(true);
    expect(find('Die Zahl pi', 'π')).toBe(true);
  });

  it('verlangt alle Wörter, egal in welcher Reihenfolge', () => {
    expect(find('Gesetz der großen Zahlen', 'zahlen gesetz')).toBe(true);
    expect(find('Gesetz der großen Zahlen', 'zahlen pendel')).toBe(false);
  });

  it('Satzzeichen trennen nur Wörter', () => {
    expect(searchWords('Pendel?')).toEqual(['pendel']);
    expect(searchWords('"Box-Plot"')).toEqual(['box', 'plot']);
    expect(searchWords('sin(x)')).toEqual(['sin', 'x']);
    expect(find('Satz des Pythagoras', 'Pythagoras-Satz')).toBe(true);
    expect(find('Mittelwert, Median und Boxplot', 'Box-Plot')).toBe(true);
  });

  it('einfache Endungen dürfen zu viel sein (Mehrzahl, Beugung)', () => {
    expect(find('Innenwinkelsumme im Dreieck', 'Dreiecke')).toBe(true);
    expect(find('Vektor addieren', 'Vektoren')).toBe(true);
    expect(find('Bedingte Wahrscheinlichkeit', 'Wahrscheinlichkeiten')).toBe(true);
    expect(find('Simple pendulum', 'pendulums')).toBe(true);
    expect(find('Lenses and image formation', 'lens')).toBe(true);
    // zu kurzer Stamm: „Masse“ findet nicht „Maßstab“
    expect(find('Maßstab: Karte und Wirklichkeit', 'Masse')).toBe(false);
  });

  it('leere Suche passt immer, Fehleingaben ohne Wörter auch', () => {
    expect(searchWords('   ')).toEqual([]);
    expect(searchWords('?!… ')).toEqual([]);
    expect(find('Fadenpendel', '')).toBe(true);
  });

  it('erkennt die Klassenstufe in vielen Schreibweisen', () => {
    for (const q of ['Klasse 8', 'klasse8', '8. Klasse', '8.Klasse', 'Kl. 8', 'Jahrgang 8', 'Jahrgangsstufe 8', 'Jgst. 8', 'Stufe 8', '8 Klasse']) {
      expect(parseQuery(q).grade, q).toBe(8);
      expect(parseQuery(q).words, q).toEqual([]);
    }
    expect(parseQuery('grade 10', 'en').grade).toBe(10);
    // „year“ meint die deutsche Klassenstufe (deutsche Schulen, die auf Englisch unterrichten)
    for (const q of ['year 8', 'Year8', '8th grade', 'yr 8', 'class 8']) expect(parseQuery(q, 'en').grade, q).toBe(8);
    // jede Klassenstufe 5 bis 13, in allen Schreibweisen
    for (let n = 5; n <= 13; n++) {
      const ord = n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th';
      for (const q of [`Year ${n}`, `year${n}`, `yr ${n}`, `${n}${ord} grade`, `grade ${n}`, `class ${n}`]) expect(parseQuery(q, 'en').grade, q).toBe(n);
      for (const q of [`Klasse ${n}`, `${n}. Klasse`, `Jahrgang ${n}`, `Jgst. ${n}`]) expect(parseQuery(q).grade, q).toBe(n);
    }
    expect(parseQuery('Pendel Klasse 10')).toEqual({ words: ['pendel'], grade: 10 });
    // keine Klassenstufe
    expect(parseQuery('Klasse').grade).toBeNull();
    expect(parseQuery('Klasse 99').grade).toBeNull();
    expect(parseQuery('3. Keplersches Gesetz').grade).toBeNull();
    expect(parseQuery('Treppenstufe 3').grade).toBeNull();
    expect(matchesGrade(8, 7, 10)).toBe(true);
    expect(matchesGrade(8, 9, 10)).toBe(false);
    expect(matchesGrade(null, 9, 10)).toBe(true);
  });

  it('ähnliche Schreibweisen (Tippfehler)', () => {
    const fuzzy = (text: string, q: string) => {
      const n = normalizeSearch(text);
      return matchesWordsFuzzy(n, textTokens(n), searchWords(q));
    };
    expect(editDistance('pendl', 'pendel', 2)).toBe(1);
    expect(editDistance('parbael', 'parabel', 2)).toBe(1);
    expect(fuzzy('Fadenpendel und Federpendel', 'Pendl')).toBe(true);
    expect(fuzzy('Quadratische Funktion: Parabel', 'Parabell')).toBe(true);
    expect(fuzzy('Wahrscheinlichkeit', 'Warscheinlichkeit')).toBe(true);
    expect(fuzzy('Fadenpendel', 'Linse')).toBe(false);
    // kurze Wörter müssen genau passen
    expect(fuzzy('Ohmsches Gesetz', 'Ohn')).toBe(false);
  });
});

describe('Schnellsuche und Katalog finden dasselbe', () => {
  it('Index und Katalogkarte nutzen denselben Suchtext', async () => {
    for (const lang of ['de', 'en'] as const) {
      const res = await (GET as (c: unknown) => Promise<Response> | Response)({ params: { lang } });
      const entries = (await res.json()) as { t: string; k: string[]; s: string; h: string; g: [number, number] }[];
      const sims = readySimulations();
      expect(entries.length).toBe(sims.length);
      for (const sim of sims) {
        const p = simSearchParts(sim, lang);
        const e = entries.find((x) => x.t === p.title)!;
        expect(e, sim.id).toBeTruthy();
        const indexText = normalizeSearch([e.t, ...e.k, e.s].join(' '), lang);
        expect(indexText).toBe(normalizeSearch(simSearchText(sim, lang), lang));
        expect(e.g).toEqual(p.grades);
      }
    }
  });

  it('typische Eingaben liefern sinnvolle Treffer', async () => {
    const res = await (GET as (c: unknown) => Promise<Response> | Response)({ params: { lang: 'de' } });
    const index = buildIndex(await res.json(), 'de');
    const titles = (q: string) => search(index, q, 'de', 50).hits.map((h) => h.t);
    expect(titles('Pendel?')).toEqual(titles('pendel'));
    expect(titles('pendel')[0]).toBe('Fadenpendel');
    expect(titles('Brueche')).toEqual(titles('Brüche'));
    expect(search(index, 'Pendl', 'de').fuzzy).toBe(true);
    expect(titles('Pendl')).toContain('Fadenpendel');
    expect(titles('pi')[0]).toMatch(/π/);
    // Klassenstufe filtert über den Bereich, nicht über die Ziffer im Text
    const k8 = search(index, 'Klasse 8', 'de', 500).hits;
    expect(k8.length).toBeGreaterThan(0);
    for (const h of k8) expect(h.g![0] <= 8 && 8 <= h.g![1], h.t).toBe(true);
    expect(search(index, 'Fadenpendel Klasse 7', 'de').total).toBe(0);
    // „Stochastik“ findet alle Simulationen aus „Daten und Zufall“
    const stoch = readySimulations().filter((s) => s.subject === 'mathematik' && s.area === 'stochastik');
    expect(stoch.length).toBeGreaterThan(5);
    const found = titles('Stochastik');
    for (const s of stoch) expect(found, s.id).toContain(s.title.de);
    // Unsinn ergibt keine Treffer und keinen Fehler
    for (const q of ['xyzxyz', '<script>', '.*', '%', '\\', 'a'.repeat(500)]) expect(search(index, q, 'de').total, q).toBe(0);
  });
});
