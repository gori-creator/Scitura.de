/**
 * Ansicht „Merkmale ordnen“: Merkmale durch Ziehen oder Antippen auf die Äste
 * setzen; Vertiefung: Gruppen auf Monophylie prüfen.
 */
import { roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, label, measure, type PanelView } from '../../../sim-core/bio';
import { GROUPS, GROUP_IDS, groupTree, HAS, leaves, lca, ORIGIN, SPECIES, TRAITS, type GroupId, type Leaf, type Node, type NodeId, type Species, type TraitId } from './model';
import { chipRows } from './scene-homo';
import { drawSpecies } from './species';
import { drawBranches, layoutTree, nodeDot, type Point } from './tree';
import { badge, say, stage } from './ui';

export type Branch = NodeId | Species | '';
export interface TraitState {
  place: Record<TraitId, Branch>;
  /** Gruppe zum Prüfen; '' = Merkmale setzen */
  group: GroupId | '';
  /** ausgewähltes Merkmal */
  armed: TraitId | null;
  /** gezogenes Merkmal mit Zeigerposition */
  drag: { t: TraitId; x: number; y: number } | null;
  /** Antwort „monophyletisch?“ */
  answer: boolean | null;
}

const TRAIT_SERIES: Record<TraitId, number> = { wirbel: 0, glieder: 2, amnion: 3, haare: 1, federn: 4 };
export const traitColor = (v: PanelView, t: TraitId): string => v.th.series[TRAIT_SERIES[t]]!;
const num = (t: TraitId): string => String(TRAITS.indexOf(t) + 1);

/** waagerechte Lage je Knotenalter: gleich große Schritte, gut zum Ablegen */
const DEPTH: Record<number, number> = { 430: 0.1, 350: 0.3, 320: 0.5, 280: 0.7, 250: 0.85, 90: 0.7, 0: 1 };

export function tag(v: PanelView, t: TraitId, x: number, y: number, r: number, ring?: string): void {
  const g = v.g;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 5;
  g.shadowOffsetY = 1.5;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = traitColor(v, t);
  g.fill();
  g.restore();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.strokeStyle = ring ?? (v.th.dark ? '#0f1620' : '#ffffff');
  g.lineWidth = ring ? 3 : 2;
  g.stroke();
  label(v, num(t), x, y + 0.5, { size: r * 1.25, weight: 800, align: 'center', color: textOn(traitColor(v, t), v.th) });
}

export function drawTraits(v: PanelView, r: Rect, s: TraitState): void {
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  let tree: Rect;
  let side: Rect;
  if (f.narrow) {
    const th = Math.round(r.h * 0.57);
    tree = { x: f.pad, y: f.pad, w: W, h: th - f.pad };
    side = { x: f.pad, y: th + f.gap, w: W, h: r.h - th - f.gap - f.pad };
  } else {
    const tw = Math.round((W - f.gap) * (r.w < 700 ? 0.57 : 0.63));
    tree = { x: f.pad, y: f.pad, w: tw, h: r.h - 2 * f.pad };
    side = { x: f.pad + tw + f.gap, y: f.pad, w: W - tw - f.gap, h: tree.h };
  }
  card(v, tree, v.th.series[2]);
  card(v, side);
  const x = tree.x + f.inner;
  const w = tree.w - 2 * f.inner;
  const group = s.group;
  let y = cardTitle(v, tree, v.tr(group ? 'groupHead' : 'traitHead'), v.th.series[2], v.tr(group ? 'groupHead' : 'traitTable')) - 2;

  /* ---------- Merkmals-Chips ---------- */
  const chipR: Partial<Record<TraitId, Rect>> = {};
  if (!group) {
    const size = f.narrow ? 12.5 : 13;
    let cx = x;
    for (const t of TRAITS) {
      const text = v.tr(`tr_${t}`);
      const cw = measure(v, text, size, 650) + 40;
      if (cx > x && cx + cw > x + w) {
        cx = x;
        y += 34;
      }
      const cr = { x: cx, y, w: cw, h: 28 };
      chipR[t] = cr;
      const on = s.armed === t || s.drag?.t === t;
      chip(v, cr, '', on, traitColor(v, t));
      tag(v, t, cr.x + 15, cr.y + 14, 10);
      label(v, text, cr.x + 30, cr.y + 14.5, { size, weight: 650 });
      const placed = s.place[t];
      if (placed && !v.hide) label(v, placed === ORIGIN[t] ? '✓' : '✗', cr.x + cr.w - 6, cr.y - 1, { size: 14, weight: 800, align: 'center', color: placed === ORIGIN[t] ? v.th.series[2] : v.th.series[1], halo: true });
      v.hit(`trait_${t}`, cr, v.tr('pickTrait', { t: text }));
      v.grab(`trait_${t}`, cr, () => {});
      cx += cw + 6;
    }
    y += 34;
    y = say(v, s.armed ? v.tr('traitArmed', { t: v.tr(`tr_${s.armed}`) }) : v.tr('traitHow'), x, y, w, { size: 12.5, color: v.th.muted, weight: s.armed ? 700 : 500, maxH: 40, gap: 2 });
  } else {
    y = say(v, v.tr('monoDef'), x, y, w, { size: 13, color: v.th.muted, gap: 4, maxH: 60 });
  }

  /* ---------- Baum ---------- */
  const root: Node = groupTree(group || 'land');
  const order = leaves(root);
  const picW = f.narrow ? 40 : 54;
  const nameW = f.narrow ? 60 : 72;
  const bottom = tree.y + tree.h - 10;
  const rowH = Math.min(58, (bottom - y - 4) / order.length);
  const top = y + (bottom - y - rowH * order.length) / 2;
  const xLeaf = tree.x + tree.w - picW - nameW - 10;
  const xRoot = tree.x + 34;
  const xOf = (age: number) => xRoot + (((DEPTH[age] ?? 1) - 0.1) / 0.9) * (xLeaf - xRoot);
  const yOf = (id: string) => top + rowH * (order.indexOf(id as Leaf) + 0.5);
  const pos = layoutTree(root, yOf, xOf);
  const members = group ? GROUPS[group] : [];
  const anc = group ? members.reduce<Node>((n, m) => lca(n.id, m, root), lca(members[0]!, members[0]!, root)) : null;
  const inClade = anc ? leaves(anc) : [];
  const glow = new Set<string>();
  if (anc) {
    const mark = (n: Node): boolean => {
      const any = n.children ? n.children.map(mark).some(Boolean) : members.includes(n.id as Leaf);
      if (any && n.id !== anc.id) glow.add(n.id);
      return any;
    };
    mark(anc);
  }
  for (const id of order) if (members.includes(id)) stage(v, { x: xLeaf + 3, y: yOf(id) - rowH / 2 + 2, w: tree.x + tree.w - xLeaf - 9, h: rowH - 4 }, v.th.series[3]!, 9);
  drawBranches(v, root, pos, { glow, glowColor: v.th.series[3], width: f.narrow ? 3.2 : 4, stem: 24 });
  const walk = (n: Node): void => {
    if (!n.children) return;
    const p = pos.get(n.id)!;
    nodeDot(v, p, anc?.id === n.id ? 8 : 5, anc?.id === n.id ? v.th.series[3]! : withAlpha(v.th.text, 0.6), anc?.id === n.id);
    n.children.forEach(walk);
  };
  walk(root);
  for (const id of order) {
    const yy = yOf(id);
    drawSpecies(v, id, { x: xLeaf + 6, y: yy - rowH / 2 + 4, w: picW - 4, h: rowH - 8 });
    const name = v.tr(`sp_${id}`);
    const missing = anc && inClade.includes(id) && !members.includes(id) && s.answer !== null;
    label(v, name, xLeaf + picW + 6, missing ? yy - 7 : yy, { size: fit(v, name, f.narrow ? 12.5 : 14, nameW - 4, 600), weight: members.includes(id) ? 750 : 500 });
    if (missing) label(v, v.lang === 'de' ? 'fehlt' : 'missing', xLeaf + picW + 6, yy + 9, { size: 11.5, weight: 700, color: v.th.series[1] });
  }

  /* ---------- Äste als Ablagefläche und gesetzte Merkmale ---------- */
  if (!group) {
    const segs = new Map<Branch, { a: Point; b: Point }>();
    const collect = (n: Node): void => {
      for (const c of n.children ?? []) {
        segs.set(c.id as Branch, { a: pos.get(n.id)!, b: pos.get(c.id)! });
        collect(c);
      }
    };
    collect(root);
    segs.set('wirbel', { a: { x: pos.get('wirbel')!.x - 24, y: pos.get('wirbel')!.y }, b: pos.get('wirbel')! });
    const g = v.g;
    for (const [id, { a, b }] of segs) {
      const stem = id === 'wirbel';
      const hr = stem ? { x: a.x - 10, y: b.y - 16, w: b.x - a.x + 12, h: 32 } : { x: a.x + 4, y: b.y - Math.min(15, rowH / 2), w: b.x - a.x - 6, h: Math.min(30, rowH) };
      if (s.drag && inside(hr, s.drag.x, s.drag.y)) {
        roundRect(g, hr.x, hr.y, hr.w, hr.h, 10);
        g.fillStyle = withAlpha(traitColor(v, s.drag.t), 0.28);
        g.fill();
      } else if (s.armed) {
        g.save();
        g.setLineDash([4, 4]);
        g.strokeStyle = withAlpha(traitColor(v, s.armed), 0.7);
        roundRect(g, hr.x, hr.y + 3, hr.w, hr.h - 6, 8);
        g.stroke();
        g.restore();
      }
      v.hit(`br_${id}`, hr, s.armed ? v.tr('pickBranch', { b: v.tr(`br_${id}`) }) : undefined);
      const here = TRAITS.filter((t) => s.place[t] === id);
      const step = Math.min(22, (hr.w - 8) / Math.max(1, here.length));
      here.forEach((t, i) => {
        const tx = hr.x + hr.w / 2 + (i - (here.length - 1) / 2) * step;
        tag(v, t, tx, b.y, f.narrow ? 9 : 10.5, v.hide ? undefined : t && ORIGIN[t] === id ? v.th.series[2] : v.th.series[1]);
      });
    }
  }

  /* ---------- Seite: Tabelle oder Gruppenurteil ---------- */
  const sx = side.x + f.inner;
  const sw = side.w - 2 * f.inner;
  const chipsH = f.narrow ? 94 : r.w < 700 ? 96 : 108;
  const chipsTop = side.y + side.h - chipsH;
  if (!group) {
    let ty = f.narrow ? side.y + 8 : cardTitle(v, side, v.tr('traitTable')) - 4;
    const nameCol = Math.min(96, sw * 0.34);
    const cw = (sw - nameCol) / TRAITS.length;
    const ch = Math.min(f.narrow ? 22 : 34, (chipsTop - ty - 4) / 7);
    TRAITS.forEach((t, i) => tag(v, t, sx + nameCol + cw * (i + 0.5), ty + ch / 2 + 1, Math.min(10, ch * 0.4)));
    ty += ch + 2;
    SPECIES.forEach((sp, row) => {
      const cy = ty + ch * (row + 0.5);
      if (row % 2 === 0) {
        roundRect(v.g, sx - 4, cy - ch / 2, sw + 8, ch, 6);
        v.g.fillStyle = withAlpha(v.th.text, 0.045);
        v.g.fill();
      }
      const name = v.tr(`sp_${sp}`);
      label(v, name, sx + 2, cy, { size: fit(v, name, 13, nameCol - 6, 600), weight: 600 });
      TRAITS.forEach((t, i) => {
        const cx = sx + nameCol + cw * (i + 0.5);
        v.g.beginPath();
        v.g.arc(cx, cy, Math.min(6, ch * 0.24), 0, Math.PI * 2);
        if (HAS[t].includes(sp)) {
          v.g.fillStyle = traitColor(v, t);
          v.g.fill();
        } else {
          v.g.strokeStyle = withAlpha(v.th.text, 0.3);
          v.g.lineWidth = 1.2;
          v.g.stroke();
        }
      });
    });
    ty += ch * 6 + 6;
    const placed = TRAITS.filter((t) => s.place[t]);
    const right = placed.filter((t) => s.place[t] === ORIGIN[t]).length;
    if (!v.hide && placed.length === TRAITS.length && chipsTop - ty > 16) say(v, right === 5 ? v.tr('traitDone') : v.tr('traitSome', { n: right }), sx, ty, sw, { size: 13, weight: 700, color: right === 5 ? v.th.series[2] : v.th.series[1], maxH: chipsTop - ty - 2 });
    else if (!f.narrow && chipsTop - ty > 40) say(v, v.tr('origin'), sx, ty + 2, sw, { size: 12, color: v.th.muted, maxH: chipsTop - ty - 6 });
  } else {
    let ty = side.y + 12;
    ty = say(v, v.tr(`g_${group}`), sx, ty, sw, { size: 17, weight: 750, gap: 2 });
    ty = say(v, v.tr(`gm_${group}`), sx, ty, sw, { size: 13.5, color: v.th.muted, gap: f.narrow ? 6 : 12 });
    ty = say(v, v.tr('groupQ'), sx, ty, sw, { size: 14, weight: 650, gap: 6 });
    const truth = members.length === inClade.length;
    (['yes', 'no'] as const).forEach((key, i) => {
      const br = { x: sx + i * 92, y: ty, w: 84, h: 30 };
      const val = key === 'yes';
      chip(v, br, v.tr(key), s.answer === val, s.answer === val ? (val === truth ? v.th.series[2]! : v.th.series[1]!) : v.th.series[0]!, 14);
      v.hit(`mono_${key}`, br, v.tr(key));
    });
    ty += 40;
    if (s.answer !== null) {
      if (s.answer === truth) {
        badge(v, v.tr(truth ? 'mono' : 'notMono'), sx, ty + 8, truth ? v.th.series[2]! : v.th.series[3]!, 13);
        ty += 28;
        say(v, v.tr(`gx_${group}`), sx, ty, sw, { size: 13.5, maxH: chipsTop - ty - 4 });
      } else say(v, v.tr('wrong'), sx, ty, sw, { size: 14, color: v.th.muted, maxH: chipsTop - ty - 4 });
    }
  }
  chipRows(
    v,
    ['', ...GROUP_IDS].map((g) => ({ id: `grp_${g}`, text: v.tr(`g_${g || 'none'}`), on: g === group, label: v.tr('pickGroup', { s: v.tr(`g_${g || 'none'}`) }) })),
    sx - 4,
    chipsTop + 2,
    sw + 8,
    v.th.series[3]!,
    f.narrow || r.w < 700 ? 25 : 30,
    f.narrow || r.w < 700 ? 12 : 13,
  );

  if (s.drag) tag(v, s.drag.t, s.drag.x, s.drag.y - 4, 13);
}

const inside = (r: Rect, x: number, y: number): boolean => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
