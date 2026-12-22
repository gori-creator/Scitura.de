/**
 * Baum aller Wege zeichnen: je Ebene ein gelesenes Zeichen. Senkrecht (breit)
 * oder waagrecht (Handy). Sackgassen tragen ✗ und einen gestrichelten Rand,
 * am Ende zeigt ✓ einen akzeptierenden Weg.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { panel, text, type View } from './common';
import { pathTree, type Nfa, type PathTree } from './model';

export interface TreeOptions {
  /** Zahl der gelesenen Zeichen; der Baum wächst bis dorthin. */
  pos: number;
  /** Geratener Weg (Zustand je Ebene). */
  guess?: readonly number[];
  horizontal?: boolean;
}

/** Plätze quer zur Leserichtung, 0 … 1. */
function spread(tree: PathTree, depth: number, states: number): number[][] {
  if (tree.merged) return tree.levels.slice(0, depth + 1).map((level) => level.map((node) => (node.state + 0.5) / states));
  const at = tree.levels.slice(0, depth + 1).map((level) => level.map(() => 0));
  let leaf = 0;
  const visit = (l: number, i: number): number => {
    const children = l < depth ? tree.levels[l + 1]!.map((node, j) => (node.parents[0] === i ? j : -1)).filter((j) => j >= 0) : [];
    if (!children.length) at[l]![i] = leaf++;
    else {
      const x = children.map((j) => visit(l + 1, j));
      at[l]![i] = (x[0]! + x[x.length - 1]!) / 2;
    }
    return at[l]![i]!;
  };
  tree.levels[0]!.forEach((_, i) => visit(0, i));
  return at.map((level) => level.map((x) => (x + 0.5) / Math.max(1, leaf)));
}

export function drawTree(v: View, r: Rect, n: Nfa, word: string, o: TreeOptions): { merged: boolean } {
  const g = v.g;
  panel(v, r);
  const across = (o.horizontal ? r.h : r.w) - 34;
  const depth = Math.min(o.pos, word.length);
  const limit = Math.max(n.states.length, Math.floor(across / (o.horizontal ? 24 : 34)));
  let tree = pathTree(n, word, limit);
  let at = spread(tree, depth, n.states.length);
  // Auch Sackgassen brauchen Platz: notfalls zusammenlegen
  if (!tree.merged) {
    const leaves = tree.levels.slice(0, depth + 1).reduce((s, level, l) => s + level.filter((node) => l === depth || node.dead).length, 0);
    if (leaves > limit) {
      tree = pathTree(n, word, 0);
      at = spread(tree, depth, n.states.length);
    }
  }
  const along = (o.horizontal ? r.w : r.h) - 44;
  const step = Math.min(o.horizontal ? 46 : 44, along / Math.max(1, word.length));
  const point = (l: number, i: number) => {
    const a = 24 + l * step;
    const b = 26 + at[l]![i]! * across;
    return o.horizontal ? { x: r.x + a, y: r.y + b } : { x: r.x + b, y: r.y + a };
  };
  const slot = tree.merged ? across / n.states.length : across / Math.max(1, Math.round(1 / Math.max(0.01, minGap(at))));
  const rad = Math.max(7.5, Math.min(12.5, step * 0.36, slot * 0.46));

  // Zeichen je Ebene am Rand
  for (let l = 0; l < depth; l++) {
    const a = 24 + (l + 0.5) * step;
    text(v, word[l]!, o.horizontal ? r.x + a : r.x + 11, o.horizontal ? r.y + 12 : r.y + a, { size: 13, weight: 700, mono: true, align: 'center', base: 'middle', color: v.th.series[3]! });
  }

  const guessed = (l: number, i: number) => !!o.guess && o.guess[l] === tree.levels[l]![i]!.state;
  // Im Baum gehört zum geratenen Weg nur der Knoten, dessen Vorgänger auch dazugehört
  const onPath = tree.levels.slice(0, depth + 1).map((level) => level.map(() => false));
  tree.levels.slice(0, depth + 1).forEach((level, l) =>
    level.forEach((node, i) => {
      onPath[l]![i] = guessed(l, i) && (l === 0 || node.parents.some((p) => onPath[l - 1]![p]));
    }),
  );

  g.save();
  g.lineCap = 'round';
  for (let l = 1; l <= depth; l++) {
    tree.levels[l]!.forEach((node, i) => {
      for (const p of node.parents) {
        const a = point(l - 1, p);
        const b = point(l, i);
        const hot = onPath[l]![i]! && onPath[l - 1]![p]!;
        g.strokeStyle = hot ? v.th.series[4]! : withAlpha(v.th.text, 0.45);
        g.lineWidth = hot ? 3.5 : 1.4;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
      }
    });
  }
  const finished = depth === word.length;
  for (let l = 0; l <= depth; l++) {
    tree.levels[l]!.forEach((node, i) => {
      const p = point(l, i);
      const dead = node.dead && l < depth;
      const last = finished && l === depth;
      const good = last && n.states[node.state]!.accept;
      const now = !finished && l === depth;
      const col = good ? v.th.series[2]! : dead ? v.th.series[1]! : onPath[l]![i] ? v.th.series[4]! : now || last ? v.th.series[0]! : v.th.text;
      g.beginPath();
      g.arc(p.x, p.y, rad, 0, Math.PI * 2);
      g.fillStyle = v.th.bg;
      g.fill();
      g.fillStyle = withAlpha(col, good || now || onPath[l]![i] ? (v.th.dark ? 0.45 : 0.24) : 0.08);
      g.fill();
      g.strokeStyle = col;
      g.lineWidth = good || now || onPath[l]![i] ? 2.2 : 1.3;
      g.setLineDash(dead ? [3, 2] : []);
      g.stroke();
      g.setLineDash([]);
      if (good) {
        g.beginPath();
        g.arc(p.x, p.y, rad - 3, 0, Math.PI * 2);
        g.lineWidth = 1.2;
        g.stroke();
      }
      text(v, rad >= 10 ? `q${node.state}` : String(node.state), p.x, p.y + 0.5, { size: 11, weight: 700, align: 'center', base: 'middle' });
      // Zeichen hinter dem Knoten: dort verläuft kein Pfeil mehr
      const mark = dead ? '✗' : good ? '✓' : '';
      if (mark) {
        const m = o.horizontal ? { x: p.x + rad + 7, y: p.y } : { x: p.x, y: p.y + rad + 8 };
        text(v, mark, m.x, m.y, { size: 12, weight: 700, align: 'center', base: 'middle', color: col });
      }
    });
  }
  g.restore();
  return { merged: tree.merged };
}

/** Kleinster Abstand zweier Knoten einer Ebene (Anteil der Breite). */
function minGap(at: readonly (readonly number[])[]): number {
  let gap = 1;
  for (const level of at) {
    const s = [...level].sort((a, b) => a - b);
    for (let i = 1; i < s.length; i++) gap = Math.min(gap, s[i]! - s[i - 1]!);
  }
  return gap;
}
