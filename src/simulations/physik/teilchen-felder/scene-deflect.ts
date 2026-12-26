/** Ansicht „Ablenkung im Querfeld“: Kanone, Platten, Schirm; Elektron, Proton und Alphateilchen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, curve, dot } from './chart';
import { arrow, chips, fieldColor, foot, layout, minusColor, num, particle, path, plate, plusColor, pointAt, q, sci, tag, text, title, values, type Message, type Tv, type View } from './common';
import { deflection, particleOf, screenDeflection, speedAfter, type ParticleId } from './model';

/** Platten: Länge 5 cm, Abstand 2 cm, Schirm 15 cm hinter dem Ende. */
export const PLATE_L = 0.05;
export const PLATE_D = 0.02;
export const SCREEN_D = 0.15;

export interface DeflectState {
  Ub: number;
  Uy: number;
  part: ParticleId;
  t: number;
  hidden: boolean;
}

/** Bahn des Teilchens in Metern (x ab Plattenbeginn, y positiv nach oben) und ob es eine Platte trifft. */
export function beamPath(s: Pick<DeflectState, 'Ub' | 'Uy' | 'part'>): { pts: [number, number][]; hit: boolean; atEnd: number; atScreen: number } {
  const p = particleOf(s.part);
  const sc = screenDeflection(s.Uy, PLATE_D, PLATE_L, SCREEN_D, s.Ub, p.q);
  const k = sc.atEnd / (PLATE_L * PLATE_L);
  const pts: [number, number][] = [];
  for (let i = 0; i <= 40; i++) {
    const x = (PLATE_L * i) / 40;
    const y = k * x * x;
    if (Math.abs(y) > PLATE_D / 2) {
      // Schnittpunkt mit der Platte
      const xHit = Math.sqrt(PLATE_D / 2 / Math.abs(k));
      pts.push([xHit, (Math.sign(y) * PLATE_D) / 2]);
      return { pts, hit: true, atEnd: sc.atEnd, atScreen: sc.atScreen };
    }
    pts.push([x, y]);
  }
  pts.push([PLATE_L + SCREEN_D, sc.atScreen]);
  return { pts, hit: false, atEnd: sc.atEnd, atScreen: sc.atScreen };
}

export function deflectMessage(tv: Tv, s: DeflectState): Message {
  const b = beamPath(s);
  if (b.hit) return { tone: 'no', text: tv.tr('qhit') };
  if (s.Uy === 0) return { tone: 'info', text: tv.tr('qzero') };
  return { tone: 'info', text: tv.tr(s.part === 'e' ? 'qinfoE' : 'qinfoPos') };
}

export function deflectSummary(tv: Tv, s: DeflectState): string {
  const b = beamPath(s);
  if (b.hit) return tv.tr('qhit');
  return tv.tr('qSum', { y: s.hidden ? '?' : num(tv, b.atEnd * 1000, 3), Y: s.hidden ? '?' : num(tv, b.atScreen * 1000, 3) });
}

function scene(v: View, r: Rect, s: DeflectState): void {
  const p = particleOf(s.part);
  const cy = r.y + r.h * 0.5;
  const col = p.q < 0 ? minusColor(v) : plusColor(v);
  const gunW = v.compact ? 56 : 110;
  const xp0 = r.x + gunW + 8;
  const xs = r.x + r.w - 12;
  const sx = (xs - xp0) / (PLATE_L + SCREEN_D);
  // Quer stark überhöht, damit die Ablenkung sichtbar ist: ±5 cm füllen die Höhe
  const sy = (r.h / 2 - 16) / 0.035;
  const half = (PLATE_D / 2) * sy;
  const xp1 = xp0 + PLATE_L * sx;
  const g = v.g;
  // Kanone: Teilchenquelle und Lochblende
  const cathode = p.q < 0 ? minusColor(v) : plusColor(v);
  const anode = p.q < 0 ? plusColor(v) : minusColor(v);
  plate(v, { x: r.x + 4, y: cy - 18, w: 8, h: 36 }, cathode);
  const xa = r.x + gunW - 6;
  plate(v, { x: xa, y: cy - 30, w: 6, h: 25 }, anode);
  plate(v, { x: xa, y: cy + 5, w: 6, h: 25 }, anode);
  text(v, p.q < 0 ? '−' : '+', r.x + 8, cy - 24, { size: 15, weight: 800, color: cathode, align: 'center' });
  text(v, p.q < 0 ? '+' : '−', xa + 3, cy - 34, { size: 15, weight: 800, color: anode, align: 'center' });
  tag(v, `U_B = ${num(v, s.Ub, 4)} V`, r.x + 2, r.y + r.h - 12, v.th.text, 'left');
  // Feld zwischen den Platten
  const upperPlus = s.Uy >= 0;
  if (s.Uy !== 0) {
    g.save();
    g.fillStyle = withAlpha(fieldColor(v), Math.min(0.14, Math.abs(s.Uy) / 2500));
    g.fillRect(xp0, cy - half, xp1 - xp0, 2 * half);
    g.restore();
    const n = v.compact ? 3 : 5;
    for (let k = 0; k < n; k++) {
      const x = xp0 + ((k + 0.5) / n) * (xp1 - xp0);
      const d = upperPlus ? 1 : -1;
      arrow(v, x, cy - d * (half - 4), x, cy + d * (half - 4), withAlpha(fieldColor(v), 0.6), 1.2);
    }
  }
  const upper = s.Uy === 0 ? v.th.muted : upperPlus ? plusColor(v) : minusColor(v);
  const lower = s.Uy === 0 ? v.th.muted : upperPlus ? minusColor(v) : plusColor(v);
  plate(v, { x: xp0, y: cy - half - 8, w: xp1 - xp0, h: 8 }, upper);
  plate(v, { x: xp0, y: cy + half, w: xp1 - xp0, h: 8 }, lower);
  if (s.Uy !== 0) {
    text(v, upperPlus ? '+' : '−', xp0 - 6, cy - half - 1, { size: 16, weight: 800, color: upper, align: 'right' });
    text(v, upperPlus ? '−' : '+', xp0 - 6, cy + half + 11, { size: 16, weight: 800, color: lower, align: 'right' });
  }
  tag(v, `U_y = ${num(v, s.Uy, 3)} V`, (xp0 + xp1) / 2, cy + half + 26, v.th.text);
  // Schirm mit Skala
  plate(v, { x: xs, y: r.y + 4, w: 6, h: r.h - 8 }, v.th.series[2]!);
  text(v, v.tr('screen'), xs - 4, r.y + 14, { size: 12, color: v.th.muted, align: 'right' });
  // Bahn: Parabel zwischen den Platten, danach Gerade
  const b = beamPath(s);
  const X = (x: number) => xp0 + x * sx;
  const Y = (y: number) => Math.max(r.y + 6, Math.min(r.y + r.h - 6, cy - y * sy));
  const pts: [number, number][] = [[r.x + 12, cy], ...b.pts.map(([x, y]) => [X(x), Y(y)] as [number, number])];
  path(v, pts, col, 2.2, true);
  for (let k = 0; k < 6; k++) {
    const total = pts.slice(1).reduce((a, q2, i) => a + Math.hypot(q2[0] - pts[i]![0], q2[1] - pts[i]![1]), 0);
    const [x, y] = pointAt(pts, ((k / 6 + s.t * 0.2) % 1) * total);
    particle(v, x, y, 6, col, p.q < 0 ? '-' : '+');
  }
  const last = pts[pts.length - 1]!;
  if (!b.hit) {
    g.save();
    g.beginPath();
    g.arc(last[0], last[1], 9, 0, Math.PI * 2);
    g.fillStyle = withAlpha(v.th.series[2]!, 0.4);
    g.fill();
    g.restore();
  } else text(v, '✱', last[0], last[1] + 4, { size: 16, weight: 800, color: col, align: 'center' });
  if (!v.compact) text(v, v.tr('notScale'), r.x + r.w - 14, r.y + r.h - 6, { size: 12, color: v.th.muted, align: 'right' });
}

export function drawDeflect(v: View, r: Rect, s: DeflectState): void {
  title(v, v.tr('qTitleScene'), r.w);
  const L = layout(v, r, 36, { a: 0.29, b: 0.27 });
  chips(v, 8, 30, r.w - 16, (['e', 'p', 'a'] as const).map((id) => ({ id: `teil-${id}`, label: v.tr(`part_${id}`), active: s.part === id })));
  scene(v, L.a, s);
  const lim = (Uy: number) => screenDeflection(Uy, PLATE_D, PLATE_L, SCREEN_D, s.Ub, -1).atScreen * 1000;
  const max = Math.max(20, Math.ceil(Math.abs(lim(300)) / 20) * 20);
  const a = axes(v, L.b, { min: -300, max: 300, label: v.tr('axisUy'), ticks: [-300, -150, 0, 150, 300] }, { min: -max, max, label: v.tr('axisScreen') }, [
    { label: v.tr('lineE'), color: minusColor(v) },
    { label: v.tr('linePos'), color: plusColor(v), dash: true },
  ]);
  if (!s.hidden) {
    curve(v, a, lim, -300, 300, minusColor(v), 2.8);
    curve(v, a, (u) => -lim(u), -300, 300, plusColor(v), 2.4, [6, 4]);
  }
  const b = beamPath(s);
  if (!s.hidden && !b.hit && Math.abs(b.atScreen * 1000) <= max) dot(v, a.X(s.Uy), a.Y(b.atScreen * 1000), particleOf(s.part).q < 0 ? minusColor(v) : plusColor(v));
  const p = particleOf(s.part);
  const v0 = speedAfter(s.Ub, Math.abs(p.q), p.m);
  const h = s.hidden;
  const d = deflection(Math.abs(s.Uy), PLATE_D, PLATE_L, v0, Math.abs(p.q), p.m);
  values(v, L.t, [
    { label: v.tr('speed'), value: h ? '?' : `${sci(v, v0)}\u00A0m/s` },
    { label: v.tr('tPlates'), value: q(v, (PLATE_L / v0) * 1e9, 'ns', h) },
    { label: v.tr('angle'), value: b.hit ? '–' : q(v, (d.angle * 180) / Math.PI, '°', h) },
    { label: v.tr('yEnd'), value: b.hit ? '–' : q(v, b.atEnd * 1000, 'mm', h), strong: true },
    { label: v.tr('yScreen'), value: b.hit ? '–' : q(v, b.atScreen * 1000, 'mm', h), strong: true },
  ]);
  foot(v, L.foot, deflectMessage(v, s), ['ablenkroehre', 'scope', 'roehrentv']);
}
