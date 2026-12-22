/**
 * Code-Feld mit hervorgehobener Zeile und Zählerfeld.
 *
 * Code steht in der Lehrsprache (Python-nah, englische Schlüsselwörter,
 * docs/INFORMATIK-PLAN.md). Hervorhebung: farbiger Balken, Pfeil „▶“ am
 * Rand und fette Schrift – nicht nur Farbe.
 */
import type { Theme } from '../theme';
import { roundRect, withAlpha } from '../draw';
import { monoFont } from './style';
import { counterLabel, type Counters } from './steps';
import type { Lang } from '../../i18n/config';

/** Schlüsselwörter der Lehrsprache (für zarte Einfärbung). */
export const KEYWORDS = new Set([
  'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'range', 'and', 'or', 'not',
  'True', 'False', 'None', 'break', 'continue', 'len', 'print', 'swap',
  'class', 'is', 'pass',
]);

export interface CodeToken {
  text: string;
  kind: 'keyword' | 'number' | 'comment' | 'plain';
}

/** Zerlegt eine Code-Zeile in Teile für die Einfärbung (rein, testbar). */
export function tokenizeLine(line: string): CodeToken[] {
  const out: CodeToken[] = [];
  const hash = line.indexOf('#');
  const code = hash >= 0 ? line.slice(0, hash) : line;
  const re = /([A-Za-z_][A-Za-z0-9_]*)|(\d+)|([^A-Za-z0-9_]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    if (m[1]) out.push({ text: m[1], kind: KEYWORDS.has(m[1]) ? 'keyword' : 'plain' });
    else if (m[2]) out.push({ text: m[2], kind: 'number' });
    else out.push({ text: m[3]!, kind: 'plain' });
  }
  if (hash >= 0) out.push({ text: line.slice(hash), kind: 'comment' });
  return out;
}

export interface CodePanelOptions {
  x: number;
  y: number;
  w: number;
  h: number;
  lines: readonly string[];
  /** Hervorgehobene Zeile (1-basiert), 0 = keine. */
  active: number;
  /** Überschrift (z. B. „Bubblesort“). */
  title?: string;
  /** Schriftgröße (wird verkleinert, bis alles passt, nicht unter 11 px). */
  size?: number;
  /** Zeilennummern anzeigen (Standard true). */
  numbers?: boolean;
}

/** Schriftgröße, bei der `lines` in die Höhe `h` passen. */
export function fitCodeSize(lineCount: number, h: number, wanted: number, hasTitle: boolean): number {
  const rows = lineCount + (hasTitle ? 1.4 : 0);
  return Math.max(11, Math.min(wanted, (h - 16) / Math.max(1, rows) / 1.45));
}

export function drawCodePanel(g: CanvasRenderingContext2D, theme: Theme, o: CodePanelOptions): void {
  let size = fitCodeSize(o.lines.length, o.h, o.size ?? 15, !!o.title);
  const pad = 10;
  g.save();
  // Breite: längste Zeile muss hineinpassen (nicht unter 11 px; darunter wird abgeschnitten)
  {
    g.font = monoFont(size, 700);
    const longest = Math.max(0, ...o.lines.map((l) => g.measureText(l).width));
    const extra = size * 1.1 + ((o.numbers ?? true) ? g.measureText(String(o.lines.length)).width + 8 : 0);
    const avail = o.w - 2 * pad - extra;
    if (longest > avail && longest > 0) size = Math.max(11, Math.floor(size * (avail / longest) * 10) / 10);
  }
  const lh = size * 1.45;
  g.fillStyle = withAlpha(theme.text, theme.dark ? 0.06 : 0.04);
  roundRect(g, o.x, o.y, o.w, o.h, 10);
  g.fill();
  g.strokeStyle = withAlpha(theme.text, 0.18);
  g.lineWidth = 1;
  g.stroke();
  g.beginPath();
  g.rect(o.x, o.y, o.w, o.h);
  g.clip();
  let y = o.y + pad;
  if (o.title) {
    g.font = `600 ${Math.max(12, size)}px ${theme.font}`;
    g.fillStyle = theme.muted;
    g.textAlign = 'left';
    g.textBaseline = 'top';
    g.fillText(o.title, o.x + pad, y);
    y += lh * 1.4;
  }
  const numbers = o.numbers ?? true;
  g.font = monoFont(size);
  const numW = numbers ? g.measureText(String(o.lines.length)).width + 8 : 0;
  const markW = size * 1.1;
  o.lines.forEach((line, k) => {
    const n = k + 1;
    const active = n === o.active;
    const ty = y + k * lh;
    if (active) {
      g.fillStyle = withAlpha(theme.series[0]!, theme.dark ? 0.35 : 0.18);
      g.fillRect(o.x + 3, ty - 2, o.w - 6, lh);
      g.fillStyle = theme.series[0]!;
      g.fillRect(o.x + 3, ty - 2, 4, lh);
    }
    g.textBaseline = 'top';
    g.textAlign = 'left';
    if (active) {
      g.font = monoFont(size, 700);
      g.fillStyle = theme.series[0]!;
      g.fillText('▶', o.x + pad, ty + 1);
    }
    let cx = o.x + pad + markW;
    if (numbers) {
      g.font = monoFont(size);
      g.fillStyle = theme.muted;
      g.textAlign = 'right';
      g.fillText(String(n), cx + numW - 8, ty + 1);
      g.textAlign = 'left';
      cx += numW;
    }
    for (const t of tokenizeLine(line)) {
      g.font = monoFont(size, active || t.kind === 'keyword' ? 700 : 400);
      g.fillStyle =
        t.kind === 'keyword' ? theme.series[4]! : t.kind === 'number' ? theme.series[5]! : t.kind === 'comment' ? theme.muted : theme.text;
      g.fillText(t.text, cx, ty + 1);
      cx += g.measureText(t.text).width;
    }
  });
  g.restore();
}

export interface CounterItem {
  label: string;
  value: number | string;
  /** Index in theme.series für den Wert (Standard: Text). */
  series?: number;
}

/** Zählerstände aus einem Schritt als Einträge (Reihenfolge wie `names`). */
export function counterItems(counters: Counters, names: readonly string[], lang: Lang): CounterItem[] {
  return names.map((name) => ({ label: counterLabel(name, lang), value: counters[name] ?? 0 }));
}

/**
 * Zählerfeld: Einträge nebeneinander (oder untereinander, wenn `vertical`).
 * Werte in Monospace, damit Ziffern beim Hochzählen nicht springen.
 */
export function drawCounters(
  g: CanvasRenderingContext2D,
  theme: Theme,
  o: { x: number; y: number; w: number; items: readonly CounterItem[]; vertical?: boolean; size?: number },
): number {
  const size = Math.max(12, o.size ?? 15);
  const n = o.items.length;
  if (n === 0) return 0;
  g.save();
  if (o.vertical) {
    const rowH = size * 2.2;
    o.items.forEach((it, i) => {
      const y = o.y + i * rowH;
      g.font = `${size}px ${theme.font}`;
      g.fillStyle = theme.muted;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(it.label, o.x, y + rowH / 2);
      g.font = monoFont(size * 1.15, 700);
      g.fillStyle = it.series !== undefined ? theme.series[it.series]! : theme.text;
      g.textAlign = 'right';
      g.fillText(String(it.value), o.x + o.w, y + rowH / 2);
    });
    g.restore();
    return n * rowH;
  }
  const cellW = o.w / n;
  o.items.forEach((it, i) => {
    const cx = o.x + i * cellW + cellW / 2;
    g.textAlign = 'center';
    g.textBaseline = 'top';
    g.font = `${Math.max(11, size * 0.85)}px ${theme.font}`;
    g.fillStyle = theme.muted;
    g.fillText(it.label, cx, o.y);
    g.font = monoFont(size * 1.35, 700);
    g.fillStyle = it.series !== undefined ? theme.series[it.series]! : theme.text;
    g.fillText(String(it.value), cx, o.y + size * 1.2);
  });
  g.restore();
  return size * 3;
}
