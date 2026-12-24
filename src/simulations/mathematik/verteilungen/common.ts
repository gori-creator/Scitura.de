/**
 * Gemeinsame Zeichenhilfen aller Ansichten: Schrift mit Hoch- und
 * Tiefstellung, Umbruch, Flächen, Meldung, Aufteilung der Bühne.
 * Farben nur aus dem Farbschema.
 */
import { drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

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
  /** Unterkante der Überschrift (setzt `titleRow`). */
  top?: number;
}

/** Was Meldungen und Ergebniszeilen brauchen (auch ohne Zeichenfläche). */
export type Base = Pick<View, 'fmt' | 'say' | 'veiled' | 'lang'>;

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
}

export const fontOf = (v: View, size: number, weight = 400): string => `${weight} ${Math.max(11, size)}px ${v.th.font}`;

export interface Part {
  s: string;
  mode: 0 | 1 | -1; // 0 normal, 1 hochgestellt, -1 tiefgestellt
}

/** „e^{−λ}“, „p^2“, „x_1“ in Grundzeichen, Hoch- und Tiefstellungen zerlegen. */
export function parts(s: string): Part[] {
  const out: Part[] = [];
  const re = /([_^])(?:\{([^}]*)\}|([A-Za-z0-9]))/g;
  let last = 0;
  for (let m = re.exec(s); m; m = re.exec(s)) {
    if (m.index > last) out.push({ s: s.slice(last, m.index), mode: 0 });
    out.push({ s: m[2] ?? m[3] ?? '', mode: m[1] === '^' ? 1 : -1 });
    last = re.lastIndex;
  }
  if (last < s.length) out.push({ s: s.slice(last), mode: 0 });
  return out;
}

const partFont = (v: View, p: Part, size: number, weight: number): string => fontOf(v, p.mode ? Math.max(11, size * 0.82) : size, weight);

export function measure(v: View, s: string, size = 13, weight = 400): number {
  v.g.save();
  let w = 0;
  for (const p of parts(s)) {
    v.g.font = partFont(v, p, size, weight);
    w += v.g.measureText(p.s).width;
  }
  v.g.restore();
  return w;
}

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  const size = o.size ?? 13;
  const weight = o.weight ?? 400;
  g.save();
  g.fillStyle = o.color ?? v.th.text;
  g.textBaseline = o.base ?? 'alphabetic';
  const list = parts(s);
  if (list.every((p) => p.mode === 0)) {
    g.font = fontOf(v, size, weight);
    g.textAlign = o.align ?? 'left';
    g.fillText(s, x, y);
  } else {
    const width = measure(v, s, size, weight);
    let px = o.align === 'center' ? x - width / 2 : o.align === 'right' ? x - width : x;
    g.textAlign = 'left';
    for (const p of list) {
      g.font = partFont(v, p, size, weight);
      g.fillText(p.s, px, y + (p.mode === 1 ? -size * 0.36 : p.mode === -1 ? size * 0.18 : 0));
      px += g.measureText(p.s).width;
    }
  }
  g.restore();
}

/** Schriftgröße verkleinern, bis `s` in die Breite passt (mindestens 11 px). */
export function fitSize(v: View, s: string, width: number, size: number, weight = 400): number {
  let k = size;
  while (k > 11 && measure(v, s, k, weight) > width) k -= 0.5;
  return k;
}

/** Umbruch an Wortgrenzen; „a = 2“ und Zahl mit Einheit bleiben zusammen. */
export function wrap(v: View, s: string, width: number, size = 13, weight = 400): string[] {
  const glued = s.replace(/ ([=≈·×≤≥<>]) /g, '\u00a0$1\u00a0').replace(/(\d) (%|s|h|min)(?=[\s.,;:!?)]|$)/g, '$1\u00a0$2');
  const lines: string[] = [];
  for (const para of glued.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(v, next, size, weight) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

/** Absatz; gibt die belegte Höhe zurück. Wird bei Bedarf bis 11,5 px kleiner. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: TextOptions & { maxLines?: number } = {}): number {
  let size = o.size ?? 13;
  let lines = wrap(v, s, width, size, o.weight);
  while (o.maxLines !== undefined && lines.length > o.maxLines && size > 11.5) {
    size -= 0.5;
    lines = wrap(v, s, width, size, o.weight);
  }
  const lh = Math.round(size * 1.4);
  lines.forEach((ln, i) => {
    const own = fitSize(v, ln, width, size, o.weight);
    const tx = o.align === 'center' ? x + width / 2 : x;
    text(v, ln, tx, y + i * lh + size, { ...o, size: own, base: 'alphabetic' });
  });
  return lines.length * lh;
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
  g.fillStyle = withAlpha(color, o.fill ?? (o.active ? 0.26 : 0.1));
  g.fill();
  g.strokeStyle = o.active ? color : withAlpha(color, 0.55);
  g.lineWidth = o.active ? 2.5 : 1.2;
  if (o.dash) g.setLineDash([5, 4]);
  g.stroke();
  g.restore();
}

/** Überschriftzeile der Ansicht; merkt sich, wie tief sie reicht. */
export function titleRow(v: View, s: string, w: number): void {
  const size = fitSize(v, s, w - 16, v.compact ? 14 : 16, 700);
  text(v, s, 8, 21, { size, weight: 700 });
  v.top = 30;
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
  const max = v.compact ? 112 : 66;
  const label = (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '') + m.text;
  let lines = wrap(v, label, w - 22, size, 600);
  while (size > 11.5 && lines.length * size * 1.38 > max - 8) {
    size -= 0.5;
    lines = wrap(v, label, w - 22, size, 600);
  }
  const lh = Math.round(size * 1.38);
  const used = lines.length * lh;
  const h = Math.max(v.compact ? 56 : 44, used + 10);
  const y = r.h - h - 6;
  const g = v.g;
  g.save();
  roundRect(g, 8, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(8, y + 7, 3, h - 14);
  g.restore();
  lines.forEach((ln, i) => text(v, ln, 20, y + (h - used) / 2 + i * lh + size, { size, weight: 600 }));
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
    const th = Math.min(118, Math.max(96, (bottom - top) * 0.17));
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
  const side = Math.min(190, r.w * 0.24);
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

/** Differenz mit Vorzeichen und zwei Nachkommastellen („+0,10“, „−0,45“). */
export const signed2 = (v: Base, x: number): string => `${x > 0.0049 ? '+' : ''}${v.fmt.fixed(Math.abs(x) < 0.0049 ? 0 : x, 2)}`;

/** Einzahl oder Mehrzahl: `pl(1, 'Versuch', 'Versuche')` ergibt „Versuch“. */
export const pl = (n: number, one: string, many: string): string => (n === 1 ? one : many);

/** Prozentwert mit fester Zahl von Nachkommastellen (Wert schon in Prozent). */
export const pc = (v: Base, x: number, d = 2): string => `${v.fmt.fixed(x, d)} %`;
/** Anteil 0 … 1 als Prozent. */
export const share = (v: Base, x: number, d = 2): string => pc(v, 100 * x, d);

export interface TableCol {
  head: string;
  cells: string[];
  color?: string;
}

/**
 * Tabelle mit Kopfzeile. Die erste Spalte ist die Zeilenbezeichnung. Zeigt so
 * viele Zeilen, wie in die Fläche passen, rund um die hervorgehobene Zeile.
 * Gibt die belegte Höhe zurück.
 */
export function table(v: View, r: Rect, cols: readonly TableCol[], hi = -1): number {
  const rows = cols[0]!.cells.length;
  const rowH = 17;
  const headH = 20;
  const fit = Math.max(1, Math.min(rows, Math.floor((r.h - headH - 4) / rowH)));
  let first = hi < 0 ? 0 : hi - Math.floor(fit / 2);
  first = Math.max(0, Math.min(rows - fit, first));
  const h = headH + fit * rowH + 4;
  panel(v, { x: r.x, y: r.y, w: r.w, h }, 0.035);
  const widths = cols.map((c) => Math.max(measure(v, c.head, 12, 700), ...c.cells.map((x) => measure(v, x, 12.5))) + 10);
  const total = widths.reduce((a, b) => a + b, 0);
  const scale = (r.w - 12) / total;
  let x = r.x + 6;
  cols.forEach((c, i) => {
    const w = widths[i]! * scale;
    const at = x + w - 4;
    text(v, c.head, at, r.y + 14, { size: fitSize(v, c.head, w - 2, 12, 700), weight: 700, align: 'right', color: c.color ?? v.th.text });
    for (let k = 0; k < fit; k++) {
      const row = first + k;
      const y = r.y + headH + k * rowH;
      if (row === hi && i === 0) {
        v.g.save();
        v.g.fillStyle = withAlpha(v.th.series[1]!, 0.18);
        v.g.fillRect(r.x + 3, y, r.w - 6, rowH);
        v.g.restore();
      }
      text(v, c.cells[row]!, at, y + 13, { size: 12.5, align: 'right', weight: row === hi ? 700 : 400 });
    }
    x += w;
  });
  return h;
}

/** Ersatz für Zahlen und Diagramme in Aufgabenlinks. */
export function veilCard(v: View, r: Rect): void {
  const h = Math.min(r.h, 110);
  const b: Rect = { x: r.x, y: r.y + (r.h - h) / 2, w: r.w, h };
  panel(v, b, 0.04);
  text(v, '?', b.x + b.w / 2, b.y + 30, { size: 24, weight: 700, align: 'center', color: v.th.series[0]! });
  paragraph(v, v.say('Die Werte sind ausgeblendet, damit du selbst rechnen kannst.', 'The values are hidden so that you can work them out yourself.'), b.x + 12, b.y + 40, b.w - 24, { size: 13, color: v.th.muted, align: 'center' });
}
