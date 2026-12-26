/** Ansicht „Reflexion und Sonnenbrille“: Spiegelung am See, Reflexionsgrade und Brillenvergleich. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawCover, drawLakeFallback, drawSunglasses } from './art';
import { axes, curve, dot } from './chart';
import { arrow, below, foot, grid, layout, path, segment, tag, text, title, type Message, type Tv, type View } from './common';
import { brewster, fresnel, glasses, refractionAngle, type Glasses } from './model';

const DEG = Math.PI / 180;

export const SURFACES = { wasser: 1.33, glas: 1.5, diamant: 2.42 } as const;
export type SurfaceId = keyof typeof SURFACES;

export interface MirrorState {
  alpha: number;
  surface: SurfaceId;
  glasses: Glasses;
  hidden: boolean;
}

export function mirrorMessage(tv: Tv, s: MirrorState): Message {
  const n = SURFACES[s.surface];
  const b = tv.fmt.num(brewster(n), 1);
  if (s.hidden) return { tone: 'info', text: tv.tr('mirHidden') };
  if (s.glasses === 'grau') return { tone: 'no', text: tv.tr('mirGrey') };
  if (Math.abs(s.alpha - brewster(n)) < 0.6) return { tone: 'ok', text: tv.tr('mirBrewster', { b }) };
  return { tone: 'info', text: tv.tr('mirInfo', { b }) };
}

export function mirrorSummary(tv: Tv, s: MirrorState): string {
  const n = SURFACES[s.surface];
  const f = fresnel(s.alpha, n);
  if (s.hidden) return tv.tr('mirSum', { rs: '?', rp: '?', b: '?' });
  return tv.tr('mirSum', { rs: tv.fmt.fixed(100 * f.rs, 1), rp: tv.fmt.fixed(100 * f.rp, 1), b: tv.fmt.num(brewster(n), 1) });
}

/** Strahl mit hellem Saum, damit er auf dem Foto gut zu sehen ist. */
function ray(v: View, x0: number, y0: number, x1: number, y1: number, color: string, w: number): void {
  segment(v, x0, y0, x1, y1, v.th.dark ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.75)', w + 3);
  segment(v, x0, y0, x1, y1, color, w);
}

/**
 * Schwingungszeichen auf einem Strahl: Punkt = s (aus der Zeichenebene heraus),
 * Strich = p (in der Ebene, quer zum Strahl). Größe nach dem jeweiligen Anteil.
 */
function marks(v: View, x0: number, y0: number, x1: number, y1: number, share: number, count = 4): void {
  const g = v.g;
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (len < 30) return;
  const ux = (x1 - x0) / len;
  const uy = (y1 - y0) / len;
  for (let j = 1; j <= count; j++) {
    const px = x0 + ux * len * (j / (count + 1));
    const py = y0 + uy * len * (j / (count + 1));
    const pl = 13 * (1 - share);
    if (pl > 0.5) ray(v, px - uy * pl, py + ux * pl, px + uy * pl, py - ux * pl, v.th.series[2]!, 2);
    if (share > 0.02) {
      g.beginPath();
      g.arc(px, py, 1.5 + 4 * share, 0, Math.PI * 2);
      g.fillStyle = v.th.series[1]!;
      g.fill();
      g.strokeStyle = v.th.bg;
      g.lineWidth = 1;
      g.stroke();
    }
  }
}

function scene(v: View, r: Rect, s: MirrorState): void {
  const g = v.g;
  const th = v.th;
  const n = SURFACES[s.surface];
  const f = fresnel(s.alpha, n);
  const a = s.alpha * DEG;
  const sy = r.y + r.h * 0.66;
  const cx = r.x + r.w / 2;
  const L0 = Math.min(r.w * 0.34, sy - r.y - 22);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  const lake = v.image('lake');
  if (lake && s.surface === 'wasser') {
    const s0 = Math.max(r.w / lake.naturalWidth, r.h / lake.naturalHeight);
    const ph = lake.naturalHeight * s0;
    const shore = sy - 18 - r.y;
    const fy = ph > r.h ? Math.max(0, Math.min(1, (0.56 * ph - shore) / (ph - r.h))) : 0.5;
    drawCover(g, lake, r.x, r.y, r.w, r.h, fy);
  } else if (s.surface === 'wasser') drawLakeFallback(g, th, r.x, r.y, r.w, r.h, sy);
  else {
    // Glas oder Diamant: durchscheinender Block unter der Grenzfläche
    g.fillStyle = withAlpha(th.series[0]!, s.surface === 'glas' ? 0.16 : 0.26);
    g.fillRect(r.x, sy, r.w, r.y + r.h - sy);
  }
  g.fillStyle = withAlpha(th.bg, th.dark ? 0.45 : 0.3);
  g.fillRect(r.x, r.y, r.w, r.h);
  g.restore();
  segment(v, r.x, sy, r.x + r.w, sy, withAlpha(th.text, 0.6), 1.5);
  segment(v, cx, sy - L0, cx, r.y + r.h - 4, th.text, 1, [4, 4]);
  const ix = cx - L0 * Math.sin(a);
  const iy = sy - L0 * Math.cos(a);
  const rx = cx + L0 * Math.sin(a);
  const gold = th.series[3]!;
  const R = (f.rs + f.rp) / 2;
  // gebrochener Strahl in den Stoff
  const beta = (refractionAngle(s.alpha, n) ?? 0) * DEG;
  const depth = Math.min(r.y + r.h - sy - 8, L0);
  const tx = cx + depth * Math.tan(beta);
  const ty = sy + depth;
  ray(v, cx, sy, tx, ty, withAlpha(gold, 0.85), 3);
  ray(v, ix, iy, cx, sy, gold, 4);
  ray(v, cx, sy, rx, iy, withAlpha(gold, 0.35 + 0.65 * Math.min(1, R * 4)), 2 + 5 * Math.min(1, R * 4));
  marks(v, ix, iy, cx, sy, 0.5, 3);
  marks(v, cx, sy, rx, iy, f.rs / (f.rs + f.rp || 1), 4);
  // gebrochenes Licht: etwas mehr p als s
  marks(v, cx, sy, tx, ty, (1 - f.rs) / (2 - f.rs - f.rp || 1), 2);
  if (s.glasses !== 'none') {
    const gw = Math.min(r.w * 0.26, 110);
    const gx = Math.min(rx + gw * 0.2, r.x + r.w - gw / 2 - 4);
    const gy = Math.max(iy - 2, r.y + gw * 0.24);
    drawSunglasses(g, th, v.image('glasses'), gx, gy, gw);
    // Durchlassrichtung der Polfiltergläser
    if (s.glasses === 'pol') arrow(v, gx + gw / 2 + 2 > r.x + r.w - 8 ? gx : gx + gw * 0.56, gy + gw * 0.3, gx + gw / 2 + 2 > r.x + r.w - 8 ? gx : gx + gw * 0.56, gy - gw * 0.24, th.series[2]!, 2.5);
  }
  tag(v, `α = ${v.fmt.num(s.alpha, 0)}°`, Math.max(r.x + 40, ix), Math.max(r.y + 14, iy - 14), th.text);
  // Zeichenerklärung
  const ly = r.y + r.h - 12;
  const key = (x: number, label: string, dotMark: boolean) => {
    const w = label.length;
    if (!w) return;
    if (dotMark) {
      g.beginPath();
      g.arc(x, ly - 4, 4, 0, Math.PI * 2);
      g.fillStyle = th.series[1]!;
      g.fill();
    } else segment(v, x, ly - 10, x, ly + 2, th.series[2]!, 2.5);
    text(v, label, x + 9, ly, { size: 12, weight: 700 });
  };
  g.save();
  roundRect(g, r.x + 6, ly - 15, 112, 21, 8);
  g.fillStyle = withAlpha(th.bg, 0.85);
  g.fill();
  g.restore();
  key(r.x + 16, v.tr('markS'), true);
  key(r.x + 70, v.tr('markP'), false);
}

export function drawMirror(v: View, r: Rect, s: MirrorState): void {
  title(v, v.tr('mirTitle'), r.w);
  const L = layout(v, r, 0, v.compact ? { a: 0.26, b: 0.21 } : { a: 0.31, b: 0.25 });
  scene(v, L.a, s);
  const n = SURFACES[s.surface];
  const cS = v.th.series[1]!;
  const cP = v.th.series[2]!;
  const a = axes(
    v,
    L.b,
    { min: 0, max: 90, label: v.tr('axisAlpha'), ticks: [0, 30, 60, 90] },
    { min: 0, max: 1, label: v.tr('axisR'), ticks: [0, 0.5, 1] },
    [
      { label: v.tr('legS'), color: cS },
      { label: v.tr('legP'), color: cP },
    ],
  );
  if (!s.hidden) {
    curve(v, a, (x) => fresnel(x, n).rs, 0, 89.9, cS);
    curve(v, a, (x) => fresnel(x, n).rp, 0, 89.9, cP);
    const b = brewster(n);
    path(v, [[a.X(b), a.plot.y], [a.X(b), a.plot.y + a.plot.h]], v.th.muted, 1.2, false, [4, 4]);
    text(v, v.tr('brewsterLine', { b: v.fmt.num(b, 1) }), a.X(b) - 5, a.plot.y + 12, { size: 12, color: v.th.muted, align: 'right' });
    const f = fresnel(s.alpha, n);
    path(v, [[a.X(s.alpha), a.plot.y], [a.X(s.alpha), a.plot.y + a.plot.h]], v.th.series[3]!, 1.5);
    dot(v, a.X(s.alpha), a.Y(f.rs), cS);
    dot(v, a.X(s.alpha), a.Y(f.rp), cP, 4);
  }
  const rows = (['none', 'grau', 'pol'] as const).map((kind) => {
    const g = glasses(kind, s.alpha, n);
    const hide = s.hidden && kind === 'pol';
    const pc = (x: number) => `${v.fmt.num(100 * x, 0)}\u00A0%`;
    return {
      active: s.glasses === kind,
      cells: [v.tr(`gl_${kind}`), hide ? '?' : pc(g.glare), pc(g.rest), hide ? '?' : v.fmt.fixed(g.glare / g.rest, 2)],
    };
  });
  const used = grid(v, L.t, [v.tr('colGlasses'), v.tr('colGlare'), v.tr('colRest'), v.tr('colRatio')], rows);
  foot(v, below(v, L, used), mirrorMessage(v, s), s.surface === 'wasser' ? ['lake', 'fish', 'wetroad'] : s.surface === 'glas' ? ['window', 'glassstack'] : ['glassstack', 'prisma']);
}
