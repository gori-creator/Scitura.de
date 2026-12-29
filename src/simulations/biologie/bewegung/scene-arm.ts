/** Ansicht „Gegenspieler“: Arm mit Bizeps und Trizeps, daneben Zustand der beiden Muskeln. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { drawAngle, drawArm, fitArm, muscleLine, pill, toPx, type ArmPlace } from './arm';
import { bodyColors } from './bones';
import { bicepsRatio, forePoint, MUSCLE_MODES, thicknessFactor, tricepsRatio, type Active, type MuscleMode } from './model';

export interface ArmScene {
  w: number;
  load: number;
  mus: MuscleMode;
  active: Active;
}

export interface ArmGeometry {
  place: ArmPlace;
  area: Rect;
}

/** Zeigt ein Schild mit Zeigelinie an einen Punkt des Arms */
export function tag(v: PanelView, place: ArmPlace, key: string, at: { x: number; y: number }, x: number, y: number, align: 'left' | 'right', size: number, strong = false, color?: string): void {
  const g = v.g;
  const q = toPx(place, at.x, at.y);
  const text = v.hide ? '?' : v.tr(key);
  g.save();
  g.font = `${strong ? 700 : 500} ${size}px ${v.th.font}`;
  const tw = g.measureText(text).width;
  const end = align === 'left' ? x + tw + 4 : x - tw - 4;
  g.strokeStyle = color ?? v.th.muted;
  g.lineWidth = strong ? 1.6 : 1;
  g.beginPath();
  g.moveTo(end, y);
  g.lineTo(q.x, q.y);
  g.stroke();
  g.fillStyle = color ?? v.th.muted;
  g.beginPath();
  g.arc(q.x, q.y, 2.4, 0, Math.PI * 2);
  g.fill();
  g.restore();
  label(v, text, x, y, { size, align, weight: strong ? 700 : 500, color: color ?? v.th.text, halo: true });
}

/** Beschriftungen rund um den Arm */
export function armTags(v: PanelView, place: ArmPlace, r: Rect, w: number, active: Active): void {
  const size = r.w < 400 ? 11.5 : 13;
  const c = bodyColors(v);
  const bi = muscleLine(w, 1);
  const tri = muscleLine(w, -1);
  const mid = (m: { a: readonly [number, number]; b: readonly [number, number] }, t: number, dx: number) => ({ x: m.a[0] + (m.b[0] - m.a[0]) * t + dx, y: m.a[1] + (m.b[1] - m.a[1]) * t });
  const L = r.x + 8;
  const R = r.x + r.w - 8;
  const Y = (cm: number) => toPx(place, 0, cm).y;
  const strong = (x: 'bizeps' | 'trizeps') => active === x && !v.hide;
  tag(v, place, 'a_scapula', { x: -8.5, y: -33.5 }, L, Math.max(r.y + 12, Y(-37.5)), 'left', size);
  tag(v, place, 'a_triceps', mid(tri, 0.45, -0.8), L, Y(-14), 'left', size, strong('trizeps'), strong('trizeps') ? c.muscleActive : undefined);
  tag(v, place, 'a_humerus', { x: -0.6, y: -6 }, L, Y(6), 'left', size);
  tag(v, place, 'a_biceps', mid(bi, 0.4, 0.8), R, Y(-31), 'right', size, strong('bizeps'), strong('bizeps') ? c.muscleActive : undefined);
  tag(v, place, 'a_tendon', { x: bi.o[0] + (bi.a[0] - bi.o[0]) * 0.55, y: bi.o[1] + (bi.a[1] - bi.o[1]) * 0.55 }, R, Math.max(r.y + 12, Y(-37.5)), 'right', size);
  tag(v, place, 'a_radius', forePoint(w, 17, 1.6), R, Y(15), 'right', size);
  tag(v, place, 'a_ulna', forePoint(w, 11, -2.4), R, Y(24), 'right', size);
}

export function armCard(v: PanelView, r: Rect, s: ArmScene): ArmGeometry {
  card(v, r);
  const area: Rect = { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 26 };
  const place = fitArm(area);
  clipTo(v, r, () => {
    drawAngle(v, place, s.w, true);
    drawArm(v, place, { w: s.w, load: s.load, active: s.active });
    armTags(v, place, r, s.w, s.active);
    const a = (Math.PI * s.w) / 360;
    // bei fast gestrecktem Arm neben den Arm, sonst in den Winkel
    const q = s.w < 30 ? toPx(place, -10, 3) : toPx(place, Math.sin(a) * 13.5, Math.cos(a) * 13.5);
    pill(v, `${v.fmt.num(s.w, 0)}°`, q.x, q.y, v.th.series[0]!, 14);
    label(v, v.tr('aDrag'), r.x + r.w / 2, r.y + r.h - 11, { size: fit(v, v.tr('aDrag'), 11.5, r.w - 16), align: 'center', color: v.th.muted });
  });
  if (s.load > 0) {
    const h = forePoint(s.w, 32, 1.6);
    const q = toPx(place, h.x, h.y);
    const y = Math.min(r.y + r.h - 34, q.y + (5.6 + s.load * 0.3) * place.s);
    pill(v, `${v.fmt.num(s.load, 0)} kg`, Math.min(r.x + r.w - 30, q.x), y, v.th.axis, 12.5);
  }
  return { place, area };
}

/** Zeile zu einem Muskel: Name, Zustand, Länge als Balken, Dicke */
function muscleRow(v: PanelView, r: Rect, which: 'bizeps' | 'trizeps', ratio: number, on: boolean, compact: boolean): void {
  const g = v.g;
  const c = bodyColors(v);
  const col = on ? c.muscleActive : mixColor(c.muscle, v.th.text, 0.12);
  const name = v.hide ? '?' : v.tr(which === 'bizeps' ? 'm_biceps' : 'm_triceps');
  label(v, name, r.x, r.y + 8, { size: fit(v, name, 13.5, r.w * 0.64, 700), weight: 700 });
  if (!v.hide) label(v, v.tr(on ? 'aTense' : 'aRelax'), r.x + r.w, r.y + 8, { size: 12.5, align: 'right', color: on ? c.muscleActive : v.th.muted, weight: on ? 700 : 500 });
  const y = r.y + 19;
  const h = compact ? 9 : 12;
  roundRect(g, r.x, y, r.w, h, h / 2);
  g.fillStyle = withAlpha(v.th.text, 0.08);
  g.fill();
  roundRect(g, r.x, y, Math.max(h, r.w * ratio), h, h / 2);
  g.fillStyle = col;
  g.fill();
  if (v.hide) return;
  const text = v.tr('aLen', { p: v.fmt.num(ratio * 100, 0), d: v.fmt.fixed(thicknessFactor(ratio), 2) });
  label(v, text, r.x, y + h + 11, { size: fit(v, text, 12.5, r.w), color: v.th.muted });
}

function info(v: PanelView, r: Rect, s: ArmScene, inner: number, narrow: boolean): void {
  card(v, r, v.th.series[1]!);
  clipTo(v, r, () => {
    let y = cardTitle(v, r, v.tr('aTitle'), v.th.series[1]!);
    const x = r.x + inner;
    const w = r.w - 2 * inner;
    const per = narrow ? 4 : 2;
    const ch = narrow ? 30 : 34;
    const gap = 6;
    const cw = (w - (per - 1) * gap) / per;
    MUSCLE_MODES.forEach((m, i) => {
      const q: Rect = { x: x + (i % per) * (cw + gap), y: y + Math.floor(i / per) * (ch + gap), w: cw, h: ch };
      const t = v.tr(narrow ? `mus_${m}S` : `mus_${m}`);
      chip(v, q, t, !v.hide && s.mus === m, v.th.series[1]!, 13);
      v.hit(`mus_${m}`, q, v.tr(`mus_${m}`));
    });
    y += Math.ceil(MUSCLE_MODES.length / per) * (ch + gap) + (narrow ? 2 : 8);
    const rowH = narrow ? 49 : 58;
    muscleRow(v, { x, y, w, h: rowH }, 'bizeps', bicepsRatio(s.w), s.active === 'bizeps', narrow);
    muscleRow(v, { x, y: y + rowH, w, h: rowH }, 'trizeps', tricepsRatio(s.w), s.active === 'trizeps', narrow);
    y += 2 * rowH + (narrow ? 2 : 10);
    const room = () => r.y + r.h - 8 - y;
    const text = v.tr(v.hide ? 'aHidden' : `ax_${s.mus}`);
    if (room() > 15) y += paragraph(v, text, x, y, w, { size: narrow ? 12.5 : 13.5, maxH: room() }) + 6;
    if (!narrow && room() > 40) paragraph(v, v.tr('aNote'), x, y, w, { size: 12, color: v.th.muted, maxH: room() });
  });
}

export function drawArmScene(v: PanelView, r: Rect, s: ArmScene): ArmGeometry {
  const f = frame(r);
  const { pad, gap, inner, narrow } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const left: Rect = narrow ? { x: pad, y: pad, w: full, h: Math.round(H * 0.6) } : { x: pad, y: pad, w: Math.round(full * 0.62), h: H };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + gap, w: full, h: H - left.h - gap } : { x: left.x + left.w + gap, y: pad, w: full - left.w - gap, h: H };
  const geo = armCard(v, left, s);
  info(v, right, s, inner, narrow);
  return geo;
}
