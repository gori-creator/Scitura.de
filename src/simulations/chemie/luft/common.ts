/**
 * Gemeinsame Hilfen der Ansichten: Zeichenumgebung, Karten, Text mit
 * Umbruch (Zahl und Einheit bleiben zusammen, ganze Sätze fallen weg, wenn
 * der Platz nicht reicht), große Tippflächen, Zoom-Kreis für das Teilchenbild.
 * Aufbau wie in `verbrennung/common.ts`.
 */
import { drawCard, measureSubText, roundRect, subText, withAlpha, type Formatter, type Rect } from '../../../sim-core';
import { drawLabBench, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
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
  return s.replace(/(\d) (L|mL|kg|g|min|s|%|m³|ppm|mal|×|Teilchen|particles)(?=$|[\s.,;:)!?/])/g, `$1${NBSP}$2`).replace(/ (·|=) /g, ` $1${NBSP}`);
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
 * Absatz in eine Höhe einpassen: erst enger setzen, dann die Schrift bis 11 px
 * verkleinern. Es wird nie Text weggelassen; passt er danach nicht, wird er
 * trotzdem ganz gezeichnet (die Karte muss dann höher sein). Gibt die Höhe zurück.
 */
export function paragraph(
  v: View,
  s: string,
  x: number,
  y: number,
  width: number,
  o: { size?: number; color?: string; weight?: number | string; lineHeight?: number; maxH?: number; draw?: boolean } = {},
): number {
  let size = o.size ?? 14;
  let lh = o.lineHeight ?? Math.round(size * 1.38);
  const maxH = o.maxH ?? Infinity;
  let lines = wrap(v, s, width, size, o.weight);
  if (lines.length * lh > maxH) {
    lh = Math.min(lh, Math.round(size * 1.2));
    lines = wrap(v, s, width, size, o.weight);
    while (lines.length * lh > maxH && size > 11) {
      size = Math.max(11, size - 0.5);
      lh = Math.round(size * 1.2);
      lines = wrap(v, s, width, size, o.weight);
    }
  }
  if (o.draw !== false) lines.forEach((ln, i) => label(v, ln, x, y + size * 0.7 + i * lh, { size, color: o.color, weight: o.weight }));
  return lines.length * lh;
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

/** Beschriftung auf heller Plakette, lesbar auf jedem Hintergrund */
export function pill(v: View, s: string, x: number, y: number, o: { size?: number; color?: string; align?: 'left' | 'center' | 'right'; weight?: number } = {}): void {
  const size = o.size ?? 13;
  const weight = o.weight ?? 650;
  const w = measure(v, s, size, weight) + size * 1.1;
  const x0 = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
  v.g.save();
  roundRect(v.g, x0, y - size * 0.85, w, size * 1.7, size * 0.85);
  v.g.fillStyle = withAlpha(v.th.dark ? '#0f1624' : '#ffffff', 0.92);
  v.g.fill();
  v.g.restore();
  label(v, s, x0 + size * 0.55, y, { size, weight, color: o.color });
}

/**
 * Bühne mit Labortisch (Tischkante bei `edge`) und hellem Streifen ab `strip`
 * für Beschriftungen; Titel oben links. Gibt die y-Position unter dem Titel zurück.
 */
export function benchStage(v: View, r: Rect, title: string, edge: number, strip: number, short?: string): number {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  drawLabBench(g, { ...r, top: edge, theme: v.th, image: v.image('bench') });
  g.fillStyle = v.th.dark ? '#0f1624' : '#ffffff';
  g.fillRect(r.x, strip, r.w, r.y + r.h - strip);
  g.restore();
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.strokeStyle = withAlpha(v.th.text, 0.14);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  pill(v, short && measure(v, title, 15, 650) > r.w - 40 ? short : title, r.x + 10, r.y + 22, { size: 15, align: 'left' });
  return r.y + 40;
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

/** Runder Zoom-Ausschnitt mit Rahmen und Lupenstiel; zeichnet den Inhalt in das Quadrat um den Kreis. */
export function zoomCircle(v: View, cx: number, cy: number, rad: number, draw: (box: Rect) => void, from?: { x: number; y: number }, caption?: string): void {
  const g = v.g;
  if (from) {
    // Lichtkegel von der Probe zur Lupe
    const a = Math.atan2(cy - from.y, cx - from.x);
    const px = Math.cos(a + Math.PI / 2) * rad;
    const py = Math.sin(a + Math.PI / 2) * rad;
    const cone = g.createLinearGradient(from.x, from.y, cx, cy);
    cone.addColorStop(0, withAlpha(v.th.series[0]!, 0.42));
    cone.addColorStop(1, withAlpha(v.th.series[0]!, 0.1));
    g.save();
    g.fillStyle = cone;
    g.beginPath();
    g.moveTo(from.x, from.y);
    g.lineTo(cx + px, cy + py);
    g.lineTo(cx - px, cy - py);
    g.closePath();
    g.fill();
    g.restore();
  }
  g.save();
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  const back = g.createRadialGradient(cx - rad * 0.3, cy - rad * 0.4, rad * 0.1, cx, cy, rad);
  back.addColorStop(0, v.th.dark ? '#26364c' : '#ffffff');
  back.addColorStop(1, v.th.dark ? '#0f1827' : '#dbe7f3');
  g.fillStyle = back;
  g.fill();
  g.clip();
  draw({ x: cx - rad, y: cy - rad, w: 2 * rad, h: 2 * rad });
  g.restore();
  g.save();
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.strokeStyle = v.th.dark ? '#7d8da3' : '#8794a6';
  g.lineWidth = 5;
  g.stroke();
  g.restore();
  if (caption) pill(v, caption, cx, cy + rad + 4, { size: 12, color: v.th.muted });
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

/** Fortschrittsuhr (Kreis mit Zeiger) für Wartezeiten */
export function timer(v: View, cx: number, cy: number, rad: number, frac: number, text: string): void {
  const g = v.g;
  const f = Math.max(0, Math.min(1, frac));
  g.save();
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.fillStyle = v.th.dark ? '#18202c' : '#ffffff';
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.6;
  g.stroke();
  if (f > 0) {
    g.beginPath();
    g.moveTo(cx, cy);
    g.arc(cx, cy, rad - 3, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2);
    g.closePath();
    g.fillStyle = withAlpha(v.th.series[0]!, 0.25);
    g.fill();
  }
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx, cy);
  const a = -Math.PI / 2 + f * Math.PI * 2;
  g.lineTo(cx + Math.cos(a) * (rad - 5), cy + Math.sin(a) * (rad - 5));
  g.stroke();
  g.restore();
  label(v, text, cx, cy + rad + 12, { size: 12, align: 'center', weight: 600 });
}
