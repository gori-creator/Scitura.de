/** Aufträge an die Daten: ändern, einfügen, löschen – in einer Tabelle oder zerlegt. */
import { tablesAt, type Example } from './data';
import { type Grid } from './rel';

export type Op = 'aendern' | 'einfuegen' | 'loeschen';
export type Form = 'eine' | 'zerlegt';
export const formTables = (e: Example, form: Form): Grid[] => tablesAt(e, form === 'eine' ? 1 : 3);
const colOf = (t: Grid, c: string) => t.cols.findIndex((x) => x.name === c);

/** Tabelle und Zeilen, in denen der neue Wert stehen muss. */
export function updateTargets(e: Example, form: Form): { table: number; rows: number[]; col: number } {
  const tables = formTables(e, form);
  const { of, value, col } = e.update;
  const table = tables.findIndex((t) => colOf(t, of) >= 0 && colOf(t, col) >= 0);
  const t = tables[table]!;
  return { table, rows: t.rows.flatMap((r, i) => (r[colOf(t, of)] === value ? [i] : [])), col: colOf(t, col) };
}
/** Neue Zeilen je Tabelle; fehlende Werte sind leer. `ok` heißt: Der Primärschlüssel ist vollständig. */
export function insertRows(e: Example, form: Form): { table: number; row: string[]; ok: boolean }[] {
  const v = e.insert.values;
  return formTables(e, form).flatMap((t, table) => {
    if (!t.cols.some((c) => c.name in v)) return [];
    const row = t.cols.map((c) => v[c.name] ?? '');
    const ok = t.cols.every((c, i) => !c.pk || row[i] !== '');
    // Zerlegt: nur Tabellen, zu denen es etwas Neues und einen vollständigen Schlüssel gibt
    if (form === 'zerlegt' && (!ok || t.rows.some((r) => r.every((x, i) => x === row[i])))) return [];
    return [{ table, row, ok }];
  });
}
/** Tabelle und Zeile, die der Löschauftrag betrifft. */
export function removeTarget(e: Example, form: Form): { table: number; row: number } {
  const tables = formTables(e, form);
  const table = tables.length - 1;
  const t = tables[table]!;
  return { table, row: t.rows.findIndex((r) => e.pk.every((k, i) => r[colOf(t, k)] === e.remove.key[i])) };
}
/** Angaben, die nach dem Löschen nirgends mehr stehen: Spalte und Wert mit dem, wovon er abhängt. */
export function lostFacts(e: Example, form: Form): { of: string; value: string; col: string; was: string }[] {
  if (form === 'zerlegt') return [];
  const { row } = removeTarget(e, 'eine');
  const gone = e.rows[row]!;
  const rest = e.rows.filter((_, i) => i !== row);
  const at = (c: string) => e.cols.indexOf(c);
  return e.deps.flatMap((d) => {
    if (d.from.length > 1) return [];
    const f = d.from[0]!;
    const value = gone[at(f)]!;
    return rest.some((r) => r[at(f)] === value) ? [] : [{ of: f, value, col: d.to, was: gone[at(d.to)]! }];
  });
}
/** Angetippte Zeilen aus dem Link (`0.2.3`). */
export function readRows(raw: string, count: number): number[] {
  const n = raw
    .split('.')
    .filter((s) => /^\d$/.test(s))
    .map(Number);
  return [...new Set(n)].filter((x) => x < count).sort();
}
export const toggleRow = (rows: readonly number[], r: number): string => (rows.includes(r) ? rows.filter((x) => x !== r) : [...rows, r]).sort().join('.');
