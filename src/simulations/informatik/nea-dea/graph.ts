/**
 * Diagramme: NEA (mehrere Ziele je Zeichen, ε-Pfeile, mehrere aktive Zustände)
 * und DEA der Powerset Construction, beide mit dem Zustandsdiagramm aus dem
 * Informatik-Kern. Dazu Eingabeband, Zustandsknöpfe und Mengen-Kärtchen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { dfaFit, drawDfa, layoutDfa, monoFont, type Dfa, type DfaGeom, type DfaLayout } from '../../../sim-core/info';
import { chip, measure, panel, text, type View } from './common';
import { dfaName, EPS, has, members, nfaTable, setShort, type Mask, type Nfa } from './model';

export interface Arrow {
  from: number;
  to: number;
  /** Nummer des Zeichens; ε hat die Nummer `alphabet.length`. */
  sym: number;
}

/**
 * Der NEA als „Automat“ für den Kern: je Zeichen und Zielzustand eine Spalte.
 * So entstehen mehrere Pfeile desselben Zeichens ohne Änderung an der Anordnung.
 */
export function asDiagram(n: Nfa): { d: Dfa; name: (col: number) => string; column: (a: Arrow) => number } {
  const count = n.states.length;
  const k = n.alphabet.length;
  const d: Dfa = {
    alphabet: Array.from({ length: (k + 1) * count }, () => ''),
    start: n.start,
    states: n.states,
    delta: n.states.map((_, q) =>
      Array.from({ length: (k + 1) * count }, (__, c) => {
        const sym = Math.floor(c / count);
        const to = c % count;
        return has(sym < k ? n.delta[q]![sym]! : n.eps[q]!, to) ? to : null;
      }),
    ),
  };
  return { d, name: (col) => n.alphabet[Math.floor(col / count)] ?? EPS, column: (a) => a.sym * count + a.to };
}

export interface NfaOptions {
  /** Gleichzeitig aktive Zustände. */
  active?: Mask;
  /** Zielmenge mit gestricheltem Ring. */
  marked?: Mask;
  /** Zuletzt benutzte Pfeile. */
  used?: readonly Arrow[];
  /** Zustände antippbar (`node<q>`). */
  pick?: Mask;
  /** Farbe der aktiven Zustände. */
  series?: number;
}

/** Liegt der Zustand unter der Mitte? Dann zeigt seine Schleife nach außen, also nach unten. */
function lower(n: Nfa, q: number): boolean {
  const ys = n.states.map((s) => s.y);
  return n.states[q]!.y > (Math.min(...ys) + Math.max(...ys)) / 2;
}

const hasLoop = (n: Nfa, q: number): boolean => has(n.delta[q]!.reduce((m, x) => m | x, n.eps[q]!), q);

/** Platz für eine Schleife samt Beschriftung, als Vielfaches des Radius. */
const LOOP = 2.7;

/** Braucht der NEA oben und unten Platz für Schleifen, bekommt sein Bild mehr Höhe. */
export function nfaHeight(n: Nfa, base: number): number {
  const loops = n.states.map((_, q) => (hasLoop(n, q) ? (lower(n, q) ? 2 : 1) : 0));
  return loops.includes(1) && loops.includes(2) ? base + 30 : base;
}

/** Einpassen mit Rändern, die nur dort groß sind, wo eine Schleife nach außen zeigt. */
export function nfaFit(r: Rect, n: Nfa): DfaGeom {
  const xs = n.states.map((s) => s.x);
  const ys = n.states.map((s) => s.y);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  const spanX = Math.max(...xs) - x0;
  const spanY = Math.max(...ys) - y0;
  const R = Math.max(19, Math.min(24, Math.min(r.w / 16, r.h / 9)));
  const outer = (edge: number, down: boolean) => n.states.some((s, q) => s.y === edge && hasLoop(n, q) && lower(n, q) === down);
  const top = outer(y0, false) ? R * LOOP + 12 : R + 14;
  const bottom = outer(y0 + spanY, true) ? R * LOOP + 12 : R + 14;
  const left = R + 34;
  const right = R + 20;
  const u = spanX ? Math.max(6, Math.min(40, (r.w - left - right) / spanX)) : 0;
  const uy = spanY ? Math.max(4, Math.min(34, (r.h - top - bottom) / spanY)) : 0;
  return {
    x: r.x + left + (r.w - left - right - spanX * u) / 2 - x0 * u,
    y: r.y + top + (r.h - top - bottom - spanY * uy) / 2 - y0 * uy,
    u: u || 1,
    uy: uy || 1,
    r: R,
  };
}

export function nfaLayout(r: Rect, n: Nfa, measureText: (s: string) => number): DfaLayout {
  const x = asDiagram(n);
  return layoutDfa(x.d, nfaFit(r, n), measureText, x.name, r, undefined, undefined, (q) => lower(n, q));
}

/** Höhe der Übergangstabelle. */
export const tableHeight = (n: Nfa, rowH: number): number => (n.states.length + 1) * rowH;

/** Übergangstabelle des NEA: Zustand, Zielmengen je Zeichen und für ε; → Start, ◎ Endzustand. */
export function drawNfaTable(v: View, x: number, y: number, w: number, n: Nfa, rowH: number): number {
  const g = v.g;
  const t = nfaTable(n);
  const nameW = 62;
  const colW = (w - nameW) / t.symbols.length;
  const mid = (c: number) => x + nameW + (c + 0.5) * colW;
  const size = colW < 80 ? 11 : 12.5;
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.09 : 0.05);
  g.fillRect(x, y, w, rowH);
  g.restore();
  text(v, 'δ', x + 8, y + rowH / 2 + 1, { size: 12.5, weight: 700, base: 'middle', color: v.th.muted });
  t.symbols.forEach((s, c) => text(v, s, mid(c), y + rowH / 2 + 1, { size: 13, weight: 700, mono: true, base: 'middle', align: 'center' }));
  t.rows.forEach((row, i) => {
    const ry = y + (i + 1) * rowH;
    const mark = `${row.start ? '→' : ' '}${row.accept ? '◎' : ' '}${row.name}`;
    text(v, mark, x + 8, ry + rowH / 2 + 1, { size: 12.5, weight: 700, mono: true, base: 'middle', maxWidth: nameW - 8 });
    row.cells.forEach((cell, c) => text(v, cell, mid(c), ry + rowH / 2 + 1, { size, mono: true, base: 'middle', align: 'center', maxWidth: colW - 4 }));
    g.save();
    g.strokeStyle = v.th.grid;
    g.beginPath();
    g.moveTo(x, ry + rowH);
    g.lineTo(x + w, ry + rowH);
    g.stroke();
    g.restore();
  });
  return tableHeight(n, rowH);
}

export function drawNfa(v: View, r: Rect, n: Nfa, o: NfaOptions = {}): void {
  const g = v.g;
  panel(v, r);
  const x = asDiagram(n);
  g.save();
  const font = monoFont(13, 600);
  g.font = font;
  const lay = nfaLayout(r, n, (s) => g.measureText(s).width);
  const gm = lay.gm;
  drawDfa(g, v.th, x.d, lay, {
    currents: members(o.active ?? 0),
    currentSeries: o.series ?? 0,
    marked: members(o.marked ?? 0),
    actives: o.used?.map((a) => ({ from: a.from, sym: x.column(a) })),
    mono: font.replace(/^.*?px /, ''),
  });
  g.restore();
  if (o.pick === undefined) return;
  lay.centers.forEach((p, q) => {
    if (has(o.pick!, q)) v.hit(`node${q}`, { x: p.x - gm.r - 4, y: p.y - gm.r - 4, w: 2 * gm.r + 8, h: 2 * gm.r + 8 }, v.tr('nodeAria', { q: `q${q}` }));
  });
}

export interface DeaOptions {
  current?: number | null;
  marked?: number | null;
  active?: { from: number; sym: number } | null;
  /** Mengen unter den Kreisen. */
  sets: readonly Mask[];
  /** Zahl der schon entdeckten Zustände und gefüllten Zellen (Zeile für Zeile). */
  known?: number;
  filled?: number;
  series?: number;
}

/** Einpassen mit etwas Luft unten: Dort landen Schleifen, wenn oben ein Pfeil ankommt. */
export const deaFit = (r: Rect, d: Dfa): DfaGeom => dfaFit({ ...r, h: r.h - 18 }, d);

/** DEA als Diagramm; nur entdeckte Zustände und schon gefüllte Pfeile. */
export function drawDea(v: View, r: Rect, full: Dfa, o: DeaOptions): void {
  const g = v.g;
  panel(v, r);
  const known = o.known ?? full.states.length;
  const filled = o.filled ?? Infinity;
  const k = full.alphabet.length;
  const d: Dfa = {
    ...full,
    states: full.states.slice(0, known),
    delta: full.delta.slice(0, known).map((row, i) => row.map((t, s) => (i * k + s < filled ? t : null))),
  };
  g.save();
  // Die Anordnung bleibt beim Wachsen stehen: eingepasst wird immer der fertige DEA
  const gm = deaFit(r, full);
  const font = monoFont(13, 600);
  g.font = font;
  const names = o.sets.slice(0, known).map(setShort);
  const lay = layoutDfa(d, gm, (s) => g.measureText(s).width, (s) => d.alphabet[s]!, r, names);
  drawDfa(g, v.th, d, lay, {
    current: o.current,
    currentSeries: o.series ?? 0,
    marked: o.marked === null || o.marked === undefined ? [] : [o.marked],
    active: o.active,
    names,
    mono: font.replace(/^.*?px /, ''),
    stateLabels: o.sets.map((_, i) => dfaName(o.sets, i)),
  });
  g.restore();
}

/** Raster aus Kärtchen (Name und Menge) für große DEA; gibt die Höhe zurück. */
export function drawSetGrid(v: View, r: Rect, sets: readonly Mask[], accept: readonly boolean[], o: { current?: number | null; next?: number | null; known?: number } = {}): number {
  const g = v.g;
  const known = o.known ?? sets.length;
  const cols = Math.max(2, Math.min(4, Math.floor(r.w / 112)));
  const rows = Math.ceil(sets.length / cols);
  const gap = 4;
  const h = Math.min(sets.length > 8 ? 38 : 54, (r.h - (rows - 1) * gap) / rows);
  const w = (r.w - (cols - 1) * gap) / cols;
  sets.slice(0, known).forEach((m, i) => {
    const b: Rect = { x: r.x + (i % cols) * (w + gap), y: r.y + Math.floor(i / cols) * (h + gap), w, h };
    const on = o.current === i;
    const nxt = o.next === i;
    const col = on ? v.th.series[0]! : nxt ? v.th.series[4]! : v.th.text;
    g.save();
    roundRect(g, b.x, b.y, b.w, b.h, 7);
    g.fillStyle = withAlpha(col, on ? (v.th.dark ? 0.4 : 0.22) : nxt ? 0.16 : v.th.dark ? 0.07 : 0.035);
    g.fill();
    g.strokeStyle = withAlpha(col, on || nxt ? 1 : 0.3);
    g.lineWidth = on ? 2.6 : nxt ? 2 : 1;
    g.setLineDash(nxt && !on ? [5, 3] : []);
    g.stroke();
    if (accept[i]) {
      g.setLineDash([]);
      g.lineWidth = 1;
      roundRect(g, b.x + 3, b.y + 3, b.w - 6, b.h - 6, 5);
      g.stroke();
    }
    g.restore();
    const two = h >= 30 && members(m).length > 2;
    const name = `${dfaName(sets, i)}${on ? ' ▼' : ''}`;
    text(v, name, b.x + 7, b.y + b.h / 2 + 1, { size: 12.5, weight: 700, mono: true, base: 'middle' });
    const label = m ? members(m).map((q) => `q${q}`).join(',') : dfaName(sets, i);
    if (!m) return;
    const room = b.w - 34;
    const full = `{${label}}`;
    if (two && measure(v, full, 11.5, 400, true) > room) {
      const list = members(m);
      const cut = Math.ceil(list.length / 2);
      const lines = [`{${list.slice(0, cut).map((q) => `q${q}`).join(',')},`, `${list.slice(cut).map((q) => `q${q}`).join(',')}}`];
      lines.forEach((ln, n) => text(v, ln, b.x + b.w - 7, b.y + b.h / 2 + 1 + (n - 0.5) * 13, { size: 11.5, mono: true, align: 'right', base: 'middle', maxWidth: room }));
    } else text(v, full, b.x + b.w - 7, b.y + b.h / 2 + 1, { size: 11.5, mono: true, align: 'right', base: 'middle', maxWidth: room });
  });
  return Math.min(r.h, rows * (h + gap) - gap);
}

/** Eingabeband: gelesene Zeichen, nächstes Zeichen markiert, antippbar (`pos<i>`). */
export function drawTape(v: View, x: number, y: number, w: number, word: string, pos: number | null, tap = true): number {
  const g = v.g;
  const n = Math.max(1, word.length);
  const h = 30;
  const cell = Math.min(34, w / n);
  if (!word) {
    text(v, v.tr('emptyWord'), x, y + h / 2 + 1, { size: 14, base: 'middle', color: v.th.muted });
    return h;
  }
  [...word].forEach((c, i) => {
    const r: Rect = { x: x + i * cell, y, w: cell, h };
    const next = i === pos;
    const read = pos !== null && i < pos;
    const col = next ? v.th.series[3]! : read ? v.th.series[0]! : v.th.text;
    g.save();
    roundRect(g, r.x + 1, r.y, r.w - 2, r.h, 5);
    g.fillStyle = withAlpha(col, next ? (v.th.dark ? 0.36 : 0.22) : read ? (v.th.dark ? 0.24 : 0.12) : v.th.dark ? 0.08 : 0.04);
    g.fill();
    g.strokeStyle = withAlpha(col, next ? 1 : 0.4);
    g.lineWidth = next ? 2.4 : 1;
    g.stroke();
    g.restore();
    text(v, c, r.x + r.w / 2, r.y + h / 2 + 1, { size: 16, weight: 700, mono: true, align: 'center', base: 'middle' });
    if (tap) v.hit(`pos${i + 1}`, r, v.tr('tapeAria', { k: i + 1 }));
  });
  return h;
}

/** Knöpfe zum Schreiben des Wortes (`adda`, `addb`, `del`); gibt die Höhe zurück. */
export function wordKeys(v: View, x: number, y: number, word: string, max: number): number {
  const h = v.compact ? 44 : 32;
  const w = v.compact ? 58 : 48;
  [
    { id: 'adda', label: '+ a', aria: v.tr('addAria', { c: 'a' }), disabled: word.length >= max },
    { id: 'addb', label: '+ b', aria: v.tr('addAria', { c: 'b' }), disabled: word.length >= max },
    { id: 'del', label: '⌫', aria: v.tr('delAria'), disabled: !word },
  ].forEach((q, i) => {
    const r: Rect = { x: x + i * (w + 6), y, w, h };
    chip(v, r, q.label, { disabled: q.disabled });
    if (!q.disabled) v.hit(q.id, r, q.aria);
  });
  return h;
}

/** Breite der Zeichen-Knöpfe. */
export const keysWidth = (compact: boolean): number => (compact ? 58 : 48) * 3 + 12;
