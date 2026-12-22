/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Karten, Knöpfe,
 * Meldungsfeld und Wahrheitstabelle. Farben kommen nur aus dem Farbschema.
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { monoFont } from '../../../sim-core/info';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern {name} und {n|Einzahl|Mehrzahl}. */
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** Tippfläche anmelden; die Beschriftung macht sie auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label: string) => void;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  image: (key: string) => HTMLImageElement | null;
}

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
  mono?: boolean;
}

const fontFor = (v: View, size: number, weight: number, mono: boolean): string =>
  mono ? monoFont(size, weight >= 700 ? 700 : 400) : `${weight} ${Math.max(12, size)}px ${v.th.font}`;

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  g.font = fontFor(v, o.size ?? 13, o.weight ?? 400, o.mono ?? false);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

export function measure(v: View, s: string, size = 13, weight = 400, mono = false): number {
  v.g.save();
  v.g.font = fontFor(v, size, weight, mono);
  const w = v.g.measureText(s).width;
  v.g.restore();
  return w;
}

/** Größte Schrift (nicht unter `min`), mit der der Text in die Breite passt. */
export function fitSize(v: View, s: string, width: number, size: number, weight = 400, mono = false, min = 12): number {
  while (size > min && measure(v, s, size, weight, mono) > width) size -= 0.5;
  return size;
}

/** Klammerausdrücke zusammenhalten: Umbruch dann nur zwischen den Klammern. */
export const keepTerms = (s: string): string => s.replace(/\(([^()]*)\)/g, (m) => m.replace(/ /g, '\u00a0'));

/** Text an Wortgrenzen umbrechen. */
export function wrap(v: View, s: string, width: number, size = 13, weight = 400, mono = false): string[] {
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

export interface ParagraphOptions {
  size?: number;
  color?: string;
  weight?: number;
  maxLines?: number;
  mono?: boolean;
}

/** Absatz mit Umbruch; wird notfalls kleiner (nicht unter 12 px) und erst dann gekürzt. Gibt die Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: ParagraphOptions = {}): number {
  if (o.maxLines !== undefined && o.maxLines < 1) return 0;
  let size = o.size ?? 13;
  let lines = wrap(v, s, width, size, o.weight, o.mono);
  while (o.maxLines !== undefined && lines.length > o.maxLines && size > 12) {
    size = Math.max(12, size - 0.5);
    lines = wrap(v, s, width, size, o.weight, o.mono);
  }
  if (o.maxLines !== undefined && lines.length > o.maxLines) {
    lines = lines.slice(0, o.maxLines);
    lines[lines.length - 1] += ' …';
  }
  const lh = Math.round(size * 1.38);
  lines.forEach((ln, i) => text(v, ln, x, y + size + i * lh - 2, { size, color: o.color, weight: o.weight, mono: o.mono }));
  return lines.length * lh;
}

export function box(v: View, r: Rect, o: { color?: string; fill?: number; dash?: boolean; line?: number; radius?: number } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, o.radius ?? 9);
  g.fillStyle = withAlpha(o.color ?? v.th.text, o.fill ?? (v.th.dark ? 0.07 : 0.04));
  g.fill();
  g.strokeStyle = withAlpha(o.color ?? v.th.text, o.color ? 0.85 : 0.22);
  g.lineWidth = o.line ?? 1;
  g.setLineDash(o.dash ? [5, 3] : []);
  g.stroke();
  g.restore();
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

export interface Button {
  id: string;
  label: string;
  aria?: string;
  active?: boolean;
  disabled?: boolean;
}

export function chip(v: View, r: Rect, b: Button, size = 13): void {
  const accent = v.th.series[0]!;
  box(v, r, b.active ? { color: accent, fill: v.th.dark ? 0.28 : 0.14, line: 2 } : {});
  const s = fitSize(v, b.label, r.w - 14, size, 600);
  const style = { size: s, weight: 600, align: 'center', base: 'middle', color: b.disabled ? v.th.muted : v.th.text } as const;
  // Zu langes Wort mit Bindestrich („ENTWEDER-ODER“ am Handy) auf zwei Zeilen
  const cut = b.label.indexOf('-') + 1;
  if (cut > 1 && r.h >= 40 && measure(v, b.label, s, 600) > r.w - 8) {
    text(v, b.label.slice(0, cut), r.x + r.w / 2, r.y + r.h / 2 - s * 0.6, style);
    text(v, b.label.slice(cut), r.x + r.w / 2, r.y + r.h / 2 + s * 0.6, style);
  } else text(v, b.label, r.x + r.w / 2, r.y + r.h / 2, style);
  if (!b.disabled) v.hit(b.id, r, b.aria ?? (b.active ? `${b.label} ✓` : b.label));
}

/** Knöpfe in gleich breiten Spalten, mit Umbruch; gibt die Höhe zurück. */
export function buttonRow(v: View, x: number, y: number, w: number, buttons: readonly Button[], cols = buttons.length, h = v.compact ? 44 : 32): number {
  if (!buttons.length) return 0;
  const gap = 5;
  const bw = (w - gap * (cols - 1)) / cols;
  buttons.forEach((b, i) => chip(v, { x: x + (i % cols) * (bw + gap), y: y + Math.floor(i / cols) * (h + gap), w: bw, h }, b));
  const rows = Math.ceil(buttons.length / cols);
  return rows * h + (rows - 1) * gap;
}

export function heading(v: View, s: string, x: number, y: number): void {
  text(v, s, x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
}

export type Tone = 'plain' | 'ok' | 'no' | 'warn';
export const toneColor = (v: View, tone: Tone): string => v.th.series[tone === 'ok' ? 2 : tone === 'no' ? 1 : tone === 'warn' ? 3 : 0]!;

/** Meldungsfeld mit farbigem Rand und Zeichen; so hoch wie der Text. */
export function banner(v: View, x: number, y: number, w: number, message: string, tone: Tone, maxH = 200): number {
  const mark = tone === 'ok' ? '✓ ' : tone === 'no' ? '✗ ' : tone === 'warn' ? '! ' : '';
  let size = v.compact ? 13 : 14;
  let lines = wrap(v, mark + message, w - 18, size, 600);
  while (lines.length * size * 1.35 + 12 > maxH && size > 12) {
    size -= 0.5;
    lines = wrap(v, mark + message, w - 18, size, 600);
  }
  lines = lines.slice(0, Math.max(1, Math.floor((maxH - 8) / (size * 1.35))));
  const lh = size * 1.35;
  const h = Math.ceil(lines.length * lh + 14);
  box(v, { x, y, w, h }, { color: toneColor(v, tone), fill: v.th.dark ? 0.18 : 0.09, dash: tone === 'no', line: 1.5 });
  lines.forEach((ln, i) => text(v, ln, x + 9, y + 7 + lh / 2 + i * lh, { size, weight: 600, base: 'middle' }));
  return h;
}

/* --------------------------- Wahrheitstafel --------------------------- */

export interface Cell {
  text: string;
  /** Färbung: 1 wahr, 0 falsch, `null` neutral. */
  value?: 0 | 1 | null;
  mark?: 'ok' | 'no' | 'diff' | null;
  hit?: string;
  aria?: string;
}

export interface TableSpec {
  head: string[];
  rows: Cell[][];
  /** Ab dieser Spalte stehen Ergebnisse (senkrechter Trennstrich davor). */
  split: number;
  current?: number;
  /** Ganze Zeile antippbar: Kennung je Zeile. */
  rowHit?: (row: number) => { id: string; label: string };
  widths?: number[];
}

/** Tabelle so groß wie möglich in `r`; gibt die gezeichnete Höhe zurück. */
export function table(v: View, r: Rect, t: TableSpec, maxRow = 36, maxCol = 110): number {
  const n = t.head.length;
  const weights = t.widths ?? t.head.map(() => 1);
  const sum = weights.reduce((a, b) => a + b, 0);
  const unit = Math.min(maxCol, r.w / sum);
  const w = unit * sum;
  const x0 = r.x + (r.w - w) / 2;
  const xs: number[] = [];
  weights.reduce((x, k) => {
    xs.push(x);
    return x + k * unit;
  }, x0);
  const rh = Math.max(17, Math.min(maxRow, r.h / (t.rows.length + 1)));
  const size = Math.max(12, Math.min(16, rh * 0.55));
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.1 : 0.06);
  g.fillRect(x0, r.y, w, rh);
  g.restore();
  t.head.forEach((h, i) => {
    const cw = weights[i]! * unit;
    const s = fitSize(v, h, cw - 4, size, 700, true);
    text(v, h, xs[i]! + cw / 2, r.y + rh / 2, { size: s, weight: 700, mono: true, align: 'center', base: 'middle' });
  });
  // Eine gemeinsame Schriftgröße, damit „wahr“ und „falsch“ gleich groß stehen
  const body = Math.min(size, ...t.rows.flatMap((row) => row.map((c, i) => fitSize(v, c.text, weights[i]! * unit - 7, size, 700, true))));
  t.rows.forEach((row, j) => {
    const y = r.y + rh * (j + 1);
    if (t.current === j) {
      g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.3 : 0.2);
      g.fillRect(x0, y, w, rh);
    }
    row.forEach((c, i) => {
      const cw = weights[i]! * unit;
      const rr: Rect = { x: xs[i]! + 1.5, y: y + 1.5, w: cw - 3, h: rh - 3 };
      if (c.mark === 'ok' || c.mark === 'no' || c.mark === 'diff') {
        const col = v.th.series[c.mark === 'ok' ? 2 : c.mark === 'no' ? 1 : 3]!;
        box(v, rr, { color: col, fill: 0.18, line: 2, dash: c.mark !== 'ok', radius: 4 });
      } else if (i >= t.split && c.value === 1) {
        g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.26 : 0.16);
        g.fillRect(rr.x, rr.y, rr.w, rr.h);
      }
      const mark = c.mark === 'ok' ? ' ✓' : c.mark === 'no' ? ' ✗' : '';
      const full = mark && cw > 40 ? c.text + mark : c.text;
      const s = full === c.text ? body : fitSize(v, full, cw - 4, body, 700, true);
      text(v, full, rr.x + rr.w / 2, y + rh / 2 + 0.5, { size: s, weight: i >= t.split ? 700 : 400, mono: true, align: 'center', base: 'middle', color: c.text === '?' ? v.th.muted : v.th.text });
      if (c.hit) v.hit(c.hit, rr, c.aria ?? c.text);
    });
    if (t.rowHit) {
      const h = t.rowHit(j);
      v.hit(h.id, { x: x0, y, w, h: rh }, h.label);
    }
  });
  // Linien zuletzt; sie liegen zwischen den Zellen, nie unter Schrift
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.18);
  g.lineWidth = 1;
  g.beginPath();
  for (let j = 0; j <= t.rows.length + 1; j++) {
    g.moveTo(x0, r.y + rh * j);
    g.lineTo(x0 + w, r.y + rh * j);
  }
  g.stroke();
  if (t.split > 0 && t.split < n) {
    g.strokeStyle = withAlpha(v.th.text, 0.6);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(xs[t.split]!, r.y);
    g.lineTo(xs[t.split]!, r.y + rh * (t.rows.length + 1));
    g.stroke();
  }
  g.restore();
  return rh * (t.rows.length + 1);
}
