/** Zeichnet einen Aufrufbaum: Knoten mit Text, Wert darunter, offene Aufrufe hervorgehoben. */
import { roundRect, withAlpha } from '../../draw';
import type { Theme } from '../../theme';
import { monoFont } from '../style';
import type { TreeLayout, TreeNodeLike } from './layout';

/** Aussehen eines Knotens; `null` = noch nicht zu sehen. */
export interface TreeNodeLook {
  /** Texte von lang nach kurz: Es erscheint der längste, der passt. */
  labels: readonly string[];
  /** Rückgabewert unter dem Knoten. */
  value?: string;
  color: string;
  /** Gerade bearbeitet: dicker Rand. */
  active?: boolean;
  /** Wartet auf einen anderen Aufruf: gestrichelter Rand. */
  waiting?: boolean;
  /** Kräftiger gefüllt (z. B. mehrfach berechnet). */
  strong?: boolean;
}

export interface TreeBox {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Gibt die Lage der sichtbaren Knoten zurück (für Tippflächen). */
export function drawCallTree(g: CanvasRenderingContext2D, theme: Theme, r: { x: number; y: number; w: number; h: number }, nodes: readonly TreeNodeLike[], layout: TreeLayout, look: (id: number) => TreeNodeLook | null): TreeBox[] {
  const colW = r.w / Math.max(1, layout.width);
  const rowH = Math.min(74, r.h / Math.max(1, layout.levels));
  const nodeH = Math.min(26, rowH * 0.5);
  const cx = (id: number) => r.x + (layout.x[id]! + 0.5) * colW;
  const cy = (id: number) => r.y + layout.level[id]! * rowH + nodeH / 2 + 2;
  const looks = nodes.map((n) => look(n.id));
  // Platz je Ebene: Abstand zum nächsten Nachbarn auf derselben Ebene
  const room = nodes.map(() => Infinity);
  const last: number[] = [];
  for (const n of [...nodes].sort((a, b) => layout.x[a.id]! - layout.x[b.id]!)) {
    const l = layout.level[n.id]!;
    const before = last[l];
    if (before !== undefined) {
      const d = cx(n.id) - cx(before);
      room[n.id] = Math.min(room[n.id]!, d);
      room[before] = Math.min(room[before]!, d);
    }
    last[l] = n.id;
  }
  g.save();
  g.lineCap = 'round';
  for (const n of nodes) {
    const a = looks[n.id];
    if (!a || n.parent < 0) continue;
    g.strokeStyle = withAlpha(theme.text, a.active || a.waiting ? 0.75 : 0.3);
    g.lineWidth = a.active || a.waiting ? 2.2 : 1.3;
    g.beginPath();
    g.moveTo(cx(n.parent), cy(n.parent) + nodeH / 2);
    g.lineTo(cx(n.id), cy(n.id) - nodeH / 2);
    g.stroke();
  }
  const boxes: TreeBox[] = [];
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const n of nodes) {
    const a = looks[n.id];
    if (!a) continue;
    const max = Math.min(room[n.id]! - 3, 2 * Math.min(cx(n.id) - r.x, r.x + r.w - cx(n.id)));
    let size = 13;
    let label = '';
    let w = Math.min(14, Math.max(6, max));
    for (const [text, sz] of a.labels.flatMap((t) => [[t, 13] as const, [t, 11] as const])) {
      g.font = monoFont(sz, 700);
      const tw = g.measureText(text).width + 8;
      if (tw <= max) {
        [label, size, w] = [text, sz, Math.max(tw, Math.min(24, max))];
        break;
      }
    }
    const x = cx(n.id) - w / 2;
    const y = cy(n.id) - nodeH / 2;
    roundRect(g, x, y, w, nodeH, Math.min(7, w / 2));
    g.fillStyle = theme.bg;
    g.fill();
    g.fillStyle = withAlpha(a.color, a.strong ? (theme.dark ? 0.5 : 0.32) : theme.dark ? 0.22 : 0.12);
    g.fill();
    g.strokeStyle = a.color;
    g.lineWidth = a.active ? 3 : 1.5;
    g.setLineDash(a.waiting ? [5, 3] : []);
    g.stroke();
    g.setLineDash([]);
    if (label) {
      g.font = monoFont(size, 700);
      g.fillStyle = theme.text;
      g.fillText(label, cx(n.id), cy(n.id) + 0.5);
    }
    if (a.value !== undefined) {
      g.font = monoFont(12, 700);
      const vw = g.measureText(a.value).width;
      if (vw <= max + 2) {
        g.fillStyle = theme.bg;
        g.fillRect(cx(n.id) - vw / 2 - 2, cy(n.id) + nodeH / 2 + 2, vw + 4, 14);
        g.fillStyle = theme.text;
        g.fillText(a.value, cx(n.id), cy(n.id) + nodeH / 2 + 9.5);
      }
    }
    boxes.push({ id: n.id, x, y, w, h: nodeH });
  }
  g.restore();
  return boxes;
}
