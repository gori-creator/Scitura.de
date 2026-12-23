/**
 * Ansicht „Ableitungsbaum“: Der Baum wächst mit der Ableitung, die Blätter
 * ergeben das Wort. Zweiter Teil: Mehrdeutigkeit (alle Bäume eines Ausdrucks
 * mit ihrem Ergebnis) und die eindeutige Gegen-Grammatik.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chipRow, heading, paragraph, symbolRow, t, text, measure, type View } from './common';
import { isNonterminal, joinSymbols, leaves, bracketed, evaluate, EPS, type Grammar, type Node } from './model';
import { message, positions, targetPos, type DeriveState } from './scene-derive';
import { drawTile, imageKey } from './tiles';

interface Placed {
  node: Node;
  x: number;
  depth: number;
  children: Placed[];
}

/** Blätter gleichmäßig nebeneinander, Eltern mittig darüber. */
function place(root: Node): { tree: Placed; width: number; depth: number } {
  let next = 0;
  let depth = 0;
  const walk = (node: Node, d: number): Placed => {
    depth = Math.max(depth, d);
    const children = (node.children ?? []).map((c) => walk(c, d + 1));
    const x = children.length ? (children[0]!.x + children[children.length - 1]!.x) / 2 : next++;
    return { node, x, depth: d, children };
  };
  const tree = walk(root, 0);
  return { tree, width: Math.max(1, next), depth };
}

/** Baum eingepasst in das Rechteck; `current` markiert den jüngsten Schritt. */
export function drawTree(v: View, r: Rect, g0: Grammar, root: Node, o: { current?: number; leafColor?: boolean } = {}): void {
  const g = v.g;
  const th = v.th;
  const { tree, width, depth } = place(root);
  const widest = Math.max(1, ...g0.t.map((s) => measure(v, s, 13, 700, true)), ...g0.n.map((s) => measure(v, s, 13, 700, true)));
  const stepX = Math.min(74, r.w / width);
  const stepY = depth ? Math.min(58, (r.h - 30) / depth) : 0;
  const rad = Math.max(9, Math.min(17, Math.min(stepX * 0.46, stepY * 0.36) || 17));
  const fs = Math.max(11, Math.min(15, rad));
  const x0 = r.x + (r.w - stepX * width) / 2 + stepX / 2;
  const y0 = r.y + Math.max(rad + 2, (r.h - stepY * depth) / 2);
  const pos = (p: Placed) => ({ x: x0 + p.x * stepX, y: y0 + p.depth * stepY });
  const edges = (p: Placed) => {
    const a = pos(p);
    for (const c of p.children) {
      const b = pos(c);
      g.strokeStyle = withAlpha(th.text, 0.4);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.stroke();
      edges(c);
    }
  };
  const nodes = (p: Placed) => {
    const a = pos(p);
    const s = p.node.s;
    const term = !isNonterminal(g0, s);
    const fresh = o.current !== undefined && p.node.step === o.current && o.current > 0;
    const color = s === EPS ? th.muted : term ? th.series[2]! : th.series[0]!;
    const w = Math.max(2 * rad, measure(v, s, fs, 700, true) + 10);
    g.save();
    // Terminale eckig, Nichtterminale rund: auch ohne Farbe zu unterscheiden
    if (term) roundRect(g, a.x - w / 2, a.y - rad, w, 2 * rad, 4);
    else roundRect(g, a.x - w / 2, a.y - rad, w, 2 * rad, rad);
    g.fillStyle = th.bg;
    g.fill();
    g.fillStyle = withAlpha(color, th.dark ? 0.3 : 0.16);
    g.fill();
    g.strokeStyle = fresh ? th.series[3]! : color;
    g.lineWidth = fresh ? 3.4 : 1.5;
    g.setLineDash(s === EPS ? [3, 3] : []);
    g.stroke();
    g.restore();
    if (widest) text(v, s, a.x, a.y + 1, { size: fs, weight: 700, mono: true, align: 'center', base: 'middle' });
    p.children.forEach(nodes);
  };
  g.save();
  edges(tree);
  nodes(tree);
  g.restore();
}

export function drawGrowing(v: View, r: Rect, s: DeriveState, tree: Node): void {
  const pad = 8;
  const wide = r.w >= 600 && !v.compact;
  const sideW = wide ? Math.round(r.w * 0.31) : 0;
  const main: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad - (wide ? sideW + pad : 0), h: wide ? r.h - 2 * pad : Math.round(r.h * 0.6) };
  card(v, main, v.th.series[0]);
  const x = main.x + 12;
  const w = main.w - 24;
  const goal = t(v, `Ziel: ${joinSymbols(s.g, s.target)}`, `Target: ${joinSymbols(s.g, s.target)}`);
  const goalW = measure(v, goal, 12.5);
  let ts = wide ? 15 : 13.5;
  while (ts > 11 && measure(v, s.title, ts, 700) > w - goalW - 12) ts -= 0.5;
  text(v, s.title, x, main.y + 20, { size: ts, weight: 700, color: v.th.series[0] });
  text(v, goal, main.x + main.w - 12, main.y + 20, { size: 12.5, color: v.th.muted, align: 'right' });
  const m = message(v, s);
  const msgColor = m.tone === 'ok' ? v.th.series[2]! : m.tone === 'no' ? v.th.series[1]! : v.th.muted;
  const form = s.d.forms[s.d.forms.length - 1]!;
  const usable = positions(s.g, form);
  const bottom = wide ? 116 : 112;
  drawTree(v, { x, y: main.y + 32, w, h: main.h - 32 - bottom }, s.g, tree, { current: s.d.steps.length });
  let y = main.y + main.h - bottom;
  heading(v, t(v, 'Blätter = Satzform', 'Leaves = sentential form'), x, y + 12);
  y += 18;
  if (!form.length) {
    text(v, t(v, 'ε (leeres Wort)', 'ε (empty word)'), x, y + 22, { size: 16, weight: 700, mono: true });
    y += 34;
  } else
    y +=
      symbolRow(v, { x, y, w }, form, {
        size: 32,
        maxRows: 1,
        state: (i) => (s.done ? 'ok' : s.sel === i ? 'pick' : usable.includes(i) && isNonterminal(s.g, form[i]!) ? 'active' : 'plain'),
        hit: (i) => (!s.done && usable.includes(i) ? { id: `sym${i}`, label: t(v, `Zeichen ${form[i]} an Stelle ${i + 1} wählen`, `Choose symbol ${form[i]} at position ${i + 1}`) } : null),
      }) + 6;
  paragraph(v, m.text, x, y, w, { size: 12.5, color: msgColor, weight: 600, maxLines: 3 });

  const rulesRect: Rect = wide
    ? { x: main.x + main.w + pad, y: main.y, w: sideW, h: r.h - 2 * pad }
    : { x: main.x, y: main.y + main.h + pad, w: main.w, h: r.y + r.h - pad - (main.y + main.h + pad) };
  card(v, rulesRect);
  const rx = rulesRect.x + 10;
  const rw = rulesRect.w - 20;
  heading(v, t(v, 'Regeln (antippen)', 'Rules (tap)'), rx, rulesRect.y + 20);
  const used = chipRow(
    v,
    { x: rx, y: rulesRect.y + 28, w: rw },
    s.g.rules.map((rule, i) => {
      const label = `${joinSymbols(s.g, rule.l)}→${joinSymbols(s.g, rule.r)}`;
      const p = targetPos(s.g, form, s.sel, i);
      return { id: `rule${i}`, label, aria: t(v, `Regel ${label} anwenden`, `Apply rule ${label}`), disabled: s.done || p < 0, mono: true };
    }),
    32,
    12.5,
  );
  let ry = rulesRect.y + 28 + used + 8;
  const rest = rulesRect.y + rulesRect.h - ry - 8;
  if (rest > 60) {
    const tileH = Math.min(150, rest - (wide ? 40 : 0));
    if (wide) {
      drawTile(v, { x: rx, y: ry, w: rw, h: tileH }, imageKey(s.picture));
      ry += tileH + 8;
      paragraph(v, t(v, 'Terminale sind eckig, Nichtterminale rund. Die Blätter ergeben das Wort.', 'Terminals are square, nonterminals round. The leaves spell the word.'), rx, ry, rw, { size: 12.5, color: v.th.muted, maxLines: Math.max(1, Math.floor((rulesRect.y + rulesRect.h - ry - 8) / 18)) });
    } else drawTile(v, { x: rx, y: ry, w: rw, h: rest }, imageKey(s.picture));
  }
}

export interface AmbiguityState {
  expr: string;
  value: number;
  /** Alle Bäume der mehrdeutigen Grammatik. */
  trees: Node[];
  /** Der eine Baum der eindeutigen Grammatik. */
  unique: Node | null;
  /** Ausgewählte zwei Bäume (Startindex). */
  first: number;
  amb: Grammar;
  clear: Grammar;
  hidden: boolean;
}

export function drawAmbiguity(v: View, r: Rect, s: AmbiguityState): void {
  const pad = 8;
  const wide = r.w >= 600 && !v.compact;
  const n = s.trees.length;
  const shown = [s.trees[s.first % Math.max(1, n)], n > 1 ? s.trees[(s.first + 1) % n] : undefined].filter((x): x is Node => !!x);
  const title = t(v, `${s.expr} mit a = ${s.value}: ${n === 1 ? 'ein Baum' : `${n} Bäume`} in der mehrdeutigen Grammatik`, `${s.expr} with a = ${s.value}: ${n === 1 ? 'one tree' : `${n} trees`} in the ambiguous grammar`);
  const panels: { rect: Rect; tree: Node; g: Grammar; name: string; unique: boolean }[] = [];
  const names = (i: number) => t(v, `Baum ${((s.first + i) % n) + 1}`, `Tree ${((s.first + i) % n) + 1}`);
  const uniqueName = t(v, 'Eindeutig: E, T, F', 'Unambiguous: E, T, F');
  const headH = wide ? 30 : 46;
  const y0 = r.y + pad + headH;
  const hAll = r.y + r.h - pad - y0;
  if (wide) {
    const cols = shown.length + (s.unique ? 1 : 0);
    const cw = (r.w - 2 * pad - (cols - 1) * pad) / cols;
    const h = hAll - 92;
    shown.forEach((tree, i) => panels.push({ rect: { x: r.x + pad + i * (cw + pad), y: y0, w: cw, h }, tree, g: s.amb, name: names(i), unique: false }));
    if (s.unique) panels.push({ rect: { x: r.x + pad + shown.length * (cw + pad), y: y0, w: cw, h }, tree: s.unique, g: s.clear, name: uniqueName, unique: true });
  } else {
    const rows = shown.length + (s.unique ? 1 : 0);
    const ch = (hAll - 96 - (rows - 1) * pad) / rows;
    shown.forEach((tree, i) => panels.push({ rect: { x: r.x + pad, y: y0 + i * (ch + pad), w: r.w - 2 * pad, h: ch }, tree, g: s.amb, name: names(i), unique: false }));
    if (s.unique) panels.push({ rect: { x: r.x + pad, y: y0 + shown.length * (ch + pad), w: r.w - 2 * pad, h: ch }, tree: s.unique, g: s.clear, name: uniqueName, unique: true });
  }
  paragraph(v, title, r.x + pad + 2, r.y + pad, r.w - 2 * pad - 4, { size: wide ? 15 : 13.5, weight: 700, color: v.th.series[0], maxLines: wide ? 1 : 2 });
  for (const p of panels) {
    const accent = p.unique ? v.th.series[2]! : v.th.series[4]!;
    card(v, p.rect, accent);
    text(v, p.name, p.rect.x + 10, p.rect.y + 20, { size: 13, weight: 700, color: accent });
    const value = evaluate(p.tree, s.value);
    const formula = s.hidden ? `${bracketed(p.tree)} = ?` : `${bracketed(p.tree).replace(/a/g, String(s.value))} = ${v.fmt.num(value)}`;
    drawTree(v, { x: p.rect.x + 6, y: p.rect.y + 28, w: p.rect.w - 12, h: p.rect.h - 56 }, p.g, p.tree);
    text(v, formula, p.rect.x + p.rect.w / 2, p.rect.y + p.rect.h - 12, { size: 14, weight: 700, mono: true, align: 'center' });
  }
  const results = shown.map((tree) => evaluate(tree, s.value));
  const differ = results.length > 1 && results[0] !== results[1];
  const note =
    n < 2
      ? t(v, 'Hier gibt es nur einen Baum: Dieser Ausdruck ist nicht mehrdeutig.', 'There is only one tree here: this expression is not ambiguous.')
      : s.hidden
        ? t(v, 'Zwei verschiedene Bäume zum selben Wort: Die Grammatik ist mehrdeutig. Rechne beide Bäume aus.', 'Two different trees for one word: the grammar is ambiguous. Compute both trees.')
        : differ
          ? t(v, 'Dasselbe Wort, zwei Bäume, zwei Ergebnisse: Die Grammatik ist mehrdeutig. Die Grammatik mit E, T, F erlaubt nur „Punkt vor Strich“.', 'One word, two trees, two results: the grammar is ambiguous. The grammar with E, T, F only allows multiplication first.')
          : t(v, 'Zwei Bäume, hier zufällig dasselbe Ergebnis. Die Grammatik ist trotzdem mehrdeutig.', 'Two trees, here by chance with the same result. The grammar is still ambiguous.');
  const ny = y0 + (wide ? hAll - 84 : hAll - 90);
  const tileW = wide ? 130 : 0;
  const used = paragraph(v, note, r.x + pad + 2, ny, r.w - 2 * pad - tileW - 10, { size: wide ? 13.5 : 12.5, maxLines: wide ? 3 : 4 });
  if (n > 2) chipRow(v, { x: r.x + pad + 2, y: ny + used + 6, w: r.w - 2 * pad - tileW - 10 }, [{ id: 'nexttree', label: t(v, 'Andere Bäume', 'Other trees') }], 32, 13);
  if (tileW) drawTile(v, { x: r.x + r.w - pad - tileW, y: ny, w: tileW, h: 80 }, 'taschenrechner');
}

/** Das Wort an den Blättern (für die Anzeige). */
export const leafWord = (g: Grammar, tree: Node): string => joinSymbols(g, leaves(tree));
