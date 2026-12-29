/** Ansicht „Gelenkarten“: vier Gelenke, jedes neben seinem Vergleich aus der Technik. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { axisOf, bodyModel, techModel, type JointPose } from './joints';
import { AXES, JOINT_IDS, type JointId } from './model';
import { Scene3 } from './three';

const PHOTO: Partial<Record<JointId, string>> = { kugel: 'ballHead', scharnier: 'hinge', sattel: 'saddle' };
/** Ausschnitt je Gelenk: Mitte (oben/unten) und Ausdehnung in Modelleinheiten */
const VIEW: Record<JointId, { body: [number, number, number]; tech: [number, number, number] }> = {
  kugel: { body: [-1, 8, 9.2], tech: [-0.6, 7, 8.8] },
  scharnier: { body: [-0.2, 10, 10.4], tech: [0, 7.5, 7] },
  sattel: { body: [0.75, 6, 9.6], tech: [-1.4, 9.6, 7] },
  dreh: { body: [0.35, 6.2, 9.8], tech: [-0.8, 6, 6] },
};

function stage(v: PanelView, r: Rect, pose: JointPose, which: 'body' | 'tech'): void {
  const accent = which === 'body' ? v.th.series[1]! : v.th.series[0]!;
  card(v, r, accent);
  clipTo(v, r, () => {
    const title = v.tr(which === 'body' ? 'gBody' : 'gTech');
    const top = cardTitle(v, r, title, accent);
    const capt = v.hide ? '?' : v.tr(`g${which === 'body' ? 'b' : 't'}_${pose.joint}`);
    label(v, capt, r.x + r.w / 2, r.y + r.h - 13, { size: fit(v, capt, 13, r.w - 16, 650), weight: 650, align: 'center' });
    const area: Rect = { x: r.x + 6, y: top, w: r.w - 12, h: r.y + r.h - 24 - top };
    const [mid, wu, hu] = VIEW[pose.joint][which];
    const s = Math.min(area.w / wu, area.h / hu);
    const cy = area.y + area.h / 2;
    const sc = new Scene3(v.g, area.x + area.w / 2, cy + mid * s, s, pose.joint === 'scharnier' && which === 'body' ? -0.2 : -0.45);
    (which === 'body' ? bodyModel : techModel)(v, sc, pose);
    sc.flush();
    const key = PHOTO[pose.joint];
    const photo = which === 'tech' && key ? v.image(key) : null;
    if (photo) {
      const size = Math.min(72, r.w * 0.24);
      const h = (size * photo.height) / photo.width;
      v.g.drawImage(photo, r.x + r.w - size - 8, r.y + 8, size, Math.min(size, h));
    }
  });
}

function picker(v: PanelView, r: Rect, joint: JointId, cols: number): void {
  const rows = Math.ceil(JOINT_IDS.length / cols);
  const gap = 6;
  const w = (r.w - (cols - 1) * gap) / cols;
  const h = (r.h - (rows - 1) * gap) / rows;
  JOINT_IDS.forEach((id, i) => {
    const q: Rect = { x: r.x + (i % cols) * (w + gap), y: r.y + Math.floor(i / cols) * (h + gap), w, h };
    const t = v.tr(`j_${id}`);
    chip(v, q, t, !v.hide && id === joint, v.th.series[0]!, 14);
    v.hit(`joint_${id}`, q, t);
  });
}

function info(v: PanelView, r: Rect, pose: JointPose, inner: number, narrow: boolean): void {
  card(v, r, v.th.series[2]!);
  const g = v.g;
  clipTo(v, r, () => {
    const id = pose.joint;
    let y = cardTitle(v, r, v.hide ? v.tr('gQuestion') : v.tr(`j_${id}`), v.th.series[2]!);
    const x = r.x + inner;
    const n = AXES[id];
    const w = r.w - 2 * inner;
    const leftW = narrow ? w : w * 0.52;
    // Richtungen
    const cur = axisOf(id, pose.dir);
    const head = v.tr('gDirs');
    label(v, head, x, y + 6, { size: 12.5, color: v.th.muted });
    y += 18;
    const ch = narrow ? 27 : 26;
    for (let i = 0; i < n; i++) {
      const q: Rect = { x, y: y + i * (ch + 5), w: leftW, h: ch };
      const t = v.tr(`d_${id}_${i + 1}`);
      chip(v, q, t, i === cur, v.th.series[2]!, 13);
      v.hit(`dir_${i + 1}`, q, t);
    }
    const bx = narrow ? x : x + leftW + 16;
    const bw = narrow ? w : w - leftW - 16;
    let by = narrow ? y + n * (ch + 5) + 6 : y - 18;
    // Zahl der Achsen als Punkte
    const axes = v.tr(n === 1 ? 'gAxis' : 'gAxes', { n: v.fmt.num(n, 0) });
    if (!v.hide) {
      for (let i = 0; i < 3; i++) {
        roundRect(g, bx + i * 18, by + 1, 13, 13, 6.5);
        g.fillStyle = i < n ? v.th.series[2]! : withAlpha(v.th.text, 0.12);
        g.fill();
      }
      label(v, axes, bx + 60, by + 8, { size: fit(v, axes, 13.5, bw - 60, 700), weight: 700 });
      by += 26;
    }
    const room = () => r.y + r.h - 8 - by;
    const size = narrow ? 12.5 : 13.5;
    if (room() > 15) by += paragraph(v, v.tr(v.hide ? 'gHidden' : `gx_${id}`), bx, by, bw, { size, maxH: room() }) + 6;
    if (!v.hide && room() > 30) paragraph(v, v.tr('gKnee'), bx, by, bw, { size: 12, color: v.th.muted, maxH: room() });
  });
}

export function drawJoints(v: PanelView, r: Rect, pose: JointPose): void {
  const { pad, gap, inner, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const pickH = narrow ? 70 : 38;
  picker(v, { x: pad, y: pad, w: full, h: pickH }, pose.joint, narrow ? 2 : 4);
  let y = pad + pickH + gap;
  const rest = H - pickH - gap;
  // die Karte darunter braucht Platz für drei Richtungen
  const sh = Math.round(Math.min(rest * (narrow ? 0.46 : 0.56), rest - gap - 156));
  const w = (full - gap) / 2;
  stage(v, { x: pad, y, w, h: sh }, pose, 'body');
  stage(v, { x: pad + w + gap, y, w, h: sh }, pose, 'tech');
  y += sh + gap;
  info(v, { x: pad, y, w: full, h: r.h - pad - y }, pose, inner, narrow);
}
