/**
 * Ansicht „Orbitale“ (eA): geneigtes Ringmodell mit p-Orbitalen und ihren
 * Elektronen, auf Wunsch die überlappende π-Elektronenwolke; rechts die
 * Kriterien der Aromatizität und der Frost-Kreis mit Besetzung.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { atomColor } from '../../../sim-core/chem';
import { card, cardTitle, label, loc, paragraph, pill, type View } from './common';
import { aromaCase, aromaVerdict, delocalizationEnergy, fillLevels, frostLevels, hueckelN, unpaired, type AromaCase } from './model';

export interface OrbitalState {
  id: string;
  tilt: number;
  overlap: boolean;
  numbers: boolean;
  /** Drehung um die senkrechte Achse (rad), für eine ruhige Animation */
  spin: number;
}

interface P3 {
  x: number;
  y: number;
  z: number;
}

/** Ringatome in Ringkoordinaten (Bindungslänge 1). */
export function ringCoordinates(c: AromaCase): P3[] {
  if (c.id === 'naphthalin') {
    const w = Math.sqrt(3) / 2;
    const hex = (cx: number) => Array.from({ length: 6 }, (_, k) => ({ x: cx + Math.cos(((-90 + 60 * k) * Math.PI) / 180), y: Math.sin(((-90 + 60 * k) * Math.PI) / 180), z: 0 }));
    const l = hex(-w);
    const r = hex(w);
    // Umlauf außen herum; gemeinsame Atome: l[1] = r[5] und l[2] = r[4]
    return [l[0]!, l[1]!, r[0]!, r[1]!, r[2]!, r[3]!, l[2]!, l[3]!, l[4]!, l[5]!];
  }
  const n = c.ring;
  const R = 1 / (2 * Math.sin(Math.PI / n));
  return Array.from({ length: n }, (_, k) => {
    const a = ((-90 + (360 * k) / n) * Math.PI) / 180;
    // Cyclooctatetraen: Wannenform
    const z = c.planar ? 0 : (k % 4 < 2 ? 1 : -1) * 0.32;
    return { x: R * Math.cos(a), y: R * Math.sin(a), z };
  });
}

/** Bindungen zwischen Ringatomen (Indexpaare). */
export function ringBonds(c: AromaCase): [number, number][] {
  const n = c.ring;
  const out: [number, number][] = Array.from({ length: n }, (_, k) => [k, (k + 1) % n] as [number, number]);
  if (c.id === 'naphthalin') out.push([1, 6]);
  return out;
}

export function drawOrbital(v: View, r: Rect, s: OrbitalState): void {
  const c = aromaCase(s.id);
  const pad = 12;
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  const left: Rect = wide ? { x: r.x + pad, y: r.y + pad, w: r.w * 0.55 - pad * 1.5, h: r.h - 2 * pad } : { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: Math.min(r.h * 0.5, 430) };
  const right: Rect = wide ? { x: left.x + left.w + pad, y: r.y + pad, w: r.w - left.w - 3 * pad, h: r.h - 2 * pad } : { x: r.x + pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad };
  drawModel(v, left, c, s);
  drawCriteria(v, right, c, s);
}

function drawModel(v: View, card0: Rect, c: AromaCase, s: OrbitalState): void {
  const accent = v.th.series[0]!;
  card(v, card0, accent);
  let y = cardTitle(v, card0, v.tr('oTitle', { name: loc(v, c.name) }), accent);
  pill(v, 'overlap', { x: card0.x + 14, y, w: Math.min(220, card0.w - 28), h: 28 }, v.tr(s.overlap ? 'oOverlapOn' : 'oOverlapOff'), { active: s.overlap, size: 12 });
  y += 38;
  const pts = ringCoordinates(c);
  const ext = Math.max(...pts.map((p) => Math.hypot(p.x, p.y)));
  const box: Rect = { x: card0.x + 16, y, w: card0.w - 32, h: card0.y + card0.h - y - 66 };
  const tilt = (Math.max(0, Math.min(85, s.tilt)) * Math.PI) / 180;
  const lobeLen = 1.05;
  const scale = Math.min(box.w / (2 * ext + 1.2), box.h / (2 * ext * Math.cos(tilt) + 2 * lobeLen * Math.sin(tilt) + 0.8));
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const cs = Math.cos(s.spin);
  const sn = Math.sin(s.spin);
  const proj = (p: P3) => {
    const x = p.x * cs - p.y * sn;
    const yy = p.x * sn + p.y * cs;
    return { X: cx + x * scale, Y: cy + (yy * Math.cos(tilt) - p.z * Math.sin(tilt)) * scale, D: yy * Math.sin(tilt) + p.z * Math.cos(tilt) };
  };
  const g = v.g;
  const piOn = s.overlap && c.planar && c.conjugated;
  const items: { d: number; draw: () => void }[] = [];
  // p-Orbitale (zwei Keulen je Atom mit π-Beitrag oder leerem p-Orbital)
  pts.forEach((p, k) => {
    const hasP = c.contributions[k]! > 0 || (c.id === 'tropylium' && k === 0);
    if (!hasP) return;
    for (const sign of [1, -1]) {
      const tip: P3 = { x: p.x, y: p.y, z: p.z + sign * lobeLen };
      const a = proj(p);
      const b = proj(tip);
      items.push({
        d: (a.D + b.D) / 2,
        draw: () => lobe(v, a.X, a.Y, b.X, b.Y, scale * 0.3, sign > 0 ? v.th.series[0]! : v.th.series[3]!, piOn ? 0.12 : 0.42),
      });
    }
  });
  // Ringbindungen
  for (const [i, j] of ringBonds(c)) {
    const a = proj(pts[i]!);
    const b = proj(pts[j]!);
    items.push({
      d: (a.D + b.D) / 2,
      draw: () => {
        g.save();
        g.strokeStyle = v.th.text;
        g.lineWidth = 3;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(a.X, a.Y);
        g.lineTo(b.X, b.Y);
        g.stroke();
        g.restore();
      },
    });
  }
  // Atome
  pts.forEach((p, k) => {
    const a = proj(p);
    const el = c.atoms[k]!;
    items.push({
      d: a.D + 0.01,
      draw: () => {
        g.save();
        g.fillStyle = atomColor(v.colors, el);
        g.beginPath();
        g.arc(a.X, a.Y, Math.max(4, scale * 0.13), 0, Math.PI * 2);
        g.fill();
        g.restore();
        if (el !== 'C') label(v, el, a.X + scale * 0.2, a.Y - scale * 0.16, { size: 12, weight: 700, halo: true });
      },
    });
  });
  // π-Wolke als zwei Ringe oberhalb und unterhalb
  if (piOn) {
    for (const sign of [1, -1]) {
      const z = sign * 0.55;
      const ring = pts.map((p) => proj({ x: p.x, y: p.y, z }));
      items.push({ d: sign * 0.5 * Math.cos(tilt) + 0.05, draw: () => cloud(v, ring, sign > 0 ? v.th.series[0]! : v.th.series[3]!, scale) });
    }
  }
  items.sort((a, b) => a.d - b.d);
  for (const it of items) it.draw();
  // Elektronen in den p-Orbitalen (Punkte an den oberen Keulen)
  if (!piOn) {
    pts.forEach((p, k) => {
      const e = c.contributions[k]!;
      if (e === 0) return;
      const a = proj({ x: p.x, y: p.y, z: p.z + lobeLen * 0.62 });
      for (let i = 0; i < e; i++) {
        g.save();
        g.fillStyle = v.th.text;
        g.beginPath();
        g.arc(a.X + (e === 2 ? (i === 0 ? -3.5 : 3.5) : 0), a.Y, 2.6, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    });
  }
  y = box.y + box.h + 8;
  paragraph(v, v.tr(piOn ? 'oCloudText' : !c.planar ? 'oNotPlanar' : !c.conjugated ? 'oNotConj' : 'oLobeText', { n: c.piElectrons }), card0.x + 16, y, card0.w - 32, { size: 12.5, color: v.th.muted, maxLines: 3, whole: true });
}

/** Eine Orbitalkeule als Tropfen von (x1, y1) nach (x2, y2). */
function lobe(v: View, x1: number, y1: number, x2: number, y2: number, w: number, color: string, alpha: number): void {
  const g = v.g;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  g.save();
  g.beginPath();
  g.moveTo(x1, y1);
  g.bezierCurveTo(x1 + nx * w * 0.2 + dx * 0.3, y1 + ny * w * 0.2 + dy * 0.3, x2 + nx * w * 1.1, y2 + ny * w * 1.1, x2, y2);
  g.bezierCurveTo(x2 - nx * w * 1.1, y2 - ny * w * 1.1, x1 - nx * w * 0.2 + dx * 0.3, y1 - ny * w * 0.2 + dy * 0.3, x1, y1);
  g.closePath();
  g.fillStyle = withAlpha(color, alpha);
  g.fill();
  g.strokeStyle = withAlpha(color, Math.min(1, alpha + 0.35));
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
}

/** Delokalisierte π-Wolke: breites, weiches Band entlang des Rings. */
function cloud(v: View, ring: readonly { X: number; Y: number }[], color: string, scale: number): void {
  const g = v.g;
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  for (const [w, a] of [
    [scale * 0.62, 0.16],
    [scale * 0.4, 0.22],
    [scale * 0.18, 0.3],
  ] as const) {
    g.strokeStyle = withAlpha(color, a);
    g.lineWidth = w;
    g.beginPath();
    ring.forEach((p, i) => (i === 0 ? g.moveTo(p.X, p.Y) : g.lineTo(p.X, p.Y)));
    g.closePath();
    g.stroke();
  }
  g.restore();
}

function drawCriteria(v: View, card0: Rect, c: AromaCase, s: OrbitalState): void {
  const verdict = aromaVerdict(c);
  const col = verdict === 'aromatic' ? v.th.series[2]! : verdict === 'antiaromatic' ? v.th.series[1]! : v.th.muted;
  const accent = v.th.series[4]!;
  card(v, card0, accent);
  let y = cardTitle(v, card0, v.tr('oCrit'), accent);
  const n = hueckelN(c.piElectrons);
  const crit: [string, boolean][] = [
    [v.tr('cCyclic'), c.cyclic],
    [v.tr('cPlanar'), c.planar],
    [v.tr('cConj'), c.conjugated],
    [n !== null ? v.tr('cHueckelOk', { e: c.piElectrons, n }) : v.tr('cHueckelNo', { e: c.piElectrons }), n !== null],
  ];
  for (const [t, ok] of crit) {
    label(v, ok ? '✓' : '✗', card0.x + 22, y + 9, { size: 15, weight: 700, align: 'center', color: ok ? v.th.series[2] : v.th.series[1] });
    y += Math.max(24, paragraph(v, t, card0.x + 36, y + 2, card0.w - 52, { size: 12.5, maxLines: 2 }) + 6);
  }
  y += 4;
  label(v, v.tr(`verdict_${verdict}`), card0.x + 16, y + 9, { size: 16, weight: 700, color: col });
  y += 26;
  paragraph(v, loc(v, c.explain), card0.x + 16, y, card0.w - 32, { size: 12.5, color: v.th.muted, maxLines: 4, whole: true });
  y += 72;
  // Frost-Kreis
  const avail = card0.y + card0.h - y - 12;
  if (!c.monocycle || avail < 120) {
    if (!c.monocycle) paragraph(v, v.tr('oNoFrost'), card0.x + 16, y, card0.w - 32, { size: 12, color: v.th.muted, maxLines: 2, whole: true });
    return;
  }
  label(v, v.tr('oFrost'), card0.x + 16, y + 6, { size: 12.5, weight: 600 });
  y += 34;
  const R = Math.min((avail - 56) / 2.3, (card0.w - 170) / 2.5, 86);
  const fx = card0.x + 16 + R * 1.35;
  const fy = y + R * 1.1;
  drawFrost(v, fx, fy, R, c);
  if (s.numbers) {
    const lv = frostLevels(c.ring);
    const occ = fillLevels(lv, c.piElectrons);
    const tx = fx + R * 1.5;
    const tw = card0.x + card0.w - 16 - tx;
    if (tw > 90) {
      let ty = fy - R * 0.6;
      ty += paragraph(v, v.tr('oUnpaired', { u: unpaired(occ) }), tx, ty, tw, { size: 12, maxLines: 2 }) + 4;
      paragraph(v, v.tr('oDeloc', { e: v.fmt.num(delocalizationEnergy(c.ring, c.piElectrons), 2) }), tx, ty, tw, { size: 12, maxLines: 3, color: v.th.muted, whole: true });
    }
  }
}

/** Frost-Kreis: Vieleck mit einer Ecke unten; jede Ecke ist ein π-Orbital, Elektronen als Pfeile. */
function drawFrost(v: View, cx: number, cy: number, R: number, c: AromaCase): void {
  const g = v.g;
  const n = c.ring;
  const xs = Array.from({ length: n }, (_, k) => 2 * Math.cos((2 * Math.PI * k) / n));
  const order = xs.map((x, k) => ({ x, k })).sort((a, b) => b.x - a.x || a.k - b.k);
  const occSorted = fillLevels(
    order.map((o) => o.x),
    c.piElectrons,
  );
  const occ = new Array<number>(n).fill(0);
  order.forEach((o, i) => (occ[o.k] = occSorted[i]!));
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.stroke();
  const vert = (k: number) => {
    const a = Math.PI / 2 + (2 * Math.PI * k) / n;
    return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
  };
  g.beginPath();
  for (let k = 0; k <= n; k++) {
    const p = vert(k % n);
    if (k === 0) g.moveTo(p.x, p.y);
    else g.lineTo(p.x, p.y);
  }
  g.stroke();
  // Nichtbindende Linie (α)
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(cx - R * 1.25, cy);
  g.lineTo(cx + R * 1.25, cy);
  g.stroke();
  g.setLineDash([]);
  g.restore();
  label(v, 'α', cx + R * 1.28, cy, { size: 12, color: v.th.muted });
  label(v, v.tr('oBonding'), cx - R * 1.25, cy + R + 12, { size: 10.5, color: v.th.muted });
  label(v, v.tr('oAntibonding'), cx - R * 1.25, cy - R - 10, { size: 10.5, color: v.th.muted });
  for (let k = 0; k < n; k++) {
    const p = vert(k);
    const w = Math.max(14, R * 0.32);
    g.save();
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(p.x - w / 2, p.y);
    g.lineTo(p.x + w / 2, p.y);
    g.stroke();
    g.restore();
    const e = occ[k]!;
    if (e >= 1) label(v, '↑', p.x - (e === 2 ? 4 : 0), p.y - 7, { size: 13, align: 'center', weight: 700, color: v.th.series[0] });
    if (e === 2) label(v, '↓', p.x + 4, p.y - 7, { size: 13, align: 'center', weight: 700, color: v.th.series[0] });
  }
}
