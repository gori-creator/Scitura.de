/**
 * Gemeinsame Zeichenhilfen der Vorzeichenregeln: Sicht auf die Bühne, Schrift,
 * Zahlen, Karten und Punkte. Farben nur aus dem Farbschema.
 */
import { softShadow, roundRect, text, textOn, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';

export type Lang = 'de' | 'en';
export type Theme = SimContext<unknown>['theme'];

export type Mode = 'strahl' | 'muster' | 'schulden' | 'teilen' | 'tafel' | 'viele' | 'alltag' | 'punkt' | 'klammer' | 'plaettchen' | 'ueben';

/** Einstellungen (Parameter des Links). */
export interface Params {
  mode: string;
  a: number;
  b: number;
  nf: number;
  nn: number;
  fv: number;
  sz: string;
  ts: number;
  rt: number;
  hh: number;
  ex: number;
  kf: number;
  k1: number;
  k2: number;
  k3: number;
  pa: number;
  po: string;
  pb: number;
  dq: number;
  da: string;
  st: number;
  k: number;
  w: number;
  dd: number;
  dv: number;
}

export interface View {
  g: CanvasRenderingContext2D;
  th: Theme;
  p: Params;
  mode: Mode;
  lang: Lang;
  fmt: Formatter;
  say: (de: string, en: string) => string;
  /** Text aus den Zeichenketten der Simulation mit Platzhaltern */
  tr: (key: string, vars?: Record<string, string | number>) => string;
  /** Ergebnisse verdeckt (Aufgabenlink mit _hide=1) */
  veiled: boolean;
  image: (key: string) => HTMLImageElement | null;
  /** Tippfläche anmelden (auch für die Tastatur) */
  hit: (id: string, r: Rect, label: string) => void;
}

export const clamp = (x: number, a: number, b: number): number => Math.max(a, Math.min(b, x));
/** Teilfortschritt: wie weit ist die Animation im Abschnitt [a, b] (0…1)? */
export const seg = (u: number, a: number, b: number): number => clamp((u - a) / (b - a), 0, 1);

/** Grundschriftgröße: wächst mit der Zeichenfläche, damit nichts winzig wirkt. */
export const baseSize = (W: number, H: number): number => clamp(Math.min(W / 46, H / 26), 12, 21);

export interface Kit {
  /** Zahl mit echtem Minus und Dezimalkomma */
  n: (x: number, d?: number) => string;
  /** Zahl, negative Zahlen in Klammern (für Rechenausdrücke) */
  par: (x: number, d?: number) => string;
  font: (weight: number, size: number) => string;
  /** Farbe nach Vorzeichen: positiv blau, negativ rot, null grau */
  colOf: (x: number) => string;
  fitText: (t: string, x: number, y: number, maxW: number, weight: number, size: number, color: string, align?: CanvasTextAlign) => void;
  /** Wie fitText, bricht aber auf mehrere Zeilen um; gibt die Zusatzhöhe zurück */
  fitWrap: (t: string, x: number, y: number, maxW: number, weight: number, size: number, color: string) => number;
  /** Zeilen eines Textes bei dieser Breite */
  wrapLines: (t: string, maxW: number, weight: number, size: number) => string[];
  /** Absatz linksbündig; gibt die belegte Höhe zurück */
  paragraph: (t: string, x: number, y: number, maxW: number, weight: number, size: number, color: string) => number;
  numberCard: (x: number, y: number, w: number, h: number, label: string, col: string, opts?: { alpha?: number; strong?: boolean }) => void;
  dot: (x: number, y: number, r: number, col: string) => void;
}

export function kit(v: View): Kit {
  const { g, th, fmt } = v;
  const n = (x: number, d = 0): string => fmt.num(x === 0 ? 0 : x, d);
  const par = (x: number, d = 0): string => (x < 0 ? `(${n(x, d)})` : n(x, d));
  const font = (weight: number, size: number): string => `${weight} ${Math.round(size)}px ${th.font}`;
  const colOf = (x: number): string => (x > 0 ? th.series[0]! : x < 0 ? th.series[1]! : th.muted);

  const fitText: Kit['fitText'] = (t, x, y, maxW, weight, size, color, align = 'left') => {
    g.font = font(weight, size);
    const w = g.measureText(t).width;
    const s = w > maxW ? Math.max(10, (size * maxW) / w) : size;
    text(g, t, x, y, { font: font(weight, s), color, align });
  };

  const wrapLines: Kit['wrapLines'] = (t, maxW, weight, size) => {
    g.font = font(weight, size);
    // Rechenzeichen und Einheiten bleiben bei ihren Zahlen
    const glued = t.replace(/ ([=≈·:+−]) /g, '\u00a0$1\u00a0').replace(/(\d) (€|°C|m\b|s\b)/g, '$1\u00a0$2');
    const lines: string[] = [];
    let line = '';
    for (const word of glued.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && g.measureText(next).width > maxW) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  };

  const fitWrap: Kit['fitWrap'] = (t, x, y, maxW, weight, size, color) => {
    g.font = font(weight, size);
    const w = g.measureText(t).width;
    if (w <= maxW || (size * maxW) / w >= 11) {
      fitText(t, x, y, maxW, weight, size, color, 'center');
      return 0;
    }
    const fs = Math.max(12, Math.min(size, 13));
    const lines = wrapLines(t, maxW, weight, fs);
    // erste Zeile an der Stelle der einzeiligen Fassung, weitere darunter
    lines.forEach((l, i) => text(g, l, x, y + i * fs * 1.3, { font: font(weight, fs), color }));
    return (lines.length - 1) * fs * 1.3;
  };

  const paragraph: Kit['paragraph'] = (t, x, y, maxW, weight, size, color) => {
    const lines = wrapLines(t, maxW, weight, size);
    const lh = Math.round(size * 1.38);
    lines.forEach((l, i) => text(g, l, x, y + i * lh + lh / 2, { font: font(weight, size), color, align: 'left' }));
    return lines.length * lh;
  };

  const numberCard: Kit['numberCard'] = (x, y, w, h, label, col, opts = {}) => {
    const a = opts.alpha ?? 1;
    g.save();
    g.globalAlpha = a;
    softShadow(g, th.dark, 10, 3);
    roundRect(g, x, y, w, h, Math.min(14, h * 0.22));
    g.fillStyle = th.dark ? '#18202c' : '#ffffff';
    g.fill();
    g.restore();
    g.save();
    g.globalAlpha = a;
    roundRect(g, x, y, w, h, Math.min(14, h * 0.22));
    g.fillStyle = withAlpha(col, opts.strong ? 0.2 : 0.1);
    g.fill();
    g.strokeStyle = col;
    g.lineWidth = opts.strong ? 2.5 : 1.6;
    g.stroke();
    fitText(label, x + w / 2, y + h / 2 + 1, w - 10, 800, Math.min(h * 0.46, w * 0.42), col, 'center');
    g.restore();
  };

  const dot: Kit['dot'] = (x, y, r, col) => {
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = th.bg;
    g.lineWidth = 2.5;
    g.stroke();
  };

  return { n, par, font, colOf, fitText, fitWrap, wrapLines, paragraph, numberCard, dot };
}

export { textOn };
