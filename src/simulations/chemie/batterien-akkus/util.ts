/**
 * Gemeinsame Zeichenhilfen der Batterie-Simulation: Karten, Plaketten,
 * Zeilenumbruch, ein kleines Liniendiagramm und die Rollenfarben
 * (Oxidation, Reduktion, Elektronen, Ionen) – überall gleich.
 */
import { formatNumber, MINUS, roundRect, subText, withAlpha } from '../../../sim-core';
import { mixColor, type ChemTheme } from '../../../sim-core/chem';

export type Theme = ChemTheme;
export type Lang = 'de' | 'en';
export type Localized = { de: string; en: string };
export const L = (de: string, en: string): Localized => ({ de, en });

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Farben mit fester Bedeutung (Oxidation, Reduktion, Elektronen, Kationen, Anionen, Hinweis). */
export function roleColors(t: Theme): { ox: string; red: string; electron: string; cation: string; anion: string; warn: string; ok: string } {
  return { ox: t.series[1]!, red: t.series[0]!, electron: t.series[3]!, cation: t.series[4]!, anion: t.series[2]!, warn: t.series[1]!, ok: t.series[2]! };
}

/** Kartenhintergrund (hell und dunkel lesbar). */
export function cardFill(t: Theme): string {
  return t.dark ? mixColor(t.bg, '#ffffff', 0.06) : mixColor(t.bg, '#ffffff', 0.7);
}

/** Abgerundete Karte mit leichtem Schatten und optionalem Farbstreifen links. */
export function card(g: CanvasRenderingContext2D, t: Theme, r: Box, accent?: string): void {
  g.save();
  g.shadowColor = t.dark ? 'rgba(0,0,0,0.4)' : 'rgba(16,24,40,0.08)';
  g.shadowBlur = 10;
  g.shadowOffsetY = 2;
  g.fillStyle = cardFill(t);
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fill();
  g.restore();
  if (accent && r.h > 20) {
    g.save();
    g.fillStyle = accent;
    roundRect(g, r.x, r.y + 8, 4, r.h - 16, 2);
    g.fill();
    g.restore();
  }
}

/** Plakette mit farbigem Grund; gibt die Größe zurück. */
export function pill(g: CanvasRenderingContext2D, t: Theme, label: string, x: number, y: number, color: string, size = 12): { w: number; h: number } {
  g.save();
  g.font = `700 ${size}px ${t.font}`;
  const w = g.measureText(label).width + size * 1.1;
  const h = size * 1.7;
  g.fillStyle = color;
  roundRect(g, x - w / 2, y - h / 2, w, h, h / 2);
  g.fill();
  g.restore();
  subText(g, label, x, y, { size, family: t.font, weight: 700, color: t.dark ? t.bg : '#ffffff', baseline: 'middle' });
  return { w, h };
}

/** Text in Zeilen umbrechen (an Leerzeichen); zu lange Wörter bleiben ganz. */
export function wrapLines(g: CanvasRenderingContext2D, text: string, width: number, font: string): string[] {
  g.save();
  g.font = font;
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (line && g.measureText(test).width > width) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  g.restore();
  return lines;
}

/** Zeile einer Textkarte. */
export interface CardLine {
  /** Kleine Überschrift über dem Text. */
  label?: string;
  text: string;
  color?: string;
  bold?: boolean;
  /** Text verdeckt („?“), z. B. im Aufgabenmodus. */
  hidden?: boolean;
}

/**
 * Karte mit Titel und Zeilen. Schrift passt sich der Breite an; reicht die
 * Höhe nicht, wird die Schrift kleiner (bis 10 px). Gibt die genutzte Höhe zurück.
 */
export function linesCard(g: CanvasRenderingContext2D, t: Theme, r: Box, title: string, lines: CardLine[], accent?: string): number {
  let size = Math.max(11, Math.min(14, r.w / 28));
  let rows: { text: string; color: string; bold: boolean; label: boolean }[] = [];
  const build = (s: number) => {
    const out: typeof rows = [];
    const inner = r.w - 30;
    for (const l of lines) {
      if (l.label) for (const x of wrapLines(g, l.label, inner, `600 ${s * 0.86}px ${t.font}`)) out.push({ text: x, color: t.muted, bold: false, label: true });
      const txt = l.hidden ? '?' : l.text;
      for (const x of wrapLines(g, txt, inner, `${l.bold ? 700 : 500} ${s}px ${t.font}`)) out.push({ text: x, color: l.color ?? t.text, bold: !!l.bold, label: false });
    }
    return out;
  };
  const need = (s: number, rs: typeof rows) => 40 + rs.reduce((a, row) => a + (row.label ? s * 1.25 : s * 1.45), 0);
  rows = build(size);
  while (size > 10 && need(size, rows) > r.h) {
    size -= 0.5;
    rows = build(size);
  }
  card(g, t, r, accent);
  subText(g, title, r.x + 16, r.y + 18, { size: size + 1, family: t.font, weight: 700, color: t.text, align: 'left' });
  let y = r.y + 40;
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h - 4);
  g.clip();
  for (const row of rows) {
    const s = row.label ? size * 0.86 : size;
    subText(g, row.text, r.x + 16, y, { size: s, family: t.font, weight: row.bold ? 700 : row.label ? 600 : 500, color: row.color, align: 'left' });
    y += row.label ? size * 1.25 : size * 1.45;
  }
  g.restore();
  return Math.min(r.h, need(size, rows));
}

/** Zahl in deutscher bzw. englischer Schreibweise. */
export function num(v: number, lang: Lang, decimals: number): string {
  return formatNumber(v, lang, { decimals, fixed: true });
}

/** Zahl mit sinnvoller Stellenzahl (drei gültige Ziffern, höchstens drei Nachkommastellen). */
export function sig(v: number, lang: Lang): string {
  if (!Number.isFinite(v)) return '∞';
  const a = Math.abs(v);
  const d = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : a > 0 ? Math.min(6, 2 - Math.floor(Math.log10(a))) : 0;
  return formatNumber(v, lang, { decimals: d, fixed: false });
}

/** Vorzeichen als echtes Minus. */
export function signed(v: number, lang: Lang, decimals: number): string {
  const s = formatNumber(Math.abs(v), lang, { decimals, fixed: true });
  return v < 0 ? `${MINUS}${s}` : `+${s}`;
}

/** Eine Datenreihe eines Diagramms. */
export interface Series {
  label: string;
  color: string;
  points: readonly (readonly [number, number])[];
  dash?: number[];
  width?: number;
}

export interface ChartOptions {
  title: string;
  xLabel: string;
  yLabel: string;
  xMin?: number;
  xMax: number;
  yMin: number;
  yMax: number;
  series: Series[];
  fmtX: (v: number) => string;
  fmtY: (v: number) => string;
  /** Waagrechte Linien mit Beschriftung (z. B. Entladeschluss). */
  hLines?: { y: number; label: string; color: string }[];
  /** Blasse, gestrichelte Vorschau des erwarteten Verlaufs mit Beschriftung. */
  preview?: { points: readonly (readonly [number, number])[]; color: string; label: string };
  /** Senkrechte Markierung (aktueller Wert). */
  marker?: number;
  /** Punkt, der gerade läuft (größer gezeichnet). */
  head?: { x: number; y: number; color: string };
}

/** Schöne Teilung einer Achse. */
export function niceStep(range: number, target: number): number {
  if (!(range > 0)) return 1;
  const raw = range / target;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p;
}

/** Kleines Liniendiagramm in einer Karte: Achsen, Gitter, Legende, Hilfslinien. */
export function drawChart(g: CanvasRenderingContext2D, t: Theme, r: Box, o: ChartOptions): { px: (x: number) => number; py: (y: number) => number } {
  card(g, t, r);
  const size = Math.max(10, Math.min(12.5, r.w / 34));
  const left = r.x + 16 + size * 3.2;
  const right = r.x + r.w - 14;
  const top = r.y + 30 + (o.series.length > 1 ? size * 1.5 : 0);
  const bottom = r.y + r.h - size * 3.1;
  const xMin = o.xMin ?? 0;
  const px = (x: number) => left + ((x - xMin) / (o.xMax - xMin || 1)) * (right - left);
  const py = (y: number) => bottom - ((y - o.yMin) / (o.yMax - o.yMin || 1)) * (bottom - top);
  subText(g, o.title, r.x + 14, r.y + 16, { size: size + 1, family: t.font, weight: 700, color: t.text, align: 'left' });
  // Legende
  if (o.series.length > 1) {
    let lx = r.x + 16;
    const ly = r.y + 32;
    g.save();
    g.font = `600 ${size}px ${t.font}`;
    for (const s of o.series) {
      const w = g.measureText(s.label).width;
      if (lx + w + 26 > r.x + r.w) break;
      g.strokeStyle = s.color;
      g.lineWidth = 2.5;
      g.setLineDash(s.dash ?? []);
      g.beginPath();
      g.moveTo(lx, ly);
      g.lineTo(lx + 14, ly);
      g.stroke();
      g.setLineDash([]);
      subText(g, s.label, lx + 18, ly, { size, family: t.font, weight: 600, color: t.muted, align: 'left' });
      lx += w + 32;
    }
    g.restore();
  }
  // Gitter und Achsen
  g.save();
  g.strokeStyle = t.grid;
  g.lineWidth = 1;
  const xs = niceStep(o.xMax - xMin, Math.max(2, Math.min(6, (right - left) / 70)));
  const ys = niceStep(o.yMax - o.yMin, Math.max(2, Math.min(5, (bottom - top) / 34)));
  for (let x = Math.ceil(xMin / xs) * xs; x <= o.xMax + 1e-9; x += xs) {
    g.beginPath();
    g.moveTo(px(x), top);
    g.lineTo(px(x), bottom);
    g.stroke();
    subText(g, o.fmtX(x), px(x), bottom + size * 0.95, { size: size * 0.92, family: t.font, color: t.muted });
  }
  for (let y = Math.ceil(o.yMin / ys) * ys; y <= o.yMax + 1e-9; y += ys) {
    g.beginPath();
    g.moveTo(left, py(y));
    g.lineTo(right, py(y));
    g.stroke();
    subText(g, o.fmtY(y), left - 5, py(y), { size: size * 0.92, family: t.font, color: t.muted, align: 'right' });
  }
  g.strokeStyle = t.axis;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(left, top);
  g.lineTo(left, bottom);
  g.lineTo(right, bottom);
  g.stroke();
  g.restore();
  subText(g, o.xLabel, right, bottom + size * 2.2, { size: size * 0.95, family: t.font, weight: 600, color: t.muted, align: 'right' });
  subText(g, o.yLabel, left + 4, top - size * 0.2, { size: size * 0.95, family: t.font, weight: 600, color: t.muted, align: 'left', halo: cardFill(t), haloWidth: 3 });
  // Hilfslinien
  for (const h of o.hLines ?? []) {
    if (h.y < o.yMin || h.y > o.yMax) continue;
    g.save();
    g.strokeStyle = withAlpha(h.color, 0.85);
    g.setLineDash([4, 4]);
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(left, py(h.y));
    g.lineTo(right, py(h.y));
    g.stroke();
    g.restore();
    subText(g, h.label, right - 4, py(h.y) - size * 0.75, { size: size * 0.9, family: t.font, weight: 600, color: h.color, align: 'right', halo: cardFill(t), haloWidth: 3 });
  }
  // Reihen
  g.save();
  g.beginPath();
  g.rect(left - 2, top - 6, right - left + 4, bottom - top + 8);
  g.clip();
  const pre = o.preview && o.preview.points.length > 1 ? o.preview : null;
  if (pre) {
    g.strokeStyle = withAlpha(pre.color, 0.35);
    g.lineWidth = 2;
    g.lineJoin = 'round';
    g.setLineDash([6, 5]);
    g.beginPath();
    pre.points.forEach(([x, y], i) => (i ? g.lineTo(px(x), py(y)) : g.moveTo(px(x), py(y))));
    g.stroke();
    g.setLineDash([]);
  }
  for (const s of o.series) {
    if (s.points.length < 2) continue;
    g.strokeStyle = s.color;
    g.lineWidth = s.width ?? 2.4;
    g.lineJoin = 'round';
    g.setLineDash(s.dash ?? []);
    g.beginPath();
    s.points.forEach(([x, y], i) => (i ? g.lineTo(px(x), py(y)) : g.moveTo(px(x), py(y))));
    g.stroke();
  }
  g.setLineDash([]);
  if (o.marker !== undefined) {
    g.strokeStyle = withAlpha(t.text, 0.35);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(px(o.marker), top);
    g.lineTo(px(o.marker), bottom);
    g.stroke();
  }
  if (o.head) {
    g.fillStyle = o.head.color;
    g.beginPath();
    g.arc(px(o.head.x), py(o.head.y), 4.5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  if (pre) {
    const mid = pre.points[Math.floor(pre.points.length * 0.45)]!;
    subText(g, pre.label, px(mid[0]), Math.max(top + size, py(mid[1]) - size), { size: Math.max(11, size), family: t.font, weight: 600, color: t.muted, halo: cardFill(t), haloWidth: 4 });
  }
  return { px, py };
}

/** Pfeil von (x1,y1) nach (x2,y2) mit gefüllter Spitze. */
export function arrow(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, width = 2, head = 8): void {
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2 - Math.cos(a) * head * 0.7, y2 - Math.sin(a) * head * 0.7);
  g.stroke();
  g.beginPath();
  g.moveTo(x2, y2);
  g.lineTo(x2 - Math.cos(a - 0.45) * head, y2 - Math.sin(a - 0.45) * head);
  g.lineTo(x2 - Math.cos(a + 0.45) * head, y2 - Math.sin(a + 0.45) * head);
  g.closePath();
  g.fill();
  g.restore();
}

/** Bild in eine Box einpassen (Seitenverhältnis bleibt, unten ausgerichtet). */
export function fitBottom(img: { width: number; height: number }, box: Box): Box {
  const s = Math.min(box.w / img.width, box.h / img.height);
  const w = img.width * s;
  const h = img.height * s;
  return { x: box.x + (box.w - w) / 2, y: box.y + box.h - h, w, h };
}

/** Liegt ein Punkt in der Box? */
export function inBox(b: Box, x: number, y: number, pad = 0): boolean {
  return x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad;
}

/**
 * Schriftgröße, bei der `text` höchstens `maxW` breit ist (nie größer als
 * `size`). Gibt 0 zurück, wenn dafür kleiner als `min` nötig wäre.
 */
export function fitFont(g: CanvasRenderingContext2D, text: string, maxW: number, size: number, family: string, weight = 700, min = 8.5): number {
  g.save();
  g.font = `${weight} ${size}px ${family}`;
  const w = g.measureText(text).width;
  g.restore();
  if (w <= maxW) return size;
  const s = (size * maxW) / Math.max(1, w);
  return s >= min ? s : 0;
}
