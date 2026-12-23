/** Ansicht „Objekte und Attribute“: Zeichnung, Objektkarte mit Reglern und Liste aller Objekte. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, measure, text, type View } from './common';
import { attrsOf, COLORS, HEIGHT, isCovered, limits, svgLine, WIDTH, type Attr, type Shape } from './drawing';
import { footer, mainColor, paintShapes, panel, titleRow, veil, type Message, type Tv } from './parts';
import { drawTile } from './tiles';

/** Letzte Änderung, für die Meldung. */
export interface Change {
  name: string;
  attr: string;
  from: string;
  to: string;
}
export interface ObjectsView {
  shapes: readonly Shape[];
  /** Stelle des ausgewählten Objekts, −1 ohne Auswahl. */
  selected: number;
  change: Change | null;
  /** Aufgabenlink: Bild verdeckt, nur die Attributwerte sind zu sehen. */
  hidden: boolean;
  /** Hinweis, der die Meldung ersetzt (Blatt voll). */
  notice?: string | null;
}

export const shapeName = (tv: Tv, s: Shape): string => `${tv.tr(`obj_${s.kind}`)}${s.id}`;
export const colorName = (tv: Tv, s: Shape): string => tv.tr(`col_${COLORS[s.color]![0]}`);
/** Name eines Attributs, wie er in der Punktschreibweise steht. */
export const attrName = (tv: Tv, s: Shape, attr: Attr): string => tv.tr(`at_${s.kind}${attr}`);

export function objectsMessage(tv: Tv, s: ObjectsView): Message {
  const { tr } = tv;
  const n = s.shapes.length;
  if (s.notice) return { text: s.notice, tone: 'no' };
  if (s.hidden) return { text: tr('oHidden'), tone: 'info' };
  if (!n) return { text: tr('oEmpty'), tone: 'info' };
  const sel = s.shapes[s.selected];
  if (!sel) return { text: tr('oStart', { n }), tone: 'info' };
  const name = shapeName(tv, sel);
  if (isCovered(s.shapes, s.selected)) return { text: tr('oCovered', { o: name }), tone: 'no' };
  if (s.change?.attr === '') return { text: tr('oMoved', { o: s.change.name }), tone: 'ok' };
  if (s.change) return { text: tr('oChanged', { o: s.change.name, a: s.change.attr, x: s.change.from, y: s.change.to }), tone: 'ok' };
  return { text: tr('oSelected', { o: name, k: tr(`class_${sel.kind}`), n: attrsOf(sel.kind).length + 1 }), tone: 'info' };
}

/** Lage der Zeichnung auf der Bühne (auch für das Antippen gebraucht). */
export function pictureRect(compact: boolean, r: Rect): Rect {
  const w = compact ? Math.max(1, r.w - 16) : 424;
  return { x: 8, y: compact ? 30 : 36, w, h: (w * HEIGHT) / WIDTH };
}

export function drawObjects(v: View, r: Rect, s: ObjectsView): void {
  const { tr } = v;
  const wide = !v.compact;
  titleRow(v, tr('oTitle'), r.w, tr('oCount', { n: s.shapes.length }));
  const bottom = footer(v, r, objectsMessage(v, s));
  const pic = pictureRect(v.compact, r);
  if (s.hidden) veil(v, pic);
  else paintShapes(v, pic, s.shapes, undefined, s.selected);
  const below = pic.y + pic.h;
  const side: Rect = wide ? { x: pic.w + 24, y: pic.y, w: r.w - pic.w - 32, h: bottom - pic.y } : { x: 8, y: below + 6, w: r.w - 16, h: bottom - below - 6 };
  const sel = s.hidden ? undefined : s.shapes[s.selected];
  let y = side.y;
  if (sel) y += drawCard(v, side, sel) + 6;
  if (sel) drawSvg(v, wide ? { x: 8, y: below + 8, w: pic.w, h: bottom - below - 8 } : { x: 8, y, w: side.w, h: 34 }, sel);
  // Auf dem Handy steht die Liste nur, wenn kein Objekt gewählt ist
  if (sel && !wide) return;
  y += drawList(v, { ...side, y, h: side.y + side.h - y }, s);
  const free = side.y + side.h - y;
  if (wide && free > 74) drawTile(v, { x: side.x, y: y + 6, w: side.w, h: free - 6 }, 'formen', free > 100 ? tr('picShapes') : '');
}

/** Objektkarte: Name, Klasse und je Attribut Knöpfe für kleiner und größer. */
function drawCard(v: View, r: Rect, s: Shape): number {
  const { tr } = v;
  const name = shapeName(v, s);
  heading(v, tr('oCard', { o: name, k: tr(`class_${s.kind}`) }), r.x, r.y + 13, mainColor(v));
  const top = r.y + 20;
  const cw = (r.w - 8) / 2;
  const rowH = 48;
  attrsOf(s.kind).forEach((attr, i) => {
    const box: Rect = { x: r.x + (i % 2) * (cw + 8), y: top + Math.floor(i / 2) * rowH, w: cw, h: 46 };
    drawStepper(v, box, s, attr, name);
  });
  const y = top + 2 * rowH;
  const front: Rect = { x: r.x + cw + 8, y, w: cw, h: 46 };
  const paint: Rect = { x: r.x, y, w: cw, h: 46 };
  chip(v, paint, '', {});
  swatch(v, paint.x + 12, y + 12, 20, s.color);
  text(v, `${tr('at_color')}: ${colorName(v, s)}`, paint.x + 40, y + 22, { size: 13, weight: 600, base: 'middle' });
  v.hit('color', paint, tr('labColor', { o: name, c: colorName(v, s) }));
  chip(v, front, tr('oFront'));
  v.hit('front', front, tr('labFront', { o: name }));
  return 20 + 3 * rowH;
}
function drawStepper(v: View, r: Rect, s: Shape, attr: Attr, name: string): void {
  const [lo, hi] = limits(s.kind, attr);
  const label = attrName(v, s, attr);
  const minus: Rect = { x: r.x, y: r.y, w: 46, h: r.h };
  const plus: Rect = { x: r.x + r.w - 46, y: r.y, w: 46, h: r.h };
  panel(v, r);
  chip(v, minus, '−', { size: 19, disabled: s[attr] <= lo });
  chip(v, plus, '+', { size: 19, disabled: s[attr] >= hi });
  const mid = r.x + r.w / 2;
  text(v, label, mid, r.y + 15, { size: 11.5, color: v.th.muted, align: 'center' });
  text(v, String(s[attr]), mid, r.y + 35, { size: 17, weight: 700, align: 'center' });
  v.hit(`-${attr}`, minus, v.tr('labLess', { o: name, a: label, n: s[attr] }));
  v.hit(`+${attr}`, plus, v.tr('labMore', { o: name, a: label, n: s[attr] }));
}
function swatch(v: View, x: number, y: number, size: number, color: number): void {
  const g = v.g;
  g.save();
  g.fillStyle = COLORS[color]![1];
  g.fillRect(x, y, size, size);
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1;
  g.strokeRect(x, y, size, size);
  g.restore();
}
/** Das ausgewählte Objekt als Zeile einer SVG-Datei. */
function drawSvg(v: View, r: Rect, s: Shape): void {
  panel(v, r);
  const line = svgLine(s);
  let size = 13;
  while (size > 11 && measure(v, line, size, 700, true) > r.w - 16) size -= 0.5;
  const wide = !v.compact;
  if (wide) text(v, v.tr('oSvg'), r.x + 8, r.y + 18, { size: 12, color: v.th.muted });
  const fits = measure(v, line, size, 700, true) <= r.w - 16;
  // Zu lange Zeilen vor der Farbe umbrechen
  const cut = fits ? line.length : Math.max(line.indexOf(' fill='), line.indexOf(' stroke='));
  const y = wide ? r.y + 40 : r.y + (fits ? 21 : 14);
  text(v, line.slice(0, cut), r.x + 8, y, { size, weight: 700, mono: true });
  if (!fits) text(v, line.slice(cut), r.x + 8, y + 15, { size, weight: 700, mono: true });
}
/** Alle Objekte mit ihren Attributwerten, von hinten nach vorn. Gibt die Höhe zurück. */
function drawList(v: View, r: Rect, s: ObjectsView): number {
  if (!s.shapes.length) return 0;
  const { tr } = v;
  const rowH = Math.min(v.compact ? 25 : s.hidden ? 28 : 21, Math.max(12, (r.h - 20) / s.shapes.length));
  heading(v, tr('oList'), r.x, r.y + 13);
  const size = v.compact ? 11.5 : 12;
  const x0 = r.x + 78;
  const right = r.x + r.w - 62;
  const cw = (right - x0) / 4;
  s.shapes.forEach((o, i) => {
    const y = r.y + 20 + i * rowH;
    const mid = y + rowH / 2 + 0.5;
    if (i === s.selected && !s.hidden) {
      v.g.fillStyle = withAlpha(mainColor(v), v.th.dark ? 0.3 : 0.14);
      v.g.fillRect(r.x - 4, y, r.w + 4, rowH);
    }
    text(v, shapeName(v, o), r.x, mid, { size, weight: 700, base: 'middle' });
    attrsOf(o.kind).forEach((attr, k) => {
      const short = tr(`sh_${o.kind}${attr}`);
      text(v, short, x0 + k * cw, mid, { size: 11, color: v.th.muted, base: 'middle' });
      text(v, String(o[attr]), x0 + k * cw + measure(v, short, 11) + 3, mid, { size, weight: 600, base: 'middle' });
    });
    swatch(v, right, mid - 5, 10, o.color);
    text(v, colorName(v, o), right + 15, mid, { size, base: 'middle' });
    if (!s.hidden) v.hit(`o${i}`, { x: r.x - 4, y, w: r.w + 4, h: rowH }, tr('labPick', { o: shapeName(v, o) }));
  });
  return 20 + s.shapes.length * rowH;
}
