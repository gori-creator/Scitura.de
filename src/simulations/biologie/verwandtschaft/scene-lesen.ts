/** Ansicht „Stammbaum lesen“: Baum mit Zeitachse, zwei Arten und ihr letzter gemeinsamer Vorfahr. */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, fit, frame, label, measure, type PanelView } from '../../../sim-core/bio';
import { childrenOf, lca, leaves, lineage, SPECIES, TREE, type Node, type Species } from './model';
import { drawSpecies } from './species';
import { alongBranch, drawBranches, layoutTree, nodeDot } from './tree';
import { badge, say, stage } from './ui';

export interface ReadState {
  a: Species;
  b: Species;
  flips: number;
  /** aktueller Zeilenplatz je Art (0 … 5), beim Drehen gleitend */
  slot: (id: string) => number;
  /** Lichtpunkt auf dem Weg zurück in der Zeit, 0 … 1; −1 = aus */
  pulse: number;
}

const names = (v: PanelView, ids: readonly string[]): string => {
  const n = ids.map((i) => v.tr(`sp_${i}`));
  return n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} ${v.lang === 'de' ? 'und' : 'and'} ${n[n.length - 1]}`;
};

export function drawRead(v: PanelView, r: Rect, s: ReadState): void {
  const f = frame(r);
  const g = v.g;
  let tr: Rect;
  let info: Rect;
  if (f.narrow) {
    const th = Math.round(r.h * 0.64);
    tr = { x: f.pad, y: f.pad, w: r.w - 2 * f.pad, h: th - f.pad };
    info = { x: f.pad, y: th + f.gap, w: tr.w, h: r.h - th - f.gap - f.pad };
  } else {
    const tw = Math.round((r.w - 2 * f.pad - f.gap) * (r.w < 700 ? 0.64 : 0.69));
    tr = { x: f.pad, y: f.pad, w: tw, h: r.h - 2 * f.pad };
    info = { x: f.pad + tw + f.gap, y: f.pad, w: r.w - 2 * f.pad - f.gap - tw, h: tr.h };
  }
  card(v, tr);
  card(v, info, v.th.series[3]);

  /* ---------- Baum ---------- */
  const small = tr.w < 430;
  const hintH = say(v, v.tr('pick'), tr.x + f.inner, tr.y + 10, tr.w - 2 * f.inner, { size: 12.5, color: v.th.muted, gap: 0, maxH: 40 });
  const top = hintH + 6;
  const bottom = tr.y + tr.h - 40;
  const rowH = (bottom - top) / 6;
  const picW = small ? 44 : Math.min(78, rowH * 1.25);
  const nameW = small ? 62 : 74;
  const xToday = tr.x + tr.w - picW - nameW - 12;
  const x0 = tr.x + (small ? 24 : 34);
  const MAX = 450;
  const xOf = (age: number) => xToday - (age / MAX) * (xToday - x0);
  const yOf = (id: string) => top + rowH * (s.slot(id) + 0.5);

  // Zeitachse
  g.save();
  g.strokeStyle = v.th.grid;
  g.lineWidth = 1;
  const ticks = [400, 300, 200, 100, 0];
  for (const t of ticks) {
    g.beginPath();
    g.moveTo(xOf(t), top);
    g.lineTo(xOf(t), bottom + 2);
    g.stroke();
  }
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(x0 - 8, bottom + 2);
  g.lineTo(xToday, bottom + 2);
  g.stroke();
  g.restore();
  for (const t of ticks) label(v, t === 0 ? v.tr('today') : v.fmt.num(t, 0), xOf(t), bottom + 13, { size: 11.5, color: v.th.muted, align: 'center' });
  label(v, v.tr('axis'), (x0 + xToday) / 2, bottom + 28, { size: 11.5, color: v.th.muted, align: 'center' });
  // „heute“: gemeinsame Linie aller Spitzen
  g.save();
  g.setLineDash([3, 4]);
  g.strokeStyle = withAlpha(v.th.series[2]!, 0.7);
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(xToday, top);
  g.lineTo(xToday, bottom);
  g.stroke();
  g.restore();

  const pos = layoutTree(TREE, yOf, xOf);
  const same = s.a === s.b;
  const node = lca(s.a, s.b);
  const paths = same ? [] : [s.a, s.b].map((id) => lineage(id).slice(lineage(id).findIndex((n) => n.id === node.id)));
  const glow = new Set<string>(paths.flatMap((p) => p.slice(1).map((n) => n.id)));
  const accent = v.th.series[3]!;
  const at = pos.get(node.id)!;
  if (!same && !v.hide) {
    g.save();
    g.setLineDash([5, 4]);
    g.strokeStyle = accent;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(at.x, at.y);
    g.lineTo(at.x, bottom + 2);
    g.stroke();
    g.restore();
  }
  // Zeile der gewählten Arten hinterlegen
  for (const id of [s.a, s.b]) stage(v, { x: xToday + 4, y: yOf(id) - rowH / 2 + 2, w: tr.x + tr.w - xToday - 10, h: rowH - 4 }, accent, 10);
  drawBranches(v, TREE, pos, { glow, glowColor: accent, width: small ? 3.2 : 4.2 });

  // Lichtpunkte laufen von heute zurück zum Vorfahren
  if (s.pulse >= 0 && !same) {
    for (const p of paths) {
      const pts = p.map((n) => pos.get(n.id)!);
      const lens = pts.slice(1).map((c, i) => Math.abs(c.x - pts[i]!.x) + Math.abs(c.y - pts[i]!.y));
      let back = s.pulse * lens.reduce((a, b) => a + b, 0);
      let i = lens.length - 1;
      while (i > 0 && back > lens[i]!) back -= lens[i--]!;
      const q = alongBranch(pts[i]!, pts[i + 1]!, 1 - Math.min(1, back / Math.max(1, lens[i]!)));
      g.save();
      g.shadowColor = accent;
      g.shadowBlur = 10;
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(q.x, q.y, 4, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }

  // innere Knoten (drehbar)
  const walk = (n: Node): void => {
    if (!n.children) return;
    const p = pos.get(n.id)!;
    const isLca = !same && n.id === node.id;
    const col = isLca ? accent : withAlpha(v.th.text, 0.6);
    nodeDot(v, p, isLca ? 9 : 7.5, col, isLca && (v.still || Math.sin(v.time * 3) > -0.2));
    // kleines Dreh-Zeichen
    g.save();
    g.strokeStyle = col;
    g.lineWidth = 1.3;
    g.beginPath();
    g.arc(p.x, p.y, 3.4, -0.3, Math.PI * 1.45);
    g.stroke();
    g.beginPath();
    g.moveTo(p.x + 1.4, p.y - 2.3);
    g.lineTo(p.x + 3.4, p.y - 0.8);
    g.lineTo(p.x + 4.4, p.y - 3.2);
    g.stroke();
    g.restore();
    v.hit(`node_${n.id}`, { x: p.x - 15, y: p.y - 15, w: 30, h: 30 }, v.hide ? v.tr('hiddenAge') : v.tr('flipNode', { t: v.fmt.num(n.age, 0) }));
    childrenOf(n, s.flips).forEach(walk);
  };
  walk(TREE);

  // Spitzen
  for (const id of SPECIES) {
    const y = yOf(id);
    const sel = id === s.a || id === s.b;
    drawSpecies(v, id, { x: xToday + 8, y: y - rowH / 2 + 4, w: picW - 6, h: rowH - 8 });
    const name = v.tr(`sp_${id}`);
    label(v, name, xToday + picW + 8, y, { size: fit(v, name, small ? 12.5 : 14, nameW - 6, sel ? 750 : 500), weight: sel ? 750 : 500 });
    v.hit(`sp_${id}`, { x: xToday + 4, y: y - rowH / 2 + 2, w: tr.x + tr.w - xToday - 10, h: rowH - 4 }, v.tr('pickSp', { a: name }));
  }
  // Alter des gemeinsamen Vorfahren am Knoten
  if (!same && !v.hide) {
    const text = v.tr('nodeAge', { t: v.fmt.num(node.age, 0) });
    const w = measure(v, text, 12, 700) + 18;
    badge(v, text, Math.min(xToday - w - 4, Math.max(tr.x + 6, at.x - w / 2)), Math.max(top + 10, at.y - 22), accent, 12);
  }

  /* ---------- Info ---------- */
  const x = info.x + f.inner;
  const w = info.w - 2 * f.inner;
  const end = info.y + info.h - 10;
  let y = cardTitle(v, info, v.tr('lcaTitle'), accent, v.lang === 'de' ? 'Gemeinsamer Vorfahr' : 'Common ancestor') + 2;
  if (same) {
    say(v, v.tr('lcaSame'), x, y, w, { size: 14, maxH: end - y });
    return;
  }
  const size = f.narrow ? 13 : 14;
  y = say(v, v.tr('lcaOf', { a: v.tr(`sp_${s.a}`), b: v.tr(`sp_${s.b}`) }), x, y, w, { size: f.narrow ? 14.5 : 16, weight: 700, gap: 4 });
  y = say(v, v.hide ? v.tr('hiddenAge') : v.tr('lcaAge', { t: v.fmt.num(node.age, 0) }), x, y, w, { size: f.narrow ? 16 : 19, weight: 750, color: accentText(v), gap: f.narrow ? 6 : 12 });
  if (!f.narrow) {
    const h = Math.min(70, (end - y) * 0.2);
    stage(v, { x, y, w, h }, accent);
    drawSpecies(v, s.a, { x: x + 6, y: y + 5, w: w / 2 - 10, h: h - 10 });
    drawSpecies(v, s.b, { x: x + w / 2 + 4, y: y + 5, w: w / 2 - 10, h: h - 10 });
    y += h + 12;
  }
  if (!v.hide) {
    y = say(v, v.tr('lcaNodes'), x, y, w, { size, color: v.th.muted, gap: 2, maxH: end - y });
    y = say(v, names(v, leaves(node, s.flips)), x, y, w, { size, weight: 650, gap: f.narrow ? 6 : 12, maxH: end - y });
  }
  const sisters = childrenOf(node, s.flips);
  const sideOf = (id: string) => sisters.find((c) => leaves(c).includes(id as Species))!;
  const other = sisters.find((c) => c !== sideOf(s.a))!;
  if (!v.hide) y = say(v, v.tr('sister', { a: names(v, leaves(sideOf(s.a), s.flips)), b: names(v, leaves(other, s.flips)) }), x, y, w, { size, gap: f.narrow ? 6 : 12, maxH: end - y });
  // der Zusatz erscheint nur, wenn er ganz passt
  if (end - y >= 48) say(v, v.tr(s.flips ? 'turned' : 'equalTime'), x, y, w, { size: 12.5, color: v.th.muted, maxH: end - y });
}

const accentText = (v: PanelView): string => v.th.series[3]!;

/** Orte für die Zeilen: Reihenfolge der Blätter nach dem Drehen */
export const slotsFor = (flips: number): Record<string, number> => Object.fromEntries(leaves(TREE, flips).map((id, i) => [id, i]));
