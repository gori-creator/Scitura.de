/**
 * Gemeinsame Hilfen der Ansichten: Zeichenumgebung, Karten, Text mit
 * Umbruch (Zahl und Einheit bleiben zusammen, ganze Sätze fallen weg, wenn
 * der Platz nicht reicht), große Tippflächen, Zoom-Kreis für das Teilchenbild.
 * Aufbau wie in `rotkohl/common.ts`.
 */
import { drawCard, measureSubText, roundRect, subText, withAlpha, type Formatter, type Rect } from '../../../sim-core';
import { type ChemTheme } from '../../../sim-core/chem';
import type { Localized } from './model';

export type Lang = 'de' | 'en';

export interface View {
  g: CanvasRenderingContext2D;
  th: ChemTheme;
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern {name} */
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** Tippfläche anmelden (Rechteck in logischen Koordinaten) */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Sekunden seit Beginn (für Animationen) */
  time: number;
  /** Bewegungen reduzieren */
  still: boolean;
  /** Bild aus `images` oder null (solange es fehlt oder lädt, bleibt es weg) */
  image: (key: string) => (CanvasImageSource & { width: number; height: number }) | null;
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
  return s.replace(/(\d) (L|mL|kg|g|mg|min|s|ms|µs|W|kW|MW|GW|J|MJ|%|m³|cm²|cm³|mm|mol|mal|×|Teilchen|particles)(?=$|[\s.,;:)!?/])/g, `$1${NBSP}$2`).replace(/ (·|=) /g, ` $1${NBSP}`);
}

/** weiches Trennzeichen: erlaubte Trennstelle in langen Wörtern */
const SHY = '\u00AD';

/** Trennstellen langer Wörter der Simulation (sonst trennt der Notumbruch mitten in der Silbe). */
const HYPHENATION: readonly [RegExp, string][] = [
  [/(gesundheits)(gefährdend|schädlich|gefahr)/gi, `$1${SHY}$2`],
  [/(umwelt)(gefährlich)/gi, `$1${SHY}$2`],
  [/(explosions)(gefährlich)/gi, `$1${SHY}$2`],
  [/(brand)(fördernd)/gi, `$1${SHY}$2`],
  [/(Piktogramm)/g, `Pikto${SHY}gramm`],
];

function hyphenHints(s: string): string {
  return HYPHENATION.reduce((t, [re, rep]) => t.replace(re, rep), s);
}

/** Text ohne Steuerzeichen zum Messen und Zeichnen */
const plain = (s: string): string => s.replace(/\u00AD/g, '').replace(/\u00A0/g, ' ');

/** Text umbrechen (Wortgrenzen) – liefert die Zeilen (ohne geschützte Leerzeichen). */
export function wrap(v: View, s: string, width: number, size = 14, weight: number | string = 400): string[] {
  const words = hyphenHints(glue(s)).split(/[ \t\n]+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  const fits = (t: string): boolean => measure(v, plain(t), size, weight) <= width;
  for (const word of words) {
    let w = word;
    // überlange Wörter umbrechen: zuerst an einer Trennstelle, sonst hart
    while (!fits(w) && plain(w).length > 6) {
      let k = -1;
      for (let i = w.lastIndexOf(SHY); i > 0; i = w.lastIndexOf(SHY, i - 1)) {
        if (fits(`${w.slice(0, i)}-`)) {
          k = i;
          break;
        }
      }
      let rest: string;
      let head: string;
      if (k > 0) {
        head = `${w.slice(0, k)}-`;
        rest = w.slice(k + 1);
      } else {
        k = w.length - 1;
        while (k > 2 && !fits(`${w.slice(0, k)}-`)) k--;
        head = `${w.slice(0, k)}-`;
        rest = w.slice(k);
      }
      if (line) lines.push(line);
      lines.push(head);
      line = '';
      w = rest;
    }
    const next = line ? `${line} ${w}` : w;
    if (line && !fits(next)) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines.map(plain);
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

