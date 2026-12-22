/** Gemeinsame Teile der Ansichten: Farben, Meldung, Klassenzeichen, Zählbalken und der Baum. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { isPureNode, type DecisionNode } from '../../../sim-core/info';
import { measure, paragraph, text, wrap, type View } from './common';
import type { DataSet } from './datasets';
import { countText, placeTree, shortQuestion, tinyQuestion, type Placed } from './model';

export type Tv = Pick<View, 'tr' | 'lang' | 'fmt'>;
export type Tone = 'info' | 'ok' | 'no';
export interface Message {
  text: string;
  tone: Tone;
}
export const mainColor = (v: Pick<View, 'th'>): string => v.th.series[0]!;
export const badColor = (v: Pick<View, 'th'>): string => v.th.series[1]!;
export const okColor = (v: Pick<View, 'th'>): string => v.th.series[2]!;
/** Farbe je Klasse; dazu hat jede Klasse eine eigene Form. */
export const classColor = (v: Pick<View, 'th'>, label: number): string => v.th.series[[0, 3, 4][label] ?? 0]!;

/** Farbige Meldung mit Zeichen; gibt die Höhe zurück. */
export function banner(v: View, x: number, y: number, w: number, m: Message, minH = 0): number {
  const col = m.tone === 'ok' ? okColor(v) : m.tone === 'no' ? badColor(v) : mainColor(v);
  const label = (m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '! ' : '') + m.text;
  const size = v.compact ? 13 : 14;
  const lh = Math.round(size * 1.4);
  const lines = wrap(v, label, w - 20, size, 600).length;
  const h = Math.max(minH, lines * lh + 14);
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.fillStyle = col;
  g.fillRect(x, y + 6, 3, h - 12);
  g.restore();
  paragraph(v, label, x + 11, y + (h - lines * lh) / 2, w - 20, { size, weight: 600 });
  return h;
}

export function titleRow(v: View, s: string, w: number, right = ''): void {
  text(v, s, 8, 21, { size: v.compact ? 14 : 16, weight: 700 });
  if (right) text(v, right, w - 8, 21, { size: 12.5, weight: 600, align: 'right', color: v.th.muted });
}

/** Zeichen einer Klasse: Kreis, Raute oder Quadrat. */
export function marker(v: View, label: number, x: number, y: number, r: number, o: { hollow?: boolean; ring?: string } = {}): void {
  const g = v.g;
  const col = classColor(v, label);
  g.save();
  g.beginPath();
  if (label === 0) g.arc(x, y, r, 0, Math.PI * 2);
  else if (label === 1) {
    const d = r * 1.25;
    g.moveTo(x, y - d);
    g.lineTo(x + d, y);
    g.lineTo(x, y + d);
    g.lineTo(x - d, y);
    g.closePath();
  } else g.rect(x - r * 0.88, y - r * 0.88, r * 1.76, r * 1.76);
  g.fillStyle = o.hollow ? v.th.bg : col;
  g.fill();
  g.strokeStyle = o.ring ?? col;
  g.lineWidth = o.ring ? 2.2 : 1.5;
  g.stroke();
  g.restore();
}

/** Zeichen und Name einer Klasse; gibt die Breite zurück. */
export function classTag(v: View, ds: DataSet, label: number, x: number, y: number, size = 13, weight: number = 600): number {
  marker(v, label, x + 6, y, 5);
  const name = ds.classes[label]!.one[v.lang];
  text(v, name, x + 17, y + 0.5, { size, weight, base: 'middle' });
  return 17 + measure(v, name, size, weight);
}
/** Alle Klassen nebeneinander als Legende. */
export function legend(v: View, ds: DataSet, x: number, y: number, size = 12): void {
  let cx = x;
  ds.classes.forEach((_, i) => {
    cx += classTag(v, ds, i, cx, y, size, 500) + 12;
  });
}

/** Balken mit einem Abschnitt je Klasse; breite Abschnitte tragen die Zahl. */
export function countBar(v: View, counts: readonly number[], r: Rect): void {
  const n = counts.reduce((s, c) => s + c, 0);
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, Math.min(4, r.h / 2));
  g.fillStyle = withAlpha(v.th.text, 0.08);
  g.fill();
  g.clip();
  let x = r.x;
  counts.forEach((c, i) => {
    if (!c) return;
    const w = (r.w * c) / n;
    g.fillStyle = withAlpha(classColor(v, i), v.th.dark ? 0.6 : 0.45);
    g.fillRect(x, r.y, w, r.h);
    if (x > r.x) {
      g.fillStyle = v.th.bg;
      g.fillRect(x - 0.75, r.y, 1.5, r.h);
    }
    if (r.h >= 13 && w >= 13) text(v, String(c), x + w / 2, r.y + r.h / 2 + 0.5, { size: 11, weight: 700, align: 'center', base: 'middle' });
    x += w;
  });
  g.restore();
}

export interface TreeLook {
  /** Ausgewählter Ast (dicker Rahmen). */
  selected?: string | null;
  /** Hervorgehobener Weg von der Wurzel bis hierher. */
  trail?: string | null;
  /** Knoten antippbar? */
  tap?: boolean;
  /** Zahlen und Klassen verdecken. */
  hidden?: boolean;
  /** Nur Klassen an den Blättern, keine Zahlen. */
  plain?: boolean;
  /** Der Baum wächst noch: gemischte Äste heißen „gemischt“, nicht nach der häufigsten Klasse. */
  open?: boolean;
}

const sizeOf = (counts: readonly number[]) => counts.reduce((s, c) => s + c, 0);

/** Zeichnet den Baum in das Rechteck: Fragen als Kästen, Blätter mit Klasse und Zahlen. */
export function drawTree(v: View, r: Rect, ds: DataSet, root: DecisionNode, look: TreeLook = {}): void {
  const g = v.g;
  const th = v.th;
  const placed = placeTree(root);
  const levels = Math.max(...placed.map((p) => p.level)) + 1;
  const boxH = Math.min(46, Math.max(18, levels === 1 ? 46 : (r.h - (levels - 1) * 17) / levels));
  const gap = levels === 1 ? 0 : Math.min(74, (r.h - levels * boxH) / (levels - 1));
  const top = r.y + (r.h - levels * boxH - (levels - 1) * gap) / 2;
  const boxOf = (p: Placed): Rect => {
    const w = Math.max(16, Math.min(p.node.question ? 158 : 128, p.room * r.w - 5));
    return { x: r.x + p.at * r.w - w / 2, y: top + p.level * (boxH + gap), w, h: boxH };
  };
  const onTrail = (path: string) => look.trail !== undefined && look.trail !== null && look.trail.startsWith(path);

  // Äste mit „ja“ und „nein“
  for (const p of placed) {
    if (!p.parent) continue;
    const b = boxOf(p);
    const up = boxOf(placed.find((q) => q.node === p.parent)!);
    const hot = onTrail(p.node.path);
    const x0 = up.x + up.w / 2;
    const y0 = up.y + up.h;
    const x1 = b.x + b.w / 2;
    g.save();
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, b.y);
    g.strokeStyle = hot ? mainColor(v) : withAlpha(th.text, 0.35);
    g.lineWidth = hot ? 3.5 : 1.5;
    g.stroke();
    g.restore();
    const yes = p.node.path.endsWith('j');
    const word = v.tr(yes ? 'yes' : 'no');
    const size = 11.5;
    // Bei schmalen Ästen rücken „ja“ und „nein“ auseinander
    const w = measure(v, word, size, 700) + 6;
    const mx = x0 + Math.sign(x1 - x0) * Math.max(Math.abs(x1 - x0) * 0.5, w / 2);
    const my = y0 + (b.y - y0) * 0.5;
    g.save();
    g.fillStyle = th.bg;
    g.fillRect(mx - w / 2, my - 7, w, 14);
    g.restore();
    text(v, word, mx, my + 0.5, { size, weight: 700, align: 'center', base: 'middle', color: hot ? mainColor(v) : th.muted });
  }

  for (const p of placed) {
    const { node } = p;
    const b = boxOf(p);
    const chosen = look.selected === node.path;
    const hot = onTrail(node.path);
    const leaf = !node.question;
    const empty = sizeOf(node.counts) === 0;
    const mixed = Boolean(look.open) && !isPureNode(node);
    const accent = leaf && mixed ? th.muted : leaf && !look.hidden ? classColor(v, node.label) : mainColor(v);
    g.save();
    roundRect(g, b.x, b.y, b.w, b.h, leaf ? Math.min(14, b.h / 2) : 6);
    g.fillStyle = th.bg;
    g.fill();
    g.fillStyle = withAlpha(leaf ? accent : th.text, leaf ? (th.dark ? 0.2 : 0.1) : th.dark ? 0.1 : 0.045);
    g.fill();
    g.strokeStyle = chosen || hot ? mainColor(v) : leaf ? withAlpha(accent, 0.7) : withAlpha(th.text, 0.35);
    g.lineWidth = chosen ? 3.5 : hot ? 2.5 : 1.2;
    if (leaf && !isPureNode(node) && !look.plain && !look.hidden) g.setLineDash([5, 3]);
    g.stroke();
    g.restore();
    const cx = b.x + b.w / 2;
    if (!leaf) drawQuestion(v, b, shortQuestion(ds, node.question!, v.lang, v.fmt), tinyQuestion(ds, node.question!, v.lang, v.fmt));
    else if (look.hidden) text(v, '?', cx, b.y + b.h / 2, { size: 15, weight: 700, align: 'center', base: 'middle', color: th.muted });
    else drawLeaf(v, b, ds, node, Boolean(look.plain) || empty, mixed);
    // Auf dem Handy nur anmelden, was groß genug für den Finger ist
    if (look.tap && (!v.compact || (b.w >= 46 && boxH + gap >= 46))) {
      const h = Math.max(b.h, v.compact ? 46 : 30);
      v.hit(`node-${node.path}`, { x: b.x, y: b.y + (b.h - h) / 2, w: b.w, h }, nodeLabel(v, ds, node));
    }
  }
}

/** Ast in Worten (Tastatur, Bildschirmleser). */
export function nodeLabel(v: Tv, ds: DataSet, node: DecisionNode): string {
  const way = node.path ? [...node.path].map((c) => v.tr(c === 'j' ? 'yes' : 'no')).join(', ') : v.tr('root');
  return `${way}: ${node.question ? shortQuestion(ds, node.question, v.lang, v.fmt) : countText(ds, node.counts, v.lang)}`;
}

/** Frage so groß wie möglich, notfalls nur der Name des Merkmals oder ein Fragezeichen. */
function drawQuestion(v: View, b: Rect, full: string, short: string): void {
  const rows = Math.max(1, Math.floor((b.h - 4) / 14));
  for (const [s, size] of [
    [full, 13],
    [full, 12],
    [full, 11],
    [short, 11],
    [short.replace(/ /g, ''), 11],
  ] as const) {
    const lines = wrap(v, s, b.w - 6, size, 700);
    if (lines.length <= rows && lines.every((l) => measure(v, l, size, 700) <= b.w - 4) && !lines.some((l) => l.length < 2)) {
      lines.forEach((l, i) => text(v, l, b.x + b.w / 2, b.y + b.h / 2 + (i - (lines.length - 1) / 2) * (size + 2) + 0.5, { size, weight: 700, align: 'center', base: 'middle' }));
      return;
    }
  }
  text(v, '?', b.x + b.w / 2, b.y + b.h / 2, { size: 12, weight: 700, align: 'center', base: 'middle' });
}

/** Blatt: Klasse, darunter die Zahlen als Balken; schmale Blätter zeigen nur Zeichen und Anzahl. */
function drawLeaf(v: View, b: Rect, ds: DataSet, node: DecisionNode, plain: boolean, mixed: boolean): void {
  const cx = b.x + b.w / 2;
  const name = mixed ? v.tr('mixed') : ds.classes[node.label]!.one[v.lang];
  const wide = measure(v, name, 12, 700) + (mixed ? 0 : 19) <= b.w - 6;
  const tall = b.h >= 36;
  const y = plain || !tall ? b.y + b.h / 2 : b.y + b.h * 0.3;
  if (mixed) {
    if (wide) text(v, name, cx, y + 0.5, { size: 12, weight: 700, align: 'center', base: 'middle' });
    else text(v, '?', cx, y + 0.5, { size: 12, weight: 700, align: 'center', base: 'middle' });
  } else if (wide) {
    const w = measure(v, name, 12, 700) + 15;
    marker(v, node.label, cx - w / 2 + 5, y, 4.5);
    text(v, name, cx - w / 2 + 15, y + 0.5, { size: 12, weight: 700, base: 'middle' });
  } else if (tall || b.w < 34 || plain) marker(v, node.label, cx, y, Math.min(5, b.w / 4));
  else {
    marker(v, node.label, cx - 8, y, 4.5);
    text(v, String(sizeOf(node.counts)), cx + 7, y + 0.5, { size: 11, weight: 700, align: 'center', base: 'middle' });
  }
  if (!plain && tall) countBar(v, node.counts, { x: b.x + 6, y: b.y + b.h * 0.56, w: b.w - 12, h: Math.min(15, b.h * 0.33) });
}
