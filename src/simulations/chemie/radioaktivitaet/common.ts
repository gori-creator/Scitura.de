/**
 * Gemeinsame Hilfen der Ansichten: Zeichenumgebung, Karten, Text mit
 * Umbruch (Zahl und Einheit bleiben zusammen, ganze Sätze fallen weg, wenn
 * der Platz nicht reicht), große Tippflächen, Kernsymbol.
 * Aufbau wie in `kalk/common.ts`.
 *
 * Feste Farben: Weiß/Schwarz für Glanzlichter und Schatten sowie Stoff- und Gerätefarben
 * (Gold, Salzgelb, Spektrum) sind bewusst nicht aus dem Theme, sie stellen Material dar.
 */
import { drawCard, measureSubText, roundRect, subText, withAlpha, type Formatter, type Rect } from '../../../sim-core';
import { mixColor, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import { MODE_LABEL, symbolOf, UNIT_SECONDS, type DecayMode, type HalfLife, type Localized } from './model';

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
  return s.replace(/(\d) (L|mL|mg|kg|g|kJ|mmol|min|s|%|a|h|d|Jahre|years|Tage|days|Impulse|counts|Würfe|throws|Würfel|dice)(?=$|[\s.,;:)!?/])/g, `$1${NBSP}$2`).replace(/ (·|=) /g, ` $1${NBSP}`);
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


/* ------------------------------------------------------------------ */
/* Farben und Kernsymbol                                               */
/* ------------------------------------------------------------------ */

/** Farbe je Zerfallsart wie in der Karlsruher Nuklidkarte (aus dem Thema gemischt) */
export function modeColor(v: View, mode: DecayMode): string {
  const s = v.th.series;
  switch (mode) {
    case 'stable':
      return mixColor(v.th.text, v.th.bg, v.th.dark ? 0.25 : 0.12);
    case 'betaMinus':
      return s[0]!;
    case 'betaPlus':
    case 'ec':
      return s[1]!;
    case 'alpha':
      return mixColor(s[3]!, '#ffffff', 0.45);
    default:
      return s[4]!;
  }
}

/** Protonen rot, Neutronen grau */
export const protonColor = (v: View): string => v.th.series[1]!;
export const neutronColor = (v: View): string => mixColor(v.th.muted, v.th.bg, v.th.dark ? 0.1 : 0.2);

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '-': '₋' };
/** Hochgestellte bzw. tiefgestellte Ziffern als Unicode-Text */
export const sup = (n: number): string => [...String(n)].map((c) => SUP[c] ?? c).join('');
export const sub = (n: number): string => [...String(n)].map((c) => SUB[c] ?? c).join('');
/** Kernsymbol als Text, z. B. „¹⁴₆C“ */
export const nucText = (z: number, a: number, sym?: string): string => `${sup(a)}${sub(z)}${sym ?? symbolOf(z)}`;

/**
 * Kernsymbol mit Massenzahl oben links und Ordnungszahl darunter (beide klein).
 * `x` ist die linke Kante; gibt die Breite zurück.
 */
export function drawNucSymbol(v: View, x: number, y: number, a: number | string, z: number | string, sym: string, size = 20, color?: string, star = ''): number {
  const small = Math.max(11, Math.round(size * 0.58));
  const wa = measure(v, String(a), small, 600);
  const wz = measure(v, String(z), small, 600);
  const w0 = Math.max(wa, wz);
  const col = color ?? v.th.text;
  label(v, String(a), x + w0, y - size * 0.34, { size: small, weight: 600, color: col, align: 'right' });
  label(v, String(z), x + w0, y + size * 0.36, { size: small, weight: 600, color: col, align: 'right' });
  const ws = label(v, sym + star, x + w0 + 2, y, { size, weight: 700, color: col });
  return w0 + 2 + ws;
}

/** Breite eines Kernsymbols (für Zentrierung) */
export function nucSymbolWidth(v: View, a: number | string, z: number | string, sym: string, size = 20, star = ''): number {
  const small = Math.max(11, Math.round(size * 0.58));
  return Math.max(measure(v, String(a), small, 600), measure(v, String(z), small, 600)) + 2 + measure(v, sym + star, size, 700);
}

/** Halbwertszeit als Text („5730 Jahre“, „110 min“, „ca. 10⁻¹⁶ s“) */
export function hlText(v: View, h: HalfLife): string {
  const sec = h.value * UNIT_SECONDS[h.unit];
  if (sec < 1e-3) return `${T(v, 'ca.', 'about')} 10${sup(Math.round(Math.log10(sec)))} s`;
  const de = v.lang === 'de';
  if (h.unit === 'a' && h.value >= 1e9) return `${v.fmt.num(h.value / 1e9, 2)} ${de ? 'Milliarden Jahre' : 'billion years'}`;
  const num = h.value >= 100 ? v.fmt.num(h.value, 0) : v.fmt.sig(h.value, 3);
  const unit: Record<string, [string, string]> = { ms: ['ms', 'ms'], s: ['s', 's'], min: ['min', 'min'], h: ['h', 'h'], d: ['Tage', 'days'], a: ['Jahre', 'years'] };
  return `${num} ${unit[h.unit]![de ? 0 : 1]}`;
}

/** Name der Zerfallsart in der Sprache */
export const modeName = (v: View, m: DecayMode): string => MODE_LABEL[m][v.lang];
