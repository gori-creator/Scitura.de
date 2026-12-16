/**
 * Ansicht „Anti-periplanar“: 2-Brombutan entlang der Bindung C2–C3 als
 * Newman-Projektion und als räumliches Modell. Die hintere Gruppe wird per
 * Regler gedreht; E2 ist nur möglich, wenn das gewählte β-H und Br
 * anti-periplanar (180°) stehen. Daraus folgt (E)- oder (Z)-But-2-en.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawElectronArrow } from '../../../sim-core/chem';
import { card, cardTitle, label, loc, miniPlot, paragraph, pill, type View } from './common';
import { ANTI_TOL, antiPossible, conformationKind, hBrDihedral, newmanGroups, productEZ, torsionEnergy, type BackH } from './model';
import { drawSkeleton, SKELETONS } from './skeleton';
import { add3, Builder, drawModel, scale3, v3, type Camera } from './space';

export interface AntiState {
  theta: number;
  h: BackH;
  numbers: boolean;
  /** Abspaltung gezeigt (0…1) */
  elim: number;
}

const rad = (d: number) => (d * Math.PI) / 180;
/** Bildschirmrichtung zu einem Winkel (0° oben, im Uhrzeigersinn). */
const dir2 = (deg: number) => ({ x: Math.sin(rad(deg)), y: -Math.cos(rad(deg)) });

export function drawAnti(v: View, r: Rect, s: AntiState): void {
  // Schmal nach Seitenverhältnis: Bei 700 px Fenster ist die Fläche breit (≈ 610 × 370), gestapelt würde alles flachgedrückt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const pad = 10;
  const ok = antiPossible(s.theta, s.h);
  const ez = productEZ(s.theta, s.h);
  const dih = hBrDihedral(s.theta, s.h);
  const hColor = s.h === 'a' ? v.th.series[0]! : v.th.series[4]!;

  const leftW = narrow ? r.w : r.w * 0.5;
  const topH = narrow ? 330 : r.h;
  const left: Rect = { x: r.x, y: r.y, w: leftW, h: topH };
  const right: Rect = narrow ? { x: r.x, y: r.y + topH + pad, w: r.w, h: r.h - topH - pad } : { x: r.x + leftW + 12, y: r.y, w: r.w - leftW - 12, h: r.h };

  card(v, left, ok ? v.th.series[2] : undefined);
  let y = cardTitle(v, left, v.tr('antiTitle'), v.th.series[0]);
  const pw = Math.min(150, (left.w - 36) / 2);
  pill(v, 'h-a', { x: left.x + 14, y, w: pw, h: 28 }, v.tr('pickHa'), { active: s.h === 'a', color: v.th.series[0], size: 12 });
  pill(v, 'h-b', { x: left.x + 14 + pw + 8, y, w: pw, h: 28 }, v.tr('pickHb'), { active: s.h === 'b', color: v.th.series[4], size: 12 });
  y += 34;
  label(v, v.tr('newmanKey'), left.x + 14, y + 6, { size: 11.5, color: v.th.muted });
  y += 14;
  // Newman-Projektion
  const textH = narrow ? 84 : 70;
  const avail = left.y + left.h - y - textH;
  const R = Math.max(24, Math.min((avail / 2 - 46) / 1.8, (left.w / 2 - 60) / 1.9, 70));
  const cx = left.x + left.w / 2;
  const cy = y + avail / 2;
  drawNewman(v, cx, cy, R, s, hColor);
  // Statuszeile
  const st = ok ? v.tr('antiOk', { d: v.fmt.num(dih, 0) }) : v.tr('antiNo', { d: v.fmt.num(dih, 0) });
  paragraph(v, st, left.x + 14, left.y + left.h - textH + 4, left.w - 28, { size: 12.5, weight: 600, color: ok ? v.th.series[2] : v.th.text, maxLines: 3 });

  // rechte Karte: räumliches Modell, Energie, Produkt
  card(v, right);
  let ry = cardTitle(v, right, v.tr('antiModel'), v.th.series[3]);
  const modelH = narrow ? 150 : Math.min(220, right.h * 0.4);
  drawSawhorse(v, { x: right.x + 10, y: ry, w: right.w - 20, h: modelH }, s.theta, s.h, ok ? s.elim : 0);
  ry += modelH + 4;
  const conf = conformationKind(s.theta);
  label(v, v.tr(conf === 'staggered' ? 'confStaggered' : conf === 'eclipsed' ? 'confEclipsed' : 'confBetween'), right.x + 14, ry + 6, { size: 12, color: v.th.muted });
  ry += 18;
  if (s.numbers) {
    const plotH = Math.min(130, Math.max(90, (right.y + right.h - ry) * 0.48));
    const pts: [number, number][] = Array.from({ length: 73 }, (_, i) => [i * 5, torsionEnergy(i * 5)]);
    miniPlot(v, { x: right.x + 6, y: ry, w: right.w - 12, h: plotH }, {
      xMax: 360,
      yMax: 18,
      xLabel: 'θ in °',
      yLabel: v.tr('torsion'),
      series: [{ points: pts, color: v.th.series[3]! }],
      xTicks: [0, 90, 180, 270, 360],
      yTicks: [0, 10],
      yFmt: (e) => v.fmt.num(e, 0),
      marker: s.theta,
    });
    // Fenster, in denen das gewählte H anti steht
    const plotLeft = right.x + 6 + 34;
    const plotRight = right.x + right.w - 6 - 10;
    const X = (t: number) => plotLeft + (t / 360) * (plotRight - plotLeft);
    const center = s.h === 'a' ? 180 : 300;
    v.g.save();
    v.g.fillStyle = withAlpha(hColor, 0.16);
    v.g.fillRect(X(center - ANTI_TOL), ry + 14, X(center + ANTI_TOL) - X(center - ANTI_TOL), plotH - 44);
    v.g.restore();
    ry += plotH + 4;
  }
  // Produkt
  if (ry + 40 < right.y + right.h) {
    if (ez) {
      const sk = SKELETONS[ez === 'E' ? 'b2e' : 'b2z']!;
      const u = Math.min(26, (right.y + right.h - ry - 20) / 2.2);
      if (u > 12) {
        drawSkeleton(v, sk, right.x + 54, ry + u * 1.1 + 4, u, { doubleColor: v.th.series[2], width: 2.2 });
        paragraph(v, v.tr(ez === 'E' ? 'prodE' : 'prodZ'), right.x + 106, ry + 2, right.w - 118, { size: 12.5, maxLines: 6 });
      } else label(v, v.tr(ez === 'E' ? 'prodEShort' : 'prodZShort'), right.x + 14, ry + 10, { size: 13, weight: 650, color: v.th.series[2] });
    } else {
      paragraph(v, v.tr('prodNone'), right.x + 14, ry + 2, right.w - 28, { size: 12.5, color: v.th.muted, maxLines: 4 });
    }
  }
}

/** Newman-Projektion: vordere Bindungen bis zur Mitte, hintere ab dem Kreis. */
function drawNewman(v: View, cx: number, cy: number, R: number, s: AntiState, hColor: string): void {
  const g = v.g;
  const groups = newmanGroups(s.theta);
  const len = R * 1.75;
  const text = (el: string) => (el === 'CH3' ? 'CH_{3}' : el);
  const colorOf = (id: string, el: string) => (id === 'Br' ? v.th.series[1]! : (id === 'Ha' && s.h === 'a') || (id === 'Hb' && s.h === 'b') ? hColor : el === 'CH3' ? v.th.series[3]! : v.th.text);
  // hintere Bindungen
  for (const b of groups.back) {
    const d = dir2(b.angle);
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.7);
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(cx + d.x * R, cy + d.y * R);
    g.lineTo(cx + d.x * len, cy + d.y * len);
    g.stroke();
    g.restore();
    const sel = (b.id === 'Ha' && s.h === 'a') || (b.id === 'Hb' && s.h === 'b');
    label(v, text(b.el) + (b.el === 'H' ? (b.id === 'Ha' ? '_{a}' : '_{b}') : ''), cx + d.x * (len + 14), cy + d.y * (len + 12), { size: sel ? 15 : 13, weight: sel ? 750 : 600, align: 'center', color: colorOf(b.id, b.el), halo: true });
  }
  // Kreis (hinteres C-Atom)
  g.save();
  g.fillStyle = v.th.bg;
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cy, Math.max(0, R), 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.restore();
  // vordere Bindungen
  for (const f of groups.front) {
    const d = dir2(f.angle);
    g.save();
    g.strokeStyle = v.th.text;
    g.lineWidth = 2.8;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + d.x * len * 0.92, cy + d.y * len * 0.92);
    g.stroke();
    g.restore();
    label(v, text(f.el), cx + d.x * (len * 0.92 + 14), cy + d.y * (len * 0.92 + 12), { size: 13.5, weight: 650, align: 'center', color: colorOf(f.id, f.el), halo: true });
  }
  g.save();
  g.fillStyle = v.th.text;
  g.beginPath();
  g.arc(cx, cy, 3.5, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // Winkelbogen zwischen Br und gewähltem H
  const hAngle = s.h === 'a' ? groups.back[0]!.angle : groups.back[2]!.angle;
  let a1 = 0;
  let a2 = hAngle;
  if (a2 > 180) {
    a1 = a2;
    a2 = 360;
  }
  g.save();
  g.strokeStyle = hColor;
  g.lineWidth = 1.6;
  g.setLineDash([4, 3]);
  g.beginPath();
  g.arc(cx, cy, Math.max(0, R * 0.55), rad(a1 - 90), rad(a2 - 90));
  g.stroke();
  g.restore();
  // Pfeil der Base auf das gewählte H, wenn anti
  if (antiPossible(s.theta, s.h)) {
    const d = dir2(hAngle);
    const hx = cx + d.x * (len + 14);
    const hy = cy + d.y * (len + 12);
    drawElectronArrow(g, { from: { x: hx - 34, y: hy + 26 }, to: { x: hx - 8, y: hy + 6 }, kind: 'pair', bend: 0.3, color: v.th.series[1]!, lineWidth: 2, head: 9 });
    label(v, 'OH⁻', hx - 44, hy + 34, { size: 12, weight: 650, color: v.th.series[1], align: 'center' });
  }
}

/** Räumliches Modell: C2 vorn, C3 hinten, etwas schräg von der Seite gesehen. */
function drawSawhorse(v: View, r: Rect, theta: number, h: BackH, elim: number): void {
  const b = new Builder();
  const front = b.atom('C', v3(0, 0, 0.5), { id: 'C2' });
  const back = b.atom('C', v3(0, 0, -0.5), { id: 'C3' });
  b.bond(front, back, elim > 0.5 ? 'double' : 'single');
  const groups = newmanGroups(theta);
  const dir = (deg: number, z: number) => {
    const d = dir2(deg);
    return add3(v3(d.x * 0.943, -d.y * 0.943, 0), v3(0, 0, z / 3));
  };
  const place = (c: number, el: string, deg: number, z: number, id: string, alpha = 1) => {
    if (el === 'CH3') b.group(c, 'Me', dir(deg, z), { id, alpha });
    else {
      const len = el === 'Br' ? 1.3 : 0.72;
      const fade = alpha < 1 ? 1 + (1 - alpha) * 1.6 : 1;
      const a = b.atom(el, add3(b.atoms[c]!.p, scale3(dir(deg, z), len * fade)), { id, alpha });
      if (alpha > 0.6) b.bond(c, a);
    }
  };
  const leave = 1 - Math.min(1, elim);
  for (const f of groups.front) place(front, f.el, f.angle, 1, f.id, f.id === 'Br' ? leave : 1);
  for (const k of groups.back) place(back, k.el, k.angle, -1, k.id, (k.id === 'Ha' && h === 'a') || (k.id === 'Hb' && h === 'b') ? leave : 1);
  const unit = Math.max(18, Math.min(r.w / 5, r.h / 4.2, 56));
  const cam: Camera = { cx: r.x + r.w / 2, cy: r.y + r.h / 2, unit, yaw: 38, pitch: 12 };
  const { byId } = drawModel(v, b.model(), cam);
  const hp = byId[h === 'a' ? 'Ha' : 'Hb'];
  if (hp && elim === 0) {
    v.g.save();
    v.g.strokeStyle = h === 'a' ? v.th.series[0]! : v.th.series[4]!;
    v.g.lineWidth = 2;
    v.g.beginPath();
    v.g.arc(hp.x, hp.y, hp.r + 4, 0, Math.PI * 2);
    v.g.stroke();
    v.g.restore();
  }
  if (elim === 0) label(v, loc(v, { de: 'vorn: C2 mit Br', en: 'front: C2 with Br' }), r.x + 4, r.y + r.h - 6, { size: 11, color: v.th.muted });
}
