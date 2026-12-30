/** Ansicht „Skelett“: Knochen antippen, Aufgabe und Blick in einen Knochen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { blob, bodyColors, shade } from './bones';
import { BONE_COUNT, BONE_IDS, DUTIES, MUSCLE_COUNT, type BoneId, type Duty } from './model';
import { BONE_AT, drawSkeleton, SKELETON } from './skeleton';

export interface SkeletonState {
  part: BoneId;
}

/** Beschriftungen: Seite (−1 links) und Höhe im Entwurfsraum */
const LABELS: Record<BoneId, [-1 | 1, number]> = {
  schaedel: [-1, 22],
  schluessel: [-1, 68],
  oberarm: [-1, 122],
  speiche: [-1, 184],
  elle: [-1, 216],
  hand: [-1, 262],
  oberschenkel: [-1, 308],
  wadenbein: [-1, 386],
  schulterblatt: [1, 64],
  brustbein: [1, 98],
  rippen: [1, 138],
  wirbel: [1, 178],
  becken: [1, 222],
  kniescheibe: [1, 326],
  schienbein: [1, 372],
  fuss: [1, 424],
};
const DUTY: readonly Duty[] = ['schutz', 'stuetze', 'bewegung'];

export function fitSkeleton(r: Rect): { x: number; y: number; s: number } {
  const s = Math.min(r.w / SKELETON.w, r.h / SKELETON.h);
  return { s, x: r.x + (r.w - SKELETON.w * s) / 2, y: r.y + (r.h - SKELETON.h * s) / 2 };
}

export function skeletonAt(v: PanelView, r: Rect, mark: BoneId | null): { x: number; y: number; s: number } {
  const p = fitSkeleton(r);
  v.g.save();
  v.g.translate(p.x, p.y);
  v.g.scale(p.s, p.s);
  drawSkeleton(v, mark);
  v.g.restore();
  return p;
}

function stage(v: PanelView, r: Rect, s: SkeletonState): void {
  card(v, r);
  clipTo(v, r, () => {
    const g = v.g;
    const narrow = r.w < 480;
    const side = narrow ? 84 : 118;
    const area: Rect = { x: r.x + side - 6, y: r.y + 8, w: r.w - 2 * side + 12, h: r.h - 16 };
    const p = skeletonAt(v, area, s.part);
    const size = narrow ? 11 : 12.5;
    for (const id of BONE_IDS) {
      const [dir, ly] = LABELS[id];
      const [ax, ay] = BONE_AT[id];
      const left = dir < 0;
      const q = { x: p.x + ax * p.s, y: p.y + ay * p.s };
      const y = p.y + ly * p.s;
      const x = left ? r.x + 6 : r.x + r.w - 6;
      const on = id === s.part;
      const lines = (v.hide ? '?' : v.tr(`b_${id}`)).split('|');
      g.font = `${on ? 700 : 500} ${size}px ${v.th.font}`;
      const w = Math.min(side - 6, Math.max(...lines.map((t) => g.measureText(t).width)));
      const col = on ? v.th.series[4]! : v.th.muted;
      g.strokeStyle = on ? col : withAlpha(col, 0.55);
      g.lineWidth = on ? 1.8 : 1;
      g.beginPath();
      g.moveTo(left ? x + w + 3 : x - w - 3, y);
      g.lineTo(q.x, q.y);
      g.stroke();
      g.fillStyle = col;
      g.beginPath();
      g.arc(q.x, q.y, on ? 3.2 : 2, 0, Math.PI * 2);
      g.fill();
      lines.forEach((t, i) => label(v, t, x, y + (i - (lines.length - 1) / 2) * (size + 1.5), { size: fit(v, t, size, side - 4, 700), align: left ? 'left' : 'right', weight: on ? 700 : 500, color: on ? v.th.series[4] : v.th.text, halo: true }));
      const h = Math.max(22, lines.length * (size + 1.5) + 4);
      v.hit(`bone_${id}`, { x: left ? x - 4 : x - w - 4, y: y - h / 2, w: w + 8, h }, v.hide ? undefined : v.tr(`b_${id}`).replaceAll('-|', '').replaceAll('|', ' '));
    }
  });
}

/** aufgeschnittenes Knochenende: feste Rinde, Schwammknochen, Markhöhle mit Blutgefäßen */
function section(v: PanelView, r: Rect): void {
  const g = v.g;
  const c = bodyColors(v);
  const red = v.th.series[1]!;
  const marrow = mixColor(v.th.series[3]!, '#ffd45a', 0.55);
  const k = Math.min(r.w / 260, r.h / 110);
  g.save();
  g.translate(r.x + 2, r.y + r.h / 2);
  g.scale(k, k);
  const outer = () => blob(g, [[4, -30], [22, -46], [48, -42], [66, -26], [140, -22], [146, 0], [140, 22], [66, 26], [48, 42], [22, 46], [4, 30], [10, 0]], 0.8);
  outer();
  shade(g, 0, -46, 0, 46, c.boneLight, c.bone, c.boneDark, c.edge, 1.4);
  // Schwammknochen
  blob(g, [[14, -26], [28, -37], [46, -33], [62, -18], [70, 0], [62, 18], [46, 33], [28, 37], [14, 26], [18, 0]], 0.8);
  g.fillStyle = mixColor(c.bone, red, 0.22);
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = mixColor(c.boneDark, red, 0.4);
  for (let i = 0; i < 90; i++) {
    g.beginPath();
    g.ellipse(14 + ((i * 41) % 56), -36 + ((i * 29) % 72), 2.6, 1.7, (i % 7) * 0.45, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  // Markhöhle
  roundRect(g, 66, -12, 76, 24, 11);
  g.fillStyle = marrow;
  g.fill();
  g.strokeStyle = c.edge;
  g.lineWidth = 1;
  g.stroke();
  // Blutgefäße
  g.strokeStyle = red;
  g.lineCap = 'round';
  for (const [w, pts] of [[2.6, [108, -30, 100, -12, 96, 0]], [1.8, [96, 0, 80, 6, 68, -2]], [1.8, [96, 0, 116, 6, 140, 0]], [1.2, [68, -2, 46, -10, 30, -20]], [1.2, [68, -2, 48, 10, 32, 22]]] as const) {
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(pts[0], pts[1]);
    g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
    g.stroke();
  }
  g.restore();
  const lx = r.x + 2 + 152 * k;
  const lw = r.x + r.w - lx;
  const tags: readonly [string, number, number][] = [
    ['sRinde', 120, -19],
    ['sSpongy', 46, -20],
    ['sMarrow', 128, 6],
    ['sVessel', 104, -22],
  ];
  const order = [0, 3, 2, 1];
  order.forEach((n, row) => {
    const [key, x, y] = tags[n]!;
    const py = r.y + r.h / 2 + (row - 1.5) * Math.max(15, 21 * k);
    g.strokeStyle = withAlpha(v.th.muted, 0.8);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(lx - 3, py);
    g.lineTo(r.x + 2 + x * k, r.y + r.h / 2 + y * k);
    g.stroke();
    label(v, v.tr(key), lx, py, { size: fit(v, v.tr(key), 12, lw), halo: true });
  });
}

function info(v: PanelView, r: Rect, s: SkeletonState, inner: number, narrow: boolean): void {
  card(v, r, v.th.series[4]!);
  const g = v.g;
  clipTo(v, r, () => {
    let y = cardTitle(v, r, v.hide ? v.tr('sQuestion') : v.tr(`b_${s.part}`).replaceAll('-|', '').replaceAll('|', ' '), v.th.series[4]!);
    const x = r.x + inner;
    const w = r.w - 2 * inner;
    const size = narrow ? 12.5 : 13.5;
    // Aufgaben des Knochens
    const gap = 6;
    const cw = (w - 2 * gap) / 3;
    DUTY.forEach((d, i) => {
      const on = !v.hide && DUTIES[s.part].includes(d);
      const q: Rect = { x: x + i * (cw + gap), y, w: cw, h: 24 };
      roundRect(g, q.x, q.y, q.w, q.h, 12);
      g.fillStyle = on ? withAlpha(v.th.series[2]!, v.th.dark ? 0.34 : 0.2) : withAlpha(v.th.text, 0.05);
      g.fill();
      g.strokeStyle = on ? v.th.series[2]! : withAlpha(v.th.text, 0.15);
      g.lineWidth = 1.4;
      g.stroke();
      const t = v.tr(`du_${d}`);
      label(v, t, q.x + q.w / 2, q.y + 12.5, { size: fit(v, t, 12.5, q.w - 8, on ? 700 : 500), align: 'center', weight: on ? 700 : 500, color: on ? v.th.text : v.th.muted });
    });
    y += 32;
    const picH = narrow ? 78 : 112;
    const bottom = r.y + r.h - 8;
    const textRoom = bottom - y - picH - (narrow ? 4 : 44);
    if (textRoom > 15) y += paragraph(v, v.tr(v.hide ? 'sHidden' : `bx_${s.part}`), x, y, w, { size, maxH: textRoom }) + 4;
    if (!narrow) {
      const head = v.tr('sInside');
      if (bottom - y - picH > 34) {
        label(v, head, x, y + 12, { size: 13, weight: 700 });
        y += 22;
      }
    }
    const h = Math.min(picH, bottom - y - (narrow ? 0 : 22));
    if (h > 50) {
      section(v, { x, y, w, h });
      y += h + 4;
    }
    const facts = v.tr('sFacts', { b: v.fmt.num(BONE_COUNT, 0), m: v.fmt.num(MUSCLE_COUNT, 0) });
    if (!narrow && bottom - y > 16) paragraph(v, facts, x, y, w, { size: 12, color: v.th.muted, maxH: bottom - y });
  });
}

export function drawSkeletonScene(v: PanelView, r: Rect, s: SkeletonState): void {
  const { pad, gap, inner, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const left: Rect = narrow ? { x: pad, y: pad, w: full, h: Math.round(H * 0.66) } : { x: pad, y: pad, w: Math.round(full * 0.6), h: H };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + gap, w: full, h: H - left.h - gap } : { x: left.x + left.w + gap, y: pad, w: full - left.w - gap, h: H };
  stage(v, left, s);
  info(v, right, s, inner, narrow);
}
