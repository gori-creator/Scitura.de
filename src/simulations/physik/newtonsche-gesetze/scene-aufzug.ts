/** Ansicht 5: Personenwaage im Aufzug. */
import { drawImageFit, drawPerson, drawPersonPhoto, offscreenCanvas, roundRect, scaledSprite, withAlpha, type Rect } from '../../../sim-core';
import { arrow, layout, q, tag, text, values, type Message, type Row, type View } from './common';
import { G, liftAcceleration, LIFT_PHASES, scaleReading } from './model';
import { liftDir, liftEnd, type Run, type Settings } from './run';
import { foot } from './tiles';

export function liftPhase(v: View, p: Settings, s: Run, a: number): string {
  if (p.fall && s.t >= LIFT_PHASES.start + LIFT_PHASES.accel && s.t < LIFT_PHASES.start + LIFT_PHASES.accel + LIFT_PHASES.cruise) return v.tr('phFall');
  if (Math.abs(a) > 1e-9) return v.tr(a > 0 ? 'phAccUp' : 'phAccDown');
  return Math.abs(s.v) > 1e-6 ? v.tr('phEven') : v.tr('phRest');
}

export function aufzugMessage(v: View, p: Settings, s: Run): Message {
  const a = liftAcceleration(s.t, liftDir(p), p.la, p.fall);
  const reading = scaleReading(p.pm, a);
  if (reading < 0.05) return { tone: 'ok', text: v.tr('mFree') };
  if (Math.abs(a) < 1e-9 && Math.abs(s.v) > 1e-6) return { tone: 'ok', text: v.tr('mEven') };
  return { tone: 'info', text: v.tr(reading > p.pm + 0.05 ? 'mHeavier' : reading < p.pm - 0.05 ? 'mLighter' : 'mRest') };
}

export function drawAufzug(v: View, r: Rect, p: Settings, s: Run): Rect {
  const L = layout(v, r, 0);
  const a = liftAcceleration(s.t, liftDir(p), p.la, p.fall);
  drawShaft(v, L.a, p, s, a);
  const rows: Row[] = [
    { label: v.tr('reading'), value: q(v, scaleReading(p.pm, a), 'kg', 1), strong: true },
    { label: 'F_N = m · (g + a)', value: q(v, p.pm * (G + a), 'N', 0), color: v.th.series[1] },
    { label: v.tr('weight'), value: `${v.fmt.num(p.pm * G, 0)}\u00A0N`, color: v.th.muted },
    { label: v.tr('rA'), value: q(v, a, 'm/s²') },
    { label: v.tr('rNowV'), value: q(v, s.v, 'm/s') },
    { label: v.tr('rPhase'), value: liftPhase(v, p, s, a) },
  ];
  values(v, L.t, rows);
  foot(v, L.foot, aufzugMessage(v, p, s), p.fall ? ['scales', 'station'] : ['scales']);
  return L.b;
}

/** Tiefster und höchster Punkt der Kabine während der ganzen Fahrt (m). */
function liftRange(p: Settings): [number, number] {
  let x = 0;
  let w = 0;
  let lo = 0;
  let hi = 0;
  for (let t = 0; t < liftEnd(p); t += 0.01) {
    w += liftAcceleration(t, liftDir(p), p.la, p.fall) * 0.01;
    x += w * 0.01;
    lo = Math.min(lo, x);
    hi = Math.max(hi, x);
  }
  return [lo, hi];
}

const SCALES_CROP: Rect = { x: 20, y: 58, w: 471, h: 139 };
let scalesCache: { key: string; canvas: HTMLCanvasElement } | null = null;

function scalesSprite(v: View, w: number): { canvas: HTMLCanvasElement; w: number; h: number } | null {
  const img = v.image('scales');
  if (!img) return null;
  const h = (w * SCALES_CROP.h) / SCALES_CROP.w;
  const key = `${Math.round(w * 2)}|${v.dpr}|${v.th.dark ? v.th.bg : ''}`;
  if (!scalesCache || scalesCache.key !== key) {
    const { canvas, g } = offscreenCanvas(w, h, v.dpr);
    g.drawImage(scaledSprite(img, w, h, v.dpr, { crop: SCALES_CROP }), 0, 0, w, h);
    if (v.th.dark) {
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = withAlpha(v.th.bg, 0.45);
      g.fillRect(0, 0, w, h);
    }
    scalesCache = { key, canvas };
  }
  return { canvas: scalesCache.canvas, w, h };
}

function drawShaft(v: View, r: Rect, p: Settings, s: Run, a: number): void {
  const g = v.g;
  const th = v.th;
  const reading = scaleReading(p.pm, a);
  const shaftW = Math.min(160, r.w * 0.4);
  const sx = r.x + 6;
  const top = r.y + 4;
  const bottom = r.y + r.h - 4;
  g.strokeStyle = withAlpha(th.muted, 0.6);
  g.lineWidth = 2;
  g.strokeRect(sx, top, shaftW, bottom - top);
  for (let k = 1; k < 4; k++) {
    const y = top + ((bottom - top) * k) / 4;
    g.beginPath();
    g.moveTo(sx, y);
    g.lineTo(sx + 10, y);
    g.moveTo(sx + shaftW - 10, y);
    g.lineTo(sx + shaftW, y);
    g.stroke();
  }
  const [lo, hi] = liftRange(p);
  const cabH = Math.min(150, (bottom - top) * 0.62);
  const free = bottom - top - cabH - 8;
  const frac = hi - lo > 1e-6 ? Math.max(0, Math.min(1, (s.x - lo) / (hi - lo))) : 0;
  const cabY = bottom - 4 - cabH - frac * free;
  g.strokeStyle = th.text;
  g.lineWidth = 2;
  if (!(p.fall && s.t >= LIFT_PHASES.start + LIFT_PHASES.accel)) {
    g.beginPath();
    g.moveTo(sx + shaftW / 2, top);
    g.lineTo(sx + shaftW / 2, cabY);
    g.stroke();
  }
  const cab: Rect = { x: sx + 8, y: cabY, w: shaftW - 16, h: cabH };
  const cabin = v.image('cabin');
  g.save();
  roundRect(g, cab.x, cab.y, cab.w, cab.h, 6);
  g.clip();
  if (cabin) {
    drawImageFit(g, cabin, cab, 'cover');
    if (th.dark) {
      g.fillStyle = withAlpha(th.bg, 0.45);
      g.fillRect(cab.x, cab.y, cab.w, cab.h);
    }
  } else {
    g.fillStyle = withAlpha(th.series[0]!, 0.15);
    g.fillRect(cab.x, cab.y, cab.w, cab.h);
  }
  g.restore();
  roundRect(g, cab.x, cab.y, cab.w, cab.h, 6);
  g.strokeStyle = th.series[0]!;
  g.lineWidth = 2;
  g.stroke();
  const px = sx + shaftW / 2;
  const floor = cabY + cabH - 6;
  const h = cabH * 0.66;
  const scales = scalesSprite(v, Math.min(60, cab.w * 0.55));
  let footY = floor - 6;
  if (scales) {
    g.drawImage(scales.canvas, px - scales.w / 2, floor - scales.h, scales.w, scales.h);
    footY = floor - scales.h * 0.55;
  } else {
    g.fillStyle = th.muted;
    g.fillRect(px - 22, floor - 6, 44, 6);
  }
  const person = v.image('person');
  if (person) drawPersonPhoto(g, person, { x: px, footY, h: h * 0.97, top: 25, bottom: 990, footX: 190, dpr: v.dpr, veil: th.dark ? withAlpha(th.bg, 0.3) : undefined });
  else drawPerson(g, th, px, footY, h, { shirt: th.series[0]! });
  // Kräfte an der Person, rechts neben dem Schacht
  const k = (r.h * 0.28) / (p.pm * G * (1 + 3 / G));
  const ax = sx + shaftW + 24;
  const mid = r.y + r.h * 0.5;
  const W = p.pm * G;
  const FN = p.pm * (G + a);
  arrow(v, ax, mid, 0, W * k, th.muted);
  tag(v, r, 'F_G', ax, mid + W * k + 14, th.muted);
  if (FN > 1) {
    arrow(v, ax + 30, mid, 0, -FN * k, th.series[1]!);
    tag(v, r, 'F_N', ax + 30, mid - FN * k - 14, th.series[1]!);
  }
  // Große Anzeige rechts
  const dw = Math.min(190, r.x + r.w - ax - 58);
  const dx = r.x + r.w - dw / 2 - 6;
  const dh = Math.min(80, r.h * 0.36);
  const dy = r.y + r.h * 0.24;
  roundRect(g, dx - dw / 2, dy, dw, dh, 10);
  g.fillStyle = withAlpha(th.text, 0.07);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.25);
  g.stroke();
  const col = Math.abs(reading - p.pm) < 0.05 ? th.text : reading > p.pm ? th.series[1]! : th.series[2]!;
  text(v, q(v, reading, 'kg', 1), dx, dy + dh * 0.5, { size: Math.round(Math.min(dh * 0.42, dw / 5.2)), weight: 800, color: col, align: 'center', base: 'middle' });
  text(v, reading < 0.05 ? v.tr('weightless') : liftPhase(v, p, s, a), dx, dy + dh + 18, { size: 12, weight: 600, color: th.muted, align: 'center' });
}
