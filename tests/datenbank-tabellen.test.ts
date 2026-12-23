/** Datenbank-Tabellen: Bedingungen, Sortieren, Eindeutigkeit, doppelte Daten, Ansichten, Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import type { Lang } from '../src/simulations/informatik/datenbank-tabellen/common';
import { compareAsText, holds, isTxt, OPS, PEOPLE, PEOPLE_START, problemOf, readCols, readInput, show, sortRows, TABLE_IDS, TABLES, toggleCol, twins, type Table } from '../src/simulations/informatik/datenbank-tabellen/data';
import { PRESETS } from '../src/simulations/informatik/datenbank-tabellen/presets';
import { cardMessage, cardView, KINDS, marked, termOf } from '../src/simulations/informatik/datenbank-tabellen/scene-card';
import { changeSpot, doubleMessage, doubleView, infoOf, STORIES, STORY_IDS } from '../src/simulations/informatik/datenbank-tabellen/scene-double';
import { ADD_MAX, keyMessage, keyView } from '../src/simulations/informatik/datenbank-tabellen/scene-keys';
import { condition, JOINS, searchMessage, searchView, wholeText } from '../src/simulations/informatik/datenbank-tabellen/scene-search';
import { sortMessage, sortView } from '../src/simulations/informatik/datenbank-tabellen/scene-sort';
import { STRINGS } from '../src/simulations/informatik/datenbank-tabellen/strings';
import { checkTask, COMBOS, makeTask, TASK_COUNT, type Task } from '../src/simulations/informatik/datenbank-tabellen/tasks';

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
const clean = (s: string) => expect(s).not.toMatch(/undefined|NaN|[{}|]/);
const c = condition;
const none = c(1, 'eq', '');
/** Suche in der deutschen Büchertabelle. */
const books = (a: ReturnType<typeof c>, join = 'aus', b = none) => searchView('buecher', a, join, b, false, 1, 'de', de.fmt);
const names = (s: ReturnType<typeof searchView>) => s.table.rows.filter((_, i) => s.match[i]).map((r) => show(r[1]!, 'de', de.fmt));

describe('datenbank-tabellen: Tabellen', () => {
  it('haben passende Werte und eindeutige Nummern', () => {
    for (const t of [...Object.values(TABLES), PEOPLE] as Table[]) {
      for (const r of t.rows) {
        expect(r).toHaveLength(t.cols.length);
        r.forEach((x, i) => expect({ number: 'number', bool: 'boolean', text: 'object' }[t.cols[i]!.type]).toBe(typeof x));
      }
      expect(twins(t.rows, [0])).toEqual([]);
      expect(t.cols[0]!.type).toBe('number');
    }
    expect(show(1020, 'de', de.fmt)).toBe('1020');
    expect([show(0.1, 'de', de.fmt), show(0.1, 'en', tv('en').fmt)]).toEqual(['0,1', '0.1']);
    expect([show(true, 'de', de.fmt), show(false, 'en', de.fmt)]).toEqual(['ja', 'no']);
  });
});

describe('datenbank-tabellen: Karte und Tabelle', () => {
  it('markiert Feld, Zeile, Spalte oder alles', () => {
    const count = (kind: string) => {
      const s = cardView('buecher', 3, 4, kind);
      return s.table.rows.flatMap((r, i) => r.map((_, k) => marked(s, i, k))).filter(Boolean).length;
    };
    expect(KINDS.map(count)).toEqual([1, 5, 8, 40]);
    expect(cardView('x', 99, 0, 'x')).toMatchObject({ id: 'buecher', row: 7, col: 0, kind: 'wert' });
  });
  it('nennt das Fachwort erst nach dem Aufdecken', () => {
    for (const l of LANGS)
      for (const id of TABLE_IDS)
        for (const kind of KINDS)
          for (let col = 1; col <= 5; col++) {
            const s = cardView(id, 2, col, kind);
            clean(cardMessage(tv(l), { ...s, hidden: false }).text);
            const term = termOf(tv(l), s);
            expect(cardMessage(tv(l), { ...s, hidden: false }).text.toLowerCase()).toContain(term.toLowerCase());
            expect(cardMessage(tv(l), { ...s, hidden: true }).text).toBe(tv(l).tr('kAsk'));
          }
  });
});

describe('datenbank-tabellen: Suchen', () => {
  it('findet die Prüfwerte', () => {
    expect(names(books(c(3, 'eq', '2021')))).toEqual(['Das rote Boot', 'Mondlicht']);
    const year = c(3, 'gt', '2010');
    const here = c(5, 'eq', 'ja');
    expect(books(year).count).toBe(5);
    expect(names(books(year, 'und', here))).toEqual(['Nachtzug', 'Das rote Boot', 'Mondlicht', 'Inselwinter']);
    expect(names(books(year, 'oder', here))).toEqual(['Nachtzug', 'Das rote Boot', 'Sturmtage', 'Kuchen für alle', 'Mondlicht', 'Inselwinter']);
  });
  it('kennt alle Vergleiche', () => {
    expect(OPS.map((op) => books(c(4, op, '212')).count)).toEqual([2, 6, 4, 2, 2]);
    expect(names(books(c(2, 'eq', 'nachtzug')))).toEqual(['Nachtzug']);
    expect(names(books(c(2, 'eq', 'Ratselhaus')))).toEqual([]);
    // Bei Texten heißt kleiner: im Alphabet weiter vorn
    expect(names(books(c(2, 'lt', 'Inselwinter')))).toEqual(['Eisvogel', 'Das rote Boot']);
    expect(names(books(c(2, 'has', 'NACHT')))).toEqual(['Nachtzug']);
    expect(names(books(c(3, 'has', '20')))).toHaveLength(7);
    expect(names(books(c(5, 'ne', 'ja')))).toEqual(['Eisvogel', 'Kuchen für alle', 'Rätselhaus']);
    const kg = (s: string) => searchView('tiere', c(5, 'eq', s), 'aus', none, false, 1, 'de', de.fmt).count;
    expect([kg('0,1'), kg('0.1')]).toEqual([1, 1]);
  });
  it('UND ist nie mehr, ODER nie weniger als eine Bedingung allein', () => {
    for (const id of TABLE_IDS)
      for (let a = 1; a <= 5; a++)
        for (let b = 1; b <= 5; b++) {
          const t = TABLES[id];
          const [x, y] = [c(a, 'eq', show(t.rows[0]![a - 1]!, 'de', de.fmt)), c(b, 'eq', show(t.rows[3]![b - 1]!, 'de', de.fmt))];
          const n = (join: string, p: typeof x, q: typeof x) => searchView(id, p, join, q, false, 1, 'de', de.fmt).count;
          const [one, two] = [n('aus', x, y), n('aus', y, x)];
          expect(n('und', x, y)).toBeLessThanOrEqual(Math.min(one, two));
          expect(n('und', x, y) + n('oder', x, y)).toBe(one + two);
        }
  });
  it('meldet unlesbare Eingaben und findet dann nichts', () => {
    const t: Table = TABLES.buecher;
    expect(problemOf(t, c(3, 'gt', 'alt'))).toBe('number');
    expect(problemOf(t, c(5, 'eq', 'vielleicht'))).toBe('bool');
    expect(problemOf(t, c(2, 'eq', ' '))).toBe('empty');
    expect(problemOf(t, c(3, 'has', '20'))).toBeNull();
    expect([readInput('2,5', 'number'), readInput('yes', 'bool'), readInput('Nein', 'bool'), readInput('2 5', 'number')]).toEqual([2.5, true, false, null]);
    const s = books(c(3, 'gt', '2010'), 'und', c(5, 'eq', '?'));
    expect(s).toMatchObject({ count: 0, problem: { k: 2, why: 'bool' } });
    expect(searchMessage(de, { ...s, hidden: false }).tone).toBe('no');
    expect(holds(3, c(1, 'eq', 'x'), 'number', 'de', de.fmt)).toBe(false);
  });
  it('erklärt jeden Datensatz und verrät verdeckt nichts', () => {
    for (const l of LANGS)
      for (const id of TABLE_IDS)
        for (const join of JOINS)
          for (let row = 1; row <= 8; row++)
            for (const only of [true, false]) {
              const s = searchView(id, c(4, 'gt', '5'), join, c(1, 'lt', '5'), only, row, l, tv(l).fmt);
              clean(searchMessage(tv(l), { ...s, hidden: false }).text);
              if (join !== 'aus') clean(wholeText(tv(l), s));
              expect(searchMessage(tv(l), { ...s, hidden: true })).toEqual({ text: tv(l).tr('fAsk'), tone: 'info' });
            }
    const s = searchView('buecher', c(3, 'gt', '2010'), 'oder', c(5, 'eq', 'ja'), false, 4, 'en', tv('en').fmt);
    expect(wholeText(tv('en'), s)).toBe('Year > 2010 OR here = yes');
    expect(searchMessage(de, { ...books(c(3, 'gt', '2010'), 'und', c(5, 'eq', 'ja')), row: 3, hidden: false }).text).toContain('UND verlangt beide');
  });
});

describe('datenbank-tabellen: Sortieren', () => {
  const pages = (asText: boolean, dir = 'auf') => sortView('buecher', 4, dir, 0, asText, 1, 'de');
  const values = (s: ReturnType<typeof sortView>) => s.order.map((i) => s.table.rows[i]![s.col]);
  it('ordnet Zahlen nach Größe und Zahlen als Text nach Zeichen', () => {
    expect(values(pages(false))).toEqual([64, 96, 152, 188, 212, 212, 340, 1020]);
    expect(values(pages(true))).toEqual([1020, 152, 188, 212, 212, 340, 64, 96]);
    expect(pages(true).odd).toEqual([1020, 152]);
    expect(values(pages(false, 'ab'))).toEqual([1020, 340, 212, 212, 188, 152, 96, 64]);
    expect(pages(false).odd).toBeNull();
    expect(compareAsText('7', '7')).toBe(0);
  });
  it('lässt Gleiche stehen oder nimmt das zweite Attribut', () => {
    expect(sortView('tiere', 3, 'auf', 0, false, 1, 'de').order.slice(1, 4)).toEqual([0, 3, 6]);
    const s = sortView('tiere', 3, 'auf', 2, false, 1, 'de');
    expect(s.order.map((i) => (s.table.rows[i]![1] as { de: string }).de)).toEqual(['Krümel', 'Bella', 'Paula', 'Rex', 'Flocke', 'Luna', 'Momo', 'Tiger']);
    expect(sortView('tiere', 3, 'auf', 3, false, 1, 'de').second).toBeNull();
    expect(sortRows(TABLES.tiere, [], 'de')).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
  });
  it('behält alle Datensätze und hat immer eine Meldung', () => {
    for (const l of LANGS)
      for (const id of TABLE_IDS)
        for (let col = 1; col <= 5; col++)
          for (const dir of ['auf', 'ab'])
            for (const asText of [true, false])
              for (const second of [0, 2]) {
                const s = sortView(id, col, dir, second, asText, 1, l);
                expect([...s.order].sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
                if (s.asText) expect(s.table.cols[s.col]!.type).toBe('number');
                clean(sortMessage(tv(l), { ...s, hidden: false }).text);
                expect(sortMessage(tv(l), { ...s, hidden: true }).tone).toBe('info');
              }
    expect(sortMessage(de, { ...pages(true), hidden: false }).text).toBe('Als Text steht 1020 vor 152: Beim ersten Unterschied kommt 0 vor 5.');
  });
  it('sagt „gleich lang“ nur, wenn es stimmt', () => {
    for (const id of TABLE_IDS)
      for (let col = 1; col <= 5; col++) {
        const s = sortView(id, col, 'auf', 0, true, 1, 'de');
        if (s.asText && !s.odd) expect(new Set(values(s).map((x) => String(x).length)).size, `${id} ${col}`).toBe(1);
      }
  });
});

describe('datenbank-tabellen: Schlüssel', () => {
  it('unterscheidet Schlüssel, Zufall und Doppelte', () => {
    expect(keyView('1', 2).state).toBe('key');
    expect(keyView('13', 0).state).toBe('more');
    expect(keyView('', 0).state).toBe('none');
    expect(keyView('23', 0)).toMatchObject({ state: 'double', groups: [[0, 5]] });
    expect([0, 1].map((n) => keyView('234', n).state)).toEqual(['lucky', 'double']);
    expect([0, 1, 2].map((n) => keyView('45', n).state)).toEqual(['lucky', 'lucky', 'double']);
    expect(keyView('2345', 2).state).toBe('lucky');
    expect(keyView('23', 99).rows).toHaveLength(PEOPLE_START + ADD_MAX);
  });
  it('neue Personen machen nie wieder etwas eindeutig', () => {
    for (let m = 1; m < 32; m++) {
      const code = [1, 2, 3, 4, 5].filter((k) => m & (1 << (k - 1))).join('');
      const double = Array.from({ length: ADD_MAX + 1 }, (_, n) => keyView(code, n).state === 'double');
      double.forEach((d, n) => n && double[n - 1] && expect(d).toBe(true));
      if (code.includes('1')) expect(double).not.toContain(true);
      for (const l of LANGS)
        for (let n = 0; n <= ADD_MAX; n++) {
          clean(keyMessage(tv(l), { ...keyView(code, n), hidden: false }).text);
          expect(keyMessage(tv(l), { ...keyView(code, n), hidden: true }).tone).toBe('info');
        }
    }
    expect(keyMessage(de, { ...keyView('23', 0), hidden: false }).text).toContain('Nr 101 und Nr 106');
  });
  it('liest und schreibt die Spaltenwahl', () => {
    expect(readCols('5x229', 5)).toEqual([1, 4]);
    expect(toggleCol('23', 0, 5)).toBe('123');
    expect(toggleCol('123', 1, 5)).toBe('13');
  });
});

describe('datenbank-tabellen: Doppelte Daten', () => {
  it('eine Tabelle braucht drei Änderungen, zwei Tabellen eine', () => {
    for (const id of STORY_IDS) {
      const one = (code: string) => doubleView(id, 'eine', code, 1);
      expect([one('').need, doubleView(id, 'zwei', '', 1).need]).toEqual([3, 1]);
      expect(['', '1', '13', '135'].map((k) => one(k).state)).toEqual(['start', 'conflict', 'conflict', 'done']);
      expect([doubleView(id, 'zwei', '', 1).state, doubleView(id, 'zwei', '1', 1).state]).toEqual(['start', 'done']);
      // Zeilen, die nicht betroffen sind, lassen sich nicht ändern
      expect(one('24').changed).toEqual([]);
    }
  });
  it('antippen ändert, noch einmal antippen nimmt zurück', () => {
    const s = doubleView('ausleihe', 'eine', '1', 1);
    expect([changeSpot(s, 4), changeSpot(s, 0), changeSpot(s, 1)]).toEqual(['15', '', null]);
    expect([changeSpot(doubleView('ag', 'zwei', '', 1), 0), changeSpot(doubleView('ag', 'zwei', '1', 1), 0)]).toEqual(['1', '']);
    expect(infoOf(s, 0).de).toBe('Waldweg 1');
    expect(infoOf(s, 2).de).toBe('Am Bach 3');
    const two = doubleView('ausleihe', 'zwei', '1', 1);
    expect([0, 1, 2, 3, 4].map((i) => infoOf(two, i).de)).toEqual(['Waldweg 1', 'Ringweg 8', 'Waldweg 1', 'Parkweg 5', 'Waldweg 1']);
  });
  it('hat Meldungen für jeden Stand', () => {
    for (const l of LANGS)
      for (const id of STORY_IDS)
        for (const how of ['eine', 'zwei'])
          for (const code of ['', '1', '135']) {
            const s = doubleView(id, how, code, 2);
            clean(doubleMessage(tv(l), { ...s, hidden: false }).text);
            expect(doubleMessage(tv(l), { ...s, hidden: true }).text).not.toMatch(/\d/);
          }
    expect(Object.keys(STORIES)).toEqual(['ausleihe', 'ag']);
  });
});

describe('datenbank-tabellen: Üben', () => {
  const tasks = Array.from({ length: 144 }, (_, i) => makeTask(i + 1));
  const of = (kind: number) => tasks.filter((t) => t.kind === kind);
  const lines = (t: Task, l: Lang = 'de') => t.figure!.slice(1).map((x) => (typeof x === 'string' ? x : x[l]).split(/ {2,}/));
  const chosen = (t: Task, l: Lang = 'de') => t.options![t.answer]![l];
  it('hat 12 Arten auf zwei Niveaus mit genau einer richtigen Antwort', () => {
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of tasks) {
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(checkTask(t, t.options ? String(t.answer + 1) : String(t.answer))).toBe('ok');
      expect([checkTask(t, ''), checkTask(t, 'x')]).toEqual(['invalid', 'invalid']);
      for (const l of LANGS) {
        for (const s of [t.question[l], t.solution[l]]) clean(s);
        if (t.options) expect(new Set(t.options.map((o) => o[l])).size, `${t.n}`).toBe(4);
      }
    }
  });
  it('zählt Treffer richtig, auch mit UND und ODER', () => {
    for (const l of LANGS) {
      for (const t of of(2)) {
        const [, op, x] = t.question[l].match(/([<>]) (\d+)/)!;
        expect(lines(t, l).filter((r) => (op === '>' ? Number(r[1]) > Number(x) : Number(r[1]) < Number(x)))).toHaveLength(t.answer);
      }
      for (const t of of(7)) {
        const x = Number(t.question[l].match(/> (\d+)/)![1]);
        const and = /UND|AND/.test(t.question[l]);
        const hit = lines(t, l).filter((r) => (and ? Number(r[1]) > x && /ja|yes/.test(r[2]!) : Number(r[1]) > x || /ja|yes/.test(r[2]!)));
        expect(hit, t.question[l]).toHaveLength(t.answer);
      }
    }
  });
  it('sortiert richtig', () => {
    for (const t of of(3)) {
      const down = t.question.de.includes('absteigend');
      expect(chosen(t)).toBe(lines(t).sort((a, b) => (down ? -1 : 1) * (Number(a[1]) - Number(b[1])))[0]![0]);
    }
    for (const t of of(8)) {
      const list = (t.figure![0] as string).split('  ').sort(compareAsText);
      expect(chosen(t)).toBe(t.question.de.includes('ganz unten') ? list.at(-1) : list[0]);
    }
    for (const t of of(10)) {
      const row = Number(t.question.de.match(/Zeile (\d)/)![1]);
      const order = lines(t).sort((a, b) => compareAsText(a[1]!, b[1]!) || compareAsText(a[0]!, b[0]!));
      expect(chosen(t)).toBe(order[row - 1]![0]);
    }
  });
  it('hat bei den Schlüsseln genau eine eindeutige Auswahl', () => {
    for (const { rows, right, wrong } of COMBOS) {
      expect(twins(rows, right)).toEqual([]);
      for (const w of wrong) expect(twins(rows, w).length).toBeGreaterThan(0);
    }
    for (const t of of(9)) expect(new Set(lines(t).map((r) => r.join())).size).toBe(4);
  });
  it('folgt dem Fremdschlüssel', () => {
    for (const l of LANGS)
      for (const t of of(12)) {
        const n = t.question[l].match(/(\d)\?$/)![1]!;
        const rows = lines(t, l);
        const ref = rows.find((r) => r[0] === n)![1]!;
        expect(ref).not.toBe(n);
        expect(rows.find((r) => r[3] === ref)![4]).toBe(chosen(t, l));
      }
    for (const t of of(6)) expect(t.answer).toBe(t.question.de.includes('nur in der Tabelle') ? 1 : Number(t.question.de.match(/hat (\d+)/)![1]));
  });
  it('hat gleiche Schlüssel in beiden Sprachen und gültige Beispiele', () => {
    expect(Object.keys(STRINGS.de)).toEqual(Object.keys(STRINGS.en));
    expect(PRESETS.length).toBeGreaterThanOrEqual(6);
    for (const { values } of PRESETS) {
      const p = values as Record<string, string | number | boolean>;
      if (p.mode === 'suche') expect(searchView(String(p.fd), c(Number(p.fa), String(p.fo), String(p.fw)), String(p.fv), c(Number(p.fb ?? 1), String(p.fp), String(p.fx ?? '')), Boolean(p.fh), 1, 'de', de.fmt).count).toBeGreaterThan(0);
    }
    expect(isTxt(TABLES.buecher.rows[0][1])).toBe(true);
  });
});
