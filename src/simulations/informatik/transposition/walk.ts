/**
 * Schritt für Schritt durch ein Verfahren: erst wird in die Tabelle (auf den
 * Stab) geschrieben, dann abgelesen. 2 · n Schritte für n Zeichen.
 */
import type { Arrangement } from './model';

export type Direction = 'ver' | 'ent';

export interface Walk {
  n: number;
  /** Ausgeführte Schritte 0 … 2n. */
  pos: number;
  /** 0 = Anfang, 1 = schreiben, 2 = ablesen. */
  phase: 0 | 1 | 2;
  /** Zeichen je Klartextplatz in der Tabelle ('' = noch leer). */
  grid: string[];
  /** Klartext bzw. Geheimtext, soweit schon bekannt. */
  plain: string[];
  cipher: string[];
  /** Zuletzt bearbeiteter Platz (Klartextstelle i, Geheimtextstelle j). */
  current: { i: number; j: number; ch: string } | null;
  /** Schon abgelesene Klartextplätze. */
  read: boolean[];
}

/** `input` ist beim Verschlüsseln der Klartext, beim Entschlüsseln der Geheimtext. */
export function walk(a: Arrangement, input: string, dir: Direction, pos: number): Walk {
  const n = input.length;
  const p = Math.max(0, Math.min(2 * n, Math.round(Number.isFinite(pos) ? pos : 0)));
  const grid = new Array<string>(n).fill('');
  const read = new Array<boolean>(n).fill(false);
  const given = [...input];
  const out = new Array<string>(n).fill('');
  const rank = new Array<number>(n).fill(0);
  a.order.forEach((i, j) => (rank[i] = j));
  let current: Walk['current'] = null;
  for (let s = 0; s < Math.min(p, n); s++) {
    const i = dir === 'ver' ? s : a.order[s]!;
    grid[i] = given[s]!;
    current = { i, j: rank[i]!, ch: given[s]! };
  }
  for (let s = 0; s < p - n; s++) {
    const i = dir === 'ver' ? a.order[s]! : s;
    out[s] = grid[i]!;
    read[i] = true;
    current = { i, j: rank[i]!, ch: grid[i]! };
  }
  return {
    n,
    pos: p,
    phase: p === 0 ? 0 : p <= n ? 1 : 2,
    grid,
    plain: dir === 'ver' ? given : out,
    cipher: dir === 'ver' ? out : given,
    current,
    read,
  };
}
