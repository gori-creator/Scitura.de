/**
 * Gemeinsame Hilfen der Ansichten: Zeichenumgebung, Karten, Formeltext,
 * Balken, kleines Diagramm, Tippflächen.
 */
import { drawCard, keepTogether, measureSubText, roundRect, subText, withAlpha, type Formatter, type Rect } from '../../../sim-core';
import { type AtomColors, type ChemTheme } from '../../../sim-core/chem';
/** Zweisprachiger Text (lokal, Simulationen importieren nicht aus i18n). */
export type Localized = { de: string; en: string };
export type Lang = 'de' | 'en';

export interface View {
  g: CanvasRenderingContext2D;
  th: ChemTheme & { gridMinor?: string };
  colors: AtomColors;
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern {name} */
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** Tippfläche anmelden (Rechteck in logischen Koordinaten) */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Bild aus `images` oder null */
  image: (key: string) => (CanvasImageSource & { width: number; height: number }) | null;
  /** Sekunden seit Beginn (für Animationen) */
  time: number;
  /** Bewegungen reduzieren */
  still: boolean;
  dpr: number;
}

export const L = (de: string, en: string): Localized => ({ de, en });

export function loc(v: View, s: Localized): string {
  return s[v.lang];
}

/** Ziffern tiefstellen: „C2H4Br2“ → „C_{2}H_{4}Br_{2}“ (Koeffizienten am Anfang bleiben). */
export function formulaSub(text: string): string {
  return text.replace(/([A-Za-z)])(\d+)/g, '$1_{$2}');
}

/** Gleichung aus der Kern-Schreibweise („C2H4 + Br2 -> C2H4Br+ + Br-“) zum Anzeigen: Indizes, Ladungen hoch, Pfeil. */
export function equationText(eq: string): string {
  return eq
    .split(' ')
    .map((tok) => {
      if (tok === '->') return '→';
      if (tok === '<=>') return '⇌';
      if (tok === '+') return '+';
      const hi = /^(.*)\^(\d)([+-])$/.exec(tok);
      if (hi) return `${formulaSub(hi[1]!)}${'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(hi[2])]}${hi[3] === '+' ? '⁺' : '⁻'}`;
      const m = /^([^+-]*)([+-])$/.exec(tok);
      if (m) return `${formulaSub(m[1]!)}${m[2] === '+' ? '⁺' : '⁻'}`;
      return formulaSub(tok);
    })
    .join(' ');
}

export function font(v: View, size: number, weight: number | string = 400): string {
  return `${weight} ${size}px ${v.th.font}`;
}

export function label(v: View, s: string, x: number, y: number, o: { size?: number; color?: string; align?: CanvasTextAlign; weight?: number | string; baseline?: CanvasTextBaseline; halo?: boolean } = {}): number {
  return subText(v.g, s, x, y, {
    size: o.size ?? 13,
    family: v.th.font,
    color: o.color ?? v.th.text,
    align: o.align ?? 'left',
    weight: o.weight,
    baseline: o.baseline ?? 'middle',
    halo: o.halo ? v.th.bg : undefined,
  });
}

export function measure(v: View, s: string, size = 13, weight: number | string = 400): number {
  return measureSubText(v.g, s, { size, family: v.th.font, color: v.th.text, weight });
}

/** Text umbrechen (Wortgrenzen) – liefert die Zeilen. */
export function wrap(v: View, s: string, width: number, size = 13, weight: number | string = 400): string[] {
  const words = keepTogether(s).split(/[ \n]+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (line && measure(v, next, size, weight) > width) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** Absatz mit Umbruch; gibt die Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: { size?: number; color?: string; weight?: number | string; lineHeight?: number; maxLines?: number; whole?: boolean } = {}): number {
  let size = o.size ?? 13;
  const lh = o.lineHeight ?? size * 1.38;
  let lines = wrap(v, s, width, size, o.weight);
  // erst die Schrift bis 11 px verkleinern, bevor Sätze entfallen (Zeilenabstand bleibt, die Höhe also gleich)
  while (o.maxLines !== undefined && lines.length > o.maxLines && size > 11) {
    size = Math.max(11, size - 0.5);
    lines = wrap(v, s, width, size, o.weight);
  }
  // whole: nur ganze Sätze – zu lange Absätze verlieren Sätze vom Ende her, nie mitten im Satz abbrechen
  if (o.whole && o.maxLines !== undefined && lines.length > o.maxLines) {
    // Satzenden: . ! ? gefolgt von Leerraum und Großbuchstabe (ohne Lookbehind)
    const sentences: string[] = [];
    const re = /[.!?]\s+(?=[A-ZÄÖÜ])/g;
    let start = 0;
    for (let m = re.exec(s); m; m = re.exec(s)) {
      sentences.push(s.slice(start, m.index + 1));
      start = m.index + m[0].length;
    }
    sentences.push(s.slice(start));
    lines = [];
    for (let n = sentences.length - 1; n >= 1; n--) {
      const l = wrap(v, sentences.slice(0, n).join(' '), width, size, o.weight);
      if (l.length <= o.maxLines) {
        lines = l;
        break;
      }
    }
    if (!lines.length) return 0;
  }
  if (o.maxLines && lines.length > o.maxLines) {
    lines = lines.slice(0, o.maxLines);
    lines[lines.length - 1] += ' …';
  }
  lines.forEach((ln, i) => label(v, ln, x, y + size * 0.7 + i * lh, { size, color: o.color, weight: o.weight }));
  return lines.length * lh;
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

/**
 * Zeichnet den Inhalt einer Karte und schneidet ab, was unten über die Karte hinausragen würde
 * (am Handy ist die Bühne niedriger als das Layout für schmale Bildschirme).
 */
export function clipTo<T>(v: View, r: Rect, draw: () => T): T {
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(r.x - 12, r.y - 12, r.w + 24, r.h + 13);
  g.clip();
  const out = draw();
  g.restore();
  return out;
}

/** Überschrift einer Karte; gibt die y-Position darunter zurück. */
export function cardTitle(v: View, r: Rect, title: string, accent?: string): number {
  const size = 14;
  if (accent) {
    v.g.fillStyle = accent;
    roundRect(v.g, r.x + 12, r.y + 12, 4, size + 2, 2);
    v.g.fill();
  }
  label(v, title, r.x + (accent ? 22 : 14), r.y + 13 + size / 2 + 1, { size, weight: 650 });
  return r.y + 13 + size + 10;
}

/** Knopf auf der Zeichenfläche (Pille), mit Tippfläche. */
export function pill(v: View, id: string, r: Rect, text: string, o: { active?: boolean; color?: string; disabled?: boolean; size?: number } = {}): void {
  const g = v.g;
  const c = o.color ?? v.th.series[0]!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, r.h / 2);
  g.fillStyle = o.active ? c : withAlpha(c, v.th.dark ? 0.16 : 0.08);
  g.fill();
  g.strokeStyle = withAlpha(c, o.active ? 1 : 0.55);
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
  label(v, text, r.x + r.w / 2, r.y + r.h / 2 + 0.5, {
    size: o.size ?? 12.5,
    align: 'center',
    weight: o.active ? 650 : 500,
    color: o.disabled ? v.th.muted : o.active ? (v.th.dark ? '#0b1018' : '#ffffff') : v.th.text,
  });
  if (!o.disabled) v.hit(id, r, text);
}

/** Waagerechter Balken mit Beschriftung links und Wert rechts. */
export function hbar(v: View, x: number, y: number, w: number, h: number, frac: number, color: string, o: { name?: string; value?: string; nameW?: number; ghost?: number } = {}): void {
  const g = v.g;
  const nameW = o.nameW ?? 0;
  if (o.name) label(v, o.name, x, y + h / 2, { size: 12.5 });
  const bx = x + nameW;
  const bw = Math.max(10, w - nameW - (o.value ? 56 : 0));
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.08 : 0.06);
  roundRect(g, bx, y, bw, h, 3);
  g.fill();
  g.fillStyle = color;
  roundRect(g, bx, y, Math.max(0, Math.min(1, frac)) * bw, h, 3);
  g.fill();
  if (o.ghost !== undefined) {
    // Vergleichsmarke (z. B. statistischer Anteil)
    const gx = bx + Math.max(0, Math.min(1, o.ghost)) * bw;
    g.strokeStyle = v.th.text;
    g.setLineDash([3, 3]);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(gx, y - 3);
    g.lineTo(gx, y + h + 3);
    g.stroke();
  }
  g.restore();
  if (o.value) label(v, o.value, bx + bw + 8, y + h / 2, { size: 12.5, weight: 600 });
}



export interface Axes {
  left: number;
  right: number;
  top: number;
  bottom: number;
  X: (x: number) => number;
  Y: (y: number) => number;
  /** Pixel → Weltkoordinate x */
  invX: (px: number) => number;
}

/**
 * Achsenkreuz mit Gitter, Zahlen und Beschriftung; Bereich [x0, x1] × [y0, y1].
 * Gibt die Umrechnung zurück, damit Kurven, Dreiecke und Ziehpunkte darauf passen.
 */
export function axes(
  v: View,
  r: Rect,
  o: { x0?: number; x1: number; y0?: number; y1: number; xTicks: number[]; yTicks: number[]; xLabel: string; yLabel: string; xFmt?: (x: number) => string; yFmt?: (y: number) => string; padLeft?: number },
): Axes {
  const g = v.g;
  const x0 = o.x0 ?? 0;
  const y0 = o.y0 ?? 0;
  const left = r.x + (o.padLeft ?? 44);
  const bottom = r.y + r.h - 30;
  const top = r.y + 18;
  const right = r.x + r.w - 12;
  const X = (x: number) => left + ((x - x0) / (o.x1 - x0)) * (right - left);
  const Y = (y: number) => bottom - ((y - y0) / (o.y1 - y0)) * (bottom - top);
  g.save();
  g.strokeStyle = v.th.grid;
  g.lineWidth = 1;
  for (const ty of o.yTicks) {
    g.beginPath();
    g.moveTo(left, Y(ty));
    g.lineTo(right, Y(ty));
    g.stroke();
    label(v, o.yFmt ? o.yFmt(ty) : v.fmt.num(ty, 1), left - 6, Y(ty), { size: 11, align: 'right', color: v.th.muted });
  }
  for (const tx of o.xTicks) {
    g.beginPath();
    g.moveTo(X(tx), top);
    g.lineTo(X(tx), bottom);
    g.stroke();
    label(v, o.xFmt ? o.xFmt(tx) : v.fmt.num(tx, 0), X(tx), bottom + 11, { size: 11, align: 'center', color: v.th.muted });
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(left, top - 6);
  g.lineTo(left, bottom);
  g.lineTo(right + 4, bottom);
  g.stroke();
  g.restore();
  label(v, o.xLabel, right, bottom + 24, { size: 11.5, align: 'right', color: v.th.muted });
  label(v, o.yLabel, left + 6, top - 8, { size: 11.5, color: v.th.muted });
  return { left, right, top, bottom, X, Y, invX: (px: number) => x0 + ((px - left) / (right - left)) * (o.x1 - x0) };
}

/** Gleichmäßige Teilung 0 … max mit „schönem“ Schritt (höchstens etwa n Striche) */
export function ticks(max: number, n = 5, min = 0): number[] {
  const span = max - min;
  const raw = span / n;
  const e = Math.pow(10, Math.floor(Math.log10(Math.max(1e-12, raw))));
  const step = [1, 2, 2.5, 5, 10].map((s) => s * e).find((s) => s >= raw - 1e-12) ?? 10 * e;
  const out: number[] = [];
  const first = Math.ceil(min / step - 1e-9) * step;
  for (let x = first; x <= max + 1e-9; x += step) out.push(Math.round(x / step) * step);
  return out;
}

/** Linienzug in einem Achsenkreuz (auf die Zeichenfläche beschnitten) */
export function polyline(v: View, a: Axes, pts: readonly [number, number][], color: string, o: { width?: number; dash?: number[] } = {}): void {
  if (pts.length < 2) return;
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(a.left, a.top - 8, a.right - a.left + 2, a.bottom - a.top + 9);
  g.clip();
  g.strokeStyle = color;
  g.lineWidth = o.width ?? 2.4;
  g.setLineDash(o.dash ?? []);
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(a.X(x), a.Y(y)) : g.lineTo(a.X(x), a.Y(y))));
  g.stroke();
  g.restore();
}

/** Punkt (Messwert) */
export function dot(v: View, x: number, y: number, color: string, r = 3.5, ring = false): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = ring ? v.th.bg : color;
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = ring ? 2 : 1;
  g.stroke();
  g.restore();
}

/** Einfache Tabelle: Kopfzeile und Zeilen, Spalten als Anteile der Breite. Gibt die Höhe zurück. */
export function table(v: View, x: number, y: number, w: number, cols: readonly number[], head: readonly string[], rows: readonly (readonly string[])[], o: { size?: number; rowH?: number; highlight?: number; align?: readonly CanvasTextAlign[] } = {}): number {
  const size = o.size ?? 12;
  const rh = o.rowH ?? size + 8;
  const g = v.g;
  const colX = (i: number, al: CanvasTextAlign) => (al === 'right' ? x + (cols[i + 1] ?? 1) * w - 6 : x + cols[i]! * w + 4);
  head.forEach((h, i) => {
    // Kopfzeile verkleinern, bis sie in ihre Spalte passt
    const colW = ((cols[i + 1] ?? 1) - cols[i]!) * w - 8;
    let hs = size - 0.5;
    while (hs > 11 && measure(v, h, hs, 650) > colW) hs -= 0.5;
    label(v, h, colX(i, o.align?.[i] ?? 'left'), y + rh / 2, { size: hs, weight: 650, color: v.th.muted, align: o.align?.[i] ?? 'left' });
  });
  g.save();
  g.strokeStyle = v.th.grid;
  g.beginPath();
  g.moveTo(x, y + rh);
  g.lineTo(x + w, y + rh);
  g.stroke();
  g.restore();
  let ry = y + rh;
  rows.forEach((row, r) => {
    // zweispaltig (links/rechts): passen Name und Wert nicht nebeneinander, steht der Wert rechts in der nächsten Zeile
    const split = row.length === 2 && o.align?.[1] === 'right' && measure(v, row[0]!, size) + measure(v, row[1]!, size) + 16 > w;
    const h = split ? 2 * rh - 4 : rh;
    if (o.highlight === r) {
      g.save();
      g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.16 : 0.08);
      roundRect(g, x, ry + 1, w, h - 2, 4);
      g.fill();
      g.restore();
    }
    if (split) {
      label(v, row[0]!, colX(0, 'left'), ry + rh / 2, { size, align: 'left' });
      label(v, row[1]!, x + w - 6, ry + rh / 2 + rh - 4, { size, align: 'right' });
    } else row.forEach((cell, i) => label(v, cell, colX(i, o.align?.[i] ?? 'left'), ry + rh / 2, { size, align: o.align?.[i] ?? 'left' }));
    ry += h;
  });
  return ry - y;
}
