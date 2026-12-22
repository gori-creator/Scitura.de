/**
 * Relationen und funktionale Abhängigkeiten: Hülle, Schlüssel, Normalform,
 * Projektion und natürlicher Verbund. Alles rein rechnerisch, ohne Anzeige.
 */
/** Zu gleichen Werten in `from` gehört immer derselbe Wert in `to`. */
export interface Dep {
  from: readonly string[];
  to: string;
}
export interface Col {
  name: string;
  pk: boolean;
  /** Tabelle, auf die der Fremdschlüssel zeigt. */
  ref?: string;
}
export interface Grid {
  name: string;
  cols: Col[];
  rows: string[][];
}
/** Alle Spalten, die durch `start` festgelegt sind. */
export function closure(start: readonly string[], deps: readonly Dep[]): Set<string> {
  const out = new Set(start);
  for (let grown = true; grown;) {
    grown = false;
    for (const d of deps)
      if (!out.has(d.to) && d.from.every((c) => out.has(c))) {
        out.add(d.to);
        grown = true;
      }
  }
  return out;
}
/** Alle Teilmengen, kleine zuerst. */
export function subsets<T>(items: readonly T[]): T[][] {
  const all = Array.from({ length: 2 ** items.length }, (_, m) => items.filter((_, i) => m & (1 << i)));
  return all.sort((a, b) => a.length - b.length);
}
/** Alle Schlüsselkandidaten: kleinste Spaltenmengen, die jede Spalte festlegen. */
export function candidateKeys(cols: readonly string[], deps: readonly Dep[]): string[][] {
  const keys: string[][] = [];
  for (const s of subsets(cols)) {
    if (keys.some((k) => k.every((c) => s.includes(c)))) continue;
    const c = closure(s, deps);
    if (cols.every((x) => c.has(x))) keys.push(s);
  }
  return keys;
}
/**
 * Höchste erfüllte Normalform (1 bis 3) einer Tabelle mit einzelnen Werten in
 * jedem Feld. `deps` dürfen auch Spalten nennen, die hier nicht vorkommen.
 */
export function normalForm(cols: readonly string[], deps: readonly Dep[]): 1 | 2 | 3 {
  const keys = candidateKeys(cols, deps);
  const prime = new Set(keys.flat());
  const other = cols.filter((c) => !prime.has(c));
  for (const k of keys)
    for (const part of subsets(k)) {
      if (part.length === 0 || part.length === k.length) continue;
      const c = closure(part, deps);
      if (other.some((x) => c.has(x))) return 1;
    }
  for (const x of subsets(cols)) {
    if (x.length === 0) continue;
    const c = closure(x, deps);
    if (cols.every((y) => c.has(y))) continue; // x enthält einen Schlüssel
    if (other.some((y) => !x.includes(y) && c.has(y))) return 2;
  }
  return 3;
}

/** Erstes Zeilenpaar, das `from → to` widerlegt: gleich in `from`, verschieden in `to`. */
export function counterexample(cols: readonly string[], rows: readonly (readonly string[])[], from: readonly string[], to: string): [number, number] | null {
  const f = from.map((c) => cols.indexOf(c));
  const t = cols.indexOf(to);
  for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) if (f.every((c) => rows[i]![c] === rows[j]![c]) && rows[i]![t] !== rows[j]![t]) return [i, j];
  return null;
}
/** Spalten auswählen und doppelte Zeilen streichen. */
export function project(cols: readonly string[], rows: readonly (readonly string[])[], want: readonly string[]): string[][] {
  const at = want.map((c) => cols.indexOf(c));
  const seen = new Set<string>();
  const out: string[][] = [];
  for (const r of rows) {
    const q = at.map((i) => r[i]!);
    const id = q.join('\u0001');
    if (!seen.has(id)) {
      seen.add(id);
      out.push(q);
    }
  }
  return out;
}
export interface Joined {
  /** Zusammengesetzte Zeile in der Spaltenreihenfolge `cols`. */
  row: string[];
  /** Verwendete Zeile je Tabelle. */
  used: number[];
}
/** Natürlicher Verbund, ausgehend von Zeile `row` der Tabelle `first`; Spalten in der Reihenfolge `cols`. */
export function joinFrom(tables: readonly Grid[], first: number, row: number, cols: readonly string[]): Joined[] {
  const names = tables.map((t) => t.cols.map((c) => c.name));
  type Part = { vals: Map<string, string>; used: number[] };
  const start: Part = { vals: new Map(names[first]!.map((c, i) => [c, tables[first]!.rows[row]![i]!])), used: tables.map((_, i) => (i === first ? row : -1)) };
  let parts = [start];
  const open = new Set(tables.map((_, i) => i).filter((i) => i !== first));
  while (open.size && parts.length) {
    // Als Nächstes eine Tabelle mit gemeinsamer Spalte
    const next = [...open].find((i) => names[i]!.some((c) => parts[0]!.vals.has(c))) ?? [...open][0]!;
    open.delete(next);
    parts = parts.flatMap((p) =>
      tables[next]!.rows.flatMap((r, ri) => {
        if (!names[next]!.every((c, i) => !p.vals.has(c) || p.vals.get(c) === r[i])) return [];
        const vals = new Map(p.vals);
        names[next]!.forEach((c, i) => vals.set(c, r[i]!));
        return [{ vals, used: p.used.map((u, i) => (i === next ? ri : u)) }];
      }),
    );
  }
  return parts.map((p) => ({ row: cols.map((c) => p.vals.get(c)!), used: p.used }));
}
