/**
 * Gemeinsame Zeichenhilfen der Ansichten: Text, Absätze, Meldung, Knöpfe,
 * Thread-Schilder und Programmzeilen. Farben kommen nur aus dem Farbschema (`th`).
 */
import { drawArrowHead, drawCard, roundRect, withAlpha, type Formatter, type Rect, type SimContext } from '../../../sim-core';
import { enabled, finished, type Instr, type Machine, type State } from './model';

export type Lang = 'de' | 'en';
/** Farbschema (`ctx.theme`). */
export type Theme = SimContext<unknown>['theme'];

export interface Tv {
  lang: Lang;
  fmt: Formatter;
  /** Text aus `strings` mit Platzhaltern {name}. */
  tr: (key: string, vars?: Record<string, string | number>) => string;
}

export interface View extends Tv {
  g: CanvasRenderingContext2D;
  th: Theme;
  /** Tippfläche anmelden; mit Beschriftung auch per Tastatur erreichbar. */
  hit: (id: string, r: Rect, label?: string) => void;
  /** Schmale Bühne (Handy hochkant). */
  compact: boolean;
  /** Bild aus `images` oder `null` (dann zeichnet die Ansicht die Ersatzgrafik). */
  image: (key: string) => HTMLImageElement | null;
}

export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}

export interface TextOptions {
  size?: number;
  color?: string;
  weight?: number;
  align?: CanvasTextAlign;
  base?: CanvasTextBaseline;
  mono?: boolean;
}

const fontOf = (v: View, size: number, weight: number, mono?: boolean): string => `${weight} ${size}px ${mono ? 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' : v.th.font}`;

export function text(v: View, s: string, x: number, y: number, o: TextOptions = {}): void {
  const g = v.g;
  g.save();
  g.font = fontOf(v, Math.max(12, o.size ?? 13), o.weight ?? 400, o.mono);
  g.fillStyle = o.color ?? v.th.text;
  g.textAlign = o.align ?? 'left';
  g.textBaseline = o.base ?? 'alphabetic';
  g.fillText(s, x, y);
  g.restore();
}

export function measure(v: View, s: string, size = 13, weight = 400, mono = false): number {
  const g = v.g;
  g.save();
  g.font = fontOf(v, Math.max(12, size), weight, mono);
  const w = g.measureText(s).width;
  g.restore();
  return w;
}

/** Text an Wortgrenzen umbrechen. */
export function wrap(v: View, s: string, width: number, size = 13, weight = 400, mono = false): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of s.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(v, next, size, weight, mono) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  lines.push(line);
  return lines;
}

/** Absatz mit Umbruch; gibt die belegte Höhe zurück. */
export function paragraph(v: View, s: string, x: number, y: number, width: number, o: TextOptions = {}): number {
  const size = Math.max(12, o.size ?? 13);
  const lines = wrap(v, s, width, size, o.weight, o.mono);
  const lh = Math.round(size * 1.38);
  lines.forEach((ln, i) => text(v, ln, x, y + size + i * lh - 1, { ...o, size }));
  return lines.length * lh;
}

/** Eine Zeile, die notfalls bis 12 px schrumpft. */
export function line(v: View, s: string, x: number, y: number, width: number, o: TextOptions = {}): void {
  let size = o.size ?? 13;
  while (size > 12 && measure(v, s, size, o.weight, o.mono) > width) size -= 0.5;
  text(v, s, x, y, { ...o, size });
}

export const mainColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const badColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const okColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
/** Thread A: Farbe 1 und Kreis, Thread B: Farbe 4 und Quadrat. */
export const threadColor = (v: Pick<View, 'th'>, t: number): string => v.th.series[t === 0 ? 0 : 3]!;

const markOf = (m: Message): string => (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '');
const bannerSize = (v: View) => (v.compact ? 13 : 14);

export function bannerHeight(v: View, m: Message, w: number): number {
  const size = bannerSize(v);
  return wrap(v, markOf(m) + m.text, w - 22, size, 600).length * Math.round(size * 1.38) + 12;
}

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, m: Message): number {
  const col = m.tone === 'ok' ? okColor(v) : m.tone === 'no' ? badColor(v) : mainColor(v);
  const h = bannerHeight(v, m, w);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, markOf(m) + m.text, x + 12, y + 6, w - 22, { size: bannerSize(v), weight: 600 });
  return h;
}

export function title(v: View, s: string, w: number, right = ''): void {
  const rw = right ? measure(v, right, 12.5, 600) + 16 : 0;
  line(v, s, 8, 21, w - 16 - rw, { size: v.compact ? 14 : 16, weight: 700 });
  if (right) text(v, right, w - 8, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
}

export function card(v: View, r: Rect, accent?: string): void {
  drawCard(v.g, r, v.th, accent);
}

export function box(v: View, r: Rect, o: { fill?: string; stroke?: string; width?: number; dash?: number[]; radius?: number } = {}): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, o.radius ?? 9);
  g.fillStyle = o.fill ?? withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = o.stroke ?? withAlpha(v.th.text, 0.2);
  g.lineWidth = o.width ?? 1;
  g.setLineDash(o.dash ?? []);
  g.stroke();
  g.restore();
}

export const tint = (v: Pick<View, 'th'>, color: string, strong = false): string => withAlpha(color, v.th.dark ? (strong ? 0.34 : 0.2) : strong ? 0.2 : 0.1);

/** Knopf bzw. Reiter auf der Zeichenfläche. */
export function chip(v: View, r: Rect, label: string, active: boolean, id: string, aria = label): void {
  const col = mainColor(v);
  box(v, r, active ? { fill: withAlpha(col, v.th.dark ? 0.28 : 0.14), stroke: col, width: 2.2 } : {});
  const lines = wrap(v, label, r.w - 8, 12.5, 600).slice(0, 2);
  lines.forEach((ln, k) => text(v, ln, r.x + r.w / 2, r.y + r.h / 2 + (k - (lines.length - 1) / 2) * 15, { size: 12.5, weight: 600, align: 'center', base: 'middle' }));
  v.hit(id, r, aria);
}

/** Namensschild eines Threads: Kreis (A) bzw. Quadrat (B) mit Buchstaben. */
export function badge(v: View, t: number, x: number, y: number, r = 12): void {
  const g = v.g;
  g.save();
  g.beginPath();
  if (t === 0) g.arc(x, y, r, 0, Math.PI * 2);
  else roundRect(g, x - r, y - r, r * 2, r * 2, 3);
  g.fillStyle = tint(v, threadColor(v, t), true);
  g.fill();
  g.strokeStyle = threadColor(v, t);
  g.lineWidth = 2;
  g.stroke();
  g.restore();
  text(v, t === 0 ? 'A' : 'B', x, y + 0.5, { size: Math.max(12, r), weight: 700, align: 'center', base: 'middle' });
}

/** Zustand einer Programmzeile. */
export type LineState = 'done' | 'now' | 'wait' | 'todo';
export interface CodeLine {
  text: string;
  state: LineState;
}

export const CODE_LINE = 20;

/** Programmzeilen eines Threads mit Zeiger; gibt die Höhe zurück. */
export function codePanel(v: View, x: number, y: number, w: number, lines: readonly CodeLine[], color: string): number {
  const g = v.g;
  lines.forEach((l, i) => {
    const top = y + i * CODE_LINE;
    if (l.state === 'now' || l.state === 'wait') {
      g.save();
      roundRect(g, x, top, w, CODE_LINE, 5);
      g.fillStyle = tint(v, l.state === 'wait' ? badColor(v) : color, true);
      g.fill();
      g.restore();
    }
    const mark = l.state === 'done' ? '✓' : l.state === 'now' ? '▶' : l.state === 'wait' ? '‖' : '';
    if (mark) text(v, mark, x + 9, top + CODE_LINE / 2 + 0.5, { size: 12, weight: 700, align: 'center', base: 'middle', color: l.state === 'done' ? v.th.muted : v.th.text });
    line(v, l.text, x + 19, top + 14.5, w - 21, { size: 12.5, mono: true, weight: l.state === 'now' || l.state === 'wait' ? 700 : 400, color: l.state === 'done' ? v.th.muted : v.th.text });
  });
  return lines.length * CODE_LINE;
}

/** Gerade oder gestrichelte Linie mit Pfeilspitze. */
export function arrow(v: View, from: readonly [number, number], to: readonly [number, number], o: { color?: string; width?: number; dash?: number[] } = {}): void {
  const g = v.g;
  const color = o.color ?? v.th.text;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = o.width ?? 2;
  g.setLineDash(o.dash ?? []);
  g.beginPath();
  g.moveTo(from[0], from[1]);
  g.lineTo(to[0], to[1]);
  g.stroke();
  g.restore();
  drawArrowHead(g, to[0], to[1], Math.atan2(to[1] - from[1], to[0] - from[0]), 10, color);
}

/** Schloss als Zeichnung; offen oder zu. */
export function padlock(v: View, x: number, y: number, s: number, closed: boolean): void {
  const g = v.g;
  const col = closed ? badColor(v) : okColor(v);
  g.save();
  g.strokeStyle = col;
  g.lineWidth = s * 0.13;
  g.beginPath();
  const shift = closed ? 0 : -s * 0.3;
  g.moveTo(x + s * 0.22 + shift, y + s * 0.45);
  g.arc(x + s * 0.5 + shift, y + s * 0.28, s * 0.28, Math.PI, 0);
  g.lineTo(x + s * 0.78 + shift, y + (closed ? s * 0.45 : s * 0.34));
  g.stroke();
  roundRect(g, x + s * 0.08, y + s * 0.42, s * 0.84, s * 0.58, s * 0.1);
  g.fillStyle = tint(v, col, true);
  g.fill();
  g.stroke();
  g.restore();
}

/** Zahl mit echtem Minuszeichen. */
export const signed = (v: Tv, n: number): string => `${n < 0 ? '−' : '+'} ${v.fmt.num(Math.abs(n))}`;

/** Programmzeile zu einem Befehl. */
export function instrText(v: Tv, i: Instr): string {
  const account = v.tr('account');
  switch (i.op) {
    case 'prep':
      return v.tr('cPrep');
    case 'lock':
      return `lock(${i.res})`;
    case 'lockboth':
      return `lock(${i.res.join(', ')})`;
    case 'unlock':
      return `unlock(${i.res})`;
    case 'read':
      return `${v.tr('old')} = ${account}`;
    case 'add':
      return `${v.tr('old')} = ${v.tr('old')} ${signed(v, i.n)}`;
    case 'write':
      return `${account} = ${v.tr('old')}`;
    default:
      return v.tr('cWork');
  }
}

/** Programmzeilen eines Threads mit dem Stand im Ablauf. */
export function threadLines(v: Tv, m: Machine, s: State, t: number): CodeLine[] {
  return m.programs[t]!.map((i, k): CodeLine => {
    const state: LineState = k < s.pc[t]! ? 'done' : k > s.pc[t]! || finished(m, s, t) ? 'todo' : enabled(m, s, t) ? 'now' : 'wait';
    return { text: instrText(v, i), state };
  });
}

/** Folge der bisherigen Schritte als Schilder; Warteversuche sind durchgestrichen. Gibt die Höhe zurück. */
export function scheduleStrip(v: View, x: number, y: number, w: number, rows: readonly { thread: number; waited: boolean }[], slots: number, hidden = false): number {
  const label = v.tr('order');
  text(v, label, x, y + 19, { size: 12.5, weight: 700, color: v.th.muted });
  const lw = measure(v, label, 12.5, 700) + 10;
  const n = Math.max(slots, rows.length);
  const step = Math.min(30, (w - lw) / n);
  const r = Math.max(8, Math.min(11, step / 2 - 2));
  for (let i = 0; i < n; i++) {
    const cx = x + lw + i * step + step / 2;
    const row = rows[i];
    if (!row) box(v, { x: cx - r, y: y + 14 - r, w: r * 2, h: r * 2 }, { dash: [3, 3], radius: 4 });
    else if (hidden) box(v, { x: cx - r, y: y + 14 - r, w: r * 2, h: r * 2 }, { radius: 4 });
    else {
      badge(v, row.thread, cx, y + 14, r);
      if (row.waited) {
        const g = v.g;
        g.save();
        g.strokeStyle = badColor(v);
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(cx - r, y + 14 + r + 3);
        g.lineTo(cx + r, y + 14 + r + 3);
        g.stroke();
        g.restore();
      }
    }
  }
  return 32;
}
