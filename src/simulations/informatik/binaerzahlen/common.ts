/**
 * Gemeinsame Zeichenhilfen der Ansichten: Umgebung, Textumbruch, Felder,
 * Hinweiskästen mit Rolle (Farbe + Zeichen), Bit-Zellen, Trefferflächen.
 *
 * Farben kommen ausschließlich aus `env.theme`; jede Rolle trägt zusätzlich
 * ein Zeichen (▼ ? ⇄ ✓ ✗), damit nichts nur über die Farbe erkennbar ist.
 */
import type { Formatter } from '../../../sim-core';
import { roundRect, withAlpha } from '../../../sim-core';
import type { Theme } from '../../../sim-core/theme';
import { MONO_FONT, ROLE_STYLE, roleColor, monoFont, type Role } from '../../../sim-core/info';
import type { Lang } from './model';

/** Treffer-Fläche für Antippen und Tastatur (Pixel der Bühne). */
export interface Hit {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Alles, was eine Ansicht zum Zeichnen braucht. */
export interface Env {
  g: CanvasRenderingContext2D;
  W: number;
  H: number;
  theme: Theme;
  lang: Lang;
  fmt: Formatter;
  /** Aufgabenmodus: Ergebnisse verdeckt. */
  hidden: boolean;
  /** Reduzierte Bewegung: keine weichen Übergänge. */
  reduced: boolean;
  /** Per Tastatur ausgewähltes Ziel. */
  focusId: string | null;
  /** Wird beim Zeichnen gefüllt: antippbare Flächen. */
  hits: Hit[];
  /** Geladenes Foto oder null (dann Ersatzgrafik). */
  image(key: string): HTMLImageElement | null;
  tx(de: string, en: string): string;
}

/** Schmale Bühne (Handy hochkant)? */
export function isNarrow(env: Env): boolean {
  return env.W < 560;
}

/** Randabstand der Bühne. */
export function padOf(env: Env): number {
  return isNarrow(env) ? 12 : 22;
}

export function hitAt(hits: readonly Hit[], px: number, py: number): string | null {
  for (let i = hits.length - 1; i >= 0; i--) {
    const h = hits[i]!;
    if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) return h.id;
  }
  return null;
}

/** Zeilen eines Textes, so umbrochen, dass jede in `maxW` passt (Schrift vorher setzen). */
export function wrapLines(g: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && g.measureText(next).width > maxW) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    lines.push(line);
  }
  return lines;
}

/** Gibt `lines` ab (x, y) aus; Rückgabe: y unter der letzten Zeile. */
export function drawLines(g: CanvasRenderingContext2D, lines: readonly string[], x: number, y: number, lh: number, align: CanvasTextAlign = 'left'): number {
  g.textAlign = align;
  g.textBaseline = 'top';
  lines.forEach((l, i) => g.fillText(l, x, y + i * lh));
  return y + lines.length * lh;
}

/** Umbrochener Text in der aktuellen Schrift und Farbe; Rückgabe: y unter dem Text. */
export function drawWrapped(env: Env, text: string, x: number, y: number, maxW: number, lh: number, align: CanvasTextAlign = 'left'): number {
  const lines = wrapLines(env.g, text, maxW);
  const ax = align === 'center' ? x + maxW / 2 : align === 'right' ? x + maxW : x;
  return drawLines(env.g, lines, ax, y, lh, align);
}

/** Schriftgröße, bei der `text` in `maxW` passt (nicht unter `min`). */
export function fitSize(g: CanvasRenderingContext2D, text: string, maxW: number, start: number, min: number, font: (size: number) => string): number {
  let size = start;
  g.font = font(size);
  while (size > min && g.measureText(text).width > maxW) {
    size -= 1;
    g.font = font(size);
  }
  return size;
}

/** Abgerundetes Feld mit zarter Füllung und Rand. */
export function drawPanel(env: Env, x: number, y: number, w: number, h: number, accent?: string): void {
  const g = env.g;
  g.save();
  g.fillStyle = withAlpha(env.theme.text, env.theme.dark ? 0.07 : 0.035);
  roundRect(g, x, y, w, h, 10);
  g.fill();
  g.strokeStyle = accent ?? withAlpha(env.theme.text, 0.2);
  g.lineWidth = accent ? 2 : 1;
  g.stroke();
  g.restore();
}

/** Rundes Kennzeichen einer Rolle mit Zeichen („✓“, „✗“, „?“, „▼“, „⇄“). */
export function drawBadge(env: Env, role: Role, cx: number, cy: number, r: number): void {
  const g = env.g;
  const color = roleColor(env.theme, role);
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = env.theme.bg;
  g.font = `700 ${Math.max(11, r * 1.25)}px ${env.theme.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(ROLE_STYLE[role].mark, cx, cy + 1);
  g.restore();
}

/**
 * Hinweiskasten mit Rolle: Rahmen in der Rollenfarbe, Kennzeichen links, Text
 * umbrochen. Rückgabe: Höhe des Kastens.
 */
export function drawBanner(env: Env, role: Role, text: string, x: number, y: number, w: number, size = 14): number {
  const g = env.g;
  const pad = 10;
  const badge = size + 4;
  g.font = `500 ${size}px ${env.theme.font}`;
  const textW = w - pad * 2 - badge - 8;
  const lines = wrapLines(g, text, textW);
  const lh = size * 1.35;
  const h = Math.max(badge + pad * 2 - 6, lines.length * lh + pad * 2 - 4);
  g.save();
  const color = roleColor(env.theme, role);
  g.fillStyle = withAlpha(color, env.theme.dark ? 0.16 : 0.1);
  roundRect(g, x, y, w, h, 10);
  g.fill();
  g.strokeStyle = color;
  g.lineWidth = ROLE_STYLE[role].line > 3 ? 3 : 2;
  g.setLineDash(ROLE_STYLE[role].dash);
  g.stroke();
  g.setLineDash([]);
  drawBadge(env, role, x + pad + badge / 2, y + pad + badge / 2 - 2, badge / 2);
  g.fillStyle = env.theme.text;
  g.font = `500 ${size}px ${env.theme.font}`;
  drawLines(g, lines, x + pad + badge + 8, y + pad - 2, lh);
  g.restore();
  return h;
}

/** Höhe, die `drawBanner` für denselben Text braucht (zum Planen des Platzes). */
export function bannerHeight(env: Env, text: string, w: number, size = 14): number {
  const g = env.g;
  const pad = 10;
  const badge = size + 4;
  g.save();
  g.font = `500 ${size}px ${env.theme.font}`;
  const lines = wrapLines(g, text, w - pad * 2 - badge - 8);
  g.restore();
  return Math.max(badge + pad * 2 - 6, lines.length * size * 1.35 + pad * 2 - 4);
}

export interface InfoItem {
  label: string;
  value: string;
  /** Index in `theme.series` für den Wert. */
  series?: number;
}

/**
 * Kennzahlen („Dezimal 45₁₀“, „Binär 0010 1101₂“, …) nebeneinander oder, auf
 * schmaler Bühne, untereinander. Rückgabe: Höhe.
 */
export function drawInfoItems(env: Env, items: readonly InfoItem[], x: number, y: number, w: number): number {
  const g = env.g;
  const narrow = isNarrow(env);
  g.save();
  g.textBaseline = 'top';
  if (narrow) {
    const rowH = 26;
    items.forEach((it, i) => {
      const ry = y + i * rowH;
      g.font = `500 13px ${env.theme.font}`;
      g.fillStyle = env.theme.muted;
      g.textAlign = 'left';
      g.fillText(it.label, x, ry + 5);
      g.fillStyle = it.series !== undefined ? env.theme.series[it.series]! : env.theme.text;
      const size = fitSize(g, it.value, w - 112, 18, 12, (s) => monoFont(s, 700));
      mono(env, it.value, x + w, ry + 2, { size, weight: 700, color: g.fillStyle as string, align: 'right' });
    });
    g.restore();
    return items.length * rowH;
  }
  const weights = items.map((it) => Math.max(8, it.value.length + 3));
  const total = weights.reduce((a, b) => a + b, 0);
  let cx = x;
  items.forEach((it, i) => {
    const cw = (w * weights[i]!) / total;
    drawPanel(env, cx + 3, y, cw - 6, 58);
    g.font = `500 13px ${env.theme.font}`;
    g.fillStyle = env.theme.muted;
    g.textAlign = 'center';
    g.fillText(it.label, cx + cw / 2, y + 8);
    g.fillStyle = it.series !== undefined ? env.theme.series[it.series]! : env.theme.text;
    const size = fitSize(g, it.value, cw - 20, 24, 13, (s) => monoFont(s, 700));
    mono(env, it.value, cx + cw / 2, y + 28, { size, weight: 700, color: g.fillStyle as string, align: 'center' });
    cx += cw;
  });
  g.restore();
  return 58;
}

export interface CellStyle {
  /** Zelle ist angetippt/ausgewählt (Tastaturfokus). */
  focus?: boolean;
  /** Rolle für Rahmen und Zeichen (z. B. gerade geändert). */
  role?: Role;
  /** Zeichen statt der Ziffer (z. B. „?“, wenn verdeckt). */
  text?: string;
}

/**
 * Bit-Zelle: 1 = gefüllt mit Orange, 0 = leer; die Ziffer steht immer in der
 * Zelle, nie nur Farbe. Gibt die Fläche zurück.
 */
export function drawBitCell(env: Env, x: number, y: number, size: number, bit: number, style: CellStyle = {}): void {
  const g = env.g;
  const on = env.theme.series[3]!;
  g.save();
  g.fillStyle = bit ? on : env.theme.bg;
  roundRect(g, x, y, size, size, Math.max(6, size * 0.16));
  g.fill();
  g.strokeStyle = style.role ? roleColor(env.theme, style.role) : bit ? on : env.theme.muted;
  g.lineWidth = style.role ? ROLE_STYLE[style.role].line : 2;
  if (style.role) g.setLineDash(ROLE_STYLE[style.role].dash);
  g.stroke();
  g.setLineDash([]);
  if (style.focus) {
    g.strokeStyle = env.theme.series[0]!;
    g.lineWidth = 2;
    g.setLineDash([4, 3]);
    roundRect(g, x - 3, y - 3, size + 6, size + 6, Math.max(8, size * 0.2));
    g.stroke();
    g.setLineDash([]);
  }
  g.font = monoFont(Math.max(16, size * 0.5), 700);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = bit ? textOnOrange(env) : env.theme.text;
  g.fillText(style.text ?? String(bit), x + size / 2, y + size / 2 + 1);
  g.restore();
}

/** Textfarbe auf der orangen Fläche (Kontrast in hell und dunkel). */
function textOnOrange(env: Env): string {
  return env.theme.dark ? '#111111' : '#ffffff';
}

/** Pfeil von (x1, y1) nach (x2, y2) mit kleiner Spitze. */
export function drawArrow(env: Env, x1: number, y1: number, x2: number, y2: number, color: string, width = 2): void {
  const g = env.g;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const head = 7;
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2 - Math.cos(a) * head * 0.6, y2 - Math.sin(a) * head * 0.6);
  g.stroke();
  g.beginPath();
  g.moveTo(x2, y2);
  g.lineTo(x2 - Math.cos(a - 0.45) * head, y2 - Math.sin(a - 0.45) * head);
  g.lineTo(x2 - Math.cos(a + 0.45) * head, y2 - Math.sin(a + 0.45) * head);
  g.closePath();
  g.fill();
  g.restore();
}

/** Beschriftung (Sans) an einer Stelle. */
export function label(env: Env, text: string, x: number, y: number, o: { size?: number; weight?: 400 | 500 | 600 | 700; color?: string; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): void {
  const g = env.g;
  g.font = `${o.weight ?? 500} ${Math.max(11, o.size ?? 14)}px ${env.theme.font}`;
  g.fillStyle = o.color ?? env.theme.muted;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'top';
  g.fillText(text, x, y);
}

/** Festbreiten-Text (Bits, Zahlen, Code); tiefgestellte Basis wird eng in der Proportionalschrift gesetzt. */
export function mono(env: Env, text: string, x: number, y: number, o: { size?: number; weight?: 400 | 600 | 700; color?: string; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): void {
  const g = env.g;
  const size = Math.max(11, o.size ?? 15);
  const weight = o.weight ?? 400;
  g.fillStyle = o.color ?? env.theme.text;
  g.textBaseline = o.base ?? 'top';
  const parts = text.split(/([₀-₉]+)/).filter((t) => t !== '');
  if (parts.length === 1 && !/[₀-₉]/.test(text)) {
    g.font = monoFont(size, weight);
    g.textAlign = o.align ?? 'left';
    g.fillText(text, x, y);
    return;
  }
  const fontFor = (sub: boolean) => (sub ? `${weight === 400 ? 500 : weight} ${size}px ${env.theme.font}` : monoFont(size, weight));
  const widths = parts.map((t) => {
    g.font = fontFor(/^[₀-₉]+$/.test(t));
    return g.measureText(t).width;
  });
  const total = widths.reduce((a, b) => a + b, 0);
  let cx = o.align === 'center' ? x - total / 2 : o.align === 'right' ? x - total : x;
  g.textAlign = 'left';
  parts.forEach((t, i) => {
    g.font = fontFor(/^[₀-₉]+$/.test(t));
    g.fillText(t, cx, y);
    cx += widths[i]!;
  });
}

/** Ersatz für verdeckte Ergebnisse. */
export function maybeHidden(env: Env, text: string): string {
  return env.hidden ? '?' : text;
}

/** Breite einer Festbreiten-Schrift pro Zeichen (Näherung für das Planen). */
export function monoCharWidth(size: number): number {
  return size * 0.6;
}

export { MONO_FONT };
