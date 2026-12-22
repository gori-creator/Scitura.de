/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Karten, Knöpfe.
 * Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { drawCodePanel, monoFont, ROLE_STYLE, roleColor, type Role } from '../../../sim-core/info';

export type Lang = 'de' | 'en';

/** Farbschema (`ctx.theme`). */
export type Theme = SimContext<unknown>['theme'];

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern {name}. */
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** Tippfläche anmelden (Rechteck in Bühnenkoordinaten); mit Beschriftung auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Bewegung reduzieren. */
  still: boolean;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  /** Bild aus `images` oder `null` (dann zeichnet die Ansicht die Ersatzgrafik). */
  image: (key: string) => HTMLImageElement | null;
}

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number | string;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
  mono?: boolean;
}

export function font(v: View, size: number, weight: number | string = 400): string {
  return `${weight} ${size}px ${v.th.font}`;
}

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  const size = Math.max(11, o.size ?? 13);
  g.font = o.mono ? monoFont(size, o.weight === 700 || o.weight === 'bold' ? 700 : 400) : font(v, size, o.weight ?? 400);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

export function measure(v: View, s: string, size = 13, weight: number | string = 400, mono = false): number {
  const g = v.g;
  g.save();
  g.font = mono ? monoFont(size, weight === 700 ? 700 : 400) : font(v, Math.max(11, size), weight);
  const w = g.measureText(s).width;
  g.restore();
  return w;
}

/** Text an Wortgrenzen umbrechen. */
export function wrap(v: View, s: string, width: number, size = 13, weight: number | string = 400, mono = false): string[] {
  const lines: string[] = [];
  for (const para of s.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(v, next, size, weight, mono) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

/**
 * Absatz mit Umbruch; wird bei `maxLines` kleiner (nicht unter 11 px) und
 * notfalls mit „…“ gekürzt. Gibt die belegte Höhe zurück.
 */
export function paragraph(
  v: View,
  s: string,
  x: number,
  y: number,
  width: number,
  o: {
    size?: number;
    color?: string;
    weight?: number | string;
    maxLines?: number;
    mono?: boolean;
  } = {},
): number {
  let size = o.size ?? 13;
  let lines = wrap(v, s, width, size, o.weight, o.mono);
  while (o.maxLines !== undefined && lines.length > o.maxLines && size > 11) {
    size = Math.max(11, size - 0.5);
    lines = wrap(v, s, width, size, o.weight, o.mono);
  }
  if (o.maxLines !== undefined && lines.length > o.maxLines) {
    lines = lines.slice(0, o.maxLines);
    lines[lines.length - 1] += ' …';
  }
  const lh = Math.round(size * 1.4);
  lines.forEach((ln, i) =>
    text(v, ln, x, y + size + i * lh - 2, {
      size,
      color: o.color,
      weight: o.weight,
      mono: o.mono,
    }),
  );
  return lines.length * lh;
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

/** Knopf bzw. Reiter auf der Zeichenfläche. */
export function chip(
  v: View,
  r: Rect,
  label: string,
  o: {
    active?: boolean;
    accent?: string;
    mark?: 'ok' | 'no' | null;
    size?: number;
    disabled?: boolean;
  } = {},
): void {
  const g = v.g;
  const accent = o.accent ?? v.th.series[0]!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 9);
  g.fillStyle = o.active ? withAlpha(accent, v.th.dark ? 0.28 : 0.14) : withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = o.active ? accent : withAlpha(v.th.text, 0.22);
  g.lineWidth = o.active ? 2 : 1;
  g.stroke();
  g.restore();
  const markW = o.mark ? 16 : 0;
  const size = o.size ?? 13;
  text(v, label, r.x + r.w / 2 - markW / 2, r.y + r.h / 2, {
    size,
    weight: 600,
    align: 'center',
    base: 'middle',
    color: o.disabled ? v.th.muted : v.th.text,
  });
  if (o.mark) {
    const ok = o.mark === 'ok';
    const lw = measure(v, label, size, 600);
    text(v, ok ? '✓' : '✗', r.x + r.w / 2 - markW / 2 + lw / 2 + 10, r.y + r.h / 2, {
      size: 15,
      weight: 700,
      align: 'center',
      base: 'middle',
      color: ok ? v.th.series[2]! : v.th.series[1]!,
    });
  }
}

/** Kleine Überschrift über einem Bereich. */
export function heading(v: View, s: string, x: number, y: number, color?: string): void {
  text(v, s, x, y, { size: 12.5, weight: 700, color: color ?? v.th.muted });
}

/* ------------------------------------------------------------------ */
/* Liste                                                               */
/* ------------------------------------------------------------------ */

export interface ListOptions {
  values: readonly number[];
  roles?: readonly (Role | null)[];
  /** Bereich, in dem x noch liegen kann; der Rest wird blass und durchgestrichen. */
  range?: { l: number; r: number };
  ptrs?: readonly { index: number; label: string }[];
  /** Hervorgehobener Platz des gesuchten Elements (nur Rahmen unten). */
  target?: number;
}

export interface ListCells {
  cells: Rect[];
  rows: number;
  /** Unterkante der Liste samt Index und Zeigern. */
  bottom: number;
}

/** Spaltenzahl und Zellgröße für n Elemente in der Breite `w` (eine Zeile, wenn 24 px je Element reichen). */
export function listGrid(n: number, w: number): { cols: number; cell: number; rows: number; h: number; gap: number } {
  if (n <= 0) return { cols: 1, cell: 24, rows: 0, h: 24, gap: 22 };
  const cols = w / n >= 24 ? n : Math.max(1, Math.floor(w / 34));
  const cell = Math.min(46, w / cols);
  const rows = Math.ceil(n / cols);
  // Ab drei Zeilen (Handy) flacher, damit das Programm darunter ganz passt
  return { cols, cell, rows, h: Math.min(cell, rows > 2 ? 27 : 36), gap: rows > 2 ? 18 : 22 };
}

/** Höhe von `drawList` (Zeigerplatz nur bei einer Zeile). */
export function listHeight(n: number, w: number, pointers: boolean): number {
  const q = listGrid(n, w);
  return q.rows * (q.h + q.gap) - 6 + (pointers && q.rows === 1 ? 44 : 0);
}

/**
 * Liste als Zellen mit Wert und Index. Rollen sind an Farbe, Rahmen und
 * Zeichen erkennbar, ausgeschlossene Plätze am Strich. Passt die Liste nicht
 * in eine Zeile, wird sie umbrochen und die Zeiger entfallen (die Werte von
 * left, m und right stehen dann bei den Variablen).
 */
export function drawList(v: View, x: number, y: number, w: number, o: ListOptions): ListCells {
  const g = v.g;
  const n = o.values.length;
  const { cols, cell, rows, h, gap } = listGrid(n, w);
  const x0 = x + (w - cols * cell) / 2;
  const cells: Rect[] = [];
  for (let i = 0; i < n; i++) {
    const c: Rect = { x: x0 + (i % cols) * cell, y: y + Math.floor(i / cols) * (h + gap), w: cell, h };
    cells.push(c);
    const role = o.roles?.[i] ?? null;
    const out = o.range ? i < o.range.l || i > o.range.r : false;
    const color = role ? roleColor(v.th, role) : v.th.series[0]!;
    const faded = out && !role;
    g.save();
    roundRect(g, c.x + 1.5, c.y, c.w - 3, c.h, 5);
    g.fillStyle = role ? withAlpha(color, v.th.dark ? 0.45 : 0.28) : faded ? withAlpha(v.th.text, 0.03) : withAlpha(color, v.th.dark ? 0.26 : 0.13);
    g.fill();
    g.strokeStyle = role ? color : faded ? withAlpha(v.th.text, 0.2) : withAlpha(color, 0.7);
    g.lineWidth = role ? ROLE_STYLE[role].line : 1.2;
    g.setLineDash(role ? ROLE_STYLE[role].dash : []);
    g.stroke();
    g.setLineDash([]);
    if (faded) {
      g.strokeStyle = withAlpha(v.th.text, 0.28);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(c.x + 4, c.y + c.h - 3);
      g.lineTo(c.x + c.w - 4, c.y + 3);
      g.stroke();
    }
    g.restore();
    const size = cell >= 34 ? 15 : cell >= 28 ? 13 : 12;
    text(v, String(o.values[i]), c.x + c.w / 2, c.y + c.h / 2 + 0.5, { size, weight: role ? 700 : 400, mono: true, align: 'center', base: 'middle', color: faded ? v.th.muted : v.th.text });
    text(v, String(i), c.x + c.w / 2, c.y + c.h + 11, { size: 11, align: 'center', color: o.target === i ? v.th.text : v.th.muted, weight: o.target === i ? 700 : 400 });
  }
  let bottom = y + rows * (h + gap) - 6;
  if (rows === 1 && o.ptrs) {
    const byIndex = new Map<number, string[]>();
    for (const p of o.ptrs) byIndex.set(p.index, [...(byIndex.get(p.index) ?? []), p.label]);
    for (const [index, labels] of byIndex) {
      const c = cells[index];
      if (!c) continue;
      const px = c.x + c.w / 2;
      const top = c.y + c.h + 15;
      g.save();
      g.fillStyle = v.th.text;
      g.beginPath();
      g.moveTo(px, top);
      g.lineTo(px - 4, top + 6);
      g.lineTo(px + 4, top + 6);
      g.closePath();
      g.fill();
      g.restore();
      // Mehrere Zeiger auf einem Platz stehen untereinander; allein weicht left nach links und right nach rechts aus
      labels.forEach((label, k) => {
        const lw = measure(v, label, 12, 700, true);
        const align: CanvasTextAlign = labels.length > 1 ? 'center' : label === 'left' && px - lw > x ? 'right' : label === 'right' && px + lw < x + w ? 'left' : 'center';
        text(v, label, px + (align === 'right' ? 5 : align === 'left' ? -5 : 0), top + 16 + k * 11, { size: 12, weight: 700, mono: true, align });
      });
    }
    bottom += 44;
  }
  return { cells, rows, bottom };
}

/** Variablen als Schildchen in einer Zeile. */
export function drawVars(v: View, vars: readonly [string, string][], x: number, y: number, w: number): void {
  const size = v.compact ? 12 : 13;
  let cx = x;
  for (const [k, val] of vars) {
    const t = `${k} = ${val}`;
    const tw = measure(v, t, size, 700, true) + 12;
    if (cx + tw > x + w + 1) return;
    v.g.save();
    v.g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.1 : 0.06);
    roundRect(v.g, cx, y - 11, tw, 22, 6);
    v.g.fill();
    v.g.restore();
    text(v, t, cx + 6, y, { size, weight: 700, mono: true, base: 'middle' });
    cx += tw + 5;
  }
}

/** Einrückung von vier auf zwei Leerzeichen kürzen (schmale Bühne). */
export function narrowIndent(lines: readonly string[]): string[] {
  return lines.map((l) => {
    const lead = l.length - l.trimStart().length;
    return ' '.repeat(Math.round(lead / 2)) + l.slice(lead);
  });
}

/** Höhe eines Code-Felds mit Titel. */
export function codeHeight(lines: number, size: number): number {
  return Math.ceil((lines + 1.4) * size * 1.45 + 18);
}

/** Code-Feld; Schrift so groß, wie Höhe und Breite erlauben (nicht unter 11 px). */
export function drawCode(v: View, r: Rect, lines: readonly string[], active: number, title: string): void {
  const chars = Math.max(...lines.map((l) => l.length), 1);
  const size = Math.max(11, Math.min(15, (r.w - 46) / (chars * 0.62), (r.h - 18) / ((lines.length + 1.4) * 1.45)));
  drawCodePanel(v.g, v.th, { x: r.x, y: r.y, w: r.w, h: Math.min(r.h, codeHeight(lines.length, size)), lines, active, title, size, numbers: true });
}

/* ------------------------------------------------------------------ */
/* Diagramm                                                            */
/* ------------------------------------------------------------------ */

/** Schrittweite einer Achse aus {1, 2, 5} · 10^k, höchstens `maxTicks` Abschnitte. */
export function niceStep(max: number, maxTicks = 5): number {
  const raw = Math.max(max, 1e-9) / maxTicks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  for (const m of [1, 2, 5]) if (m * mag >= raw * (1 - 1e-9)) return m * mag;
  return 10 * mag;
}

export interface Axes {
  plot: Rect;
  X: (x: number) => number;
  Y: (y: number) => number;
}

/** Achsenkreuz ab 0 mit Gitter und Beschriftung; ganze Zahlen, y-Titel waagrecht über der Achse. */
export function drawAxes(v: View, box: Rect, o: { xmax: number; ymax: number; xLabel: string; yLabel: string }): Axes {
  const g = v.g;
  const ys = Math.max(1, niceStep(o.ymax));
  const top = Math.ceil(o.ymax / ys - 1e-9) * ys;
  const num = (x: number) => v.fmt.num(x, 0);
  g.save();
  g.font = font(v, 12);
  const left = Math.max(28, g.measureText(num(top)).width + 10);
  g.restore();
  const plot: Rect = { x: box.x + left, y: box.y + 22, w: box.w - left - 22, h: box.h - 22 - 36 };
  const X = (x: number) => plot.x + (x / o.xmax) * plot.w;
  const Y = (y: number) => plot.y + plot.h - (y / top) * plot.h;
  g.save();
  g.lineWidth = 1;
  for (let y = 0; y <= top + 1e-9; y += ys) {
    g.strokeStyle = y === 0 ? v.th.axis : v.th.grid;
    g.beginPath();
    g.moveTo(plot.x, Y(y));
    g.lineTo(plot.x + plot.w, Y(y));
    g.stroke();
    text(v, num(y), plot.x - 6, Y(y), { size: 12, color: v.th.muted, align: 'right', base: 'middle' });
  }
  const xs = Math.max(1, niceStep(o.xmax, plot.w > 330 ? 5 : 2));
  for (let x = 0; x <= o.xmax + 1e-9; x += xs) {
    g.strokeStyle = v.th.axis;
    g.beginPath();
    g.moveTo(X(x), plot.y + plot.h);
    g.lineTo(X(x), plot.y + plot.h + 4);
    g.stroke();
    // Letzte Zahl nicht über den Rand des Diagramms hinaus
    const half = measure(v, num(x), 12) / 2;
    text(v, num(x), Math.min(X(x), box.x + box.w - half), plot.y + plot.h + 6, { size: 12, color: v.th.muted, align: 'center', base: 'top' });
  }
  g.strokeStyle = v.th.axis;
  g.beginPath();
  g.moveTo(plot.x, plot.y);
  g.lineTo(plot.x, plot.y + plot.h);
  g.stroke();
  g.restore();
  text(v, o.yLabel, box.x, box.y + 12, { size: 12.5, weight: 600 });
  text(v, o.xLabel, plot.x + plot.w, plot.y + plot.h + 34, { size: 12.5, weight: 600, align: 'right' });
  return { plot, X, Y };
}

/** Linie durch Punkte, auf das Diagramm begrenzt. */
export function drawLine(v: View, a: Axes, pts: readonly [number, number][], color: string, dash: number[] = []): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(a.plot.x, a.plot.y - 2, a.plot.w + 3, a.plot.h + 4);
  g.clip();
  g.strokeStyle = color;
  g.lineWidth = 2.5;
  g.lineJoin = 'round';
  g.setLineDash(dash);
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(a.X(x), a.Y(y)) : g.moveTo(a.X(x), a.Y(y))));
  g.stroke();
  g.restore();
}

/** Marke auf einer Kurve: Kreis oder Quadrat, damit die Kurven auch ohne Farbe zu unterscheiden sind. */
export function drawDot(v: View, x: number, y: number, color: string, square = false, r = 5): void {
  const g = v.g;
  g.save();
  g.fillStyle = color;
  g.strokeStyle = v.th.bg;
  g.lineWidth = 2;
  g.beginPath();
  if (square) g.rect(x - r, y - r, 2 * r, 2 * r);
  else g.arc(x, y, r + 0.5, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
}
