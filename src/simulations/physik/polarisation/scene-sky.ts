/** Ansicht „Blauer Himmel und Polfilter“: Blickrichtung, zwei Fotos, Kurve und Tabelle. */
import { roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { drawCover } from './art';
import { axes, curve, dot } from './chart';
import { below, foot, grid, layout, path, segment, tag, text, title, type Message, type Tv, type View } from './common';
import { SKY_PMAX, skyPolarization, skyThroughFilter } from './model';
import { drawTile } from './tiles';

const DEG = Math.PI / 180;

export interface SkyState {
  /** Winkel zwischen Blickrichtung und Sonne */
  angle: number;
  filter: boolean;
  /** Winkel Durchlassrichtung gegen die Schwingung des Himmelslichts */
  turn: number;
  hidden: boolean;
}

export function skyMessage(tv: Tv, s: SkyState): Message {
  if (s.hidden) return { tone: 'info', text: tv.tr('skyHidden') };
  if (!s.filter) return { tone: 'info', text: tv.tr('skyNoFilter') };
  if (skyPolarization(s.angle) < 0.2) return { tone: 'no', text: tv.tr('skyNear') };
  return { tone: 'info', text: tv.tr('skyInfo') };
}

export function skySummary(tv: Tv, s: SkyState): string {
  const P = skyPolarization(s.angle);
  if (s.hidden) return tv.tr('skySum', { p: '?', s: '?' });
  return tv.tr('skySum', { p: tv.fmt.num(100 * P, 0), s: tv.fmt.num(100 * (s.filter ? skyThroughFilter(P, s.turn) : 1), 0) });
}

/** Himmelskuppel mit Sonne am Horizont, Beobachter und Blickrichtung (Schnitt durch die Streuebene). */
function sketch(v: View, r: Rect, s: SkyState): void {
  const g = v.g;
  const th = v.th;
  const R = Math.max(30, Math.min(r.w * 0.42, r.h - 50));
  const ox = r.x + r.w / 2;
  const oy = Math.min(r.y + (r.h + R) / 2 + 4, r.y + r.h - 34);
  segment(v, r.x + 4, oy, r.x + r.w - 4, oy, th.muted, 1.5);
  g.beginPath();
  g.arc(ox, oy, R, Math.PI, 2 * Math.PI);
  g.strokeStyle = withAlpha(th.series[0]!, 0.6);
  g.lineWidth = 1.5;
  g.stroke();
  const sx = ox - R;
  const sun = v.image('sun');
  if (sun) g.drawImage(sun, sx - 16, oy - 16, 32, 32);
  else {
    g.beginPath();
    g.arc(sx, oy, 13, 0, Math.PI * 2);
    g.fillStyle = th.series[3]!;
    g.fill();
  }
  text(v, v.tr('sun'), sx, oy + 30, { size: 12, color: th.muted, align: 'center' });
  const a = Math.PI - s.angle * DEG;
  const vx = ox + Math.cos(a) * R;
  const vy = oy - Math.sin(a) * R;
  path(v, [[sx, oy], [vx, vy]], withAlpha(th.series[3]!, 0.7), 1.5, false, [5, 4]);
  segment(v, ox, oy, vx, vy, th.text, 2);
  g.beginPath();
  g.arc(vx, vy, 8, 0, Math.PI * 2);
  g.fillStyle = th.bg;
  g.fill();
  g.strokeStyle = th.series[1]!;
  g.lineWidth = 2;
  g.stroke();
  // Schwingung des gestreuten Lichts: senkrecht zur Zeichenebene (Punkt im Kreis)
  g.beginPath();
  g.arc(vx, vy, 3.5, 0, Math.PI * 2);
  g.fillStyle = th.series[1]!;
  g.fill();
  g.beginPath();
  g.arc(ox, oy, 30, Math.PI, Math.PI + s.angle * DEG);
  g.strokeStyle = th.muted;
  g.lineWidth = 1;
  g.stroke();
  g.beginPath();
  g.arc(ox, oy, 6, 0, Math.PI * 2);
  g.fillStyle = th.text;
  g.fill();
  text(v, v.tr('observer'), ox, oy + 18, { size: 12, color: th.muted, align: 'center' });
  tag(v, `${v.fmt.num(s.angle, 0)}°`, ox - 52, oy - 22, th.text);
  text(v, s.hidden ? 'P = ?' : `P ≈ ${v.fmt.num(100 * skyPolarization(s.angle), 0)}\u00A0%`, r.x + 4, r.y + 14, { size: 14, weight: 800, color: th.series[0]! });
}

/** Landschaftsfoto; mit Filter wird zum dunkleren Himmel übergeblendet. `rel` = Helligkeit gegen die Wolke. */
function photo(v: View, r: Rect, rel: number, label: string): void {
  const g = v.g;
  const th = v.th;
  const no = v.image('skyNo');
  const pol = v.image('skyPol');
  if (!no || !pol) {
    drawTile(v, r, rel < 0.8 ? 'skyPol' : 'skyNo', label);
    return;
  }
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: r.h - 19 };
  g.save();
  softShadow(g, th.dark, 8, 2);
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = th.bg;
  g.fill();
  g.restore();
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.clip();
  drawCover(g, no, pic.x, pic.y, pic.w, pic.h);
  const k = Math.max(0, Math.min(1, (1 - rel) / SKY_PMAX));
  if (k > 0.005) {
    g.globalAlpha = k;
    drawCover(g, pol, pic.x, pic.y, pic.w, pic.h);
    g.globalAlpha = 1;
  }
  if (rel > 1.005) {
    g.fillStyle = `rgba(235,242,250,${Math.min(0.45, ((rel - 1) / SKY_PMAX) * 0.45)})`;
    g.fillRect(pic.x, pic.y, pic.w, pic.h);
  }
  g.restore();
  text(v, label, pic.x + pic.w / 2, pic.y + pic.h + 15, { size: 12, color: th.muted, align: 'center' });
}

export function drawSky(v: View, r: Rect, s: SkyState): void {
  title(v, v.tr('skyTitle'), r.w);
  const L = layout(v, r, 0, v.compact ? { a: 0.32, b: 0.18 } : { a: 0.43 });
  const a = L.a;
  const sk: Rect = v.compact ? { x: a.x, y: a.y, w: a.w, h: a.h * 0.54 } : { x: a.x, y: a.y, w: a.w * 0.4, h: a.h };
  sketch(v, sk, s);
  const ph: Rect = v.compact ? { x: a.x, y: a.y + sk.h + 4, w: a.w, h: a.h - sk.h - 4 } : { x: a.x + sk.w + 8, y: a.y + 8, w: a.w - sk.w - 8, h: a.h - 16 };
  const gap = 8;
  const pw = (ph.w - gap) / 2;
  const P = skyPolarization(s.angle);
  photo(v, { x: ph.x, y: ph.y, w: pw, h: ph.h }, 1, v.tr('noFilter'));
  const rel = s.filter && !s.hidden ? 2 * skyThroughFilter(P, s.turn) : 1;
  photo(v, { x: ph.x + pw + gap, y: ph.y, w: pw, h: ph.h }, rel, s.filter ? v.tr('withFilter', { a: v.fmt.num(s.turn, 0) }) : v.tr('noFilter'));
  const c = v.th.series[1]!;
  const ax = axes(
    v,
    L.b,
    { min: 0, max: 180, label: v.tr('axisSun'), ticks: [0, 45, 90, 135, 180] },
    { min: 0, max: 1, label: v.tr('axisP'), ticks: [0, 0.5, 1] },
  );
  if (!s.hidden) {
    curve(v, ax, (x) => skyPolarization(x), 0, 180, c);
    dot(v, ax.X(s.angle), ax.Y(P), c);
  }
  const pc = (x: number) => (s.hidden ? '?' : `${v.fmt.num(100 * x, 0)}\u00A0%`);
  const cloud = `${v.fmt.num(50, 0)}\u00A0%`;
  const used = grid(v, L.t, [v.tr('colSetting'), v.tr('colSky'), v.tr('colCloud')], [
    { active: !s.filter, cells: [v.tr('noFilter'), '100\u00A0%', '100\u00A0%'] },
    { cells: [v.tr('darkest'), pc(skyThroughFilter(P, 90)), cloud] },
    { cells: [v.tr('brightest'), pc(skyThroughFilter(P, 0)), cloud] },
    { active: s.filter, cells: [v.tr('yourSetting', { a: v.fmt.num(s.turn, 0) }), pc(skyThroughFilter(P, s.turn)), cloud] },
  ]);
  foot(v, below(v, L, used), skyMessage(v, s), ['camera', 'camfilter', 'bee']);
}
