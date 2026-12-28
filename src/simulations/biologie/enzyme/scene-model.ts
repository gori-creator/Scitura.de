/**
 * Ansicht „Schlüssel und Schloss“: großes Enzym (Lactase) mit aktivem Zentrum. Das
 * Substrat lässt sich hineinziehen; Ablauf annähern, binden, umsetzen, lösen.
 */
import type { Rect } from '../../../sim-core';
import { card, cardTitle, label, paragraph } from '../../../sim-core/bio';
import { chip, fit, fluidCard, frame, legend, type EnzView, type LegendItem } from './common';
import { fits, POCKET, STEP_AT, stepOf, SUBSTRATES, type SubstrateId } from './model';
import { drawSource } from './lab';
import { drawEnzyme, drawSubstrate, drawUnit, drawWater, pocketAt, pocketColor, UNIT } from './shapes';

export interface ModelState {
  sub: SubstrateId;
  /** induzierte Passform zeigen */
  induced: boolean;
  /** Ablauf 0 … 100 */
  progress: number;
  /** Abweichung vom Weg beim Ziehen (px) */
  offset: { x: number; y: number };
  /** Umsetzungen dieses Enzyms */
  count: number;
  drag: (x: number, y: number, g: ModelGeometry) => void;
  drop: (g: ModelGeometry) => void;
}

export interface ModelGeometry {
  start: { x: number; y: number };
  dock: { x: number; y: number };
  site: { x: number; y: number };
  R: number;
}

const ease = (t: number): number => {
  const q = Math.min(1, Math.max(0, t));
  return q * q * (3 - 2 * q);
};
const part = (p: number, a: number, b: number): number => ease((p - a) / (b - a));

/** Lage des Substrats auf dem Weg */
export function substrateAt(p: number, fit: boolean, m: ModelGeometry): { x: number; y: number } {
  const a = part(p, 0, STEP_AT.dock);
  const x = m.start.x + (m.dock.x - m.start.x) * a;
  const y = m.start.y + (m.dock.y - m.start.y) * a;
  if (fit) {
    const b = part(p, STEP_AT.dock, 44);
    return { x: x + (m.site.x - m.dock.x) * b, y: y + (m.site.y - m.dock.y) * b };
  }
  // passt nicht: stößt an den Rand der Tasche und treibt wieder weg
  const b = part(p, STEP_AT.dock, 42) * m.R * 0.1 - part(p, 42, STEP_AT.done) * m.R * 0.1;
  const c = part(p, STEP_AT.done, 100);
  return { x: x + (m.dock.x - m.start.x) * c * 1.15, y: y + b + (m.start.y - m.dock.y) * c };
}

export function drawModel(v: EnzView, r: Rect, s: ModelState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const scene: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round((r.h - 2 * pad - gap) * 0.56) } : { x: pad, y: pad, w: Math.round(full * 0.6), h: r.h - 2 * pad };
  const side: Rect = f.narrow ? { x: pad, y: scene.y + scene.h + gap, w: full, h: r.h - 2 * pad - gap - scene.h } : { x: scene.x + scene.w + gap, y: pad, w: full - scene.w - gap, h: r.h - 2 * pad };
  const sub = SUBSTRATES[s.sub];
  const ok = fits(sub);
  const step = stepOf(s.progress, ok);

  const items: LegendItem[] = [
    { text: v.tr('lgEnzyme'), icon: (x, y) => drawEnzyme(v, x, y, 9, { rim: false }) },
    { text: v.tr('lgSite'), icon: (x, y) => siteIcon(v, x, y) },
    { text: v.tr(`sub_${s.sub}`), icon: (x, y) => drawSubstrate(v, sub, x, y, 4.6) },
  ];
  if (ok && !v.hide) items.push({ text: v.tr('lgWater'), icon: (x, y) => drawWater(v, x, y - 1, 5) });

  fluidCard(v, scene, () => {
    const lh = legend(v, items, scene.x + inner, 0, scene.w - 2 * inner, false);
    const area: Rect = { x: scene.x, y: scene.y, w: scene.w, h: scene.h - lh - 10 };
    const R = Math.min(area.w * 0.31, area.h * 0.335);
    const cx = area.x + area.w / 2;
    const cy = area.y + area.h - R * 1.09;
    const u = R * UNIT;
    const site = pocketAt(cx, cy, R);
    const geo: ModelGeometry = { R, site, start: { x: area.x + Math.max(u * 2.6, area.w * 0.17), y: area.y + Math.max(u * 1.7, area.h * 0.14) }, dock: { x: cx, y: cy - R * 1.12 } };
    // induzierte Passform: vorher weite Tasche, beim Binden schmiegt sie sich an
    const closed = ok ? part(s.progress, 38, 49) - part(s.progress, 72, 90) : 0;
    const open = s.induced ? 1 - closed : 0;
    const sway = v.still ? 0 : Math.sin(v.time * 0.8) * 0.012;
    drawEnzyme(v, cx, cy, R, { pocket: POCKET, open, rot: sway });
    const split = ok ? part(s.progress, STEP_AT.bound, STEP_AT.done) : 0;
    const out = ok ? part(s.progress, STEP_AT.done, 97) : 0;
    const at = substrateAt(s.progress, ok, geo);
    const x = at.x + s.offset.x;
    const y = at.y + s.offset.y;
    // Wassermolekül für die Spaltung
    if (ok) {
      const w = part(s.progress, 46, 58);
      const gone = part(s.progress, 57, 63);
      if (w > 0 && gone < 1) drawWater(v, site.x + (1 - w) * R * 0.75, site.y - u * 1.25 - (1 - w) * R * 0.5, u * 0.36, Math.min(1, w * 3) * (1 - gone));
    }
    if (out > 0) {
      // Produkte verlassen die Tasche nach links und rechts oben
      const lift = Math.min(1, out * 1.6);
      const rise = area.y + u * 1.9 - site.y;
      for (const [k, d] of [
        [0, -1],
        [1, 1],
      ] as const) {
        const px = site.x + d * (u * 1.32 + Math.max(0, out - 0.25) * area.w * 0.3);
        drawUnit(v, sub[k], px, site.y + rise * lift, u, { rot: d * out * 0.5 });
      }
    } else {
      const wob = !ok && !v.still && s.progress > 38 && s.progress < 60 ? Math.sin(v.time * 16) * 0.05 : 0;
      const tilt = ok ? 0 : part(s.progress, STEP_AT.done, 100) * 0.7;
      drawSubstrate(v, sub, x, y, u, { split, rot: wob + tilt - (1 - part(s.progress, 0, STEP_AT.dock)) * 0.35 });
    }
    if (out === 0 && s.progress < STEP_AT.dock + 1) {
      const b: Rect = { x: x - u * 2.5, y: y - u * 1.7, w: u * 5, h: u * 3.4 };
      v.grab('substrat', b, (px, py) => s.drag(px, py, geo), () => s.drop(geo));
    }
    legend(v, items, scene.x + inner, scene.y + scene.h - lh - 6, scene.w - 2 * inner);
  });

  // Schritte und Erklärung
  card(v, side, v.th.series[0]!);
  let y = cardTitle(v, side, v.tr('mTitle'), v.th.series[0]!, v.tr('mTitleShort'));
  const x0 = side.x + inner;
  const w = side.w - 2 * inner;
  const cols = f.narrow ? 4 : 2;
  const cw = (w - (cols - 1) * 6) / cols;
  const names = [v.tr('st0'), v.tr('st1'), v.tr('st2'), v.tr('st3')];
  names.forEach((n, i) => {
    const b: Rect = { x: x0 + (i % cols) * (cw + 6), y: y + Math.floor(i / cols) * 36, w: cw, h: 30 };
    chip(v, b, f.narrow ? n : `${i + 1} ${n}`, i === step, v.th.series[0]!);
    v.hit(`step${i}`, b, v.tr('stGo', { n }));
  });
  y += Math.ceil(4 / cols) * 36 + 6;
  // Zähler unten in der Karte
  const boxH = f.narrow ? 34 : 58;
  const box: Rect = { x: x0, y: side.y + side.h - inner - boxH, w, h: boxH };
  const text = v.hide ? v.tr('mHidden') : v.tr(ok ? `fit${step}${s.induced ? 'i' : ''}` : `no${step === 3 ? 3 : step ? 1 : 0}`);
  y += paragraph(v, text, x0, y, w, { size: 14, maxH: Math.max(40, box.y - y - (f.narrow ? 6 : 64)) }) + 8;
  if (!f.narrow) y += paragraph(v, v.tr('mScale'), x0, y, w, { size: 12.5, color: v.th.muted, maxH: box.y - y - 6 }) + 8;
  // Wo der Zucker vorkommt
  const pic = Math.min(f.narrow ? 54 : 96, box.y - y - 10);
  if (pic >= 34) {
    const py = box.y - pic - 6;
    drawSource(v, s.sub, x0 + 2, py, pic);
    const capH = f.narrow ? 18 : 36;
    paragraph(v, v.tr(`src_${s.sub}`), x0 + pic + 14, py + (pic - capH) / 2, w - pic - 16, { size: 12.5, color: v.th.muted, maxH: pic, lineHeight: 17 });
  }
  v.g.save();
  chip(v, box, '', false, v.th.series[2]!);
  v.g.restore();
  if (f.narrow) {
    label(v, v.tr('mCount'), box.x + 14, box.y + boxH / 2, { size: fit(v, v.tr('mCount'), 13, w - 70) });
    label(v, String(s.count), box.x + w - 14, box.y + boxH / 2, { size: 19, weight: 750, align: 'right', color: v.th.series[2] });
  } else {
    label(v, String(s.count), box.x + 16, box.y + boxH / 2, { size: 28, weight: 750, color: v.th.series[2] });
    paragraph(v, v.tr('mCount'), box.x + 58, box.y + 12, w - 70, { size: 13, maxH: boxH - 20 });
  }
}

/** kleines Zeichen der Tasche für die Legende */
export function siteIcon(v: EnzView, x: number, y: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = pocketColor(v);
  g.lineWidth = 2.6;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - 8, y - 4);
  g.lineTo(x - 8, y);
  g.lineTo(x - 6, y + 5);
  g.lineTo(x - 2, y + 5);
  g.lineTo(x, y);
  g.arc(x + 4, y, 4, Math.PI, 0, true);
  g.lineTo(x + 8, y - 4);
  g.stroke();
  g.restore();
}
