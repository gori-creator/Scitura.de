/** Struktogramm nach DIN 66261: Anordnung (rein, testbar) und Zeichnung. */
import { withAlpha, type Rect } from '../../../sim-core';
import { monoFont } from '../../../sim-core/info';
import { text, type View } from './common';
import { mainColor } from './parts';
import { labelOf, type Part } from './struct';

/** Breite eines Texts in Pixeln bei gegebener Schriftgröße. */
export type Measure = (s: string, size: number) => number;

export interface NassiBox {
  id: number;
  kind: 'row' | 'if' | 'loop' | 'empty';
  /** Kopf: die ganze Zeile, bei Verzweigung und Schleife der Bereich mit der Bedingung. */
  head: Rect;
  /** Gesamter Block samt Inhalt. */
  full: Rect;
  text: string;
  /** Verzweigung: Trennlinie zwischen Ja und Nein. */
  split?: number;
  /** Leerer Körper: 0 = Schleife oder Ja, 1 = Nein. */
  branch?: 0 | 1;
}
export interface NassiLayout {
  boxes: NassiBox[];
  size: number;
  h: number;
}
export interface NassiOptions {
  measure: Measure;
  rowH: number;
  /** Größte und kleinste Schrift. */
  max: number;
  min?: number;
  /** Leere Zweige und Körper als eigene Fläche, damit man dort etwas einsetzen kann. */
  slots?: boolean;
}
const BAR = 20;
const PAD = 8;
export const headH = (rowH: number): number => Math.round(rowH * 1.4);

function minWidth(parts: readonly Part[], size: number, m: Measure): number {
  let w = 34;
  for (const p of parts) {
    const own = m(labelOf(p), size);
    if (p.k === 'if') w = Math.max(w, own * 1.25 + 24, minWidth(p.yes, size, m) + minWidth(p.no, size, m));
    else if (p.k === 'loop') w = Math.max(w, own + 2 * PAD, BAR + minWidth(p.body, size, m));
    else w = Math.max(w, own + 2 * PAD);
  }
  return w;
}
function heightOf(parts: readonly Part[], rowH: number): number {
  if (!parts.length) return rowH;
  return parts.reduce((h, p) => h + (p.k === 'if' ? headH(rowH) + Math.max(heightOf(p.yes, rowH), heightOf(p.no, rowH)) : p.k === 'loop' ? rowH + heightOf(p.body, rowH) : rowH), 0);
}

export function nassiLayout(parts: readonly Part[], x: number, y: number, w: number, o: NassiOptions): NassiLayout {
  let size = o.max;
  const min = o.min ?? 11;
  while (size > min && minWidth(parts, size, o.measure) > w) size -= 0.5;
  const boxes: NassiBox[] = [];
  const place = (list: readonly Part[], r: Rect, owner: number, branch: 0 | 1): void => {
    if (!list.length) {
      boxes.push({ id: owner, kind: 'empty', head: r, full: r, text: '', branch });
      return;
    }
    let top = r.y;
    list.forEach((p, i) => {
      // Der letzte Block füllt den Rest, damit der kürzere Zweig unten bündig endet
      const h = i === list.length - 1 ? r.y + r.h - top : heightOf([p], o.rowH);
      const full: Rect = { x: r.x, y: top, w: r.w, h };
      if (p.k === 'if') {
        const hh = headH(o.rowH);
        const a = minWidth(p.yes, size, o.measure);
        const b = minWidth(p.no, size, o.measure);
        const split = r.x + Math.round(a + ((r.w - a - b) * a) / (a + b));
        boxes.push({ id: p.id, kind: 'if', head: { ...full, h: hh }, full, text: labelOf(p), split });
        const body = { y: top + hh, h: h - hh };
        place(p.yes, { ...body, x: r.x, w: split - r.x }, p.id, 0);
        place(p.no, { ...body, x: split, w: r.x + r.w - split }, p.id, 1);
      } else if (p.k === 'loop') {
        boxes.push({ id: p.id, kind: 'loop', head: { ...full, h: o.rowH }, full, text: labelOf(p) });
        place(p.body, { x: r.x + BAR, y: top + o.rowH, w: r.w - BAR, h: h - o.rowH }, p.id, 0);
      } else boxes.push({ id: p.id, kind: 'row', head: full, full, text: labelOf(p) });
      top += h;
    });
  };
  const h = heightOf(parts, o.rowH);
  place(parts, { x, y, w, h }, 0, 0);
  return { boxes, size, h };
}

export interface Marks {
  /** Hervorgehobener Teil. */
  active: number;
  /** Farbe der Hervorhebung. */
  color?: string;
  /** Teil, dessen Text verdeckt ist (Aufgabe „Was fehlt?“). */
  masked?: number;
}
/** Text im Diagramm; eine Raute aus Fragezeichen steht für eine Lücke. */
export const shownText = (b: { id: number; text: string }, m: Marks): string => (b.id > 0 && b.id === m.masked ? '???' : b.text);

export function drawNassi(v: View, layout: NassiLayout, m: Marks): void {
  const g = v.g;
  const on = m.color ?? mainColor(v);
  g.save();
  g.lineWidth = 1.2;
  for (const b of layout.boxes) {
    const { full, head } = b;
    const active = b.kind !== 'empty' && b.id === m.active;
    g.fillStyle = v.th.bg;
    g.fillRect(full.x, full.y, full.w, full.h);
    g.fillStyle = active ? withAlpha(on, v.th.dark ? 0.34 : 0.18) : b.kind === 'if' ? withAlpha(v.th.series[3]!, 0.1) : b.kind === 'loop' ? withAlpha(v.th.series[2]!, 0.1) : withAlpha(v.th.text, 0.025);
    g.fillRect(head.x, head.y, head.w, head.h);
    if (b.kind === 'loop') g.fillRect(full.x, head.y + head.h, BAR, full.h - head.h);
  }
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  for (const b of layout.boxes) {
    const { full, head } = b;
    if (b.kind !== 'loop') g.strokeRect(full.x, full.y, full.w, full.h);
    else {
      g.beginPath();
      g.rect(full.x, full.y, full.w, full.h);
      g.moveTo(full.x + BAR, full.y + full.h);
      g.lineTo(full.x + BAR, head.y + head.h);
      g.lineTo(full.x + full.w, head.y + head.h);
      g.stroke();
    }
    if (b.kind === 'if') {
      const by = head.y + head.h;
      g.beginPath();
      g.moveTo(head.x, head.y);
      g.lineTo(b.split!, by);
      g.lineTo(head.x + head.w, head.y);
      g.moveTo(head.x, by);
      g.lineTo(head.x + head.w, by);
      g.stroke();
    }
  }
  g.restore();
  for (const b of layout.boxes) {
    const { head } = b;
    const active = b.id === m.active;
    const o = { size: layout.size, mono: true, base: 'middle' as const, weight: active ? 700 : 400 };
    if (b.kind === 'if') {
      const at = Math.min(Math.max(b.split!, head.x + head.w * 0.4), head.x + head.w * 0.6);
      text(v, shownText(b, m), at, head.y + head.h * 0.3, { ...o, align: 'center' });
      const small = { size: 11.5, weight: 600, color: v.th.muted };
      text(v, v.tr('yes'), head.x + 5, head.y + head.h - 5, small);
      text(v, v.tr('no'), head.x + head.w - 5, head.y + head.h - 5, { ...small, align: 'right' });
    } else if (b.kind !== 'empty') text(v, shownText(b, m), head.x + PAD, head.y + head.h / 2, o);
    else if (!head.w) continue;
    else text(v, '–', head.x + head.w / 2, head.y + head.h / 2, { size: 13, align: 'center', base: 'middle', color: v.th.muted });
  }
  const hot = layout.boxes.find((b) => b.kind !== 'empty' && b.id === m.active);
  if (hot) {
    g.save();
    g.strokeStyle = on;
    g.lineWidth = 2.5;
    g.strokeRect(hot.head.x + 1, hot.head.y + 1, hot.head.w - 2, hot.head.h - 2);
    g.restore();
  }
}
export const monoMeasure =
  (v: View): Measure =>
  (s, size) => {
    v.g.save();
    v.g.font = monoFont(size, 700);
    const w = v.g.measureText(s).width;
    v.g.restore();
    return w;
  };
