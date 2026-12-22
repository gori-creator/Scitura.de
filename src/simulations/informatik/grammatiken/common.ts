/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Karten, Knöpfe.
 * Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { monoFont } from '../../../sim-core/info';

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

/**
 * Reihe(n) von Kästchen für Zeichenfolgen (Satzform, Wort): bricht um und
 * verkleinert die Kästchen, bis alles in die Breite passt. Gibt die belegte
 * Höhe zurück.
 */
export function symbolRow(
  v: View,
  r: { x: number; y: number; w: number },
  symbols: readonly string[],
  o: {
    size?: number;
    state?: (i: number) => 'plain' | 'active' | 'pick' | 'ok' | 'no' | 'next' | 'dim';
    hit?: (i: number) => { id: string; label: string } | null;
    center?: boolean;
    maxRows?: number;
  } = {},
): number {
  const size = o.size ?? 34;
  const gap = 4;
  let h = size;
  let fs = Math.round(h * 0.5);
  const widths = () => symbols.map((s) => Math.max(h, measure(v, s, fs, 700, true) + 16));
  const rowsOf = () => {
    const rows: number[][] = [[]];
    let used = 0;
    widths().forEach((w, i) => {
      if (used + w > r.w && rows[rows.length - 1]!.length) {
        rows.push([]);
        used = 0;
      }
      rows[rows.length - 1]!.push(i);
      used += w + gap;
    });
    return rows;
  };
  let rows = rowsOf();
  while (rows.length > (o.maxRows ?? 2) && h > 22) {
    h -= 2;
    fs = Math.max(11, Math.round(h * 0.5));
    rows = rowsOf();
  }
  const ws = widths();
  rows.forEach((row, k) => {
    const total = row.reduce((s, i) => s + ws[i]! + gap, -gap);
    let x = r.x + (o.center ? Math.max(0, (r.w - total) / 2) : 0);
    const y = r.y + k * (h + gap);
    for (const i of row) {
      const box = { x, y, w: ws[i]!, h };
      cell(v, box, symbols[i]!, o.state?.(i) ?? 'plain', fs);
      const t = o.hit?.(i);
      if (t) v.hit(t.id, box, t.label);
      x += box.w + gap;
    }
  });
  return rows.length * (h + gap) - gap;
}

/** Ein Kästchen mit Zeichen; Rollen haben Farbe UND Linienart bzw. Zeichen. */
export function cell(v: View, r: Rect, s: string, state: 'plain' | 'active' | 'pick' | 'ok' | 'no' | 'next' | 'dim', fs: number): void {
  const g = v.g;
  const th = v.th;
  const color = state === 'active' ? th.series[0]! : state === 'pick' ? th.series[4]! : state === 'ok' ? th.series[2]! : state === 'no' ? th.series[1]! : state === 'next' ? th.series[3]! : null;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 7);
  g.fillStyle = color ? withAlpha(color, th.dark ? 0.3 : 0.15) : withAlpha(th.text, th.dark ? 0.07 : 0.035);
  g.fill();
  g.strokeStyle = color ?? withAlpha(th.text, state === 'dim' ? 0.15 : 0.32);
  g.lineWidth = state === 'active' || state === 'pick' ? 2.6 : color ? 2 : 1;
  g.setLineDash(state === 'next' ? [4, 3] : state === 'no' ? [2, 2] : []);
  g.stroke();
  g.restore();
  text(v, s, r.x + r.w / 2, r.y + r.h / 2 + 1, { size: fs, weight: 700, mono: true, align: 'center', base: 'middle', color: state === 'dim' ? th.muted : th.text });
}

/** Zeile aus Chips nebeneinander; gibt die belegte Höhe zurück. */
export function chipRow(
  v: View,
  r: { x: number; y: number; w: number },
  items: { id: string; label: string; aria?: string; active?: boolean; disabled?: boolean; mark?: 'ok' | 'no' | null; mono?: boolean }[],
  h = 34,
  size = 13,
): number {
  const gap = 6;
  let x = r.x;
  let y = r.y;
  for (const it of items) {
    const w = Math.min(r.w, Math.max(h, measure(v, it.label, size, 600) + 22 + (it.mark ? 16 : 0)));
    if (x + w > r.x + r.w + 0.5 && x > r.x) {
      x = r.x;
      y += h + gap;
    }
    const box = { x, y, w, h };
    chip(v, box, it.label, { active: it.active, disabled: it.disabled, mark: it.mark, size });
    if (!it.disabled) v.hit(it.id, box, it.aria ?? it.label);
    x += w + gap;
  }
  return items.length ? y + h - r.y : 0;
}

/** Zweisprachiger Satz im Bild. */
export const t = (v: { lang: Lang }, de: string, en: string): string => (v.lang === 'de' ? de : en);

/** „1 Schritt“, „3 Schritte“. */
export const stepCount = (lang: Lang, n: number): string => (lang === 'de' ? `${n} ${n === 1 ? 'Schritt' : 'Schritte'}` : `${n} ${n === 1 ? 'step' : 'steps'}`);
