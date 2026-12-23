/** Ansicht „Links“: Welche Datei öffnet ein relativer Pfad? */
import type { Rect } from '../../../sim-core';
import { measure, paragraph, text, type View } from './common';
import { FILES, PAGE_TITLES, pageId, type FileEntry } from './data';
import { drawWindow, inkOf, pictureOf } from './page';
import { arrow, badColor, box, deepColor, footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { relativePath, resolveLink, type LinkResult } from './paths';
import { drawPicture } from './tiles';

export interface LinkView extends LinkResult {
  from: ReturnType<typeof pageId>;
  href: string;
}
export interface LinkSceneState extends LinkView {
  hidden: boolean;
}
export function linkView(from: string, href: string): LinkView {
  const page = pageId(from);
  return { from: page, href: href.trim(), ...resolveLink(page, href) };
}
export function linkMessage(v: Tv, s: LinkSceneState): Message {
  if (s.state === 'empty') return { text: v.tr('lEmpty'), tone: 'info' };
  if (s.hidden) return { text: v.tr('lAsk'), tone: 'info' };
  const x = s.file?.name ?? s.bad;
  return { text: v.tr(`l_${s.state}`, { x, u: s.href }), tone: s.state === 'ok' ? 'ok' : s.state === 'external' || s.state === 'anchor' ? 'info' : 'no' };
}
export const stepText = (v: Tv, s: LinkView, i: number): string => {
  const step = s.steps[i]!;
  return v.tr(`step_${step.kind}`, { p: step.part, f: step.folder || v.tr('lRoot') });
};
/** Dateien, die der Weg berührt: Ordner unterwegs und das Ziel. */
const onWay = (s: LinkView, f: FileEntry): boolean => f === s.file || s.steps.some((q) => q.kind !== 'file' && q.folder === f.path);

export function drawLinks(v: View, r: Rect, s: LinkSceneState): void {
  titleRow(v, v.tr('lTitle'), r.w);
  const end = footer(v, r, linkMessage(v, s));
  const wide = !v.compact;
  const w = wide ? 330 : r.w - 16;
  const top = wide ? 34 : 30;
  const rows = FILES.length + 1;
  const rowH = wide ? (end - top) / rows : 44;
  const g = v.g;
  const rowY = (i: number) => top + i * rowH;
  const at = (path: string) => (path ? FILES.findIndex((f) => f.path === path) + 1 : 0);
  const draw = (i: number, name: string, depth: number, kind: string, path: string, f: FileEntry | null) => {
    const y = rowY(i);
    const x = 8 + depth * 24 + (i ? 14 : 0);
    const here = path === s.from;
    const target = !s.hidden && f !== null && f === s.file;
    const way = !s.hidden && s.state !== 'empty' && (f ? onWay(s, f) : s.steps.some((q) => q.folder === '' && q.kind !== 'file'));
    const color = target ? okColor(v) : here ? mainColor(v) : way ? warmColor(v) : v.th.muted;
    const b: Rect = { x, y: y + 2, w: 8 + w - x, h: rowH - 4 };
    if (target || here || way) box(v, b, color, { active: target || here, dash: way && !target && !here });
    icon(v, x + 8, y + rowH / 2, kind, target || here || way ? color : v.th.muted);
    text(v, name, x + 34, y + rowH / 2 + 1, { size: 13.5, base: 'middle', weight: here || target ? 700 : 400 });
    const tag = here && target ? v.tr('lBoth') : here ? v.tr('lHere') : target ? v.tr('lTarget') : '';
    if (tag) text(v, tag, 8 + w - 10, y + rowH / 2 + 1, { size: 12, weight: 700, align: 'right', base: 'middle', color });
    if (f && !s.hidden) v.hit(`f${i}`, { x: 8, y, w, h: rowH }, v.tr('labFile', { x: path }));
  };
  // Einrückung mit Linien zum Ordner
  g.save();
  g.strokeStyle = inkOf(v.th, 'gray');
  g.globalAlpha = 0.45;
  FILES.forEach((f, i) => {
    const parent = at(f.path.split('/').slice(0, -1).join('/'));
    const px = 8 + (parent ? FILES[parent - 1]!.depth * 24 + 14 : 0) + 16;
    const y = rowY(i + 1) + rowH / 2;
    g.beginPath();
    g.moveTo(px, rowY(parent) + rowH - 6);
    g.lineTo(px, y);
    g.lineTo(8 + f.depth * 24 + 14, y);
    g.stroke();
  });
  g.restore();
  draw(0, v.tr('lRoot'), 0, 'folder', '', null);
  FILES.forEach((f, i) => draw(i + 1, f.kind === 'folder' ? `${f.name}/` : f.name, f.depth, f.kind, f.path, f));
  const x = wide ? 354 : 8;
  let y = wide ? 36 : rowY(rows) + 2;
  const right = r.w - x - 8;
  const label = `<a href="${s.href}">`;
  let size = wide ? 15 : 13;
  while (size > 11 && measure(v, label, size, 700, true) > right) size -= 0.5;
  text(v, label, x, y + 14, { size, weight: 700, mono: true, color: deepColor(v) });
  y += 24;
  if (!s.hidden && s.state !== 'empty') {
    const max = wide ? 5 : Math.max(1, Math.floor((end - y) / 19));
    const lines = s.steps.map((_, i) => `${i + 1}. ${stepText(v, s, i)}`);
    if (s.bad) lines.push(`✗ ${v.tr('lStop', { x: s.bad })}`);
    const shown = lines.length > max ? [...lines.slice(0, max - 1), `… ${lines.at(-1)!}`] : lines;
    for (const ln of shown) {
      const stop = ln.includes('✗');
      y += paragraph(v, ln, x, y, right, { size: 13, maxLines: 1, color: stop ? badColor(v) : v.th.text, weight: stop ? 700 : 400 });
    }
  }
  if (!wide) return;
  y += 10;
  if (!s.hidden && s.file) arrow(v, [x + 30, y - 4], [x + 30, y + 16], okColor(v), true);
  drawTarget(v, { x, y: y + 20, w: right, h: end - y - 20 }, s);
}
/** Browserfenster mit dem, was der Klick zeigt. */
function drawTarget(v: View, r: Rect, s: LinkSceneState): void {
  const known = !s.hidden && s.file;
  const inner = drawWindow(v, r, '', s.hidden || s.state === 'empty' ? '…' : s.state === 'external' ? s.href.slice(0, 40) : (s.file?.path ?? v.tr('lNoFile')));
  const cx = inner.x + inner.w / 2;
  const cy = inner.y + inner.h / 2;
  const big = (t: string, color: string) => text(v, t, cx, cy, { size: 22, weight: 700, align: 'center', base: 'middle', color });
  if (s.hidden || s.state === 'empty') big('?', v.th.muted);
  else if (s.state === 'external') big('→', mainColor(v));
  else if (s.state === 'anchor') big('#', mainColor(v));
  else if (!known) big(v.tr('l404'), badColor(v));
  else if (s.file!.kind === 'image') drawPicture(v, { x: inner.x, y: inner.y + 4, w: inner.w, h: inner.h - 8 }, pictureOf(s.file!.name)!);
  else if (s.file!.kind === 'style') text(v, 'h1 { color: blue; }', inner.x, inner.y + 18, { size: 13, mono: true });
  else {
    const page = pageId(s.file!.path);
    text(v, PAGE_TITLES[page][v.lang], inner.x, inner.y + 24, { size: 20, weight: 700 });
    if (page === 'index.html') paragraph(v, v.tr('lIndex'), inner.x, inner.y + 34, inner.w, { size: 14, maxLines: 3 });
    else drawPicture(v, { x: inner.x, y: inner.y + 36, w: Math.min(220, inner.w), h: Math.max(20, inner.h - 44) }, page.includes('luna') ? 'hund' : 'katze');
  }
}
/** Kleines Zeichen für Ordner, Seite, Bild oder Stil-Datei. */
function icon(v: View, x: number, cy: number, kind: string, color: string): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 1.8;
  g.beginPath();
  if (kind === 'folder') {
    g.moveTo(x, cy + 7);
    g.lineTo(x, cy - 7);
    g.lineTo(x + 7, cy - 7);
    g.lineTo(x + 9, cy - 4);
    g.lineTo(x + 19, cy - 4);
    g.lineTo(x + 19, cy + 7);
    g.closePath();
  } else {
    g.rect(x + 2, cy - 8, 14, 16);
    if (kind === 'image') {
      g.moveTo(x + 2, cy + 5);
      g.lineTo(x + 7, cy - 1);
      g.lineTo(x + 11, cy + 3);
      g.lineTo(x + 16, cy - 2);
    } else
      for (const k of [-3, 1, 5]) {
        g.moveTo(x + 5, cy + k);
        g.lineTo(x + (kind === 'style' ? 9 : 13), cy + k);
      }
  }
  g.stroke();
  g.restore();
}
/** Antippen einer Datei: der Pfad von der aktuellen Seite dorthin. */
export const pathTo = (from: string, row: number): string => {
  const f = FILES[row - 1];
  if (!f) return '';
  const path = relativePath(pageId(from), f.path);
  return f.kind === 'folder' ? `${path}/` : path;
};
