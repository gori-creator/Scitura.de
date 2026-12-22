/** Simulation „Datenbanken abfragen mit SQL“: Daten, Klick-Abfragen, Verbund, Gruppen, Bäume, Aufgaben, Texte. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { evalAlgebra, sameResult } from '../src/sim-core/info';
import { DATABASES, localizeSql, type Lang } from '../src/simulations/informatik/sql-abfragen/data';
import {
  ALGEBRA,
  algebraTree,
  cellsCode,
  CLICK_TABLES,
  clickRun,
  clickSql,
  clickTable,
  databaseOf,
  GROUPINGS,
  groupSql,
  JOINS,
  joinData,
  lineOfStage,
  mustRun,
  nodesOf,
  OPS,
  pairCount,
  parseCells,
  SAMPLES,
  shownColumns,
  toggleCell,
  toggleColumn,
  type ClickState,
  type OpCode,
} from '../src/simulations/informatik/sql-abfragen/model';
import { PRESETS } from '../src/simulations/informatik/sql-abfragen/presets';
import { algebraCompare, algebraMessage } from '../src/simulations/informatik/sql-abfragen/scene-algebra';
import { clickMessage } from '../src/simulations/informatik/sql-abfragen/scene-click';
import { groupCalc, groupMessage, groupRows } from '../src/simulations/informatik/sql-abfragen/scene-group';
import { joinMessage, joinSteps } from '../src/simulations/informatik/sql-abfragen/scene-join';
import { errorText, typeMessage, typeRun, typeSteps } from '../src/simulations/informatik/sql-abfragen/scene-type';
import { STRINGS } from '../src/simulations/informatik/sql-abfragen/strings';
import { checkTask, judgeSql, makeTask, TASK_COUNT, taskCases } from '../src/simulations/informatik/sql-abfragen/tasks';

const LANGS: Lang[] = ['de', 'en'];
const view = (lang: Lang) => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[key];
    if (s === undefined) throw new Error(`Text fehlt: ${key}`);
    return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
  },
});
const [de, en] = [view('de'), view('en')];
const click = (o: Partial<ClickState> = {}): ClickState => ({ table: 'buch', cells: '', ops: ['e', 'e'], hidden: '', link: 'und', sort: 0, desc: false, ...o });
const clean = (s: string) => {
  expect(s).not.toMatch(/\{\w+\}|undefined|NaN/);
  return s;
};

describe('Beispieldaten', () => {
  it('Primärschlüssel sind eindeutig, Fremdschlüssel zeigen auf vorhandene Zeilen', () => {
    for (const which of ['bib', 'zoo'] as const)
      for (const lang of LANGS)
        for (const t of DATABASES[which][lang])
          t.columns.forEach((c, i) => {
            const vals = t.rows.map((r) => r[i]!);
            for (const v of vals) if (v !== null) expect(typeof v).toBe(c.type === 'number' ? 'number' : 'string');
            if (c.key === 'primary') expect(new Set(vals).size).toBe(vals.length);
            else if (c.key) {
              const [table, col] = c.key.ref.split('.');
              const target = DATABASES[which][lang].find((x) => x.name === table)!;
              const k = target.columns.findIndex((x) => x.name === col);
              const ids = target.rows.map((r) => r[k]);
              for (const v of vals) if (v !== null) expect(ids).toContain(v);
            }
          });
  });
  it('Prüfwerte aus dem Steckbrief', () => {
    const n = (sql: string, db: 'bib' | 'zoo' = 'bib') => mustRun(sql, DATABASES[db].de).result.rows;
    expect(n("SELECT titel FROM buch WHERE art = 'Krimi'")).toHaveLength(3);
    expect(n("SELECT titel FROM buch WHERE art = 'Krimi' AND jahr > 2010")).toHaveLength(2);
    expect(n('SELECT * FROM buch, leihe')).toHaveLength(64);
    expect(n('SELECT * FROM leihe JOIN buch ON buch_id = buch.id')).toHaveLength(8);
    expect(n('SELECT art, COUNT(*) FROM buch GROUP BY art').map((r) => r.values)).toEqual([
      ['Krimi', 3],
      ['Fantasy', 2],
      ['Sachbuch', 3],
    ]);
    expect(n('SELECT * FROM tier JOIN gehege ON gehege_id = gehege.id', 'zoo')).toHaveLength(8);
    expect(n('SELECT COUNT(*), COUNT(gehege_id) FROM tier', 'zoo')[0]!.values).toEqual([9, 8]);
  });
  it('Abfragen in der anderen Sprache werden übersetzt, Unbekanntes bleibt', () => {
    expect(localizeSql("SELECT title FROM book WHERE genre = 'Crime'", 'bib', 'de')).toBe("SELECT titel FROM buch WHERE art = 'Krimi'");
    expect(localizeSql("SELECT name FROM tier WHERE art = 'Löwe'", 'zoo', 'en')).toBe("SELECT name FROM animal WHERE species = 'Lion'");
    expect(localizeSql("SELECT x FROM 'offen", 'bib', 'de')).toBe("SELECT x FROM 'offen");
    expect([databaseOf('SELECT * FROM animal', 'bib'), databaseOf('SELECT * FROM leihe', 'zoo'), databaseOf('SELECT', 'zoo')]).toEqual(['zoo', 'bib', 'zoo']);
    for (const s of SAMPLES) expect(mustRun(localizeSql(s.sql.de, s.db, 'en'), DATABASES[s.db].en).result.columns).toHaveLength(mustRun(s.sql.en, DATABASES[s.db].en).result.columns.length);
  });
});

describe('Filtern per Klick', () => {
  it('zwei beliebige Zellen: das Ergebnis stimmt mit dem direkten Vergleich überein', () => {
    const test = (a: string | number, op: OpCode, b: string | number) => ({ e: a === b, n: a !== b, k: a < b, g: a > b })[op];
    for (const { id } of CLICK_TABLES) {
      const t = clickTable(id, 'de');
      for (let r = 0; r < t.rows.length; r++)
        for (let c = 0; c < t.columns.length; c++)
          for (const op of Object.keys(OPS) as OpCode[]) {
            const other = { row: (r + 3) % t.rows.length, col: (c + 1) % t.columns.length };
            const [v, w] = [t.rows[r]![c], t.rows[other.row]![other.col]];
            // Text mit < und > sortiert nach dem Alphabet, das prüft der Kern
            if (v === null || w === null || v === undefined || w === undefined || (typeof v === 'string' && op !== 'e' && op !== 'n')) continue;
            for (const link of ['und', 'oder'] as const) {
              const run = clickRun(click({ table: id, cells: cellsCode([{ row: r, col: c }, other]), ops: [op, 'e'], link }), 'de');
              const want = t.rows.flatMap((row, i) => {
                const [x, y] = [row[c]!, row[other.col]!];
                const [p, q] = [x !== null && test(x, op, v), y !== null && y === w];
                return (link === 'und' ? p && q : p || q) ? [i] : [];
              });
              expect(run.result.rows.map((x) => x.source[0])).toEqual(want);
            }
          }
    }
  });
  it('Zellen und Spalten schalten', () => {
    const t = clickTable('buch', 'de');
    const one = toggleCell([], 0, 2, t);
    expect(cellsCode(one)).toBe('13');
    // Dieselbe Art in einer anderen Zeile hebt die Bedingung wieder auf
    expect(toggleCell(one, 3, 2, t)).toEqual([]);
    expect(cellsCode(toggleCell(toggleCell(one, 1, 2, t), 2, 4, t))).toBe('1335');
    expect(toggleCell([], 8, 4, clickTable('tier', 'de'))).toEqual([]);
    expect(parseCells('9913', t)).toEqual([{ row: 0, col: 2 }]);
    expect(toggleColumn('', 0, t)).toBe('1');
    expect(toggleColumn('1', 0, t)).toBe('');
    // Die letzte Spalte lässt sich nicht ausblenden
    expect(toggleColumn('1345', 1, t)).toBe('1345');
    expect(shownColumns('12345', t)).toHaveLength(5);
  });
  it('SQL-Text und Meldungen', () => {
    expect(clickSql(click({ cells: '1345', ops: ['e', 'g'], hidden: '134', sort: 5, desc: true }), 'de')).toEqual(['SELECT titel, jahr', 'FROM buch', "WHERE art = 'Krimi' AND jahr > 2008", 'ORDER BY jahr DESC']);
    const m = (o: Partial<ClickState>, veil = false) => clickMessage(de, { ...click(o), veil });
    expect(m({ cells: '1323' }).text).toContain('Probiere OR');
    expect(m({ cells: '1323', link: 'oder' }).text).toContain('5 von 8');
    expect(m({ hidden: '1' }).text).toContain('Alle Zeilen bleiben');
    expect(m({ cells: '15', ops: ['g', 'e'] }).tone).toBe('ok');
    expect(m({ cells: '1323', link: 'oder' }, true).text).toBe(STRINGS.de.guess);
  });
});

describe('SQL tippen', () => {
  it('jeder Schritt jedes Beispiels hat eine Meldung und eine passende Zeile', () => {
    for (const v of [de, en])
      for (const s of SAMPLES) {
        const q = { sql: s.sql[v.lang], db: s.db };
        const run = typeRun(q, v.lang);
        if ('error' in run) throw new Error(s.id);
        const lines = s.sql[v.lang];
        for (let step = 1; step <= typeSteps(q, v.lang); step++) clean(typeMessage(v, { ...q, step, hidden: false }).text);
        expect(typeMessage(v, { ...q, step: 3, hidden: true }).text).toBe(STRINGS[v.lang].guess);
        run.stages.forEach((st, i) => {
          const text = ['SELECT', 'FROM', 'JOIN buch', 'JOIN leser'];
          if (s.id === 's5' && v.lang === 'de') expect([1, 2, 3, 0][i]).toBe(lineOfStage(run, i, text));
          expect(st.after.columns.length).toBeGreaterThan(0);
        });
        expect(lines).toContain('SELECT');
      }
  });
  it('ein Vergleich mit NULL läuft, wird aber erklärt', () => {
    const at = (w: string) => typeMessage(de, { sql: `SELECT name FROM tier WHERE ${w}`, db: 'zoo', step: 3, hidden: false }).text;
    expect(at('gehege_id = NULL')).toContain('Nimm IS NULL');
    expect(at('gehege_id IS NULL')).not.toContain('Nimm IS NULL');
  });
  it('Fehlermeldungen in Worten', () => {
    const text = (sql: string) => typeMessage(de, { sql, db: 'bib', step: 1, hidden: false }).text;
    expect(text('SELECT titel FORM buch')).toContain('FROM');
    expect(text('SELECT FROM buch')).toContain('ein Wert oder eine Spalte');
    expect(text('SELECT titel FROM buch WHERE art = Krimi')).toContain('Anführungszeichen');
    expect(text('SELECT titel FROM')).toContain('Am Ende fehlt: ein Tabellenname');
    for (const v of [de, en])
      for (const code of ['empty', 'char', 'quote', 'expect', 'extra', 'table', 'column', 'ambiguous', 'duplicate', 'type', 'group', 'aggregate', 'readonly'] as const) clean(errorText(v, { code, pos: 0, found: 'x', want: 'FROM' }));
  });
});

describe('Verbund, Gruppen und Bäume', () => {
  it('die Paare sind genau die Zeilen der Abfrage', () => {
    for (const v of [de, en])
      for (const j of JOINS)
        for (const cross of [false, true]) {
          const d = joinData(j.id, cross, v.lang);
          const rows = mustRun(d.sql.join(' '), DATABASES[j.db][v.lang]).result.rows;
          expect(rows.map((r) => [...r.source])).toEqual(d.matches.map((m) => [m.l, m.r]));
          for (let step = 1; step <= joinSteps(j.id, v.lang); step++) clean(joinMessage(v, { id: j.id, cross, step, hidden: false }).text);
        }
    expect(joinMessage(de, { id: 'zoo', cross: false, step: 11, hidden: false }).text).toContain('Teich');
    expect(joinMessage(de, { id: 'zoo', cross: false, step: 10, hidden: false }).text).toContain('NULL');
  });
  it('Gruppen: Werte, HAVING und Rechnung', () => {
    for (const v of [de, en])
      for (const g of GROUPINGS)
        for (const fn of ['count', 'sum', 'avg', 'min', 'max'] as const)
          for (const having of [0, 2, 4]) {
            const s = { id: g.id, fn, having, pick: 0, hidden: false };
            const rows = groupRows(v, s);
            const kept = mustRun(groupSql(g.id, fn, having, v.lang).join(' '), DATABASES[g.table === 'tier' ? 'zoo' : 'bib'][v.lang]).result.rows;
            expect(rows.filter((r) => r.kept).map((r) => r.result)).toEqual(kept.map((r) => r.values[1]));
            rows.forEach((r, pick) => clean(groupMessage(v, { ...s, pick }).text + groupCalc(v, s, r)));
          }
    expect(groupMessage(de, { id: 'tierart', fn: 'avg', having: 0, pick: 2, hidden: false }).text).toContain('(4 + 5 + 4) : 3 ≈ 4,3');
  });
  it('beide Reihenfolgen und die SQL-Fassung geben dasselbe, früh filtern vergleicht weniger', () => {
    for (const v of [de, en])
      for (const c of ALGEBRA) {
        const db = DATABASES[c.db][v.lang];
        const goal = mustRun(c.sql[v.lang], db).result;
        for (const early of [false, true]) {
          const tree = algebraTree(c, early, v.lang);
          expect(sameResult(evalAlgebra(tree, db), goal)).toBe(true);
          for (const { path } of nodesOf(tree)) clean(algebraMessage(v, { id: c.id, early, path, hidden: false }).text);
        }
        if (c.early) expect(pairCount(c.early[v.lang], db)).toBeLessThan(pairCount(c.late[v.lang], db));
      }
    expect(algebraCompare(de, { id: 'a2', early: false, path: '', hidden: false })).toContain('45');
  });
});

describe('Aufgaben', () => {
  it('jede Aufgabe ist eindeutig lösbar, die Musterlösung wird anerkannt', () => {
    for (let n = 1; n <= TASK_COUNT * 12; n++) {
      const t = makeTask(n);
      for (const lang of LANGS) {
        clean(t.question[lang] + t.solution[lang]);
        if (t.sql) {
          expect(checkTask(t, t.sql.text[lang], lang)).toBe('ok');
          // Auch die Schreibweise der anderen Sprache zählt
          expect(
            checkTask(
              t,
              t.sql.text[lang === 'de' ? 'en' : 'de'].toLowerCase().replace(/'[^']*'/g, (m) => m),
              lang,
            ),
          ).not.toBe('invalid');
          expect(checkTask(t, 'SELECT', lang)).toBe('wrong');
          expect(checkTask(t, ' ', lang)).toBe('invalid');
        } else if (t.options) {
          expect(new Set(t.options.map((o) => o[lang])).size).toBe(3);
          expect(checkTask(t, String(t.answer + 1), lang)).toBe('ok');
          expect(checkTask(t, String(((t.answer + 1) % 3) + 1), lang)).toBe('wrong');
          expect(checkTask(t, '4', lang)).toBe('invalid');
        } else {
          expect(Number.isInteger(t.answer) && t.answer >= 0).toBe(true);
          expect(checkTask(t, String(t.answer), lang)).toBe('ok');
          expect(checkTask(t, String(t.answer + 1), lang)).toBe('wrong');
        }
      }
    }
  });
  it('Zahlenaufgaben: Lösung aus dem Aufgabentext nachgerechnet', () => {
    for (let n = 1; n <= TASK_COUNT * 12; n++) {
      const t = makeTask(n);
      if (t.options || t.sql) continue;
      for (const lang of LANGS) {
        const [sql, ask] = t.question[lang].split('\n') as [string, string];
        const { rows } = mustRun(sql, DATABASES[t.db][lang]).result;
        if (t.kind !== 8) expect(rows.length).toBe(t.answer);
        else {
          const key = ask.replace(/[?.]/g, '').split(' ').at(-1)!;
          expect(rows.find((r) => String(r.values[0]) === key)!.values[1]).toBe(t.answer);
        }
      }
    }
  });
  it('richtige Bedingung und richtiger Ausdruck geben ein anderes Ergebnis als die falschen', () => {
    for (const c of taskCases.CONDITIONS) {
      const table = DATABASES[c.db].de[0]!.name;
      const get = (w: string) => mustRun(`SELECT * FROM ${table} WHERE ${w}`, DATABASES[c.db].de).result;
      for (const w of c.wrong) expect(sameResult(get(c.right), get(w)), w).toBe(false);
    }
  });
  it('Rückmeldung zu selbst geschriebenem SQL', () => {
    const t = makeTask(5);
    const why = (s: string) => judgeSql(t, s, 'de')?.why;
    const [table] = DATABASES[t.db].de.slice(t.tables[0]).map((x) => x.name);
    expect(why('SELECT')).toBe('error');
    expect(why(`SELECT id, id, id, id FROM ${table}`)).toBe('columns');
    const cols = mustRun(t.sql!.text.de, DATABASES[t.db].de)
      .result.columns.map((c) => c.name)
      .join(', ');
    expect(why(`SELECT ${cols} FROM ${table}`)).toBe('rows');
    const sorted = makeTask(9);
    expect(judgeSql(sorted, sorted.sql!.text.de.replace(/ORDER BY .*?( LIMIT|$)/, 'ORDER BY id DESC$1'), 'de')).not.toBeNull();
  });
  it('Voreinstellungen führen zu gültigen Zuständen', () => {
    expect(new Set(PRESETS.map((x) => x.id)).size).toBe(PRESETS.length);
    for (const { values } of PRESETS) if (values.mode === 'klick') expect(clickRun(click({ table: values.tb, cells: values.bd, ops: [values.v1, values.v2], hidden: values.sp, link: values.vk }), 'de').stages.length).toBeGreaterThan(1);
  });
});
