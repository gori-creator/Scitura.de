/** Ordnerbaum zeichnen: Wurzel links, Blätter untereinander; dazu die Sinnbilder für Ordner und Datei. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { measure, text, type View } from './common';
import { byId, childrenOf, depthOf, ROOT, typeOf, type FileType, type Node, type Tree } from './fs';
import { badColor, deepColor, mainColor, okColor, warmColor } from './parts';

/** Farbe je Dateityp (die Endung steht immer daneben). */
export function typeColor(v: View, type: FileType | null): string {
  if (type === 'bild') return okColor(v);
  if (type === 'ton') return deepColor(v);
  if (type === 'video' || type === 'prog') return badColor(v);
  return type === 'doc' ? mainColor(v) : v.th.muted;
}
export function folderIcon(v: View, x: number, y: number, s: number, open = false): void {
  const g = v.g;
  const c = warmColor(v);
  g.save();
  g.lineWidth = Math.max(1, s / 14);
  g.strokeStyle = c;
  g.fillStyle = withAlpha(c, 0.45);
  g.beginPath();
  // Reiter oben links, dann der Körper
  g.moveTo(x + s * 0.05, y + s * 0.85);
  g.lineTo(x + s * 0.05, y + s * 0.18);
  g.lineTo(x + s * 0.4, y + s * 0.18);
  g.lineTo(x + s * 0.5, y + s * 0.32);
  g.lineTo(x + s * 0.95, y + s * 0.32);
  g.lineTo(x + s * 0.95, y + s * 0.85);
  g.closePath();
  g.fill();
  g.stroke();
  if (open) {
    g.fillStyle = withAlpha(c, 0.6);
    g.beginPath();
    g.moveTo(x + s * 0.05, y + s * 0.85);
    g.lineTo(x + s * 0.22, y + s * 0.48);
    g.lineTo(x + s * 1.08, y + s * 0.48);
    g.lineTo(x + s * 0.95, y + s * 0.85);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.restore();
}
export function fileIcon(v: View, x: number, y: number, s: number, color: string): void {
  const g = v.g;
  const l = x + s * 0.18;
  const r = x + s * 0.82;
  const fold = s * 0.22;
  g.save();
  g.lineWidth = Math.max(1, s / 14);
  g.strokeStyle = color;
  g.fillStyle = withAlpha(color, 0.18);
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(l, y + s * 0.05);
  g.lineTo(r - fold, y + s * 0.05);
  g.lineTo(r, y + s * 0.05 + fold);
  g.lineTo(r, y + s * 0.95);
  g.lineTo(l, y + s * 0.95);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(r - fold, y + s * 0.05);
  g.lineTo(r - fold, y + s * 0.05 + fold);
  g.lineTo(r, y + s * 0.05 + fold);
  g.stroke();
  g.restore();
}
/** Sinnbild passend zum Eintrag. */
export function nodeIcon(v: View, n: Node, x: number, y: number, s: number, open = false): void {
  if (n.folder) folderIcon(v, x, y, s, open);
  else fileIcon(v, x, y, s, typeColor(v, typeOf(n.name[v.lang])));
}

export interface Mark {
  color: string;
  /** Kleines Zeichen vor dem Namen, damit die Farbe nicht allein steht. */
  tag?: string;
}
export interface TreeStyle {
  marks?: ReadonlyMap<string, Mark>;
  /** Verbindungen zu diesen Einträgen hervorheben (Eintrag → Farbe). */
  edges?: ReadonlyMap<string, string>;
  /** Tippflächen anmelden, zum Beispiel `n` + Kürzel. */
  hit?: string;
}
/** Platz je Eintrag: Spalte nach der Tiefe, Zeile nach den Blättern. */
export function treeLayout(t: Tree, r: Rect, folderW: (n: Node) => number): Map<string, { x: number; y: number }> {
  const leaves = t.filter((n) => childrenOf(t, n.id).length === 0);
  const rowH = r.h / Math.max(1, leaves.length);
  const depths = Math.max(...t.map((n) => depthOf(t, n.id)));
  const cols: number[] = [r.x];
  for (let d = 0; d < depths; d++) {
    const wide = Math.max(...t.filter((n) => n.folder && depthOf(t, n.id) === d).map(folderW));
    cols.push(cols[d]! + wide);
  }
  const out = new Map<string, { x: number; y: number }>();
  const place = (n: Node): number => {
    const ys = childrenOf(t, n.id).map(place);
    const y = ys.length ? (ys[0]! + ys.at(-1)!) / 2 : r.y + (leaves.findIndex((l) => l.id === n.id) + 0.5) * rowH;
    out.set(n.id, { x: cols[depthOf(t, n.id)]!, y });
    return y;
  };
  place(byId(t, ROOT)!);
  return out;
}
export function drawTree(v: View, t: Tree, r: Rect, style: TreeStyle = {}): void {
  const g = v.g;
  const leaves = t.filter((n) => childrenOf(t, n.id).length === 0).length;
  const rowH = r.h / Math.max(1, leaves);
  // Auf dem Handy stehen Zusätze wie „Start:“ über dem Kasten, damit die Breite reicht
  const above = v.compact && rowH >= 25;
  const tagOf = (n: Node) => style.marks?.get(n.id)?.tag ?? '';
  const label = (n: Node) => (above ? '' : tagOf(n)) + n.name[v.lang];
  let size = Math.min(13, Math.max(11, rowH * 0.62));
  const icon = Math.max(8, Math.min(16, rowH * 0.8));
  let gap = 20;
  let pos = new Map<string, { x: number; y: number }>();
  const widthOf = (n: Node) => icon + 5 + measure(v, label(n), size, 700);
  // Wird der Baum zu breit, erst die Lücken, dann die Schrift verkleinern
  for (;;) {
    pos = treeLayout(t, r, (n) => widthOf(n) + gap);
    const right = Math.max(...t.map((n) => pos.get(n.id)!.x + widthOf(n)));
    if (right <= r.x + r.w || (gap <= 10 && size <= 11)) break;
    if (gap > 10) gap -= 2;
    else size -= 0.5;
  }
  for (const n of t) {
    if (n.parent === null) continue;
    const a = pos.get(n.parent)!;
    const b = pos.get(n.id)!;
    const x0 = a.x + widthOf(byId(t, n.parent)!) + 3;
    const mid = b.x - gap / 2;
    const strong = style.edges?.get(n.id);
    g.save();
    g.strokeStyle = strong ?? withAlpha(v.th.text, 0.35);
    g.lineWidth = strong ? 3 : 1.2;
    g.beginPath();
    g.moveTo(Math.min(x0, mid), a.y);
    g.lineTo(mid, a.y);
    g.lineTo(mid, b.y);
    g.lineTo(b.x - 2, b.y);
    g.stroke();
    g.restore();
  }
  const boxes = t.map((n) => {
    const { x, y } = pos.get(n.id)!;
    return { n, x, y, w: widthOf(n) };
  });
  for (const { n, x, y, w } of boxes) {
    const mark = style.marks?.get(n.id);
    if (mark) {
      const h = Math.max(size + 5, Math.min(rowH - (above ? 10 : 2), 26));
      g.save();
      roundRect(g, x - 4, y - h / 2, w + 8, h, 6);
      g.fillStyle = v.th.bg;
      g.fill();
      g.fillStyle = withAlpha(mark.color, v.th.dark ? 0.3 : 0.16);
      g.fill();
      g.strokeStyle = mark.color;
      g.lineWidth = 1.8;
      g.stroke();
      g.restore();
      if (above && mark.tag) text(v, mark.tag.trim(), x - 2, y - h / 2 - 3, { size: 11, weight: 700 });
    }
    nodeIcon(v, n, x, y - icon / 2, icon, childrenOf(t, n.id).length > 0);
    text(v, label(n), x + icon + 5, y, { size, weight: mark ? 700 : 500, base: 'middle' });
  }
  if (!style.hit) return;
  // Größere Flächen zuerst anmelden: die Spalte bis zum nächsten Eintrag, eine volle Zeile hoch
  for (const { n, x, y, w } of boxes) {
    const h = Math.max(rowH, v.compact ? 46 : 30);
    v.hit(`${style.hit}${n.id}`, { x: x - 6, y: y - h / 2, w: Math.max(w + 10, 44), h }, v.tr(n.folder ? 'labFolder' : 'labFile', { n: n.name[v.lang] }));
  }
}
