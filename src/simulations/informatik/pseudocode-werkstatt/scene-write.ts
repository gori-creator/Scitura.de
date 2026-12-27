/**
 * Ansicht „Programm schreiben“: links das Programm (Textfeld oder Blöcke),
 * rechts die Idee des Beispiels mit Bildkachel, die Ausgabe, das Ergebnis
 * eines Aufrufs, die Meldung (fertig oder Fehler mit Zeile) und Zähler.
 * Am Handy steht alles untereinander.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { BlockEditor } from '../../../sim-core/info';
import { card, heading, measure, paragraph, text, type View } from './common';
import { drawEditorFrame, type EditorFrame } from './scene-code';
import { drawTile } from './tiles';

export type StatusKind = 'info' | 'step' | 'ok' | 'error' | 'fail';

export interface Status {
  text: string;
  kind: StatusKind;
}

export interface EditorAreaState {
  textMode: boolean;
  editor: BlockEditor;
  /** Schreibfehler (Text): Blöcke lassen sich nicht zeigen. */
  syntaxText: string | null;
  frame: Omit<EditorFrame, 'gutter' | 'top'>;
}

/** Spalte für Zeilennummern und Innenabstand oben im Textfeld (Bühnenkoordinaten). */
export const GUTTER = 44;
export const TOP_PAD = 8;

export interface WriteState {
  title: string;
  idea: string;
  image: string;
  area: EditorAreaState;
  output: string[];
  /** Aufruf nach dem Programm (leer: keiner) und sein Ergebnis. */
  call: string;
  result: string | null;
  status: Status;
  counts: { label: string; value: string }[];
}

export function statusColor(v: View, kind: StatusKind): string {
  return kind === 'ok' ? v.th.series[2]! : kind === 'error' ? v.th.series[1]! : kind === 'fail' ? v.th.series[3]! : v.th.text;
}

/** Kasten mit Meldung; Fehler und Ergebnis farbig mit Zeichen (nicht nur Farbe). */
export function drawStatus(v: View, r: Rect, status: Status, maxLines = 3): void {
  const g = v.g;
  const plain = status.kind === 'info' || status.kind === 'step';
  const col = statusColor(v, status.kind);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = plain ? withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035) : withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.strokeStyle = plain ? withAlpha(v.th.text, 0.18) : col;
  g.lineWidth = plain ? 1 : 1.5;
  g.stroke();
  g.restore();
  const mark = status.kind === 'ok' ? '✓ ' : status.kind === 'error' ? '⚠ ' : status.kind === 'fail' ? '✗ ' : '';
  // einzeilige Meldung in der Höhe mittig setzen
  g.save();
  g.font = `${plain ? 400 : 600} 13px ${v.th.font}`;
  const single = g.measureText(mark + status.text).width <= r.w - 24;
  g.restore();
  paragraph(v, mark + status.text, r.x + 10, single ? r.y + Math.max(6, (r.h - 18) / 2) : r.y + 6, r.w - 20, {
    size: 13,
    weight: plain ? 400 : 600,
    color: plain ? v.th.text : col,
    maxLines,
  });
}

/** Höhe, die `drawStatus` für den Text braucht (höchstens `maxLines`). */
export function statusHeight(v: View, w: number, status: Status, maxLines = 3): number {
  const mark = status.kind === 'info' || status.kind === 'step' ? '' : '⚠ ';
  const words = (mark + status.text).split(' ');
  let lines = 1;
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(v, next, 13, 600) > w - 20) {
      lines++;
      line = word;
    } else line = next;
  }
  return Math.min(maxLines, lines) * 18 + 14;
}

/**
 * Programmfläche: Textfeld-Rahmen (das Feld selbst ist ein DOM-Element über
 * der Fläche) oder Blöcke. Gibt die Fläche des Textfelds zurück.
 */
export function drawEditorArea(v: View, r: Rect, s: EditorAreaState): Rect {
  if (s.textMode) {
    drawEditorFrame(v, r, { ...s.frame, gutter: GUTTER, top: TOP_PAD });
    return r;
  }
  if (s.syntaxText) {
    card(v, r, v.th.series[1]);
    let y = r.y + 14;
    text(v, v.tr('noBlocksHead'), r.x + 14, y + 12, { size: 15, weight: 700, color: v.th.series[1] });
    y += 24;
    y += paragraph(v, s.syntaxText, r.x + 14, y, r.w - 28, { size: 13.5, maxLines: 5 }) + 8;
    paragraph(v, v.tr('noBlocksTip'), r.x + 14, y, r.w - 28, { size: 13, color: v.th.muted, maxLines: 3 });
    return r;
  }
  s.editor.draw(v.g, r, v.th);
  return r;
}

/** Ausgabe in Schreibmaschinenschrift, die letzten Zeilen, die passen. */
export function drawOutput(v: View, r: Rect, output: readonly string[], call: string, result: string | null): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.08 : 0.05);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.18);
  g.stroke();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  heading(v, v.tr('outHead'), r.x + 10, r.y + 17);
  const lh = 19;
  const resultH = call ? lh + 4 : 0;
  const room = Math.max(1, Math.floor((r.h - 26 - resultH - 4) / lh));
  // Lange Zeilen umbrechen, damit nichts abgeschnitten ist
  const perLine = Math.max(8, Math.floor((r.w - 20) / measure(v, '0', 14, 400, true)));
  const wrapped = output.slice(-room).flatMap((ln) => Array.from({ length: Math.max(1, Math.ceil(ln.length / perLine)) }, (_, i) => ln.slice(i * perLine, (i + 1) * perLine)));
  const lines = wrapped.slice(-room);
  let y = r.y + 26;
  if (output.length > room) text(v, v.tr('outMore', { n: output.length - room }), r.x + r.w - 10, r.y + 17, { size: 12, color: v.th.muted, align: 'right' });
  if (!lines.length) text(v, v.tr('outNone'), r.x + 10, y + 13, { size: 12.5, color: v.th.muted });
  for (const ln of lines) {
    text(v, fitMono(v, ln, r.w - 20, 14), r.x + 10, y + 14, { size: 14, mono: true });
    y += lh;
  }
  if (call) {
    const yy = r.y + r.h - lh - 2;
    const res = `→ ${result === null ? '?' : fitMono(v, result, r.w * 0.5, 14)}`;
    const rw = measure(v, res, 14, 700, true);
    text(v, res, r.x + r.w - 10, yy + 13, { size: 14, mono: true, weight: 700, color: v.th.series[0], align: 'right' });
    text(v, fitMono(v, call, r.w - 30 - rw, 14), r.x + 10, yy + 13, { size: 14, mono: true, color: v.th.muted });
  }
  g.restore();
}

/** Text in Schreibmaschinenschrift auf Breite kürzen. */
export function fitMono(v: View, s: string, w: number, size: number): string {
  if (measure(v, s, size, 400, true) <= w) return s;
  let t = s;
  while (t.length > 1 && measure(v, `${t}…`, size, 400, true) > w) t = t.slice(0, -1);
  return `${t}…`;
}

/** Zählerzeile: „Zeilen 7 · Schritte 22 · …“ in kleinen Feldern. */
export function drawCounts(v: View, x: number, y: number, w: number, items: readonly { label: string; value: string }[]): number {
  const g = v.g;
  const cols = w < 330 ? 2 : items.length;
  const gap = 6;
  const cw = (w - gap * (cols - 1)) / cols;
  const h = 40;
  items.forEach((it, i) => {
    const cx = x + (i % cols) * (cw + gap);
    const cy = y + Math.floor(i / cols) * (h + gap);
    g.save();
    roundRect(g, cx, cy, cw, h, 7);
    g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
    g.fill();
    g.restore();
    text(v, it.label, cx + 8, cy + 15, { size: 11.5, color: v.th.muted });
    text(v, it.value, cx + 8, cy + 33, { size: 15, mono: true, weight: 700 });
  });
  return Math.ceil(items.length / cols) * (h + gap) - gap;
}

export function drawWrite(v: View, r: Rect, s: WriteState): Rect {
  const pad = 10;
  const c: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  if (v.compact) return drawCompact(v, c, s);
  const leftW = Math.max(320, Math.min(620, c.w * 0.56));
  const left: Rect = { x: c.x, y: c.y, w: leftW, h: c.h };
  const right: Rect = { x: c.x + leftW + 14, y: c.y, w: c.w - leftW - 14, h: c.h };

  text(v, s.title, left.x, left.y + 15, { size: 16.5, weight: 700, color: v.th.series[0] });
  heading(v, v.tr(s.area.textMode ? 'textHead' : 'blocksHead'), left.x, left.y + 36);
  const box: Rect = { x: left.x, y: left.y + 44, w: left.w, h: left.h - 44 - 20 };
  const editorRect = drawEditorArea(v, box, s.area);
  paragraph(v, v.tr(s.area.textMode ? 'textTip' : 'blocksTip'), left.x, box.y + box.h + 2, left.w, { size: 12, color: v.th.muted, maxLines: 1 });

  // rechts: Idee mit Kachel
  let y = right.y;
  const tileW = Math.min(150, right.w * 0.36);
  const tileH = tileW * 0.75;
  const ideaW = right.w - tileW - 12;
  heading(v, v.tr('ideaHead'), right.x, y + 12);
  const ideaH = paragraph(v, s.idea, right.x, y + 18, ideaW, { size: 13, color: v.th.text, maxLines: 6 });
  drawTile(v, { x: right.x + right.w - tileW, y, w: tileW, h: tileH }, s.image, '');
  y += Math.max(tileH, ideaH + 22) + 10;

  const sh = Math.max(38, statusHeight(v, right.w, s.status, 4));
  const countH = right.w < 330 ? 86 : 40;
  const outH = Math.max(70, right.y + right.h - y - sh - countH - 20);
  drawOutput(v, { x: right.x, y, w: right.w, h: outH }, s.output, s.call, s.result);
  y += outH + 10;
  drawStatus(v, { x: right.x, y, w: right.w, h: sh }, s.status, 4);
  y += sh + 10;
  drawCounts(v, right.x, y, right.w, s.counts);
  return editorRect;
}

function drawCompact(v: View, c: Rect, s: WriteState): Rect {
  let y = c.y;
  text(v, s.title, c.x, y + 14, { size: 15, weight: 700, color: v.th.series[0] });
  y += 20;
  y += paragraph(v, s.idea, c.x, y, c.w, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 6;
  const sh = Math.max(38, statusHeight(v, c.w, s.status, 4));
  const outH = Math.min(150, Math.max(80, (s.output.length + (s.call ? 1 : 0)) * 19 + 34));
  // Zähler nur, wenn dem Programm genug Höhe bleibt (die Schritte stehen auch in der Anzeige)
  const showCounts = c.y + c.h - y - sh - outH - 116 >= (s.area.textMode ? 200 : 300);
  const countH = showCounts ? 86 : -10;
  const boxH = Math.max(160, c.y + c.h - y - sh - outH - countH - 30);
  const editorRect = drawEditorArea(v, { x: c.x, y, w: c.w, h: boxH }, s.area);
  y += boxH + 10;
  drawStatus(v, { x: c.x, y, w: c.w, h: sh }, s.status, 4);
  y += sh + 10;
  drawOutput(v, { x: c.x, y, w: c.w, h: outH }, s.output, s.call, s.result);
  y += outH + 10;
  if (showCounts) drawCounts(v, c.x, y, c.w, s.counts);
  return editorRect;
}
