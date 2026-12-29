/** Ansicht „Weg der Luft“: Kopf und Oberkörper mit den Atemwegen, daneben eine Lupe zur Station. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, paragraph, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { STATIONS } from './model';
import { at, badge, branch, colors, fitBox, type Place, type Pt } from './shapes';
import { drawLupe } from './zoom';

export interface WayState {
  /** Station 0 … 5 */
  station: number;
  setStation: (i: number) => void;
}

export const BODY = { w: 280, h: 370 } as const;
/** Stellen der sechs Stationen */
export const SPOTS: readonly (readonly [number, number])[] = [[104, 66], [141, 108], [140, 170], [112, 232], [190, 262], [210, 304]];

/** Weg der Luft von der Nase bis zu den Bläschen */
const PATH: readonly (readonly [number, number])[] = [[68, 76], [92, 68], [126, 68], [141, 84], [141, 110], [140, 134], [140, 205], [163, 232], [184, 254], [197, 282], [210, 304]];

export function pathPoint(f: number): Pt {
  let total = 0;
  const len = PATH.slice(1).map((q, i) => {
    const l = Math.hypot(q[0] - PATH[i]![0], q[1] - PATH[i]![1]);
    total += l;
    return l;
  });
  let d = Math.max(0, Math.min(1, f)) * total;
  for (let i = 0; i < len.length; i++) {
    if (d <= len[i]!) {
      const k = len[i] ? d / len[i]! : 0;
      const a = PATH[i]!;
      const b = PATH[i + 1]!;
      return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k };
    }
    d -= len[i]!;
  }
  const l = PATH[PATH.length - 1]!;
  return { x: l[0], y: l[1] };
}

/** Kopf im Profil und Oberkörper von vorn mit allen Atemwegen */
export function drawBody(v: PanelView, p: Place, breath: number): void {
  const g = v.g;
  const c = colors(v);
  g.save();
  g.translate(p.x, p.y);
  g.scale(p.s, p.s);

  // Umriss: Kopf im Profil, Hals, Schultern, Rumpf
  g.beginPath();
  g.moveTo(112, 138);
  g.bezierCurveTo(112, 124, 110, 118, 106, 116);
  g.bezierCurveTo(92, 118, 76, 116, 74, 106);
  g.bezierCurveTo(72, 100, 76, 98, 73, 95);
  g.bezierCurveTo(68, 92, 74, 88, 72, 85);
  g.bezierCurveTo(56, 84, 56, 78, 62, 70);
  g.bezierCurveTo(70, 60, 76, 52, 76, 46);
  g.bezierCurveTo(76, 14, 108, 2, 140, 2);
  g.bezierCurveTo(184, 2, 206, 30, 204, 64);
  g.bezierCurveTo(202, 88, 184, 100, 172, 112);
  g.bezierCurveTo(168, 118, 168, 128, 170, 136);
  g.bezierCurveTo(186, 154, 262, 150, 272, 196);
  g.lineTo(276, 368);
  g.lineTo(6, 368);
  g.lineTo(10, 196);
  g.bezierCurveTo(20, 150, 92, 156, 112, 138);
  g.closePath();
  g.fillStyle = c.skin;
  g.fill();
  g.strokeStyle = c.skinLine;
  g.lineWidth = 1.5;
  g.stroke();
  // Auge (geschlossen) deutet das Gesicht an
  g.beginPath();
  g.moveTo(84, 50);
  g.quadraticCurveTo(91, 54, 98, 50);
  g.stroke();

  // Lunge
  const lung = (side: -1 | 1) => {
    const cx = 141;
    const k = 1 + 0.035 * breath;
    const lp = new Path2D();
    lp.moveTo(cx + side * 26, 184);
    lp.bezierCurveTo(cx + side * 66 * k, 180, cx + side * 108 * k, 262, cx + side * 108 * k, 326 * (1 + 0.015 * breath));
    lp.bezierCurveTo(cx + side * 88, 334 + 8 * breath, cx + side * 46, 316 + 8 * breath, cx + side * 14, 340 + 8 * breath);
    if (side > 0) lp.bezierCurveTo(cx + 30, 324, cx + 42, 298, cx + 32, 282);
    if (side > 0) lp.bezierCurveTo(cx + 26, 272, cx + 9, 268, cx + 9, 250);
    lp.lineTo(cx + side * 9, 216);
    lp.bezierCurveTo(cx + side * 9, 196, cx + side * 14, 184, cx + side * 26, 184);
    const gr = g.createRadialGradient(cx + side * 56, 240, 8, cx + side * 56, 270, 100);
    gr.addColorStop(0, mixColor(c.lung, '#ffffff', 0.32));
    gr.addColorStop(1, c.lung);
    g.fillStyle = gr;
    g.fill(lp);
    g.strokeStyle = c.lungDark;
    g.lineWidth = 2;
    g.stroke(lp);
    g.save();
    g.clip(lp);
    g.beginPath();
    if (side < 0) {
      g.moveTo(20, 252);
      g.quadraticCurveTo(78, 258, 136, 246);
      g.moveTo(24, 278);
      g.quadraticCurveTo(84, 292, 130, 334);
    } else {
      g.moveTo(262, 238);
      g.quadraticCurveTo(204, 276, 160, 336);
    }
    g.stroke();
    g.restore();
  };
  lung(-1);
  lung(1);
  // Zwerchfell
  g.strokeStyle = c.muscle;
  g.lineWidth = 7;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(24, 352);
  g.quadraticCurveTo(84, 318 + 14 * breath, 141, 346 + 8 * breath);
  g.quadraticCurveTo(198, 326 + 14 * breath, 258, 352);
  g.stroke();

  // Luftwege im Kopf: Nasenhöhle und Rachen
  const airway = (w: number, col: string) => {
    g.strokeStyle = col;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(141, 84);
    g.lineTo(141, 208);
    g.stroke();
  };
  const nose = new Path2D();
  nose.moveTo(66, 74);
  nose.bezierCurveTo(78, 66, 86, 52, 112, 52);
  nose.bezierCurveTo(138, 52, 152, 64, 150, 90);
  nose.lineTo(132, 90);
  nose.bezierCurveTo(128, 80, 116, 82, 100, 82);
  nose.bezierCurveTo(86, 82, 74, 82, 66, 74);
  g.fillStyle = c.tube;
  g.fill(nose);
  g.strokeStyle = c.tubeDark;
  g.lineWidth = 1.8;
  g.stroke(nose);
  // Nasenmuscheln
  g.lineWidth = 3;
  g.strokeStyle = mixColor(c.lungDark, c.tube, 0.35);
  for (const y of [62, 71]) {
    g.beginPath();
    g.moveTo(94, y);
    g.quadraticCurveTo(112, y - 5, 132, y + 1);
    g.stroke();
  }
  // Mundhöhle mit Zunge
  g.strokeStyle = c.skinLine;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(74, 96);
  g.quadraticCurveTo(108, 90, 134, 100);
  g.stroke();
  // Speiseröhre hinter der Luftröhre
  g.strokeStyle = withAlpha(c.muscleDark, 0.5);
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(146, 108);
  g.quadraticCurveTo(160, 130, 157, 172);
  g.lineTo(156, 232);
  g.stroke();
  airway(20, c.tubeDark);
  airway(16, c.tube);
  // Kehlkopf mit Kehldeckel
  roundRect(g, 127, 122, 28, 24, 8);
  g.fillStyle = mixColor(c.tube, c.tubeDark, 0.35);
  g.fill();
  g.strokeStyle = c.tubeDark;
  g.lineWidth = 2;
  g.stroke();
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(132, 121);
  g.quadraticCurveTo(146, 110, 154, 116);
  g.stroke();
  // Knorpelspangen
  g.lineWidth = 2;
  for (let y = 154; y < 208; y += 9) {
    g.beginPath();
    g.moveTo(133, y);
    g.quadraticCurveTo(141, y + 3.5, 149, y);
    g.stroke();
  }
  // Bronchialbaum
  const t = mixColor(c.tubeDark, c.tube, 0.25);
  branch(g, 141, 208, Math.PI / 2 + 0.7, 34, 10, 0, t);
  branch(g, 141, 208, Math.PI / 2 - 0.72, 34, 10, 0, t);
  for (const side of [-1, 1] as const) {
    const x = 141 + side * 22;
    branch(g, x, 234, Math.PI / 2 + side * -1.2, 24, 5, 3, t);
    branch(g, x, 234, Math.PI / 2 - side * 0.35, 30, 6, 3, t);
  }
  // eine Traube Bläschen am Ende
  for (const [dx, dy, rr] of [[0, 0, 8], [10, -5, 7], [9, 8, 7], [-1, 12, 6], [17, 3, 6]] as const) {
    g.beginPath();
    g.arc(204 + dx, 300 + dy, rr, 0, Math.PI * 2);
    g.fillStyle = mixColor(c.lung, '#ffffff', 0.45);
    g.fill();
    g.strokeStyle = c.rich;
    g.lineWidth = 1.3;
    g.stroke();
  }
  g.restore();
}

const LABELS: readonly { key: string; at: [number, number]; y: number; side: -1 | 1; station: number }[] = [
  { key: 'lMund', at: [96, 57], y: 26, side: -1, station: 0 },
  { key: 'lKehl', at: [129, 136], y: 138, side: -1, station: 1 },
  { key: 'lBronch', at: [120, 228], y: 220, side: -1, station: 3 },
  { key: 'lRohr', at: [149, 176], y: 166, side: 1, station: 2 },
  { key: 'lFein', at: [182, 258], y: 232, side: 1, station: 4 },
  { key: 'lBlase', at: [222, 303], y: 318, side: 1, station: 5 },
];

function bodyCard(v: PanelView, r: Rect, s: WayState): void {
  const g = v.g;
  card(v, r);
  const narrow = r.w < 440;
  const side = narrow ? 64 : Math.max(76, Math.min(96, r.w * 0.2));
  const p = fitBox({ x: r.x + side - 6, y: r.y + 8, w: r.w - 2 * side + 12, h: r.h - 26 }, BODY.w, BODY.h);
  const breath = v.still ? 0.5 : (1 - Math.cos(v.time * 1.5)) / 2;
  drawBody(v, p, breath);
  // Luftteilchen ziehen den Weg entlang
  for (let i = 0; i < 14; i++) {
    const f = v.still ? i / 14 : (((i / 14 + v.time * 0.09) % 1) + 1) % 1;
    const q = pathPoint(f);
    const a = at(p, q.x + Math.sin(i * 7 + v.time * 3) * 2.5, q.y);
    g.beginPath();
    g.arc(a.x, a.y, Math.max(2, 3 * p.s), 0, Math.PI * 2);
    g.fillStyle = v.th.series[0]!;
    g.fill();
  }
  const size = narrow ? 11.5 : 13;
  const lh = size + 2;
  for (const l of LABELS) {
    const q = at(p, l.at[0], l.at[1]);
    const left = l.side < 0;
    const y = at(p, 0, l.y).y;
    const x = left ? r.x + 8 : r.x + r.w - 8;
    const on = !v.hide && l.station === s.station;
    const lines = v.hide ? ['?'] : v.tr(l.key).split('|');
    const w = Math.max(...lines.map((t) => (g.font = `700 ${size}px ${v.th.font}`, g.measureText(t).width)));
    g.save();
    g.strokeStyle = on ? v.th.series[0]! : v.th.muted;
    g.lineWidth = on ? 1.8 : 1;
    g.beginPath();
    g.moveTo(left ? x + w + 3 : x - w - 3, y);
    g.lineTo(q.x, q.y);
    g.stroke();
    g.restore();
    lines.forEach((t, i) => label(v, t, x, y - ((lines.length - 1) * lh) / 2 + i * lh, { size, align: left ? 'left' : 'right', weight: on ? 700 : 500, color: on ? v.th.series[0] : v.th.text, halo: true }));
    const hh = Math.max(30, lines.length * lh + 4);
    v.hit(`ort_${l.station}`, { x: left ? x - 3 : x - w - 3, y: y - hh / 2, w: w + 6, h: hh });
  }
  SPOTS.forEach((sp, i) => {
    const q = at(p, sp[0], sp[1]);
    const on = i === s.station;
    const rad = Math.max(8.5, Math.min(13, 10 * p.s)) + (on ? 2 : 0);
    if (on) {
      g.beginPath();
      g.arc(q.x, q.y, rad + 5, 0, Math.PI * 2);
      g.fillStyle = withAlpha(v.th.series[0]!, 0.28);
      g.fill();
    }
    badge(v, q.x, q.y, String(i + 1), on ? v.th.series[0]! : v.th.muted, rad);
    v.hit(`ort_${i}`, { x: q.x - 14, y: q.y - 14, w: 28, h: 28 }, v.tr('goTo', { s: v.hide ? String(i + 1) : v.tr(`st_${STATIONS[i]!}`) }));
  });
  label(v, v.tr('sideR'), r.x + 8, r.y + r.h - 10, { size: 11, color: v.th.muted });
  label(v, v.tr('sideL'), r.x + r.w - 8, r.y + r.h - 10, { size: 11, align: 'right', color: v.th.muted });
}

function chips(v: PanelView, r: Rect, s: WayState): void {
  const n = STATIONS.length;
  const gap = 6;
  const w = Math.min(40, (r.w - (n - 1) * gap) / n);
  const x0 = r.x + (r.w - n * w - (n - 1) * gap) / 2;
  STATIONS.forEach((_, i) => {
    const q: Rect = { x: x0 + i * (w + gap), y: r.y, w, h: r.h };
    chip(v, q, String(i + 1), i === s.station, v.th.series[0]!, 14);
    v.hit(`ort_${i}`, q);
  });
}

export function drawWay(v: PanelView, r: Rect, s: WayState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const left: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round(H * 0.58) } : { x: pad, y: pad, w: Math.round(full * 0.6), h: H };
  const info: Rect = f.narrow ? { x: pad, y: left.y + left.h + gap, w: full, h: H - left.h - gap } : { x: left.x + left.w + gap, y: pad, w: full - left.w - gap, h: H };
  clipTo(v, left, () => bodyCard(v, left, s));
  card(v, info, v.th.series[0]!);
  const id = STATIONS[s.station]!;
  const title = v.hide ? v.tr('wHead', { n: s.station + 1 }) : v.tr(`st_${id}`).replace(/^./, (c) => c.toUpperCase());
  const text = v.hide ? v.tr('wHidden') : v.tr(`w_${id}`);
  clipTo(v, info, () => {
    const chipH = 30;
    const y = cardTitle(v, info, title, v.th.series[0]!);
    if (f.narrow) {
      const rad = Math.min(68, info.w * 0.19, (info.h - chipH - 48) / 2);
      zoomCircle(v, info.x + inner + rad, y + rad + 2, rad, (box) => drawLupe(v, box, id));
      const tx = info.x + inner + 2 * rad + 12;
      paragraph(v, text, tx, y + 2, info.x + info.w - inner - tx, { size: 14, maxH: info.y + info.h - chipH - 14 - y });
    } else {
      const rad = Math.min(info.w * 0.4, info.h * 0.24);
      zoomCircle(v, info.x + info.w / 2, y + rad + 4, rad, (box) => drawLupe(v, box, id));
      const ty = y + 2 * rad + 22;
      paragraph(v, text, info.x + inner, ty, info.w - 2 * inner, { size: 14.5, maxH: info.y + info.h - chipH - 38 - ty });
      const note = v.tr('wNote');
      label(v, note, info.x + info.w / 2, info.y + info.h - chipH - 24, { size: fit(v, note, 11.5, info.w - 2 * inner), align: 'center', color: v.th.muted });
    }
    chips(v, { x: info.x + inner, y: info.y + info.h - chipH - 8, w: info.w - 2 * inner, h: chipH }, s);
  });
}
