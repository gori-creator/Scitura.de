/** Ansicht „3D-Kino“: Leinwand, gekippte Brille, was jedes Auge sieht, Kurve und Vergleich. */
import { offscreenCanvas, roundRect, scaledSprite, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { drawCinemaGlasses } from './art';
import { axes, curve, dot } from './chart';
import { below, foot, grid, layout, segment, text, title, type Message, type Tv, type View } from './common';
import { cinemaEye } from './model';

const DEG = Math.PI / 180;

export interface CinemaState {
  tilt: number;
  glasses: boolean;
  hidden: boolean;
}

export function cinemaMessage(tv: Tv, s: CinemaState): Message {
  if (s.hidden) return { tone: 'info', text: tv.tr('cinHidden') };
  if (!s.glasses) return { tone: 'no', text: tv.tr('cinNone') };
  if (s.tilt === 0) return { tone: 'ok', text: tv.tr('cinStraight') };
  return { tone: 'info', text: tv.tr('cinTilted') };
}

export function cinemaSummary(tv: Tv, s: CinemaState): string {
  const e = cinemaEye(s.tilt);
  if (s.hidden) return tv.tr('cinSum', { o: '?', g: '?' });
  return tv.tr('cinSum', { o: tv.fmt.num(100 * (s.glasses ? e.own : 1), 0), g: tv.fmt.num(100 * (s.glasses ? e.ghost : 1), 0) });
}

/** Brillenfoto 512 × 256: Glasmitten bei x 139 und 371, y 128. */
const PHOTO = { w: 512, h: 256, cx: 255, cy: 128, sep: 232 } as const;
let cache: { base: HTMLCanvasElement; shade: string; canvas: HTMLCanvasElement } | null = null;

/** Brille um den Ursprung (Glasmitten bei ±0,65 · lw); Foto, sonst Zeichnung. */
function spectacles(v: View, lw: number): void {
  const g = v.g;
  const th = v.th;
  const img = v.image('cinema');
  if (!img) {
    drawCinemaGlasses(g, lw, true, th.dark ? '#6b7380' : '#1b1f25');
    return;
  }
  const k = (1.3 * lw) / PHOTO.sep;
  const w = PHOTO.w * k;
  const h = PHOTO.h * k;
  let sprite = scaledSprite(img, w, h, v.dpr);
  if (th.dark) {
    const shade = withAlpha(th.bg, 0.4);
    if (!cache || cache.base !== sprite || cache.shade !== shade) {
      const off = offscreenCanvas(w, h, v.dpr);
      off.g.drawImage(sprite, 0, 0, w, h);
      off.g.globalCompositeOperation = 'source-atop';
      off.g.fillStyle = shade;
      off.g.fillRect(0, 0, w, h);
      cache = { base: sprite, shade, canvas: off.canvas };
    }
    sprite = cache.canvas;
  }
  g.drawImage(sprite, -PHOTO.cx * k, -PHOTO.cy * k, w, h);
}

function arrowLine(v: View, cx: number, cy: number, deg: number, color: string, len: number): void {
  const a = deg * DEG;
  segment(v, cx - Math.cos(a) * len, cy + Math.sin(a) * len, cx + Math.cos(a) * len, cy - Math.sin(a) * len, color, 3);
}

function ball(v: View, cx: number, cy: number, rad: number, color: string, alpha: number): void {
  if (alpha < 0.01) return;
  const g = v.g;
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.fillStyle = withAlpha(color, 0.85 * alpha);
  g.fill();
}

function scene(v: View, r: Rect, s: CinemaState): void {
  const g = v.g;
  const th = v.th;
  const colL = th.series[0]!;
  const colR = th.series[1]!;
  const sw = r.w * 0.5;
  const sh = Math.min(r.h * 0.4, 120);
  const sx = r.x + 6;
  const sy = r.y + 20;
  g.save();
  softShadow(g, th.dark, 10, 3);
  roundRect(g, sx - 4, sy - 4, sw + 8, sh + 8, 6);
  g.fillStyle = '#23272e';
  g.fill();
  g.restore();
  g.fillStyle = th.dark ? '#c6cbd2' : '#eef0f3';
  g.fillRect(sx, sy, sw, sh);
  text(v, v.tr('screenC'), sx + sw / 2, sy - 8, { size: 12, color: th.muted, align: 'center' });
  const off = sw * 0.07;
  ball(v, sx + sw / 2 - off, sy + sh / 2, sh * 0.28, colL, 0.8);
  ball(v, sx + sw / 2 + off, sy + sh / 2, sh * 0.28, colR, 0.8);
  arrowLine(v, sx + 18, sy + sh - 18, 45, colL, 13);
  arrowLine(v, sx + sw - 18, sy + sh - 18, 135, colR, 13);

  // gekippte Brille neben der Leinwand
  const gx = sx + sw + (r.x + r.w - sx - sw) / 2;
  const gy = sy + sh / 2 + 6;
  const lw = Math.max(20, Math.min(48, (r.x + r.w - sx - sw - 14) / 2.9, sh * 0.55));
  g.save();
  g.translate(gx, gy);
  g.rotate(-s.tilt * DEG);
  if (s.glasses) {
    spectacles(v, lw);
    arrowLine(v, -lw * 0.65, 0, 45, colL, lw * 0.28);
    arrowLine(v, lw * 0.65, 0, 135, colR, lw * 0.28);
  } else {
    g.globalAlpha = 0.3;
    drawCinemaGlasses(g, lw, false, th.dark ? '#6b7380' : '#1b1f25');
  }
  g.restore();
  text(v, v.tr('tiltLabel', { a: v.fmt.num(s.tilt, 0) }), gx, sy + sh + 16, { size: 12, color: th.muted, align: 'center' });

  // was die Augen sehen
  const top = sy + sh + 24;
  const gap = 10;
  const pw = (r.w - gap) / 2;
  const ph = r.y + r.h - top - 18;
  const e = cinemaEye(s.tilt);
  (
    [
      [v.tr('leftEye'), colL, colR, -1],
      [v.tr('rightEye'), colR, colL, 1],
    ] as const
  ).forEach(([label, own, other, side], i) => {
    const b: Rect = { x: r.x + i * (pw + gap), y: top, w: pw, h: ph };
    roundRect(g, b.x, b.y, b.w, b.h, 8);
    g.strokeStyle = th.muted;
    g.lineWidth = 1;
    g.stroke();
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    const rad = Math.max(2, Math.min(b.w, b.h) * 0.3);
    const o = rad * 0.55;
    ball(v, cx + side * (s.glasses ? 0 : o), cy, rad, own, s.glasses ? (s.hidden ? 1 : e.own) : 1);
    ball(v, cx - side * (s.glasses ? o : o), cy, rad, other, s.glasses ? (s.hidden ? 0 : e.ghost) : 1);
    text(v, label, cx, b.y + b.h + 15, { size: 12, weight: 700, align: 'center' });
  });
}

export function drawCinema(v: View, r: Rect, s: CinemaState): void {
  title(v, v.tr('cinTitle'), r.w);
  const L = layout(v, r, 0, v.compact ? { a: 0.34, b: 0.2 } : { a: 0.4, b: 0.21 });
  scene(v, L.a, s);
  const cO = v.th.series[2]!;
  const cG = v.th.series[1]!;
  const a = axes(
    v,
    L.b,
    { min: -45, max: 45, label: v.tr('axisTilt'), ticks: [-45, -30, -15, 0, 15, 30, 45] },
    { min: 0, max: 1, label: v.tr('axisShareC'), ticks: [0, 0.5, 1] },
    [
      { label: v.tr('ownImage'), color: cO },
      { label: v.tr('ghostImage'), color: cG },
    ],
  );
  if (!s.hidden) {
    curve(v, a, (x) => cinemaEye(x).own, -45, 45, cO);
    curve(v, a, (x) => cinemaEye(x).ghost, -45, 45, cG);
    const e = cinemaEye(s.tilt);
    dot(v, a.X(s.tilt), a.Y(e.own), cO);
    dot(v, a.X(s.tilt), a.Y(e.ghost), cG);
  }
  const e = cinemaEye(s.tilt);
  const pc = (x: number) => `${v.fmt.num(100 * x, 0)}\u00A0%`;
  const used = grid(v, L.t, [v.tr('colSystem'), v.tr('colOwn'), v.tr('colGhost')], [
    { active: s.glasses, cells: [v.tr('sysLinear'), s.hidden ? '?' : pc(e.own), s.hidden ? '?' : pc(e.ghost)] },
    { cells: [v.tr('sysCircular'), pc(1), pc(0)] },
    { active: !s.glasses, cells: [v.tr('sysNone'), pc(1), pc(1)] },
  ]);
  foot(v, below(v, L, used), cinemaMessage(v, s), ['cinema', 'projector', 'eye']);
}
