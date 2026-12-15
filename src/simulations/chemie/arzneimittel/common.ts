/**
 * Gemeinsame Hilfen der Ansichten: Zeichenumgebung, Karten, Text mit
 * Umbruch (Zahl und Einheit bleiben zusammen, ganze Sätze fallen weg, wenn
 * der Platz nicht reicht), große Tippflächen, Legende, Hinweiszeile.
 * Aufbau wie in `kalk/common.ts`.
 */
import { drawCard, measureSubText, roundRect, subText, withAlpha, type Formatter, type Rect } from '../../../sim-core';
import { mixColor, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import type { Localized } from './model';

export type Lang = 'de' | 'en';

export interface View {
  g: CanvasRenderingContext2D;
  th: ChemTheme;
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
}

export const L = (de: string, en: string): Localized => ({ de, en });

/** Text in der eingestellten Sprache */
export const T = (v: View, de: string, en: string): string => (v.lang === 'de' ? de : en);

export function loc(v: View, s: Localized): string {
  return s[v.lang];
}

/** erster Buchstabe groß */
export function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function label(
  v: View,
  s: string,
  x: number,
  y: number,
  o: { size?: number; color?: string; align?: CanvasTextAlign; weight?: number | string; baseline?: CanvasTextBaseline; halo?: boolean } = {},
): number {
  return subText(v.g, s, x, y, {
    size: o.size ?? 14,
    family: v.th.font,
    color: o.color ?? v.th.text,
    align: o.align ?? 'left',
    weight: o.weight,
    baseline: o.baseline ?? 'middle',
    halo: o.halo ? v.th.bg : undefined,
  });
}

export function measure(v: View, s: string, size = 14, weight: number | string = 400): number {
  return measureSubText(v.g, s, { size, family: v.th.font, color: v.th.text, weight });
}

/** geschütztes Leerzeichen: Zahl und Einheit bleiben beim Umbruch zusammen */
const NBSP = ' ';

/** „1,05 L“, „16 %“ … mit geschütztem Leerzeichen zusammenkleben */
export function glue(s: string): string {
  return s.replace(/(\d) (L|mL|mg|kg|g|kJ|mmol|mol|min|h|s|%|°C|Jahre|years|mal|×|Teilchen|particles|Stoffe|substances)(?=$|[\s.,;:)!?/])/g, `$1${NBSP}$2`).replace(/ (·|=) /g, ` $1${NBSP}`);
}

/** Text umbrechen (Wortgrenzen) – liefert die Zeilen (ohne geschützte Leerzeichen). */
export function wrap(v: View, s: string, width: number, size = 14, weight: number | string = 400): string[] {
  const words = glue(s).split(/[ \t\n]+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    let w = word;
    // überlange Wörter hart umbrechen
    while (measure(v, w.replace(/ /g, ' '), size, weight) > width && w.length > 6) {
      let k = w.length - 1;
      while (k > 2 && measure(v, `${w.slice(0, k)}-`, size, weight) > width) k--;
      if (line) lines.push(line);
      lines.push(`${w.slice(0, k)}-`);
      line = '';
      w = w.slice(k);
    }
    const next = line ? `${line} ${w}` : w;
    if (line && measure(v, next.replace(/ /g, ' '), size, weight) > width) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines.map((l) => l.replace(/ /g, ' '));
}

/** Sätze eines Textes (am Satzende getrennt) */
export function sentences(s: string): string[] {
  const out: string[] = [];
  let cur = '';
  for (const part of s.split(' ')) {
    cur = cur ? `${cur} ${part}` : part;
    if (/[.!?]$/.test(part) && !/^(z\.|B\.|bzw\.|ca\.|d\.|h\.|e\.g\.|i\.e\.)$/.test(part)) {
      out.push(cur);
      cur = '';
    }
  }
  if (cur) out.push(cur);
  return out;
}

/**
 * Absatz in eine Höhe einpassen: erst enger setzen, dann ganze Sätze vom Ende
 * weglassen; zuletzt abschneiden. Gibt die gezeichnete Höhe zurück.
 */
export function paragraph(
  v: View,
  s: string,
  x: number,
  y: number,
  width: number,
  o: { size?: number; color?: string; weight?: number | string; lineHeight?: number; maxH?: number; draw?: boolean } = {},
): number {
  const size = o.size ?? 14;
  let lh = o.lineHeight ?? Math.round(size * 1.38);
  const maxH = o.maxH ?? Infinity;
  let text = s;
  let lines = wrap(v, text, width, size, o.weight);
  if (lines.length * lh > maxH) {
    lh = Math.round(size * 1.2);
    let parts = sentences(text);
    while (lines.length * lh > maxH && parts.length > 1) {
      parts = parts.slice(0, -1);
      text = parts.join(' ');
      lines = wrap(v, text, width, size, o.weight);
    }
    const max = Math.max(1, Math.floor(maxH / lh));
    if (lines.length > max) {
      lines = lines.slice(0, max);
      lines[max - 1] = `${lines[max - 1]!.replace(/[ ,;:]+$/, '')} …`;
    }
  }
  if (o.draw !== false) lines.forEach((ln, i) => label(v, ln, x, y + size * 0.7 + i * lh, { size, color: o.color, weight: o.weight }));
  return lines.length * lh;
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

/** Zeichnet den Inhalt einer Karte und schneidet ab, was über die Karte hinausragen würde. */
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

/** Überschrift einer Karte (kürzere Fassung, wenn die lange nicht passt); gibt die y-Position darunter zurück. */
export function cardTitle(v: View, r: Rect, title: string, accent?: string, short?: string): number {
  const size = 15;
  if (accent) {
    v.g.fillStyle = accent;
    roundRect(v.g, r.x + 12, r.y + 12, 4, size + 3, 2);
    v.g.fill();
  }
  const x = r.x + (accent ? 22 : 14);
  const room = r.w - (x - r.x) - 12;
  const t = short && measure(v, title, size, 650) > room ? short : title;
  label(v, t, x, r.y + 14 + size / 2 + 1, { size, weight: 650 });
  return r.y + 14 + size + 10;
}

/**
 * Große Tippfläche mit Text (Vermutung, Auswahl). `state`: 0 normal,
 * 1 gewählt, 2 richtig, 3 falsch.
 */
export function bigButton(v: View, r: Rect, text: string, id: string, state: 0 | 1 | 2 | 3, accent: string, swatch?: string): void {
  const g = v.g;
  const col = state === 2 ? v.th.series[2]! : state === 3 ? v.th.series[1]! : accent;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = state ? withAlpha(col, v.th.dark ? 0.24 : 0.12) : withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
  g.fill();
  g.strokeStyle = state ? col : withAlpha(v.th.text, 0.22);
  g.lineWidth = state ? 2.2 : 1.2;
  g.stroke();
  let tx = r.x + 12;
  if (swatch) {
    const s = Math.min(22, r.h - 14);
    roundRect(g, tx, r.y + (r.h - s) / 2, s, s, 5);
    g.fillStyle = swatch;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.25);
    g.lineWidth = 1;
    g.stroke();
    tx += s + 9;
  }
  g.restore();
  const room = r.x + r.w - 10 - tx;
  let size = 14;
  while (size > 11 && measure(v, text, size, 600) > room) size -= 0.5;
  const lines = measure(v, text, size, 600) > room ? wrap(v, text, room, size, 600).slice(0, 2) : [text];
  const lh = size * 1.2;
  lines.forEach((ln, i) => label(v, ln, tx, r.y + r.h / 2 + (i - (lines.length - 1) / 2) * lh, { size, weight: 600 }));
  v.hit(id, r, text);
}

/** Kleine Legende: Farbfeld und Text; gibt die Breite zurück */
export function legendItem(v: View, x: number, y: number, color: string, text: string, shape: 'dot' | 'box' = 'dot'): number {
  const g = v.g;
  g.save();
  g.fillStyle = color;
  if (shape === 'dot') {
    g.beginPath();
    g.arc(x + 5, y, 5, 0, Math.PI * 2);
    g.fill();
  } else {
    roundRect(g, x, y - 6, 12, 12, 3);
    g.fill();
  }
  g.restore();
  label(v, text, x + 15, y, { size: 12, color: v.th.muted });
  return 15 + measure(v, text, 12) + 14;
}

/** Statuszeile unten in einer Karte (höchstens zwei Zeilen); gibt die Zeilenzahl zurück. */
export function statusLine(v: View, r: Rect, s: string, color: string | undefined, draw = true): number {
  const lines = wrap(v, s, r.w - 28, 13, 650).slice(0, 2);
  if (draw) lines.forEach((ln, i) => label(v, ln, r.x + 14, r.y + r.h - 16 - (lines.length - 1 - i) * 17, { size: 13, weight: 650, color }));
  return lines.length;
}

/** Hintergrund eines „Papierfelds“ (Kacheln, Zoomflächen): leicht von der Seitenfarbe abgesetzt */
export const paper = (v: View): string => mixColor(v.th.bg, v.th.text, v.th.dark ? 0.08 : 0.015);

/** Farben der markierten Gruppen in den Strukturformeln (Reihenfolge der Legende) */
export type GroupId = 'ring' | 'carboxy' | 'ester' | 'phenol';
export const GROUP_ORDER: GroupId[] = ['ring', 'carboxy', 'ester', 'phenol'];
export const groupColor = (v: View, id: GroupId): string => v.th.series[{ ring: 0, carboxy: 1, ester: 2, phenol: 3 }[id]]!;

/** Hinweiszeile mit Rahmen (Warnung, Merksatz); gibt die Höhe zurück */
export function noteBox(v: View, r: Rect, text: string, color: string, size = 12.5): number {
  const lines = wrap(v, text, r.w - 20, size, 600);
  const h = lines.length * (size + 4) + 12;
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, h, 7);
  v.g.fillStyle = withAlpha(color, v.th.dark ? 0.2 : 0.11);
  v.g.fill();
  v.g.strokeStyle = withAlpha(color, 0.7);
  v.g.lineWidth = 1.2;
  v.g.stroke();
  v.g.restore();
  lines.forEach((ln, i) => label(v, ln, r.x + 10, r.y + 6 + (size + 4) * (i + 0.5), { size, weight: 600 }));
  return h;
}

/** Zahl aus der Zahl n, wie Zufall aber reproduzierbar (0..1) */
export function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Ablauf 0..1 in einen Abschnitt [a, b] zerlegen (0 davor, 1 danach) */
export const part = (p: number, a: number, b: number): number => Math.max(0, Math.min(1, (p - a) / (b - a)));

export interface Split {
  /** Streifen oben (Kacheln, Auswahl) – Höhe 0, wenn nicht gewünscht */
  top: Rect;
  a: Rect;
  b: Rect;
  narrow: boolean;
}

/**
 * Aufteilung einer Ansicht: oben ein Streifen, darunter zwei Karten
 * nebeneinander (breit) oder untereinander (schmal).
 * @param topH Höhe des oberen Streifens (0 = keiner)
 * @param ratio Breite der linken Karte (nur breit)
 * @param share Höhenanteil der oberen Karte (nur schmal)
 */
export function split(r: Rect, topH: number, ratio = 0.46, share = 0.5): Split {
  const pad = 10;
  const narrow = r.w < 560;
  const y = pad + (topH > 0 ? topH + pad : 0);
  const top: Rect = { x: pad, y: pad, w: r.w - 2 * pad, h: topH };
  if (!narrow) {
    const h = r.h - y - pad;
    const aw = Math.round((r.w - 3 * pad) * ratio);
    return { top, a: { x: pad, y, w: aw, h }, b: { x: 2 * pad + aw, y, w: r.w - 3 * pad - aw, h }, narrow };
  }
  const rest = r.h - y - pad;
  const ah = Math.round((rest - pad) * share);
  return { top, a: { x: pad, y, w: r.w - 2 * pad, h: ah }, b: { x: pad, y: y + ah + pad, w: r.w - 2 * pad, h: rest - ah - pad }, narrow };
}

/** Formel mit Namen: „C₇H₆O₃“ aus der Formelschreibweise (Tiefstellung als Unicode) */
export { formulaText } from '../../../sim-core/chem';
