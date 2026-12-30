/** Ansicht „Baum bauen“: aus der Tabelle der Unterschiede schrittweise ein Baum (UPGMA). */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, fit, frame, label, type PanelView } from '../../../sim-core/bio';
import { seqSteps, SEQ_IDS, type Cluster } from './model';
import { nodeDot, type Point } from './tree';
import { say } from './ui';

export interface BuildState {
  /** Schritt 0 … 3 */
  schritt: number;
  /** Wachsen des neuesten Astes 0 … 1 */
  grow: number;
}

const STEPS = seqSteps();
const clusterName = (c: Cluster): string => (c.members.length > 1 ? `(${c.name})` : c.name);

export function drawBuild(v: PanelView, r: Rect, s: BuildState): void {
  const f = frame(r);
  const g = v.g;
  let matR: Rect;
  let treeR: Rect;
  let textR: Rect;
  const W = r.w - 2 * f.pad;
  if (f.narrow) {
    const a = Math.round(r.h * 0.3);
    const b = Math.round(r.h * 0.46);
    matR = { x: f.pad, y: f.pad, w: W, h: a };
    treeR = { x: f.pad, y: matR.y + a + f.gap, w: W, h: b };
    textR = { x: f.pad, y: treeR.y + b + f.gap, w: W, h: r.h - treeR.y - b - f.gap - f.pad };
  } else {
    const mw = Math.round((W - f.gap) * 0.45);
    const th = 122;
    matR = { x: f.pad, y: f.pad, w: mw, h: r.h - 2 * f.pad - th - f.gap };
    textR = { x: f.pad, y: matR.y + matR.h + f.gap, w: mw, h: th };
    treeR = { x: f.pad + mw + f.gap, y: f.pad, w: W - mw - f.gap, h: r.h - 2 * f.pad };
  }
  const k = Math.max(0, Math.min(3, s.schritt));
  const step = STEPS[k]!;
  card(v, matR, v.th.series[0]);
  card(v, textR);
  card(v, treeR, v.th.series[2]);

  /* ---------- Tabelle ---------- */
  const mt = cardTitle(v, matR, v.tr(k === 3 ? 'matrixStart' : 'matrixTitle'), v.th.series[0], v.lang === 'de' ? 'Abstände' : 'Distances') + 4;
  // am Ende wieder die Ausgangstabelle: Sie passt zu den Wegen im fertigen Baum
  const table = step.next ? step : STEPS[0]!;
  const n = table.clusters.length;
  const cw = Math.min(74, (matR.w - 20) / (n + 1));
  const ch = Math.min(46, (matR.y + matR.h - mt - 8) / (n + 1));
  const x0 = matR.x + (matR.w - cw * (n + 1)) / 2;
  const merge = step.next;
  table.clusters.forEach((c, i) => {
    const name = clusterName(c);
    const hot = merge && merge.includes(i);
    const color = hot && !v.hide ? v.th.series[3]! : v.th.text;
    label(v, name, x0 + cw * (i + 1.5), mt + ch / 2, { size: fit(v, name, 15, cw - 4, 750), weight: 750, align: 'center', color });
    label(v, name, x0 + cw / 2, mt + ch * (i + 1.5), { size: fit(v, name, 15, cw - 4, 750), weight: 750, align: 'center', color });
    table.clusters.forEach((_, j) => {
      const cx = x0 + cw * (j + 1);
      const cy = mt + ch * (i + 1);
      const hit = merge && ((merge[0] === i && merge[1] === j) || (merge[0] === j && merge[1] === i));
      roundRect(g, cx + 2, cy + 2, cw - 4, ch - 4, 7);
      g.fillStyle = hit && !v.hide ? withAlpha(v.th.series[3]!, v.th.dark ? 0.4 : 0.26) : withAlpha(v.th.text, i === j ? 0.1 : 0.045);
      g.fill();
      if (hit && !v.hide) {
        g.strokeStyle = v.th.series[3]!;
        g.lineWidth = 2;
        g.stroke();
      }
      const value = table.matrix[i]![j]!;
      label(v, v.fmt.num(value, 1), cx + cw / 2, cy + ch / 2 + 0.5, { size: 15, weight: hit && !v.hide ? 750 : 500, align: 'center', color: i === j ? v.th.muted : v.th.text });
    });
  });

  /* ---------- Text ---------- */
  const tx = textR.x + f.inner;
  const tw = textR.w - 2 * f.inner;
  const prev = k > 0 ? STEPS[k - 1]! : null;
  const head = prev?.next
    ? v.tr('stepTitle', { n: k }) + ': ' + v.tr('stepMerge', { a: clusterName(prev.clusters[prev.next[0]]!), b: clusterName(prev.clusters[prev.next[1]]!) })
    : v.tr('stepStart');
  let y = say(v, v.hide && k > 0 ? v.tr('stepTitle', { n: k }) : head, tx, textR.y + 10, tw, { size: 14.5, weight: 700, gap: 6 });
  y = say(v, v.hide ? v.tr('bt_hidden') : v.tr(`bt_${k}`), tx, y, tw, { size: 13.5, maxH: textR.y + textR.h - y - 6, gap: 6 });
  if (k === 3) say(v, v.tr('upgmaNote'), tx, y, tw, { size: 12, color: v.th.muted, maxH: textR.y + textR.h - y - 4 });

  /* ---------- Baum ---------- */
  const tt = cardTitle(v, treeR, v.tr('treeTitle'), v.th.series[2], v.lang === 'de' ? 'Baum (UPGMA)' : 'Tree (UPGMA)');
  const left = treeR.x + 34;
  const leafX = treeR.x + treeR.w - 56;
  const bottom = treeR.y + treeR.h - 40;
  const top = tt + 8;
  const MAX = 5.6;
  const xOf = (h: number) => leafX - (h / MAX) * (leafX - left);
  const rowH = (bottom - top) / 4;
  const leafY = (id: string) => top + rowH * (SEQ_IDS.indexOf(id as never) + 0.5);
  g.save();
  g.strokeStyle = v.th.grid;
  for (let h = 0; h <= 5; h++) {
    g.beginPath();
    g.moveTo(xOf(h), top);
    g.lineTo(xOf(h), bottom);
    g.stroke();
    label(v, v.fmt.num(h, 0), xOf(h), bottom + 12, { size: 12, color: v.th.muted, align: 'center' });
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(left, bottom);
  g.lineTo(leafX, bottom);
  g.stroke();
  g.restore();
  label(v, v.tr('halfAxis'), (left + leafX) / 2, bottom + 28, { size: 12, color: v.th.muted, align: 'center' });

  const branch = (from: Point, to: Point, color: string, t: number): void => {
    // vom Kind (to) zur Knotenhöhe (from), mit rundem Knick
    const rad = Math.min(14, Math.abs(to.y - from.y), Math.abs(to.x - from.x));
    const lenH = Math.abs(to.x - from.x);
    const lenV = Math.abs(from.y - to.y);
    const s0 = t * (lenH + lenV);
    g.beginPath();
    g.moveTo(to.x, to.y);
    if (s0 <= lenH - rad) g.lineTo(to.x - s0, to.y);
    else if (t < 1) {
      g.lineTo(from.x + rad, to.y);
      const vy = Math.min(lenV, Math.max(rad, s0 - lenH + rad));
      g.quadraticCurveTo(from.x, to.y, from.x, to.y + Math.sign(from.y - to.y) * Math.min(rad, lenV));
      g.lineTo(from.x, to.y + Math.sign(from.y - to.y) * vy);
    } else {
      g.lineTo(from.x + rad, to.y);
      g.quadraticCurveTo(from.x, to.y, from.x, to.y + Math.sign(from.y - to.y) * rad);
      g.lineTo(from.x, from.y);
    }
    g.strokeStyle = color;
    g.lineWidth = 4.2;
    g.lineCap = 'round';
    g.stroke();
  };
  const done = (c: Cluster): boolean => c.members.length > 1;
  const drawCluster = (c: Cluster, newest: boolean): Point => {
    if (!c.parts) return { x: leafX, y: leafY(c.name) };
    const a = drawCluster(c.parts[0], false);
    const b = drawCluster(c.parts[1], false);
    const at = { x: xOf(c.height), y: (a.y + b.y) / 2 };
    const t = newest ? s.grow : 1;
    const col = newest ? v.th.series[3]! : withAlpha(v.th.text, 0.6);
    branch(at, a, col, t);
    branch(at, b, col, t);
    if (t >= 1) {
      nodeDot(v, at, 6, col);
      if (!v.hide) label(v, v.fmt.num(c.height, 1), at.x - 9, at.y - 11, { size: 13, weight: 750, align: 'right', color: newest ? v.th.series[3] : v.th.text, halo: true });
    }
    return at;
  };
  if (!v.hide) {
    const latest = k > 0 ? step.clusters[0]! : null;
    for (const c of step.clusters) if (done(c)) drawCluster(c, c === latest);
  }
  SEQ_IDS.forEach((id) => {
    const p = { x: leafX, y: leafY(id) };
    nodeDot(v, p, 4.5, v.th.text);
    label(v, v.tr('seqName', { s: id }), leafX + 10, p.y, { size: fit(v, v.tr('seqName', { s: id }), 14, 48, 700), weight: 700 });
  });
}
