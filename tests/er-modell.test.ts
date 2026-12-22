import { describe, expect, it } from 'vitest';
import { formatNumber } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import def from '../src/simulations/informatik/er-modell';
import {
  CARDS,
  cardText,
  compare,
  fits,
  foreignKeys,
  homeOf,
  manyA,
  manyB,
  MODELS,
  modelOf,
  most,
  nextCard,
  PAIRS_FOR,
  readCards,
  rowsOf,
  schemaOf,
  signs,
  STEPS,
  tightest,
  type Card,
  type Link,
  type Table,
} from '../src/simulations/informatik/er-modell/erm';
import { PAIRS, pairOf, readLinks, toggleLink, writeLinks } from '../src/simulations/informatik/er-modell/pairs';
import { PRESETS } from '../src/simulations/informatik/er-modell/presets';
import { cardMessage, cardView, overfull, PAIR_TILE } from '../src/simulations/informatik/er-modell/scene-card';
import { planEr } from '../src/simulations/informatik/er-modell/scene-er';
import { news, tablesMessage, tablesView } from '../src/simulations/informatik/er-modell/scene-tables';
import { allRight, nextOpen, textMessage, textView } from '../src/simulations/informatik/er-modell/scene-text';
import { foundTargets, readRoles, readStory, ROLES, STORIES, writeRoles } from '../src/simulations/informatik/er-modell/story';
import { STRINGS } from '../src/simulations/informatik/er-modell/strings';
import { BASIC, checkTask, makeTask, randomLinks, TASK_COUNT, type Figure } from '../src/simulations/informatik/er-modell/tasks';
import { IMAGES, MODEL_TILE } from '../src/simulations/informatik/er-modell/tiles';
import { known, say } from '../src/simulations/informatik/er-modell/words';

const LANGS = ['de', 'en'] as const;
type Lang = (typeof LANGS)[number];
const view = (lang: Lang) => ({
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
const ALL_CARDS = CARDS.flatMap((a) => CARDS.map((b): [Card, Card] => [a, b]));
const named = (t: Table) => `${t.name}(${t.cols.map((c) => (c.pk ? '*' : '') + (c.ref ? '>' : '') + c.name).join(', ')})`;

/** Liest die Verbindungen der Beziehung `i` nur aus Tabellen und Zeilen zurück. */
function linksFromTables(tables: Table[], rows: string[][][], a: string, b: string, own: string): string[] {
  const at = (name: string) => tables.findIndex((t) => t.name === name);
  const col = (t: number, ref: string) => tables[t]!.cols.findIndex((c) => c.ref === ref);
  const out: string[] = [];
  const j = at(own);
  if (j >= 0) for (const r of rows[j]!) out.push(`${r[col(j, a)]}-${r[col(j, b)]}`);
  else if (col(at(b), a) >= 0) for (const r of rows[at(b)]!) out.push(`${r[col(at(b), a)]}-${r[0]}`);
  else for (const r of rows[at(a)]!) out.push(`${r[0]}-${r[col(at(a), b)]}`);
  return out.sort();
}

describe('Kardinalitäten', () => {
  it('setzt das n an das Ende mit den vielen Partnern', () => {
    expect(CARDS.map(cardText).map((s) => s.replaceAll('\u00a0', ' '))).toEqual(['1 : 1', '1 : n', 'n : 1', 'n : m']);
    expect(signs('1n')).toEqual(['1', 'n']);
    expect([manyB('1n'), manyA('1n'), manyB('n1'), manyA('n1')]).toEqual([true, false, false, true]);
  });
  it('wechselt beim Antippen durch alle vier', () => {
    let c: Card = '11';
    const seen = CARDS.map(() => (c = nextCard(c)));
    expect(new Set(seen).size).toBe(4);
    expect(c).toBe('11');
  });
  it('vergleicht mit den Daten wie eine direkte Zählung', () => {
    // alle Teilmengen eines 3×3-Rasters
    for (let mask = 0; mask < 512; mask++) {
      const links: Link[] = [];
      for (let i = 0; i < 9; i++) if (mask & (1 << i)) links.push([Math.floor(i / 3), i % 3]);
      const rowsMax = Math.max(...[0, 1, 2].map((a) => [0, 1, 2].filter((b) => mask & (1 << (a * 3 + b))).length));
      const colsMax = Math.max(...[0, 1, 2].map((b) => [0, 1, 2].filter((a) => mask & (1 << (a * 3 + b))).length));
      expect(most(links)).toEqual({ ofA: rowsMax, ofB: colsMax });
      expect(tightest(links)).toBe(`${colsMax > 1 ? 'n' : '1'}${rowsMax > 1 ? (colsMax > 1 ? 'm' : 'n') : '1'}`);
      for (const c of CARDS) expect(overfull(c, links) === null, `${c} ${mask}`).toBe(fits(c, links));
    }
  });
  it('nennt zu eng und zu weit richtig', () => {
    expect(compare('11', '1n')).toEqual({ narrow: true, wide: false });
    expect(compare('nm', '1n')).toEqual({ narrow: false, wide: true });
    expect(compare('n1', '1n')).toEqual({ narrow: true, wide: true });
    for (const c of CARDS) expect(compare(c, c)).toEqual({ narrow: false, wide: false });
  });
});

describe('Überführung in Tabellen', () => {
  it('ergibt das Schema aus dem Steckbrief', () => {
    const m = modelOf('schule');
    expect(schemaOf(m, readCards(m, '')).map(named)).toEqual(['Klasse(*klasse_id, name, raum)', 'Kind(*kind_id, name, alter, >klasse_id)', 'Kurs(*kurs_id, titel, tag)', 'Belegung(*>kind_id, *>kurs_id, note)']);
    const v = modelOf('verein');
    expect(schemaOf(v, readCards(v, '')).map(named)).toEqual(['Trainer(*trainer_id, name, seit)', 'Mannschaft(*team_id, name, liga, >trainer_id)', 'Mitglied(*mitglied_id, name, jahrgang, >team_id, nummer)']);
  });
  it('zählt Tabellen und Fremdschlüssel bei allen 16 Kombinationen', () => {
    for (const m of MODELS)
      for (const cards of ALL_CARDS) {
        const own = cards.filter((c) => c === 'nm').length;
        const t = schemaOf(m, cards);
        expect(t).toHaveLength(3 + own);
        expect(foreignKeys(t)).toBe(2 + own);
        expect(new Set(t.map((x) => x.name)).size).toBe(t.length);
        for (const x of t) expect(new Set(x.cols.map((c) => c.name)).size, x.name).toBe(x.cols.length);
      }
  });
  it('setzt den Fremdschlüssel nie auf die Seite, die mehrere Werte bräuchte', () => {
    for (const i of [0, 1])
      for (const c of CARDS) {
        const home = homeOf(i, c);
        if (home === i) expect(manyB(c)).toBe(false);
        if (home === i + 1) expect(manyA(c)).toBe(false);
        expect(home < 0).toBe(c === 'nm');
      }
  });
  it('hat in den Beispieldaten eindeutige Schlüssel, gültige Verweise und die richtigen Verbindungen', () => {
    for (const m of MODELS)
      for (const cards of ALL_CARDS) {
        const tables = schemaOf(m, cards);
        const rows = rowsOf(m, cards);
        tables.forEach((t, i) => {
          for (const r of rows[i]!) {
            expect(r).toHaveLength(t.cols.length);
            t.cols.forEach((c, k) => {
              expect(r[k], `${m.key} ${t.name}.${c.name}`).toBeTruthy();
              if (c.ref) expect(rows[tables.findIndex((x) => x.name === c.ref)]!.map((q) => q[0])).toContain(r[k]);
            });
          }
          const keys = rows[i]!.map((r) => r.filter((_, k) => t.cols[k]!.pk).join('/'));
          expect(new Set(keys).size).toBe(keys.length);
        });
        m.relations.forEach((rel, i) => {
          const got = linksFromTables(tables, rows, m.entities[i]!.name, m.entities[i + 1]!.name, rel.table);
          expect(got, `${m.key} ${rel.name} ${cards[i]}`).toEqual(PAIRS_FOR[cards[i]!].map(([a, b]) => `${a + 1}-${b + 1}`).sort());
        });
      }
  });
  it('zeigt Beispielpaare, für die genau diese Kardinalität die engste ist', () => {
    for (const c of CARDS) expect(tightest(PAIRS_FOR[c])).toBe(c);
  });
  it('baut das Schema Schritt für Schritt auf und meldet, was neu ist', () => {
    for (const m of MODELS)
      for (const cards of ALL_CARDS) {
        expect(schemaOf(m, cards, 0)).toEqual([]);
        for (let step = 1; step <= STEPS; step++) {
          const s = tablesView(m.key, cards.join(''), step, 'schema');
          const now = schemaOf(m, cards, step);
          const before = schemaOf(m, cards, step - 1);
          const n = news(s)!;
          const t = now.find((x) => x.name === n.table)!;
          const old = before.find((x) => x.name === n.table);
          if (old) expect(t.cols.slice(old.cols.length).map((c) => c.name)).toEqual(n.cols);
          else expect(n.cols).toEqual([]);
          expect(rowsOf(m, cards, step).map((r) => r[0]!.length)).toEqual(now.map((x) => x.cols.length));
        }
      }
    expect(news(tablesView('schule', '', 0, 'schema'))).toBeNull();
  });
  it('liest unsinnige Links ohne Fehler', () => {
    const m = modelOf('gibtsnicht');
    expect(m.key).toBe('schule');
    expect(readCards(m, 'xx1n')).toEqual(['1n', '1n']);
    expect(readCards(m, '11')).toEqual(['11', 'nm']);
    expect(tablesView('zoo', '', 99, 'daten').step).toBe(STEPS);
    expect(tablesView('zoo', '', -3, 'daten').step).toBe(0);
  });
  it('hat für jeden Schritt eine Meldung in beiden Sprachen', () => {
    for (const lang of LANGS)
      for (const m of MODELS)
        for (const cards of ALL_CARDS)
          for (let step = 0; step <= STEPS; step++) {
            const s = { ...tablesView(m.key, cards.join(''), step, 'schema'), hidden: false };
            const long = tablesMessage(view(lang), s).text;
            const short = tablesMessage(view(lang), s, true).text;
            expect(long.startsWith(short)).toBe(true);
            expect(short.length).toBeLessThan(150);
          }
    const end = tablesMessage(view('de'), { ...tablesView('schule', '', 5, 'schema'), hidden: false }).text;
    expect(end).toContain('4 Tabellen, 3 Fremdschlüssel');
    const veil = tablesMessage(view('de'), { ...tablesView('schule', '', 5, 'schema'), hidden: true }).text;
    expect(veil).not.toMatch(/Belegung|Fremd/);
  });
});

describe('Vom Text zum Modell', () => {
  it('hat in beiden Sprachen dieselben Ziele in jedem Text', () => {
    for (const m of MODELS) {
      const [de, en] = LANGS.map((l) => readStory(m.key, l).marks);
      const goals = (x: typeof de) => x!.map((k) => k.target).sort();
      expect(goals(en), m.key).toEqual(goals(de));
      expect(de!.length).toBe(11);
      for (const r of ROLES) expect(de!.some((k) => k.role === r)).toBe(true);
    }
    expect(Object.keys(STORIES)).toEqual(MODELS.map((m) => m.key));
  });
  it('hat in beiden Sprachen dieselbe Reihenfolge der Rollen, damit Links in beiden gelten', () => {
    for (const m of MODELS) {
      const [de, en] = LANGS.map((l) =>
        readStory(m.key, l)
          .marks.map((k) => k.role)
          .join(''),
      );
      expect(en, m.key).toBe(de);
    }
  });
  it('findet alle Entitätstypen, Beziehungen und je ein Attribut pro Typ', () => {
    for (const m of MODELS) {
      const got = readStory(m.key, 'de').marks.map((k) => k.target);
      expect(new Set(got.filter((t) => t !== 'w')).size).toBe(got.filter((t) => t !== 'w').length);
      expect(got).toEqual(expect.arrayContaining(['e0', 'e1', 'e2', 'r0', 'r1', 'x1.0']));
      for (const t of got.filter((x) => x[0] === 'a')) {
        const [i, n] = t.slice(1).split('.').map(Number) as [number, number];
        expect(m.entities[i]!.attrs[n], `${m.key} ${t}`).toBeTruthy();
      }
    }
  });
  it('markiert als Wert nur, was wirklich in einer Beispielzeile steht', () => {
    for (const lang of LANGS)
      for (const m of MODELS) {
        const cells = m.entities.flatMap((e) => e.data.flat()).map((c) => say(c, lang));
        for (const k of readStory(m.key, lang).marks.filter((x) => x.role === 'w')) expect(cells, `${m.key} ${k.word}`).toContain(k.word);
      }
  });
  it('setzt den Text aus den Stücken lückenlos zusammen', () => {
    for (const lang of LANGS)
      for (const m of MODELS)
        expect(
          readStory(m.key, lang)
            .pieces.map((p) => p.text)
            .join(''),
        ).toBe(STORIES[m.key]![lang].replace(/\[([^|\]]+)\|[^\]]+\]/g, '$1'));
  });
  it('springt zum nächsten offenen Wort und erkennt das Ende', () => {
    const s = textView('schule', '', 0, 'de');
    const right = s.marks.map((k) => k.role);
    expect(nextOpen(s, 0)).toBe(1);
    expect(nextOpen({ marks: s.marks, roles: right.map((r, i) => (i === 3 ? null : r)) }, 7)).toBe(3);
    expect(nextOpen({ marks: s.marks, roles: right }, 5)).toBe(5);
    expect(allRight({ marks: s.marks, roles: right })).toBe(true);
    expect(allRight(s)).toBe(false);
    const wrong = right.map((r) => (r === 'e' ? 'a' : 'e'));
    expect(foundTargets(s.marks, wrong as never).size).toBe(0);
    expect(foundTargets(s.marks, right).size).toBe(right.filter((r) => r !== 'w').length);
  });
  it('speichert Antworten kurz im Link', () => {
    expect(writeRoles(readRoles('ea-r', 6))).toBe('ea-r');
    expect(readRoles('zz9', 3)).toEqual([null, null, null]);
    expect(textView('zoo', '', 99, 'de').at).toBe(10);
    expect(textView('zoo', '', -4, 'de').at).toBe(0);
  });
  it('begründet jede Rolle und verrät bei falscher Wahl und verdeckt nichts', () => {
    for (const lang of LANGS)
      for (const m of MODELS) {
        const n = readStory(m.key, lang).marks.length;
        for (let i = 0; i < n; i++)
          for (const role of ROLES) {
            const s = { ...textView(m.key, `${'-'.repeat(i)}${role}`, i, lang), hidden: false };
            const right = s.marks[i]!.role === role;
            const msg = textMessage(view(lang), s);
            expect(msg.tone).toBe(right ? 'ok' : 'no');
            expect(textMessage(view(lang), { ...s, hidden: true }).tone).toBe('info');
          }
      }
  });
});

describe('Regel und Daten', () => {
  it('hat zu jeder Kardinalität ein Paar', () => {
    expect(new Set(PAIRS.map((p) => p.card)).size).toBe(4);
    for (const p of PAIRS) expect(PAIR_TILE).toHaveProperty(p.key);
  });
  it('beginnt mit Daten, die zur Regel passen', () => {
    for (const p of PAIRS) expect(fits(p.card, readLinks(p, '')), p.key).toBe(true);
  });
  it('widerlegt „aus den Daten abgelesen“: engste Kardinalität ist enger als die Regel', () => {
    const p = pairOf('klasse');
    expect(tightest(readLinks(p, ''))).toBe('11');
    expect(p.card).toBe('1n');
    const msg = cardMessage(view('de'), { ...cardView('klasse', '', '11', ''), hidden: false });
    expect(msg).toMatchObject({ tone: 'no' });
    expect(msg.text).toContain('zu eng');
  });
  it('liest und schreibt Verbindungen, auch keine und unsinnige', () => {
    for (const p of PAIRS) {
      const l = readLinks(p, '');
      expect(readLinks(p, writeLinks(l))).toEqual(l);
      expect(readLinks(p, '-')).toEqual([]);
      expect(readLinks(p, 'e9z1a1a1')).toEqual([[0, 0]]);
    }
    expect(writeLinks([])).toBe('-');
    expect(toggleLink(toggleLink([], 1, 2), 1, 2)).toEqual([]);
  });
  it('meldet Wahl und Datensatz richtig', () => {
    const say2 = (cl: string, cc: string, ci = '') => cardMessage(view('de'), { ...cardView('wohnung', cl, cc, ci), hidden: false });
    expect(say2('', '1n').tone).toBe('ok');
    expect(say2('a1a2b3b2', '1n').text).toContain('W2');
    expect(say2('', 'nm').text).toContain('zu weit');
    expect(say2('', 'n1').text).toContain('auf der anderen');
    expect(say2('', '', 'b1').text).toContain('W2');
    expect(cardView('wohnung', '', 'xx', 'b9')).toMatchObject({ chosen: null, held: '' });
    expect(cardMessage(view('de'), { ...cardView('wohnung', '', '1n', ''), hidden: true }).text).not.toContain('passt');
  });
});

describe('Zeichnung', () => {
  it('hält Rechtecke und Rauten im Feld und ohne Überlappung', () => {
    for (const [w, h, n] of [
      [336, 394, 3],
      [315, 268, 3],
      [315, 176, 2],
      [286, 130, 2],
    ] as const) {
      const p = planEr({ x: 8, y: 32, w, h }, n);
      const chain = p.entities.flatMap((e, i) => [e, ...(p.diamonds[i] ? [p.diamonds[i]!] : [])]);
      expect(chain).toHaveLength(2 * n - 1);
      expect(chain[0]!.y).toBeGreaterThanOrEqual(32);
      expect(chain.at(-1)!.y + chain.at(-1)!.h).toBeLessThanOrEqual(32 + h);
      chain.slice(1).forEach((q, i) => expect(q.y - (chain[i]!.y + chain[i]!.h)).toBeGreaterThan(5));
    }
  });
});

describe('Namen und Texte', () => {
  it('kennt zu jedem Namen eine Übersetzung', () => {
    const words = [
      ...MODELS.flatMap((m) => [...m.entities.flatMap((e) => [e.name, e.key, ...e.attrs, ...e.data.flat()]), ...m.relations.flatMap((r) => [r.name, r.table, ...r.attrs])]),
      ...PAIRS.flatMap((p) => [p.a, p.b, p.verb, ...p.left, ...p.right]),
      'kurse',
    ];
    const free = /^(\d+|[\dA-Z]\d*|\d[a-c]|[HWRP]-?\d+|Ada|Ben|Cem|Dana|Emil|Fee|Jan|Kim|Toni|Robin|Ida|Lea|Momo|Pia|Rudi|Sam|Uli|Mika|Kiel|Ulm|Bonn)$/;
    expect([...new Set(words.filter((w) => !free.test(w) && !known(w)))]).toEqual([]);
    expect(say('kind_id', 'en')).toBe('pupil_id');
    expect(say('kind_id', 'de')).toBe('kind_id');
  });
  it('hat alle Texte in beiden Sprachen mit denselben Platzhaltern', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    const holes = (s: string) => [...new Set([...s.matchAll(/\{(\w+)/g)].map((m) => m[1]))].sort();
    for (const k of Object.keys(STRINGS.de) as (keyof typeof STRINGS.de)[]) expect(holes(STRINGS.en[k]), k).toEqual(holes(STRINGS.de[k]));
  });
  it('benutzt nur vorhandene Kacheln', () => {
    for (const key of [...Object.values(MODEL_TILE), ...Object.values(PAIR_TILE)]) expect(IMAGES).toHaveProperty(key);
    for (const m of MODELS) expect(MODEL_TILE).toHaveProperty(m.key);
  });
});

describe('Üben', () => {
  const ALL = Array.from({ length: 360 }, (_, i) => makeTask(i + 1));
  const kind = (k: number) => ALL.filter((t) => t.kind === k);
  const fig = <K extends Figure['k']>(f: Figure | null, k: K) => {
    expect(f?.k).toBe(k);
    return f as Extract<Figure, { k: K }>;
  };
  it('hat zwölf Arten auf zwei Niveaus, reproduzierbar', () => {
    expect(TASK_COUNT).toBe(12);
    expect(new Set(ALL.map((t) => t.kind)).size).toBe(12);
    expect(ALL.filter((t) => t.level === 'basic')).toHaveLength((ALL.length / TASK_COUNT) * BASIC);
    expect(makeTask(77)).toEqual(makeTask(77));
  });
  it('hat bei Auswahl vier verschiedene Antworten und nimmt nur die richtige an', () => {
    for (const t of ALL) {
      if (!t.options) {
        expect(Number.isInteger(t.answer) && t.answer > 0, `Aufgabe ${t.n}`).toBe(true);
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
        continue;
      }
      expect(t.options).toHaveLength(4);
      for (const lang of LANGS) expect(new Set(t.options.map((o) => o[lang])).size, `Aufgabe ${t.n}`).toBe(4);
      expect(t.options.map((_, i) => checkTask(t, String(i + 1))).filter((v) => v === 'ok')).toHaveLength(1);
      expect(checkTask(t, '5')).toBe('invalid');
    }
    expect(checkTask(ALL[0]!, '')).toBe('invalid');
    expect(checkTask(ALL[0]!, 'abc')).toBe('invalid');
  });
  it('fragt nach der Rolle eines Wortes, das im gezeigten Satz steht', () => {
    for (const t of kind(3))
      for (const lang of LANGS) {
        const [, sentence, word] = (lang === 'de' ? /^„(.*)“ Was ist hier „(.*)“\?$/ : /^“(.*)” What is “(.*)” here\?$/).exec(t.question[lang])!;
        expect(sentence, `Aufgabe ${t.n}`).toContain(word);
        expect(sentence!.length).toBeLessThan(130);
        expect(sentence).toMatch(/^[\p{Lu}]|^notiert|^man|^the/u);
      }
  });
  it('zählt Tabellen und Fremdschlüssel wie das Schema', () => {
    for (const t of kind(4)) {
      const f = fig(t.figure, 'er');
      expect(t.answer).toBe(schemaOf(MODELS[f.model]!, [...f.cards]).length);
    }
    for (const t of kind(8)) {
      const f = fig(t.figure, 'er');
      expect(t.answer).toBe(foreignKeys(schemaOf(MODELS[f.model]!, [...f.cards])));
    }
  });
  it('nennt für den Fremdschlüssel die Tabelle, in der er im Schema steht', () => {
    for (const t of kind(5)) {
      const f = fig(t.figure, 'er');
      const m = MODELS[f.model]!;
      const names = [m.entities[f.from]!.name, m.entities[f.to]!.name];
      const table = schemaOf(m, [...f.cards]).find((x) => names.includes(x.name) && x.cols.some((c) => c.ref && names.includes(c.ref)))!;
      expect(t.options![t.answer]!.de).toBe(`in die Tabelle ${table.name}`);
    }
  });
  it('zählt in der Verbindungstabelle richtig', () => {
    for (const t of kind(10)) {
      const [who, link] = fig(t.figure, 'tables').list;
      const name = /„(.*)“/.exec(t.question.de)![1];
      const id = who!.rows!.find((r) => r[1] === name)![0];
      const c = link!.cols.findIndex((x) => x.name === who!.cols[0]!.name);
      expect(link!.rows!.filter((r) => r[c] === id).length, `Aufgabe ${t.n}`).toBe(t.answer);
      expect(new Set(link!.rows!.map((r) => r.join())).size).toBe(link!.rows!.length);
    }
    const all = Array.from({ length: 50 }, (_, i) => randomLinks(() => ((i * 37 + 11) % 97) / 97, 3, 3, 5));
    for (const l of all) expect(l.length).toBeGreaterThan(2);
  });
  it('fragt nach der engsten Kardinalität und nutzt alle vier Fälle', () => {
    const seen = new Set<string>();
    for (const t of kind(11)) {
      const c = cardText(tightest(fig(t.figure, 'links').links));
      expect(t.options![t.answer]!.de.endsWith(`= ${c}`), `Aufgabe ${t.n}`).toBe(true);
      seen.add(c);
    }
    expect(seen.size).toBe(4);
  });
  it('hat Fragen und Lösungen in beiden Sprachen ohne Lücken', () => {
    for (const t of ALL)
      for (const lang of LANGS)
        for (const s of [t.question[lang], t.solution[lang], ...(t.options?.map((o) => o[lang]) ?? [])]) {
          expect(s.length).toBeGreaterThan(0);
          expect(s).not.toMatch(/undefined|NaN|\{|\}/);
        }
  });
});

describe('Simulation', () => {
  it('hat gültige Beispiele und stabile Schlüssel', () => {
    const keys = new Set<string>(def.params.map((p) => p.key));
    for (const p of PRESETS)
      for (const [k, x] of Object.entries(p.values)) {
        expect(keys.has(k), `${p.id}: ${k}`).toBe(true);
        const param = def.params.find((q) => q.key === k)!;
        if (param.type === 'choice') expect(param.options.map((o) => o.value)).toContain(x);
        if (param.type === 'text') expect(String(x).length).toBeLessThanOrEqual(param.maxLength ?? 99);
      }
    expect(PRESETS.length).toBeGreaterThanOrEqual(6);
    expect(new Set(PRESETS.map((p) => p.values.mode)).size).toBe(4);
  });
  it('hat im Beispiel „halb fertig“ nur richtige Einordnungen', () => {
    const v = PRESETS.find((p) => p.id === 'zoo')!.values as unknown as { ta: string; ti: string };
    const s = textView('zoo', v.ta, Number(v.ti), 'de');
    expect(s.roles.slice(0, 5)).toEqual(s.marks.slice(0, 5).map((m) => m.role));
    expect(nextOpen(s, 4)).toBe(5);
  });
});
