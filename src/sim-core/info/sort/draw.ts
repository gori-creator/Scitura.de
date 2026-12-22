/**
 * Gemeinsame Zeichnung der Sortier-Simulationen: Balken oder Karten mit Index,
 * Zeigern, Rollen, sortiertem Bereich und sanftem Tauschen.
 */
import type { Theme } from '../../theme';
import { roundRect, withAlpha } from '../../draw';
import type { Rect } from '../../surface';
import { arrayLayout, drawArray, type ArrayCell, type ArrayPointer, type ArrayStyle } from '../array-view';
import { monoFont } from '../style';
import type { SortState } from './simple';

/** Was die Zeichnung von der Ansicht braucht. */
export interface SortView {
  g: CanvasRenderingContext2D;
  th: Theme;
  /** Bewegung reduzieren. */
  still: boolean;
}

/* ------------------------------------------------------------------ */
/* Reihung                                                             */
/* ------------------------------------------------------------------ */

/** Zeiger auf demselben Platz zu einem Eintrag zusammenfassen („i“ und „m“ → „i,m“). */
export function mergePointers(ptrs: readonly ArrayPointer[]): ArrayPointer[] {
  const byIndex = new Map<number, ArrayPointer>();
  for (const p of ptrs) {
    const key = p.index * 2 + (p.side === 'above' ? 1 : 0);
    const old = byIndex.get(key);
    if (!old) byIndex.set(key, { ...p });
    else if (!old.label.split(',').includes(p.label)) old.label = `${old.label},${p.label}`;
  }
  return [...byIndex.values()];
}

/** Höhe unter der Reihung für Index und Zeiger. */
export function belowHeight(showIndex: boolean, pointerLevels: number): number {
  return (showIndex ? 22 : 6) + (pointerLevels > 0 ? 6 + pointerLevels * 24 : 0);
}

export interface SortViewOptions {
  style: ArrayStyle;
  /** Waagrechte Verschiebung je Platz in Pixeln (ruhiges Tauschen). */
  offsets?: readonly number[];
  /** Übergang vom vorigen Schritt: Elemente gleiten an ihren neuen Platz (t = 0 … 1). */
  anim?: { prev: SortState | null; t: number };
  selected?: number;
  focus?: number;
  /** Herkunftsmarken a, b, c … zeigen (nur bei gleichen Werten sinnvoll). */
  tags?: boolean;
  /** Werte im Element zeigen (Standard: nur wenn Platz genug ist). */
  showValue?: boolean;
  showIndex?: boolean;
  /** Zeiger unterdrücken. */
  noPointers?: boolean;
  /** Größter Wert für die Balkenhöhe. */
  max?: number;
}

/** Kleinste Breite eines Elements, ab der Werte und Zahlen lesbar sind. */
export const MIN_VALUE_CELL = 17;

/** Buchstabe der Herkunft: 0 → a. */
export function tagLetter(id: number): string {
  return String.fromCharCode(97 + (id % 26));
}

/** Kommt ein Wert mehrfach vor? */
export function hasDuplicates(values: readonly number[]): boolean {
  return new Set(values).size < values.length;
}

/**
 * Zeichnet eine Reihung samt Kasten für den sortierten Teil, Zeigern und
 * Marken in das Rechteck `r`; die Elemente stehen oben, darunter Index und
 * Zeiger. Gibt die Rechtecke der Elemente zurück (für Tippflächen).
 */
export function drawSortArray(v: SortView, r: Rect, st: SortState, o: SortViewOptions): ArrayCell[] {
  const g = v.g;
  const n = st.values.length;
  const ptrs = o.noPointers ? [] : mergePointers(st.ptrs);
  const levels = new Map<number, number>();
  for (const p of ptrs) levels.set(p.index, (levels.get(p.index) ?? 0) + 1);
  const maxLevel = ptrs.length ? Math.max(...levels.values()) : 0;
  const slot = n > 0 ? r.w / n : r.w;
  const showIndex = o.showIndex ?? slot >= 15;
  const showValue = o.showValue ?? slot >= MIN_VALUE_CELL;
  const below = belowHeight(showIndex, maxLevel);
  const topPad = 24; // Platz für das Rollenzeichen über dem höchsten Element
  const area: Rect = { x: r.x, y: r.y + topPad, w: r.w, h: Math.max(30, r.h - below - topPad) };
  const layout = { x: area.x, y: area.y, w: area.w, h: area.h, values: st.values, style: o.style, max: o.max };
  // Kasten „bisher sortiert“ hinter den Elementen
  if (st.sorted > 0 && st.sorted <= n && n > 0) {
    const cells0 = arrayLayout(layout);
    const a = cells0[0]!;
    const b = cells0[Math.min(n, st.sorted) - 1]!;
    g.save();
    g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.14 : 0.09);
    g.strokeStyle = withAlpha(v.th.series[2]!, 0.8);
    g.lineWidth = 1.5;
    g.setLineDash([6, 4]);
    roundRect(g, a.x - 6, area.y - 6, b.x + b.w - a.x + 12, area.h + (showIndex ? 30 : 12), 10);
    g.fill();
    g.stroke();
    g.restore();
  }
  const roles = st.roles.map((x) => x ?? null);
  const offsets = o.offsets ?? (o.anim && !v.still ? moveOffsets(o.anim.prev, st, arrayLayout(layout), o.anim.t) : undefined);
  const cells = drawArray(g, v.th, {
    ...layout,
    roles,
    pointers: ptrs,
    showIndex,
    showValue,
    offsets,
    selected: o.selected,
    focus: o.focus,
  });
  if (o.tags && n > 0) {
    cells.forEach((c, i) => {
      const dx = offsets?.[i] ?? 0;
      const size = Math.max(11, Math.min(15, c.w * 0.45));
      g.save();
      g.font = monoFont(size, 700);
      g.textAlign = 'center';
      g.textBaseline = 'bottom';
      g.fillStyle = v.th.text;
      g.fillText(tagLetter(st.ids[i]!), c.x + dx + c.w / 2, c.y + c.h - 3);
      g.restore();
    });
  }
  return cells;
}

/** Schiebeweite je Platz für sanftes Tauschen: Verschiebung der Elemente gegenüber dem vorigen Schritt. */
export function moveOffsets(prev: SortState | null, now: SortState, cells: readonly ArrayCell[], t: number): number[] | undefined {
  if (!prev || t >= 1 || prev.values.length !== now.values.length || cells.length < 2) return undefined;
  const slot = cells[1]!.x - cells[0]!.x;
  const out = now.ids.map(() => 0);
  let any = false;
  now.ids.forEach((id, q) => {
    let best = -1;
    prev.ids.forEach((pid, p) => {
      if (pid === id && (best < 0 || Math.abs(p - q) < Math.abs(best - q))) best = p;
    });
    if (best >= 0 && best !== q) {
      out[q] = (best - q) * slot * (1 - t);
      any = true;
    }
  });
  return any ? out : undefined;
}
