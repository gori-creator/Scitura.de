/** Ansicht „Hebel“: Kraft des Bizeps gegen die Last in der Hand, Hebelarme eingezeichnet. */
import { drawArrowHead, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { drawArm, fitArm, pill, toPx } from './arm';
import { bodyColors } from './bones';
import { BICEPS_ARM, forePoint, foreUp, HAND, loadArm, loadForce, muscleForce } from './model';
import type { ArmGeometry } from './scene-arm';

export interface LeverScene {
  w: number;
  load: number;
}

/** größte Muskelkraft der Ansicht (5 kg bei 90°), Maßstab für Pfeile und Balken */
export const F_MAX = 400;

const HEBEL_BOX = { x0: -13, x1: 41, y0: -40, y1: 46 };

function arrow(v: PanelView, x: number, y: number, dx: number, dy: number, color: string): void {
  const g = v.g;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const a = Math.atan2(dy, dx);
  const head = Math.min(11, len);
  for (const [col, w] of [[v.th.bg, 7], [color, 4]] as const) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + dx - Math.cos(a) * head * 0.7, y + dy - Math.sin(a) * head * 0.7);
    g.stroke();
  }
  g.fillStyle = color;
  drawArrowHead(g, x + dx, y + dy, a, head);
}

/** Maßlinie mit Text */
function dimension(v: PanelView, x0: number, x1: number, y: number, text: string, color: string, textSide: 'mid' | 'right' = 'mid'): void {
  const g = v.g;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x0, y);
  g.lineTo(x1, y);
  g.moveTo(x0, y - 6);
  g.lineTo(x0, y + 6);
  g.moveTo(x1, y - 6);
  g.lineTo(x1, y + 6);
  g.stroke();
  g.restore();
  if (textSide === 'mid') label(v, text, (x0 + x1) / 2, y + 13, { size: 13, weight: 700, align: 'center', color, halo: true });
  else label(v, text, x1 + 8, y, { size: 13, weight: 700, color, halo: true });
}

function scene(v: PanelView, r: Rect, s: LeverScene): ArmGeometry {
  card(v, r);
  const area: Rect = { x: r.x + 6, y: r.y + 4, w: r.w - 12, h: r.h - 26 };
  const place = fitArm(area, HEBEL_BOX);
  const g = v.g;
  const c = bodyColors(v);
  const red = c.muscleActive;
  const blue = v.th.series[0]!;
  clipTo(v, r, () => {
    drawArm(v, place, { w: s.w, load: s.load, active: s.load > 0 && s.w > 5 ? 'bizeps' : null, skin: false, dimTriceps: true });
    const pivot = toPx(place, 0, 0);
    const ins = forePoint(s.w, BICEPS_ARM, 1.5);
    const hand = forePoint(s.w, HAND, 1.5);
    const q = toPx(place, ins.x, ins.y);
    const h = toPx(place, hand.x, hand.y);
    // Kraftpfeile, Länge im Verhältnis der Kräfte
    const k = Math.min(r.h * 0.38, 150) / F_MAX;
    const fm = muscleForce(s.load, s.w);
    const fl = loadForce(s.load);
    const up = foreUp(s.w);
    // verdeckt: feste Länge, damit man die Kraft nicht am Pfeil abmisst
    const lm = v.hide ? (fm > 0 ? 55 : 0) : fm * k;
    arrow(v, q.x, q.y, up.x * lm, up.y * lm, red);
    arrow(v, h.x, h.y, 0, fl * k, blue);
    // Drehpunkt
    g.fillStyle = v.th.text;
    g.beginPath();
    g.arc(pivot.x, pivot.y, 5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = v.th.bg;
    g.beginPath();
    g.arc(pivot.x, pivot.y, 2, 0, Math.PI * 2);
    g.fill();
    label(v, v.tr('hPivot'), pivot.x - 12, pivot.y + 2, { size: 12.5, weight: 700, align: 'right', halo: true });
    // Hebelarme: waagerechte Abstände vom Drehpunkt
    const insArm = toPx(place, BICEPS_ARM, 0).x;
    const handArm = toPx(place, loadArm(s.w), 0).x;
    // bei fast gestrecktem Arm liegt die Hand unten, dann stehen die Maße unter dem Drehpunkt
    const low = s.w < 30;
    const y0 = low ? pivot.y + 7 * place.s : Math.min(r.y + r.h - 70, Math.max(h.y, pivot.y) + Math.max(64, 13 * place.s));
    g.save();
    g.strokeStyle = withAlpha(v.th.muted, 0.6);
    g.setLineDash([3, 4]);
    g.lineWidth = 1;
    g.beginPath();
    for (const [x, y] of [[pivot.x, pivot.y + 6], [handArm, h.y]] as const) {
      g.moveTo(x, y);
      g.lineTo(x, y0 + 30);
    }
    g.stroke();
    g.restore();
    dimension(v, pivot.x, insArm, y0, v.tr('cm', { x: v.fmt.num(BICEPS_ARM, 0) }), red, 'right');
    const arm = loadArm(s.w);
    dimension(v, pivot.x, handArm, y0 + 26, v.tr('cm', { x: v.fmt.num(arm, arm % 1 > 0.05 && arm % 1 < 0.95 ? 1 : 0) }), blue, low ? 'right' : 'mid');
    // Werte an den Pfeilen
    const tipM = { x: q.x + up.x * lm, y: q.y + up.y * lm };
    const fmText = v.hide ? '?' : `${v.fmt.num(fm, 0)} N`;
    pill(v, fmText, Math.min(r.x + r.w - 34, Math.max(r.x + 34, tipM.x + 22)), Math.max(r.y + 14, tipM.y - 10), red, 13.5);
    pill(v, `${v.fmt.num(fl, 0)} N`, Math.min(r.x + r.w - 30, h.x + (s.w < 40 ? 7 * place.s + 16 : 0)), Math.min(low ? r.y + r.h - 34 : y0 - 18, h.y + Math.max(fl * k + 14, 6.6 * place.s)), blue, 13.5);
    label(v, v.tr('hNote'), r.x + r.w / 2, r.y + r.h - 11, { size: fit(v, v.tr('hNote'), 11.5, r.w - 16), align: 'center', color: v.th.muted });
  });
  return { place, area };
}

function bar(v: PanelView, x: number, y: number, w: number, name: string, value: number, color: string): void {
  const g = v.g;
  label(v, name, x, y + 7, { size: fit(v, name, 13, w * 0.68, 700), weight: 700 });
  label(v, v.hide ? '?' : `${v.fmt.num(value, 0)} N`, x + w, y + 7, { size: 13.5, weight: 700, align: 'right', color });
  roundRect(g, x, y + 17, w, 12, 6);
  g.fillStyle = withAlpha(v.th.text, 0.08);
  g.fill();
  if (!v.hide && value > 0) {
    roundRect(g, x, y + 17, Math.max(3, (w * value) / F_MAX), 12, Math.min(6, (w * value) / F_MAX / 2));
    g.fillStyle = color;
    g.fill();
  }
}

function info(v: PanelView, r: Rect, s: LeverScene, inner: number, narrow: boolean): void {
  card(v, r, v.th.series[0]!);
  const c = bodyColors(v);
  clipTo(v, r, () => {
    let y = cardTitle(v, r, v.tr('hTitle'), v.th.series[0]!);
    const x = r.x + inner;
    const w = r.w - 2 * inner;
    const fl = loadForce(s.load);
    const fm = muscleForce(s.load, s.w);
    const size = narrow ? 12.5 : 13.5;
    const room = () => r.y + r.h - 8 - y;
    bar(v, x, y, w, v.tr('hMuscle'), fm, c.muscleActive);
    y += 36;
    bar(v, x, y, w, v.tr('hLoad', { m: v.fmt.num(s.load, 0) }), fl, v.th.series[0]!);
    y += narrow ? 38 : 46;
    y += paragraph(v, v.tr('hLaw'), x, y, w, { size, weight: 700, maxH: room() }) + 3;
    if (!v.hide) {
      const arm = loadArm(s.w);
      const line = `F · ${v.fmt.num(BICEPS_ARM, 0)} cm = ${v.fmt.num(fl, 0)} N · ${v.fmt.num(arm, arm % 1 > 0.05 && arm % 1 < 0.95 ? 1 : 0)} cm`;
      label(v, line, x, y + 8, { size: fit(v, line, size, w) });
      y += 20;
      const res = `F ${Math.abs(fm - Math.round(fm)) < 0.01 ? '=' : '≈'} ${v.fmt.num(fm, 0)} N`;
      label(v, res, x, y + 8, { size: 15, weight: 750, color: c.muscleActive });
      y += 26;
    }
    if (room() > 30) y += paragraph(v, v.tr(v.hide ? 'hHidden' : s.load === 0 ? 'hNoLoad' : 'hWhy', { t: v.fmt.num(HAND / BICEPS_ARM, 0) }), x, y, w, { size, maxH: room() }) + 6;
    if (!narrow && room() > 34) paragraph(v, v.tr('hModel'), x, y, w, { size: 12, color: v.th.muted, maxH: room() });
  });
}

export function drawLever(v: PanelView, r: Rect, s: LeverScene): ArmGeometry {
  const { pad, gap, inner, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const left: Rect = narrow ? { x: pad, y: pad, w: full, h: Math.round(H * 0.6) } : { x: pad, y: pad, w: Math.round(full * 0.62), h: H };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + gap, w: full, h: H - left.h - gap } : { x: left.x + left.w + gap, y: pad, w: full - left.w - gap, h: H };
  const geo = scene(v, left, s);
  info(v, right, s, inner, narrow);
  return geo;
}
