/** Datentypen der kleinen SQL-Teilmenge: Relationen, Syntaxbaum, Fehler. */

export type SqlValue = string | number | null;

export interface TableColumn {
  name: string;
  type: 'text' | 'number';
  /** Primärschlüssel oder Fremdschlüssel („tabelle.spalte“). */
  key?: 'primary' | { ref: string };
}

export interface Table {
  name: string;
  columns: readonly TableColumn[];
  rows: readonly (readonly SqlValue[])[];
}
export type Database = readonly Table[];

/** Spalte in einem (Zwischen-)Ergebnis; `table` ist der Name oder Kurzname aus FROM. */
export interface ResultColumn {
  table: string | null;
  name: string;
}
export interface ResultRow {
  values: readonly SqlValue[];
  /** Zeilennummern in den Tabellen aus FROM (0-basiert), leer bei Gruppen. */
  source: readonly number[];
}
export interface Relation {
  columns: readonly ResultColumn[];
  rows: readonly ResultRow[];
}

export type Aggregate = 'COUNT' | 'SUM' | 'AVG' | 'MIN' | 'MAX';
export type Compare = '=' | '<>' | '<' | '<=' | '>' | '>=' | 'LIKE';

export interface ColumnRef {
  kind: 'column';
  table: string | null;
  name: string;
  pos: number;
}
export type Operand = ColumnRef | { kind: 'value'; value: SqlValue; pos: number } | { kind: 'agg'; fn: Aggregate; arg: ColumnRef | null; pos: number };

export type Condition =
  { kind: 'compare'; op: Compare; left: Operand; right: Operand; pos: number } | { kind: 'null'; arg: Operand; not: boolean; pos: number } | { kind: 'not'; arg: Condition } | { kind: 'and' | 'or'; left: Condition; right: Condition };

export interface TableRef {
  name: string;
  alias: string;
  pos: number;
  /** Bedingung hinter ON; `null` bei der ersten Tabelle und beim Komma. */
  on: Condition | null;
}
export interface SelectItem {
  /** `null` steht für den Stern. */
  expr: Operand | null;
  alias: string | null;
}
export interface OrderItem {
  expr: Operand;
  desc: boolean;
}

export interface Query {
  distinct: boolean;
  items: readonly SelectItem[];
  from: readonly TableRef[];
  where: Condition | null;
  groupBy: readonly ColumnRef[];
  having: Condition | null;
  orderBy: readonly OrderItem[];
  limit: number | null;
}

export type SqlErrorCode = 'empty' | 'char' | 'quote' | 'expect' | 'extra' | 'table' | 'column' | 'ambiguous' | 'duplicate' | 'type' | 'group' | 'aggregate' | 'readonly' | 'unsupported';

export interface SqlError {
  code: SqlErrorCode;
  /** Stelle im Text (0-basiert). */
  pos: number;
  /** Gelesenes Wort oder betroffener Name. */
  found: string;
  /** Erwartetes Wort (nur `expect`). */
  want?: string;
}

/** Ausnahme beim Zerteilen und Auswerten; nach außen nur als `SqlError`. */
export class SqlProblem extends Error {
  constructor(readonly error: SqlError) {
    super(error.code);
  }
}
export function fail(code: SqlErrorCode, pos: number, found = '', want?: string): never {
  throw new SqlProblem({ code, pos, found, want });
}
