/**
 * Ansicht „Zweitsubstitution“ (erhöhtes Niveau): Erstsubstituent an Ecke 0,
 * Angriff des Elektrophils (NO₂⁺) in ortho-, meta- oder para-Stellung,
 * Grenzformeln des σ-Komplexes mit Bewertung, induktive und mesomere
 * Effekte, Produktverteilung der Nitrierung, relative Geschwindigkeit und
 * Teilgeschwindigkeitsfaktoren.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawCircledCharge, drawReactionArrow } from '../../../sim-core/chem';
import { card, cardTitle, hbar, label, loc, paragraph, wrap, type View } from './common';
import {
  activating,
  directing,
  partialRateFactor,
  POS_VERTEX,
  POSITIONS,
  rateStructures,
  STATISTICAL,
  substituent,
  type Position,
  type SigmaStructure,
  type StructureRating,
  type SubId,
  type Substituent,
} from './model';
import { drawRing, ringPoint } from './ring';

export interface DirectingState {
  sub: SubId;
  pos: Position;
  numbers: boolean;
  selected: number | null;
}

const POS_NAME: Record<Position, { de: string; en: string }> = {
  o: { de: 'ortho', en: 'ortho' },
  m: { de: 'meta', en: 'meta' },
  p: { de: 'para', en: 'para' },
};

export function positionName(v: View, p: Position): string {
  return loc(v, POS_NAME[p]);
}

/** Zahl in Zehnerpotenz-Schreibweise mit hochgestellten Ziffern (z. B. 6 · 10⁻⁸). */
export function sci(v: View, x: number, digits: number): string {
  const e = Math.floor(Math.log10(x));
  const sup = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const exp = (e < 0 ? '⁻' : '') + [...String(Math.abs(e))].map((d) => sup[Number(d)]).join('');
  return `${v.fmt.num(x / 10 ** e, digits)} · 10${exp}`;
}

function ratingColor(v: View, r: StructureRating): string | null {
  if (r === 'extra' || r === 'good') return v.th.series[2]!;
  if (r === 'bad') return v.th.series[1]!;
  return null;
}

/**
 * σ-Komplex mit Substituent an Ecke 0 und sp³-Ecke a (H und E nach außen).
 * Bei `exo` steht eine Doppelbindung zum Substituenten, die Ladung sitzt dort.
 */
export function drawSigmaAt(v: View, cx: number, cy: number, R: number, a: number, s: Substituent, st: SigmaStructure, o: { size?: number; color?: string } = {}): void {
  const g = v.g;
  const color = o.color ?? v.th.text;
  const lw = Math.max(1.2, R * 0.05);
  const size = o.size ?? Math.max(11, R * 0.36);
  drawRing(v, cx, cy, R, { doubles: st.doubles, color, lineWidth: lw });
  const p0 = ringPoint(cx, cy, R, 0);
  // Substituent oben
  const sx = p0.x;
  const sy = p0.y - R * 0.55;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(p0.x, p0.y);
  g.lineTo(sx, sy + size * 0.5);
  if (st.exo) {
    g.moveTo(p0.x + lw * 2.4, p0.y - 2);
    g.lineTo(sx + lw * 2.4, sy + size * 0.55);
  }
  g.stroke();
  g.restore();
  const tw = label(v, st.exo ? (s.exoLabel ?? s.label) : s.label, sx, sy, { size, weight: 600, align: 'center', color: v.th.series[0] });
  if (st.exo) drawCircledCharge(g, sx + tw / 2 + size * 0.35, sy - size * 0.35, 1, size * 0.3, v.th, lw * 0.8);
  // sp³-Ecke: H und E
  const pa = ringPoint(cx, cy, R, a);
  const dx = (pa.x - cx) / R;
  const dy = (pa.y - cy) / R;
  const rot = (ang: number) => ({ x: dx * Math.cos(ang) - dy * Math.sin(ang), y: dx * Math.sin(ang) + dy * Math.cos(ang) });
  // Bei kleinem Ring Abstand und Winkel vergrößern, damit „H“ und „E“ sich nicht berühren
  const len = Math.max(R * 0.5, size * 1.15);
  const parts: [number, string, string][] = [
    [-0.7, 'H', color],
    [0.7, 'E', v.th.series[1]!],
  ];
  for (const [ang, t, col] of parts) {
    const d = rot(ang);
    g.save();
    g.strokeStyle = color;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(pa.x, pa.y);
    g.lineTo(pa.x + d.x * len * 0.7, pa.y + d.y * len * 0.7);
    g.stroke();
    g.restore();
    label(v, t, pa.x + d.x * len, pa.y + d.y * len, { size: Math.max(11, size * 0.92), weight: 600, align: 'center', color: col });
  }
  if (st.plus >= 0) {
    const q = ringPoint(cx, cy, R * 0.66, st.plus);
    drawCircledCharge(g, q.x, q.y, 1, Math.max(4.5, R * 0.14), v.th, lw * 0.8);
  }
}

export function drawDirecting(v: View, r: Rect, s: DirectingState): void {
  const pad = 12;
  // Breit nach Seitenverhältnis (Handbuch): bei 700 px Fenster ≈ 610 × 370, gestapelt würde alles flachgedrückt
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  const left: Rect = wide ? { x: r.x + pad, y: r.y + pad, w: r.w * 0.58 - pad * 1.5, h: r.h - 2 * pad } : { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: Math.min(r.h * (r.w < 480 ? 0.5 : 0.56), 470) };
  const right: Rect = wide ? { x: left.x + left.w + pad, y: r.y + pad, w: r.w - left.w - 3 * pad, h: r.h - 2 * pad } : { x: r.x + pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad };
  const sub = substituent(s.sub);
  drawStructures(v, left, sub, s);
  drawEffects(v, right, sub, s);
}

function drawStructures(v: View, c: Rect, sub: Substituent, s: DirectingState): void {
  const g = v.g;
  const accent = v.th.series[0]!;
  card(v, c, accent);
  const name = loc(v, sub.compound);
  const y = cardTitle(v, c, v.tr('dTitle', { c: name.charAt(0).toUpperCase() + name.slice(1), p: positionName(v, s.pos) }), accent);
  // großer Ring: Angriffsorte zum Antippen
  const topH = Math.min(c.h * 0.42, 210);
  const R = Math.max(26, Math.min(topH * 0.27, c.w * 0.09, 56));
  const cx = c.x + c.w * 0.3;
  const cy = y + topH * 0.56;
  drawRing(v, cx, cy, R, { circle: true, subs: [sub.label, null, null, null, null, null], subSize: Math.max(12, R * 0.34) });
  const pref = directing(sub);
  for (let k = 1; k < 6; k++) {
    const p = ringPoint(cx, cy, R * 1.42, k);
    const pos = (k === 1 || k === 5 ? 'o' : k === 2 || k === 4 ? 'm' : 'p') as Position;
    const active = POS_VERTEX[s.pos] === k || (s.pos !== 'p' && 6 - POS_VERTEX[s.pos] === k);
    const favoured = pref === 'op' ? pos !== 'm' : pos === 'm';
    g.save();
    g.fillStyle = active ? accent : withAlpha(favoured ? v.th.series[2]! : v.th.text, favoured ? 0.22 : 0.08);
    g.beginPath();
    g.arc(p.x, p.y, Math.max(11, R * 0.24), 0, Math.PI * 2);
    g.fill();
    g.restore();
    label(v, pos, p.x, p.y, { size: Math.max(11, R * 0.24), weight: 700, align: 'center', color: active ? '#ffffff' : v.th.text });
    v.hit(`pos-${pos}`, { x: p.x - 18, y: p.y - 18, w: 36, h: 36 }, v.tr('dAttackHit', { p: positionName(v, pos) }));
  }
  // Elektrophil
  const narrow = c.w < 480;
  const ex = narrow ? cx + R * 1.9 : c.x + c.w * 0.62;
  const ew = c.x + c.w - ex - 12;
  let ty = narrow ? cy - R * 1.1 : cy + R * 0.2;
  if (!narrow) {
    label(v, v.tr('dElectrophile'), ex, cy - R * 0.6, { size: 12, color: v.th.muted });
    label(v, 'E = NO_{2}⁺', ex, cy - R * 0.6 + 20, { size: 14, weight: 650, color: v.th.series[1] });
  } else {
    label(v, 'E = NO_{2}⁺', ex, ty + 7, { size: 13, weight: 650, color: v.th.series[1] });
    ty += 20;
  }
  ty += paragraph(v, v.tr(pref === 'op' ? 'dPrefOp' : 'dPrefM'), ex, ty, ew, { size: 13, weight: 650, color: v.th.series[2], maxLines: 2 }) + 2;
  paragraph(v, v.tr(activating(sub) ? 'dActivating' : 'dDeactivating'), ex, ty, ew, { size: 12, color: activating(sub) ? v.th.series[2] : v.th.series[1], maxLines: 3 });

  // Grenzformeln des σ-Komplexes
  const { structures, ratings } = rateStructures(sub, s.pos);
  const rowY = y + topH + 4;
  label(v, v.tr('dSigmaRow', { n: structures.length }), c.x + 16, rowY, { size: 12.5, weight: 650 });
  const area: Rect = { x: c.x + 8, y: rowY + 12, w: c.w - 16, h: c.y + c.h - rowY - 20 };
  const n = structures.length;
  const cols = area.w / n >= 90 ? n : Math.ceil(n / 2);
  const rows = Math.ceil(n / cols);
  const cellW = area.w / cols;
  const cellH = area.h / rows;
  const rr = Math.max(15, Math.min(cellW * 0.24, cellH * 0.21, 44));
  const a = POS_VERTEX[s.pos];
  structures.forEach((st, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = area.x + cellW * (col + 0.5);
    const yy = area.y + cellH * row + cellH * 0.5;
    const rc = ratingColor(v, ratings[i]!);
    const sel = s.selected === i;
    if (rc || sel) {
      g.save();
      roundRect(g, x - cellW * 0.46, area.y + cellH * row + 4, cellW * 0.92, cellH - 8, 8);
      g.fillStyle = withAlpha(rc ?? v.th.text, v.th.dark ? 0.16 : 0.08);
      g.fill();
      g.strokeStyle = sel ? v.th.text : (rc ?? v.th.text);
      g.lineWidth = sel ? 2 : 1.2;
      g.stroke();
      g.restore();
    }
    drawSigmaAt(v, x, yy + rr * 0.15, rr, a, sub, st);
    if (rc) label(v, v.tr(`dRate_${ratings[i]}`), x - cellW * 0.42, area.y + cellH * row + (cellH < 120 ? cellH - 13 : 15), { size: 10.5, align: 'left', color: rc, weight: 600 });
    if (i < n - 1 && col < cols - 1) drawReactionArrow(g, x + cellW * 0.38, yy, x + cellW * 0.62, yy, { kind: 'resonance', color: v.th.muted, lineWidth: 1.3, head: 6 });
    v.hit(`dgf-${i}`, { x: x - cellW * 0.46, y: area.y + cellH * row + 4, w: cellW * 0.92, h: cellH - 8 }, v.tr(`dRateHit_${ratings[i]}`, { k: i + 1 }));
  });
}

function drawEffects(v: View, c: Rect, sub: Substituent, s: DirectingState): void {
  const accent = v.th.series[4]!;
  card(v, c, accent);
  let y = cardTitle(v, c, v.tr('dEffects', { s: sub.label }), accent);
  const x0 = c.x + 16;
  const w = c.w - 32;
  const bottom = c.y + c.h - 10;
  const sign = (x: number) => (x > 0 ? '+' : x < 0 ? '−' : '0');
  label(v, v.tr('dIM', { i: sign(sub.I), m: sub.M === 0 ? '–' : sign(sub.M) }), x0, y + 7, { size: 13.5, weight: 650 });
  y += 22;
  // angetippte Grenzformel
  if (s.selected !== null) {
    const { ratings } = rateStructures(sub, s.pos);
    const rt = ratings[s.selected];
    if (rt) y += paragraph(v, v.tr(`dRateText_${rt}`, { s: sub.label }), x0, y, w, { size: 12.5, color: v.th.series[3], maxLines: 4 }) + 6;
  }
  y += paragraph(v, loc(v, sub.note), x0, y, w, { size: 12.5, maxLines: Math.max(3, Math.min(7, Math.floor((bottom - y - (c.w < 480 ? 112 : 150)) / 17))) }) + 10;
  // Produktverteilung
  const barW = w;
  if (y < bottom - 90) {
    label(v, v.tr('dDist'), x0, y + 7, { size: 12.5, weight: 650 });
    y += 20;
    if (sub.nitration) {
      POSITIONS.forEach((p) => {
        if (y > bottom - 18) return;
        const val = sub.nitration![p];
        hbar(v, x0, y, barW, 15, val / 100, p === s.pos ? v.th.series[0]! : withAlpha(v.th.series[0]!, 0.55), { name: positionName(v, p), value: `${v.fmt.num(val, 0)} %`, nameW: 54, ghost: STATISTICAL[p] / 100 });
        y += 20;
      });
      if (y < bottom - 14) y += paragraph(v, v.tr('dStat'), x0, y, w, { size: 11, color: v.th.muted, maxLines: 2 }) + 4;
    } else {
      y += paragraph(v, v.tr('dNoDist'), x0, y, w, { size: 12, color: v.th.muted, maxLines: 3 }) + 6;
    }
  }
  // relative Geschwindigkeit (log-Skala 10⁻⁸ … 10⁴)
  if (y < bottom - 46) {
    label(v, v.tr('dRate'), x0, y + 7, { size: 12.5, weight: 650 });
    y += 20;
    const lo = -8;
    const hi = 4;
    const g = v.g;
    const bx = x0;
    const bw = barW;
    g.save();
    g.fillStyle = withAlpha(v.th.text, 0.08);
    roundRect(g, bx, y, bw, 14, 4);
    g.fill();
    const x1 = bx + ((0 - lo) / (hi - lo)) * bw;
    g.strokeStyle = v.th.muted;
    g.setLineDash([3, 3]);
    g.beginPath();
    g.moveTo(x1, y - 3);
    g.lineTo(x1, y + 17);
    g.stroke();
    g.restore();
    const rate = sub.relRate;
    if (rate !== null) {
      const xr = bx + ((Math.log10(rate) - lo) / (hi - lo)) * bw;
      g.save();
      g.fillStyle = rate >= 1 ? v.th.series[2]! : v.th.series[1]!;
      roundRect(g, Math.min(x1, xr), y + 2, Math.max(3, Math.abs(xr - x1)), 10, 3);
      g.fill();
      g.restore();
    }
    y += 18;
    label(v, v.tr('dBenzene1'), x1, y + 6, { size: 10.5, align: 'center', color: v.th.muted });
    y += 16;
    const rtext = rate !== null ? (rate >= 1 ? v.fmt.num(rate, 0) : rate >= 0.01 ? v.fmt.num(rate, 3) : sci(v, rate, 0)) : v.tr(sub.rateClass === 'faster' ? 'dMuchFaster' : 'dSlower');
    label(v, v.tr('dRateValue', { r: rtext }), x0, y + 6, { size: 12, weight: 600 });
    y += 20;
  }
  // Teilgeschwindigkeitsfaktoren
  if (s.numbers && y < bottom - 18) {
    const f = POSITIONS.map((p) => partialRateFactor(sub, p));
    if (f.every((x) => x !== null)) {
      const fmt = (x: number) => (x <= 0 ? '≈ 0' : x >= 0.1 ? v.fmt.num(x, x >= 10 ? 1 : 2) : sci(v, x, 1));
      const ptxt = v.tr('dPartial', { o: fmt(f[0]!), m: fmt(f[1]!), p: fmt(f[2]!) }).replace(/= ≈/g, '≈');
      // nur zeigen, wenn der Text ganz in die Karte passt (kein „…“)
      const pl = wrap(v, ptxt, w, 11.5).length;
      if (y + pl * 15.9 <= bottom + 4) paragraph(v, ptxt, x0, y, w, { size: 11.5, color: v.th.muted });
    }
  }
}
