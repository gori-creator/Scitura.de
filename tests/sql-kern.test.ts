/** SQL-Baustein: Zerteiler, Auswertung in Schritten, NULL, Gruppen, Relationenalgebra. */
import { describe, expect, it } from 'vitest';
import { seededRandom } from '../src/sim-core';
import { algebraText, conditionText, evalAlgebra, parseSql, queryLines, runSql, sameResult, sqlLike, sqlLiteral, type AlgebraNode, type Condition, type Database, type SqlRun, type SqlValue } from '../src/sim-core/info';

type Row = SqlValue[];
/** Kleine Zufallsdatenbank mit NULL-Werten: p(id, a, t) und q(id, p_id, b). */
function randomDb(seed: number): { db: Database; p: Row[]; q: Row[] } {
  const rand = seededRandom(seed * 53 + 1);
  const int = (n: number) => Math.floor(rand() * n);
  const p: Row[] = Array.from({ length: 1 + int(7) }, (_, i) => [i + 1, rand() < 0.2 ? null : int(5), ['x', 'y', 'xy', null][int(4)]!]);
  const q: Row[] = Array.from({ length: int(8) }, (_, i) => [i + 1, rand() < 0.15 ? null : 1 + int(8), int(4)]);
  const db: Database = [
    {
      name: 'p',
      columns: [
        { name: 'id', type: 'number', key: 'primary' },
        { name: 'a', type: 'number' },
        { name: 't', type: 'text' },
      ],
      rows: p,
    },
    {
      name: 'q',
      columns: [
        { name: 'id', type: 'number', key: 'primary' },
        { name: 'p_id', type: 'number', key: { ref: 'p.id' } },
        { name: 'b', type: 'number' },
      ],
      rows: q,
    },
  ];
  return { db, p, q };
}
const CASES = Array.from({ length: 80 }, (_, i) => randomDb(i + 1));
function run(sql: string, db: Database): SqlRun {
  const r = runSql(sql, db);
  if ('error' in r) throw new Error(`${sql}: ${JSON.stringify(r.error)}`);
  return r;
}
const rows = (sql: string, db: Database) => run(sql, db).result.rows.map((r) => [...r.values]);
const error = (sql: string, db = CASES[0]!.db) => {
  const r = runSql(sql, db);
  return 'error' in r ? r.error : null;
};

describe('Auswertung im Vergleich mit direktem Rechnen', () => {
  it('WHERE mit AND, OR, NOT und NULL', () => {
    for (const { db, p } of CASES) {
      expect(rows("SELECT id FROM p WHERE a > 1 AND t = 'x'", db)).toEqual(p.filter((r) => r[1] !== null && Number(r[1]) > 1 && r[2] === 'x').map((r) => [r[0]]));
      expect(rows("SELECT id FROM p WHERE a > 1 OR t = 'x'", db)).toEqual(p.filter((r) => (r[1] !== null && Number(r[1]) > 1) || r[2] === 'x').map((r) => [r[0]]));
      // NULL ist weder > 1 noch NOT > 1: Beide Teile zusammen sind genau die Zeilen mit Wert
      const both = rows('SELECT id FROM p WHERE a > 1', db).length + rows('SELECT id FROM p WHERE NOT a > 1', db).length;
      expect(both).toBe(p.filter((r) => r[1] !== null).length);
      expect(rows('SELECT id FROM p WHERE a IS NULL', db).length + both).toBe(p.length);
      expect(rows('SELECT id FROM p WHERE a = NULL', db)).toEqual([]);
    }
  });
  it('Verbund, Kreuzprodukt und Verbund über WHERE', () => {
    for (const { db, p, q } of CASES) {
      const want = q.flatMap((b) => p.filter((a) => b[1] === a[0]).map((a) => [b[0], a[0]]));
      expect(rows('SELECT q.id, p.id FROM q JOIN p ON p_id = p.id', db)).toEqual(want);
      expect(rows('SELECT q.id, p.id FROM q, p WHERE p_id = p.id', db)).toEqual(want);
      expect(rows('SELECT * FROM q, p', db).length).toBe(p.length * q.length);
      expect(run('SELECT * FROM q JOIN p ON p_id = p.id', db).stages[1]!.pairs).toBe(p.length * q.length);
    }
  });
  it('GROUP BY mit allen Auswertungen, HAVING und COUNT ohne NULL', () => {
    for (const { db, p } of CASES) {
      const keys = [...new Set(p.map((r) => r[2]))];
      const group = (k: SqlValue | undefined) => p.filter((r) => r[2] === k);
      const vals = (k: SqlValue | undefined) => group(k).flatMap((r) => (r[1] === null ? [] : [Number(r[1])]));
      const want = keys.map((k) => {
        const v = vals(k);
        const sum = v.reduce((s, x) => s + x, 0);
        return [k, group(k).length, v.length, v.length ? sum : null, v.length ? sum / v.length : null, v.length ? Math.min(...v) : null, v.length ? Math.max(...v) : null];
      });
      expect(rows('SELECT t, COUNT(*), COUNT(a), SUM(a), AVG(a), MIN(a), MAX(a) FROM p GROUP BY t', db)).toEqual(want);
      expect(rows('SELECT t FROM p GROUP BY t HAVING COUNT(*) >= 2', db)).toEqual(keys.filter((k) => group(k).length >= 2).map((k) => [k]));
    }
  });
  it('ORDER BY ist sortiert und stabil, DISTINCT und LIMIT kürzen', () => {
    for (const { db, p } of CASES) {
      const down = rows('SELECT id, a FROM p ORDER BY a DESC', db);
      expect(down).toEqual([...p].sort((x, y) => Number(y[1] ?? -1) - Number(x[1] ?? -1)).map((r) => [r[0], r[1]]));
      expect(rows('SELECT DISTINCT a FROM p', db).map((r) => r[0])).toEqual([...new Set(p.map((r) => r[1]))]);
      expect(rows('SELECT id FROM p ORDER BY a LIMIT 2', db)).toEqual(rows('SELECT id FROM p ORDER BY a', db).slice(0, 2));
    }
  });
  it('die Schritte hängen aneinander und die Ausgangstabelle bleibt gleich', () => {
    const { db } = CASES[3]!;
    const before = JSON.stringify(db);
    const r = run('SELECT DISTINCT t, COUNT(*) AS n FROM q JOIN p ON p_id = p.id WHERE b >= 0 GROUP BY t HAVING COUNT(*) > 0 ORDER BY n DESC LIMIT 5', db);
    expect(r.stages.map((s) => s.kind)).toEqual(['from', 'join', 'where', 'group', 'having', 'select', 'distinct', 'order', 'limit']);
    r.stages.slice(1).forEach((s, i) => expect(s.before).toBe(r.stages[i]!.after));
    expect(r.stages.at(-1)!.after).toBe(r.result);
    expect(JSON.stringify(db)).toBe(before);
  });
  it('ohne Zeilen: COUNT ist 0, SUM ist NULL, mit GROUP BY bleibt nichts', () => {
    const { db } = CASES[0]!;
    expect(rows('SELECT COUNT(*), SUM(a) FROM p WHERE id < 0', db)).toEqual([[0, null]]);
    expect(rows('SELECT t, COUNT(*) FROM p WHERE id < 0 GROUP BY t', db)).toEqual([]);
  });
});

describe('Schreibweise', () => {
  it('AND bindet stärker als OR, Klammern ändern das', () => {
    const where = (s: string) => (parseSql(`SELECT * FROM p WHERE ${s}`) as { where: Condition }).where;
    expect(where('a = 1 OR a = 2 AND b = 3').kind).toBe('or');
    expect(where('(a = 1 OR a = 2) AND b = 3').kind).toBe('and');
    // Text → Baum → Text → Baum bleibt gleich (ohne die Stellen im Text)
    const strip = (c: Condition) => JSON.stringify(c, (k, v: unknown) => (k === 'pos' ? undefined : v));
    for (const s of ['a = 1 OR a = 2 AND NOT b = 3', '(a = 1 OR a = 2) AND b <> 3', 'NOT (a = 1 AND t IS NOT NULL)', "t LIKE '%x_' OR t = 'O''Neil'"]) expect(strip(where(conditionText(where(s))))).toBe(strip(where(s)));
    expect(conditionText(where("NOT (a <> 1 OR t = 'x')"), true)).toBe("¬(a ≠ 1 ∨ t = 'x')");
    expect(sqlLiteral("O'Neil")).toBe("'O''Neil'");
  });
  it('Groß- und Kleinschreibung, Zeilen je Klausel, typografische Anführungszeichen', () => {
    const q = parseSql('select T as x from P k where t = ‘x’ order by x desc limit 2;');
    expect('error' in q).toBe(false);
    expect(queryLines(q as Parameters<typeof queryLines>[0])).toEqual(['SELECT T AS x', 'FROM P k', "WHERE t = 'x'", 'ORDER BY x DESC', 'LIMIT 2']);
    expect(rows('select ID from P k where k.id = 1', CASES[0]!.db)).toEqual([[1]]);
  });
  it('LIKE wie ein regulärer Ausdruck', () => {
    const words = ['', 'x', 'xy', 'xxy', 'yxy', 'x%y'];
    for (const p of ['%', '_', 'x%', '%y', '_x%', '%x_', 'x', ''])
      for (const w of words) {
        const re = new RegExp(`^${[...p].map((c) => (c === '%' ? '[^]*' : c === '_' ? '[^]' : c)).join('')}$`);
        expect(sqlLike(w, p), `${w} / ${p}`).toBe(re.test(w));
      }
  });
});

describe('Fehlermeldungen mit Stelle', () => {
  it.each([
    ['', 'empty', 0],
    ['SELECT id FORM p', 'expect', 10],
    ['SELECT id FROM p WHERE', 'expect', 22],
    ["SELECT id FROM p WHERE t = 'x", 'quote', 27],
    ['SELECT id FROM p WHERE t = "x"', 'char', 27],
    ['SELECT id FROM zz', 'table', 15],
    ['SELECT nix FROM p', 'column', 7],
    ['SELECT id FROM p, q', 'ambiguous', 7],
    ['SELECT id FROM p, p', 'duplicate', 18],
    ["SELECT id FROM p WHERE a = 'x'", 'type', 25],
    ['SELECT id FROM p WHERE t LIKE 3', 'type', 25],
    ['SELECT id, COUNT(*) FROM p', 'group', 7],
    ['SELECT SUM(t) FROM p', 'type', 7],
    ['SELECT t FROM p WHERE COUNT(*) > 1 GROUP BY t', 'aggregate', 22],
    ['DELETE FROM p', 'readonly', 0],
    ['SELECT * FROM p LEFT JOIN q ON a = b', 'unsupported', 16],
    ['SELECT * FROM p x RIGHT JOIN q ON a = b', 'unsupported', 18],
    ['SELECT id FROM p UNION SELECT id FROM p', 'unsupported', 17],
    ['SELECT id FROM p WHERE id BETWEEN 1 AND 2', 'unsupported', 26],
    ['SELECT id, t AS t FROM p GROUP BY id', 'group', 11],
    ['SELECT id FROM p ORDER BY 2', 'column', 26],
    ['SELECT id FROM p LIMIT 2 WHERE a = 1', 'extra', 25],
    ['SELECT id FROM p LIMIT x', 'expect', 23],
    ['SELECT id FROM p WHERE a = 1.2.3', 'char', 27],
  ])('%s → %s', (sql, code, pos) => {
    expect(error(sql)).toMatchObject({ code, pos });
  });
  it('sortiert mit ORDER BY 2 nach der zweiten Ausgabespalte', () => {
    const { db } = CASES.find((c) => c.p.length > 2)!;
    expect(rows('SELECT t, id FROM p ORDER BY 2 DESC', db)).toEqual(rows('SELECT t, id FROM p ORDER BY id DESC', db));
    expect(rows('SELECT t, id FROM p ORDER BY 2 DESC', db)).not.toEqual(rows('SELECT t, id FROM p ORDER BY id', db));
  });
  it('findet falsche Namen auch, wenn keine Zeile übrig ist', () => {
    expect(error('SELECT id FROM p WHERE id < 0 AND nix = 1')?.code).toBe('column');
    expect(error('SELECT nix FROM p WHERE id < 0')?.code).toBe('column');
    expect(error('SELECT id FROM p WHERE id < 0 ORDER BY nix')?.code).toBe('column');
  });
});

describe('Relationenalgebra', () => {
  const col = (name: string, table: string | null = null) => ({ kind: 'column' as const, table, name, pos: 0 });
  const eq: Condition = { kind: 'compare', op: '=', left: col('p_id'), right: col('id', 'p'), pos: 0 };
  const big: Condition = { kind: 'compare', op: '>', left: col('a'), right: { kind: 'value', value: 1, pos: 0 }, pos: 0 };
  const [p, q]: AlgebraNode[] = [
    { op: 'table', name: 'p' },
    { op: 'table', name: 'q' },
  ];
  it('Filtern vor oder nach dem Verbund gibt dasselbe wie SQL', () => {
    const late: AlgebraNode = { op: 'project', columns: [col('b'), col('a')], input: { op: 'select', where: big, input: { op: 'join', on: eq, left: q!, right: p! } } };
    const early: AlgebraNode = { op: 'project', columns: [col('b'), col('a')], input: { op: 'join', on: eq, left: q!, right: { op: 'select', where: big, input: p! } } };
    for (const { db } of CASES) {
      const sql = run('SELECT DISTINCT b, a FROM q JOIN p ON p_id = p.id WHERE a > 1', db).result;
      expect(sameResult(evalAlgebra(late, db), sql)).toBe(true);
      expect(sameResult(evalAlgebra(early, db), sql)).toBe(true);
    }
    expect(algebraText(early)).toBe('π[b, a](q ⋈[p_id = p.id] σ[a > 1](p))');
  });
  it('Projektion entfernt doppelte Zeilen, sameResult beachtet auf Wunsch die Reihenfolge', () => {
    for (const { db, p: list } of CASES) expect(evalAlgebra({ op: 'project', columns: [col('t')], input: p! }, db).rows.length).toBe(new Set(list.map((r) => r[2])).size);
    const { db } = CASES.find((c) => c.p.length > 3)!;
    const [up, down] = [run('SELECT id FROM p ORDER BY id', db).result, run('SELECT id FROM p ORDER BY id DESC', db).result];
    expect(sameResult(up, down)).toBe(true);
    expect(sameResult(up, down, true)).toBe(false);
  });
});
