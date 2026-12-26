/**
 * Gemeinsame Zeichenhilfen aller Ansichten: Schrift, Umbruch, Flächen,
 * Meldung, Legende, Aufteilung der Bühne. Farben nur aus dem Farbschema.
 * Zahlen werden hier in der Sprache der Seite geschrieben.
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { formula, hasMath, segments, type FormulaBox } from './math';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];
export const L = (de: string, en: string) => ({ de, en });
export type Txt = { de: string; en: string };

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  lang: Lang;
  fmt: Formatter;
  /** Text in der Seitensprache. */
  say: (de: string, en: string) => string;
  /** Tippfläche anmelden (auch für die Tastatur, mit Beschriftung). */
  hit: (id: string, r: Rect, label: string) => void;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  /** Ergebnisse verdeckt (Aufgabenlink). */
  veiled: boolean;
  image: (key: string) => HTMLImageElement | null;
  /** Fläche zum Antippen mit Ort: liefert die Parameter, die dabei gesetzt werden. */
  pick: (r: Rect, set: (px: number, py: number) => Record<string, unknown>) => void;
  /** Unterkante der Überschrift (setzt `titleRow`). */
  top?: number;
}

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
  mono?: boolean;
}

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
export const fontOf = (v: View, size: number, weight = 400, mono = false): string => `${weight} ${Math.max(11, size)}px ${mono ? MONO : v.th.font}`;

/** Zerlegt „F_res“ in Grundzeichen und Index („res“ wird tiefgestellt gezeichnet). */
export function subParts(s: string): { s: string; sub: boolean }[] {
  return s
    .split(/(_[A-Za-z0-9]+)/)
    .filter(Boolean)
    .map((p) => (p.length > 1 && p.startsWith('_') ? { s: p.slice(1), sub: true } : { s: p, sub: false }));
}

const subFont = (v: View, size: number, weight: number, mono: boolean): string => fontOf(v, size * 0.82, weight, mono);

function measurePlain(v: View, s: string, size = 13, weight = 400, mono = false): number {
  v.g.save();
  let w = 0;
  for (const p of subParts(s)) {
    v.g.font = p.sub ? subFont(v, size, weight, mono) : fontOf(v, size, weight, mono);
    w += v.g.measureText(p.s).width;
  }
  v.g.restore();
  return w;
}

function textPlain(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  g.font = fontOf(v, o.size ?? 13, o.weight, o.mono);
  g.fillStyle = o.color ?? v.th.text;
  g.textBaseline = o.base ?? 'alphabetic';
  const parts = subParts(s);
  if (parts.length < 2) {
    g.textAlign = o.align ?? 'left';
    g.fillText(s, x, y);
  } else {
    const size = o.size ?? 13;
    const width = measurePlain(v, s, size, o.weight, o.mono);
    let px = o.align === 'center' ? x - width / 2 : o.align === 'right' ? x - width : x;
    g.textAlign = 'left';
    for (const p of parts) {
      g.font = p.sub ? subFont(v, size, o.weight ?? 400, o.mono ?? false) : fontOf(v, size, o.weight, o.mono);
      g.fillText(p.s, px, p.sub ? y + size * 0.18 : y);
      px += g.measureText(p.s).width;
    }
  }
  g.restore();
}

/** Formel einer Zeile setzen (Größe, Schrift und Farbe wie der Text daneben). */
function mathBox(v: View, src: string, size: number, weight: number, color: string): FormulaBox {
  const s = Math.max(11, size);
  return formula(v.g, src, { size: s * 1.04, font: v.th.font, mathFont: v.th.mathFont ?? v.th.font, color, weight });
}

export function measure(v: View, s: string, size = 13, weight = 400, mono = false): number {
  if (!hasMath(s)) return measurePlain(v, s, size, weight, mono);
  v.g.save();
  const w = segments(s).reduce((sum, p) => sum + (p.math ? mathBox(v, p.s, size, weight, v.th.text).w : measurePlain(v, p.s, size, weight, mono)), 0);
  v.g.restore();
  return w;
}

/** Ober- und Unterlänge einer Zeile, bezogen auf die Grundlinie. */
export function lineBox(v: View, s: string, size = 13, weight = 400): { asc: number; desc: number } {
  let asc = size * 0.78;
  let desc = size * 0.24;
  v.g.save();
  for (const p of segments(s)) {
    if (!p.math) continue;
    const b = mathBox(v, p.s, size, weight, v.th.text);
    asc = Math.max(asc, b.asc);
    desc = Math.max(desc, b.desc);
  }
  v.g.restore();
  return { asc, desc };
}

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  if (!hasMath(s)) return textPlain(v, s, x, y, o);
  const size = o.size ?? 13;
  const weight = o.weight ?? 400;
  const width = measure(v, s, size, weight, o.mono);
  let px = o.align === 'center' ? x - width / 2 : o.align === 'right' ? x - width : x;
  const base = o.base === 'middle' ? y + size * 0.34 : y;
  for (const p of segments(s)) {
    if (p.math) {
      v.g.save();
      const b = mathBox(v, p.s, size, weight, o.color ?? v.th.text);
      b.draw(v.g, px, base);
      v.g.restore();
      px += b.w;
    } else {
      textPlain(v, p.s, px, base, { ...o, align: 'left', base: 'alphabetic' });
      px += measurePlain(v, p.s, size, weight, o.mono);
    }
  }
}

/** Schriftgröße so weit verkleinern, dass `s` in die Breite passt (mindestens 11 px). */
export function fitSize(v: View, s: string, width: number, size: number, weight = 400, mono = false): number {
  let k = size;
  while (k > 11 && measure(v, s, k, weight, mono) > width) k -= 0.5;
  return k;
}

/** Umbruch an Wortgrenzen; Formeln, „a = 2“ und „Δt = 1 s“ bleiben zusammen. */
export function wrap(v: View, s: string, width: number, size = 13, weight = 400, mono = false): string[] {
  const maths: string[] = [];
  const masked = s.replace(/\$[^$]*\$/g, (m) => `\u0001${maths.push(m) - 1}\u0001`);
  const restore = (t: string) => t.replace(/\u0001(\d+)\u0001/g, (_, i) => maths[Number(i)]!);
  const glued = masked.replace(/ ([=≈·×]) /g, '\u00a0$1\u00a0').replace(/(\d) (m|km|cm|%|Schritte|steps)(?=[\s.,;:!?)]|$)/g, '$1\u00a0$2');
  const lines: string[] = [];
  for (const para of glued.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(v, restore(next), size, weight, mono) > width) {
        lines.push(restore(line));
        line = word;
      } else line = next;
    }
    lines.push(restore(line));
  }
  return lines;
}

/** Zeilen untereinander; hohe Formeln bekommen mehr Platz. Gibt die Höhe zurück. */
export function lineHeights(v: View, lines: readonly string[], size: number, weight = 400): { asc: number; h: number }[] {
  return lines.map((ln) => {
    const b = lineBox(v, ln, size, weight);
    const h = Math.round(size * 1.38);
    const need = hasMath(ln) ? b.asc + b.desc + 3 : h;
    return need > h ? { asc: b.asc + 1.5, h: Math.ceil(need) } : { asc: size - 1, h };
  });
}

/** Absatz; gibt die belegte Höhe zurück. Wird bei Bedarf bis 11,5 px kleiner. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: TextOptions & { maxLines?: number } = {}): number {
  let size = o.size ?? 13;
  let lines = wrap(v, s, width, size, o.weight, o.mono);
  while (o.maxLines !== undefined && lines.length > o.maxLines && size > 11.5) {
    size -= 0.5;
    lines = wrap(v, s, width, size, o.weight, o.mono);
  }
  let used = 0;
  lineHeights(v, lines, size, o.weight).forEach((l, i) => {
    // Eine lange Formel lässt sich nicht umbrechen: diese Zeile kleiner setzen
    const own = fitSize(v, lines[i]!, width, size, o.weight);
    text(v, lines[i]!, x, y + used + l.asc, { ...o, size: own, base: 'alphabetic' });
    used += l.h;
  });
  return used;
}

export function panel(v: View, r: Rect, fill = 0.03): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? fill * 2 : fill);
  g.fill();
  g.restore();
}

export const card = (v: View, r: Rect, accent?: string): void => drawCard(v.g, r, v.th, accent);

export function box(v: View, r: Rect, color: string, o: { active?: boolean; fill?: number; dash?: boolean } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 7);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(color, o.fill ?? (o.active ? 0.26 : 0.12));
  g.fill();
  g.strokeStyle = o.active ? color : withAlpha(color, 0.6);
  g.lineWidth = o.active ? 2.5 : 1.2;
  if (o.dash) g.setLineDash([5, 4]);
  g.stroke();
  g.restore();
}

export interface Key {
  label: string;
  color: string;
  dash?: boolean;
  dot?: boolean;
}
/** Legende über einem Diagramm (damit keine Schrift auf den Linien liegt). Gibt die Höhe zurück. */
export function legend(v: View, x: number, y: number, w: number, keys: readonly Key[]): number {
  let cx = x;
  let cy = y + 8;
  const g = v.g;
  for (const k of keys) {
    const tw = measure(v, k.label, 12) + 26;
    if (cx > x && cx + tw > x + w) {
      cx = x;
      cy += 17;
    }
    g.save();
    g.strokeStyle = g.fillStyle = k.color;
    g.lineWidth = 2.5;
    if (k.dash) g.setLineDash([4, 3]);
    g.beginPath();
    if (k.dot) g.arc(cx + 8, cy, 4, 0, Math.PI * 2);
    else {
      g.moveTo(cx, cy);
      g.lineTo(cx + 16, cy);
    }
    if (k.dot) g.fill();
    else g.stroke();
    g.restore();
    text(v, k.label, cx + 20, cy, { size: 12, base: 'middle' });
    cx += tw + 8;
  }
  return cy - y + 10;
}

/** Überschriftzeile der Ansicht; merkt sich, wie tief sie reicht. */
export function titleRow(v: View, s: string, w: number, right = ''): void {
  const rw = right && !v.compact ? measure(v, right, 13, 600) + 16 : 0;
  const size = fitSize(v, s, w - 16 - rw, v.compact ? 14 : 16, 700);
  const a = lineBox(v, s, size, 700);
  const b = rw ? lineBox(v, right, 13, 600) : a;
  const base = Math.max(21, 3 + Math.max(a.asc, b.asc));
  text(v, s, 8, base, { size, weight: 700 });
  if (rw) text(v, right, w - 8, base, { size: 13, weight: 600, align: 'right', color: v.th.muted });
  v.top = Math.max(30, Math.ceil(base + Math.max(a.desc, b.desc) + 5));
}

export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}

/** Meldung am unteren Rand; gibt die Oberkante zurück. */
export function footer(v: View, r: Rect, m: Message): number {
  const col = m.tone === 'ok' ? v.th.series[2]! : m.tone === 'no' ? v.th.series[1]! : v.th.series[0]!;
  const w = r.w - 16;
  let size = v.compact ? 12.5 : 13.5;
  const min = v.compact ? 68 : 48;
  const max = v.compact ? 96 : 66;
  const label = (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '') + m.text;
  const set = () => {
    const lines = wrap(v, label, w - 22, size, 600);
    const hs = lineHeights(v, lines, size, 600);
    return { lines, hs, used: hs.reduce((s, l) => s + l.h, 0) };
  };
  let t = set();
  while (size > 11 && t.used > max - 8) {
    size -= 0.5;
    t = set();
  }
  const h = Math.max(min, t.used + 8);
  const y = r.h - h - 6;
  const g = v.g;
  g.save();
  roundRect(g, 8, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(8, y + 7, 3, h - 14);
  g.restore();
  let cy = y + (h - t.used) / 2;
  t.lines.forEach((ln, i) => {
    text(v, ln, 20, cy + t.hs[i]!.asc, { size, weight: 600 });
    cy += t.hs[i]!.h;
  });
  return y - 8;
}

export interface Areas {
  /** Arbeitsfläche der Ansicht */
  main: Rect;
  /** Zwei Fotokacheln (breit: Spalte rechts, schmal: nebeneinander unten) */
  tiles: [Rect, Rect];
}
/** Teilt die Fläche zwischen Überschrift und Meldung auf. */
export function areas(v: View, r: Rect, bottom: number): Areas {
  const top = v.top ?? 30;
  if (v.compact) {
    const th = Math.min(122, Math.max(96, (bottom - top) * 0.2));
    const tw = (r.w - 24) / 2;
    const y = bottom - th;
    return {
      main: { x: 8, y: top, w: r.w - 16, h: y - top - 8 },
      tiles: [
        { x: 8, y, w: tw, h: th },
        { x: 16 + tw, y, w: tw, h: th },
      ],
    };
  }
  const side = Math.min(206, r.w * 0.27);
  const x = r.w - side - 8;
  const th = (bottom - top - 8) / 2;
  return {
    main: { x: 8, y: top, w: x - 18, h: bottom - top },
    tiles: [
      { x, y: top, w: side, h: th },
      { x, y: top + th + 8, w: side, h: th },
    ],
  };
}

/**
 * Eine Tabellenspalte mit einheitlichen Nachkommastellen: so viele, wie der
 * genaueste Wert (höchstens `max`) braucht. Texte bleiben unverändert.
 */
export function column(v: View, values: readonly (number | string)[], max = 4): string[] {
  let d = 0;
  for (const x of values) {
    if (typeof x !== 'number' || !Number.isFinite(x)) continue;
    while (d < max && Math.abs(Math.round(x * 10 ** max) / 10 ** max - Math.round(x * 10 ** d) / 10 ** d) > 0.4 / 10 ** max) d++;
  }
  return values.map((x) => (typeof x === 'string' ? x : v.fmt.fixed(x, d)));
}

/** Zahl für die Anzeige: höchstens `d` Nachkommastellen, große Zahlen ohne Rest. */
export const nf = (v: View, x: number, d = 4): string => v.fmt.num(x, Math.abs(x) >= 1000 ? Math.min(d, 1) : d);

/**
 * Ersatz für Tabelle und Wertekurve in Aufgabenlinks: Beides würde den
 * gesuchten Wert verraten.
 */
export function veilCard(v: View, r: Rect): void {
  panel(v, r, 0.04);
  const h = Math.min(r.h, 110);
  const box: Rect = { x: r.x, y: r.y + (r.h - h) / 2, w: r.w, h };
  text(v, '?', box.x + box.w / 2, box.y + 30, { size: 24, weight: 700, align: 'center', color: v.th.series[0]! });
  const s = v.say('Die Ergebnisse sind ausgeblendet, damit du selbst rechnen kannst.', 'The results are hidden so that you can do the calculation yourself.');
  wrap(v, s, box.w - 24, 13).forEach((ln, i) => text(v, ln, box.x + box.w / 2, box.y + 56 + i * 18, { size: 13, align: 'center', color: v.th.muted }));
}

/**
 * Arbeitsfläche senkrecht teilen: oben die Zeichnung, unten eine Tabelle mit
 * `rows` Zeilen. Die Tabelle bekommt höchstens den Anteil `max`.
 */
export function stack(main: Rect, tableH: number, max = 0.46, gap = 8): [Rect, Rect] {
  const h = Math.round(Math.min(tableH, main.h * max));
  return [
    { x: main.x, y: main.y, w: main.w, h: main.h - h - gap },
    { x: main.x, y: main.y + main.h - h, w: main.w, h },
  ];
}

/** Waagerecht in zwei gleich breite Spalten. */
export function halves(r: Rect, gap = 8): [Rect, Rect] {
  const w = (r.w - gap) / 2;
  return [
    { x: r.x, y: r.y, w, h: r.h },
    { x: r.x + w + gap, y: r.y, w, h: r.h },
  ];
}

/** Formelzeilen in einer getönten Fläche, zentriert; gibt die Höhe zurück. */
export function formulaBox(v: View, x: number, y: number, w: number, lines: readonly string[], size = 15): number {
  let k = size;
  while (k > 11 && lines.some((l) => measure(v, l, k, 700) > w - 20)) k -= 0.5;
  const rows = lines.flatMap((l) => (measure(v, l, k, 700) > w - 20 ? wrap(v, l, w - 20, k, 700) : [l]));
  const hs = lineHeights(v, rows, k, 700);
  const h = hs.reduce((s, l) => s + l.h, 0) + 10;
  panel(v, { x, y, w, h });
  let cy = y + 5;
  rows.forEach((l, i) => {
    text(v, l, x + w / 2, cy + hs[i]!.asc, { size: k, weight: 700, align: 'center' });
    cy += hs[i]!.h;
  });
  return h;
}

/** Höhe, die `formulaBox` belegen wird. */
export function formulaHeight(v: View, w: number, lines: readonly string[], size = 15): number {
  let k = size;
  while (k > 11 && lines.some((l) => measure(v, l, k, 700) > w - 20)) k -= 0.5;
  const rows = lines.flatMap((l) => (measure(v, l, k, 700) > w - 20 ? wrap(v, l, w - 20, k, 700) : [l]));
  return lineHeights(v, rows, k, 700).reduce((s, l) => s + l.h, 0) + 10;
}

export const fmtInt = (v: Pick<View, 'fmt'>, x: number): string => v.fmt.num(x, 0);

