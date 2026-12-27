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

/** Formel mit Unicode-Indizes (für Ansagen): C2H4Br2 → C₂H₄Br₂, „H3O+“ → „H₃O⁺“, „->“ → „→“. */
export function formulaUnicode(text: string): string {
  const sub = '₀₁₂₃₄₅₆₇₈₉';
  return text
    .split(' ')
    .map((tok) => {
      if (tok === '->') return '→';
      const charge = tok.length > 1 && (tok.endsWith('+') || tok.endsWith('-')) ? (tok.endsWith('+') ? '⁺' : '⁻') : '';
      const body = charge ? tok.slice(0, -1) : tok;
      return body.replace(/([A-Za-z)])(\d+)/g, (_, a: string, d: string) => a + [...d].map((c) => sub[Number(c)]).join('')) + charge;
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
  let lh = o.lineHeight ?? size * 1.38;
  const lh0 = lh;
  let maxLines = o.maxLines;
  let lines = wrap(v, s, width, size, o.weight);
  // erst die Schrift bis 11 px verkleinern (Zeilenabstand mit), bevor Sätze entfallen: in derselben Höhe passen dann mehr Zeilen
  while (maxLines !== undefined && lines.length > maxLines && size > 11) {
    size = Math.max(11, size - 0.5);
    if (o.lineHeight === undefined) {
      lh = size * 1.3;
      maxLines = Math.max(o.maxLines!, Math.floor((o.maxLines! * lh0) / lh));
    }
    lines = wrap(v, s, width, size, o.weight);
  }
  // whole: nur ganze Sätze – zu lange Absätze verlieren Sätze vom Ende her, nie mitten im Satz abbrechen
  if (o.whole && maxLines !== undefined && lines.length > maxLines) {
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
      if (l.length <= maxLines) {
        lines = l;
        break;
      }
    }
    if (!lines.length) return 0;
  }
  if (maxLines && lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[lines.length - 1] += ' …';
  }
  lines.forEach((ln, i) => label(v, ln, x, y + size * 0.7 + i * lh, { size, color: o.color, weight: o.weight }));
  return lines.length * lh;
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

/** Überschrift einer Karte; gibt die y-Position darunter zurück. */
export function cardTitle(v: View, r: Rect, title: string, accent?: string): number {
  const size = 14;
  if (accent) {
    v.g.fillStyle = accent;
    roundRect(v.g, r.x + 12, r.y + 12, 4, size + 2, 2);
    v.g.fill();
  }
  const x = r.x + (accent ? 22 : 14);
  const room = r.x + r.w - 8 - x;
  // zu lang: erst kleiner (bis 12 px), dann in zwei Zeilen
  let fit = size;
  while (fit > 12 && measure(v, title, fit, 650) > room) fit -= 0.5;
  if (measure(v, title, fit, 650) > room) {
    const lines = wrap(v, title, room, fit, 650);
    lines.forEach((ln, i) => label(v, ln, x, r.y + 13 + size / 2 + 1 + i * 16, { size: fit, weight: 650 }));
    return r.y + 13 + size + 10 + (lines.length - 1) * 16;
  }
  label(v, title, x, r.y + 13 + size / 2 + 1, { size: fit, weight: 650 });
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

export interface MiniSeries {
  points: readonly [number, number][];
  color: string;
  label?: string;
  dash?: number[];
  width?: number;
}

/** Kleines Liniendiagramm mit Achsen (x von 0 bis xMax, y von 0 bis yMax). */
export function miniPlot(
  v: View,
  r: Rect,
  o: { xMax: number; yMax: number; xLabel: string; yLabel: string; series: readonly MiniSeries[]; xTicks?: number[]; yTicks?: number[]; xFmt?: (x: number) => string; yFmt?: (y: number) => string; marker?: number },
): void {
  const g = v.g;
  const left = r.x + 34;
  const bottom = r.y + r.h - 30;
  const top = r.y + 14;
  const right = r.x + r.w - 10;
  const X = (x: number) => left + (x / o.xMax) * (right - left);
  const Y = (y: number) => bottom - (y / o.yMax) * (bottom - top);
  g.save();
  g.strokeStyle = v.th.grid;
  g.lineWidth = 1;
  for (const ty of o.yTicks ?? []) {
    g.beginPath();
    g.moveTo(left, Y(ty));
    g.lineTo(right, Y(ty));
    g.stroke();
    label(v, o.yFmt ? o.yFmt(ty) : v.fmt.num(ty, 1), left - 5, Y(ty), { size: 11, align: 'right', color: v.th.muted });
  }
  for (const tx of o.xTicks ?? []) label(v, o.xFmt ? o.xFmt(tx) : v.fmt.num(tx, 0), X(tx), bottom + 10, { size: 11, align: 'center', color: v.th.muted });
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(left, top - 4);
  g.lineTo(left, bottom);
  g.lineTo(right + 4, bottom);
  g.stroke();
  label(v, o.xLabel, right, bottom + 23, { size: 11.5, align: 'right', color: v.th.muted });
  label(v, o.yLabel, left + 4, top - 2, { size: 11.5, color: v.th.muted });
  g.beginPath();
  g.rect(left, top - 6, right - left + 2, bottom - top + 7);
  g.clip();
  for (const s of o.series) {
    if (s.points.length < 2) continue;
    g.strokeStyle = s.color;
    g.lineWidth = s.width ?? 2.2;
    g.setLineDash(s.dash ?? []);
    g.lineJoin = 'round';
    g.beginPath();
    s.points.forEach(([x, y], i) => (i === 0 ? g.moveTo(X(x), Y(y)) : g.lineTo(X(x), Y(y))));
    g.stroke();
  }
  g.setLineDash([]);
  if (o.marker !== undefined) {
    g.strokeStyle = withAlpha(v.th.text, 0.5);
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(X(o.marker), top);
    g.lineTo(X(o.marker), bottom);
    g.stroke();
  }
  g.restore();
}

/** Legende in einer Zeile (kleine Farbstriche mit Text). Gibt die Breite zurück. */
export function legend(v: View, x: number, y: number, items: readonly { color: string; text: string; dash?: boolean }[], maxW: number): number {
  const g = v.g;
  let cx = x;
  let cy = y;
  for (const it of items) {
    const w = measure(v, it.text, 11.5) + 26;
    if (cx + w > x + maxW && cx > x) {
      cx = x;
      cy += 17;
    }
    g.save();
    g.strokeStyle = it.color;
    g.lineWidth = 3;
    if (it.dash) g.setLineDash([4, 3]);
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + 14, cy);
    g.stroke();
    g.restore();
    label(v, it.text, cx + 18, cy, { size: 11.5 });
    cx += w;
  }
  return cy - y + 17;
}


