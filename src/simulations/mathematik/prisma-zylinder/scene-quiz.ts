/** Skizzen der Übungsaufgaben: passen zu den Zahlen, Gesuchtes steht als „?“ darin. */
import type { Rect } from '../../../sim-core';
import type { Pt } from './model';
import type { NetVariant, Sketch, Txt } from './tasks';
import { cylinder, dim, ellipse, fit, label, line, lyingTube, obliquePrism, path, tone, type View } from './ui';

const regular = (n: number, rx: number, ry: number): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = Math.PI / 2 + Math.PI / n + (i * 2 * Math.PI) / n;
    return [rx * Math.cos(a), ry * Math.sin(a)];
  });

/** Stehender Zylinder mit h : r = ratio, mittig im Feld (unten `note` Pixel frei). */
function upright(r: Rect, note: number, ratio: number) {
  const q = Math.max(1, Math.min(7, ratio));
  const free = Math.max(30, r.h - note - 28);
  const rx = Math.max(4, Math.min(free / (q + 0.6), r.w * 0.27));
  const ry = rx * 0.3;
  const top = r.y + 18 + ry + (free - rx * q - 2 * ry) / 2;
  return { rx, ry, top, bottom: top + rx * q };
}

export function drawSketch(v: View, r: Rect, s: Sketch): void {
  if (r.w < 80 || r.h < 60) return;
  const g = v.g;
  const c = v.th.series[0]!;
  const t = (x: Txt) => x[v.lang];
  const size = r.h < 170 ? 12 : 14;
  if (s.kind === 'cyl') {
    const note = s.note ? 20 : 0;
    const { rx, ry, top, bottom } = upright(r, note, s.ratio ?? 4);
    const cx = r.x + r.w / 2 - 14;
    cylinder(v, cx, top, bottom, rx, ry, { color: c, hidden: true });
    line(v, [cx, top], [cx + rx, top], v.th.text, 1.6);
    label(v, t(s.r), cx, top - ry - 9, { size, maxW: r.w });
    dim(v, [cx + rx, top], [cx + rx, bottom], t(s.h), [12, 0], { size, maxW: r.w / 2 - rx });
    if (s.note) label(v, t(s.note), r.x + r.w / 2, r.y + r.h - 9, { size, color: c, maxW: r.w });
  } else if (s.kind === 'prism') {
    const rx = Math.min(r.w * 0.24, r.h * 0.34);
    const ry = rx * 0.4;
    const hh = Math.max(20, r.h - 2 * ry - 40);
    const cx = r.x + r.w / 2 - 10;
    const top = r.y + ry + 8;
    const pts = regular(s.corners, rx, ry).map(([x, y]) => [cx + x, top + hh + y] as Pt);
    obliquePrism(v, pts, [0, -hh], c, tone(c, 0.45));
    // Deckfläche (vom Blick her oben)
    path(g, pts.map(([x, y]) => [x, y - hh] as Pt));
    g.fillStyle = tone(c, 0.5);
    g.fill();
    g.strokeStyle = tone(c, -0.4);
    g.stroke();
    dim(v, [cx + rx, top], [cx + rx, top + hh], t(s.h), [12, 0], { size, maxW: r.w / 2 - rx });
    label(v, t(s.base), r.x + r.w / 2, r.y + r.h - 9, { size, maxW: r.w });
  } else if (s.kind === 'tri' || s.kind === 'rtri') {
    const right = s.kind === 'rtri';
    const f = fit({ x: r.x + 44, y: r.y + 6, w: r.w - 90, h: r.h - 34 }, 2.1, 1.35);
    const k = f.k;
    const bx = f.x;
    const by = f.y + 1.35 * k;
    const front: Pt[] = right
      ? [
          [bx, by],
          [bx + 1.2 * k, by],
          [bx, by - 0.9 * k],
        ]
      : [
          [bx, by],
          [bx + 1.2 * k, by],
          [bx + 0.6 * k, by - 0.9 * k],
        ];
    const depth: Pt = [0.8 * k, -0.42 * k];
    obliquePrism(v, front, depth, c, tone(c, 0.4));
    const A = front[0]!;
    const B = front[1]!;
    const C = front[2]!;
    dim(v, A, B, t(right ? s.a : s.g), [0, 10], { size });
    if (right) {
      dim(v, A, C, t(s.b), [-10, 0], { size });
      label(v, t(s.c), (B[0] + C[0]) / 2 - 16, (B[1] + C[1]) / 2 + 10, { size, maxW: 60 });
    } else {
      line(v, C, [C[0], by], v.th.text, 1.4, [5, 4]);
      label(v, t(s.hg), C[0] + 4, by - 0.22 * k, { size, align: 'left', maxW: 0.9 * k });
    }
    // Länge des Prismas entlang der rechten unteren Kante
    dim(v, B, [B[0] + depth[0], B[1] + depth[1]], t(s.h), [8, 12], { size, maxW: 90 });
  } else if (s.kind === 'trap') {
    const f = fit({ x: r.x + 40, y: r.y + 18, w: r.w - 90, h: r.h - 46 }, 2.2, 1.2);
    const k = f.k;
    const bx = f.x;
    const by = f.y + 1.2 * k;
    const front: Pt[] = [
      [bx + 0.3 * k, by],
      [bx + 0.9 * k, by],
      [bx + 1.2 * k, by - 0.65 * k],
      [bx, by - 0.65 * k],
    ];
    const depth: Pt = [0.95 * k, -0.5 * k];
    obliquePrism(v, front, depth, c, tone(c, 0.4));
    dim(v, front[0]!, front[1]!, t(s.c), [0, 10], { size });
    label(v, t(s.a), bx + 0.6 * k, by - 0.65 * k + 11, { size, maxW: 1.0 * k });
    dim(v, [bx, by - 0.65 * k], [bx, by], t(s.t), [-8, 0], { size });
    dim(v, front[1]!, [front[1]![0] + depth[0], front[1]![1] + depth[1]], t(s.l), [10, 12], { size });
  } else if (s.kind === 'tent') {
    const f = fit({ x: r.x + 40, y: r.y + 8, w: r.w - 80, h: r.h - 34 }, 2.3, 1.4);
    const k = f.k;
    const bx = f.x;
    const by = f.y + 1.4 * k;
    const front: Pt[] = [
      [bx, by],
      [bx + 1.1 * k, by],
      [bx + 0.55 * k, by - 0.85 * k],
    ];
    const depth: Pt = [1.1 * k, -0.55 * k];
    obliquePrism(v, front, depth, v.th.series[2]!, tone(v.th.series[2]!, 0.3));
    dim(v, front[0]!, front[1]!, t(s.w), [0, 10], { size });
    line(v, front[2]!, [front[2]![0], by], v.th.text, 1.4, [5, 4]);
    label(v, t(s.h), front[2]![0] + 4, by - 0.2 * k, { size, align: 'left', maxW: 0.8 * k });
    dim(v, front[0]!, front[2]!, t(s.s), [-12, -8], { size });
    dim(v, front[1]!, [front[1]![0] + depth[0], front[1]![1] + depth[1]], t(s.l), [10, 12], { size });
  } else if (s.kind === 'tube') {
    const R = Math.min(r.h * 0.27, r.w * 0.17);
    const cy = r.y + r.h / 2;
    const x0 = r.x + r.w * 0.2;
    const x1 = r.x + r.w * 0.66;
    lyingTube(v, x0, x1, cy, R, R * 0.62, v.th.series[5]!);
    label(v, t(s.h), (x0 + x1) / 2, cy + R + 16, { size });
    line(v, [x1, cy], [x1, cy - R], v.th.text, 1.6);
    label(v, t(s.ra), x1 + R * 0.34 + 6, cy - R * 0.75, { size, align: 'left', maxW: r.x + r.w - x1 - R * 0.34 - 6 });
    line(v, [x1, cy], [x1, cy + R * 0.62], v.th.bg, 2);
    label(v, t(s.ri), x1 + R * 0.34 + 6, cy + R * 0.45, { size, align: 'left', maxW: r.x + r.w - x1 - R * 0.34 - 6 });
  } else if (s.kind === 'nets') {
    const cw = r.w / 2;
    const ch = r.h / 2;
    s.variants.forEach((variant, i) => {
      const cell = { x: r.x + (i % 2) * cw + 3, y: r.y + Math.floor(i / 2) * ch + 2, w: cw - 6, h: ch - 4 };
      g.save();
      g.strokeStyle = v.th.grid;
      g.lineWidth = 1;
      g.strokeRect(cell.x, cell.y, cell.w, cell.h);
      g.restore();
      label(v, String(i + 1), cell.x + 9, cell.y + 10, { size: 12.5, weight: 700 });
      drawNet(v, { x: cell.x + 4, y: cell.y + 4, w: cell.w - 8, h: cell.h - 8 }, s.shape === 'zylinder', variant);
    });
  } else if (s.kind === 'cube') {
    const a = Math.max(20, Math.min(r.w * 0.42, (r.h - 40) / 1.35));
    const bx = r.x + r.w / 2 - a * 0.68;
    const by = r.y + 8 + a * 1.35;
    obliquePrism(
      v,
      [
        [bx, by],
        [bx + a, by],
        [bx + a, by - a],
        [bx, by - a],
      ],
      [a * 0.35, -a * 0.35],
      c,
      tone(c, 0.4),
    );
    label(v, t(s.text), r.x + r.w / 2, r.y + r.h - 10, { size: size + 2, maxW: r.w });
  } else if (s.kind === 'two') {
    const W = 1 + s.kr + 0.9;
    const H = Math.max(2, 2 * s.kh) + 0.28 * s.kr + 0.1;
    const f = fit({ x: r.x + 4, y: r.y + 6, w: r.w - 8, h: r.h - 30 }, W, H);
    const k = f.k;
    const base = f.y + H * k - 0.14 * s.kr * k;
    const one = (cx: number, rr: number, hh: number, color: string) => cylinder(v, cx, base - hh, base, rr, rr * 0.28, { color });
    const a = f.x + 0.5 * k;
    const b = f.x + (1.9 + s.kr / 2) * k - 0.0;
    one(a, k / 2, 2 * k, c);
    one(b, (s.kr * k) / 2, 2 * s.kh * k, v.th.series[1]!);
    const ly = Math.min(r.y + r.h - 9, base + 0.14 * s.kr * k + 16);
    label(v, t(s.left), a, ly, { size, maxW: r.w / 2 });
    label(v, t(s.right), b, ly, { size, maxW: r.w / 2 });
  } else if (s.kind === 'trough') {
    const f = fit({ x: r.x + 46, y: r.y + 22, w: r.w - 96, h: r.h - 46 }, 2.1, 1.3);
    const k = f.k;
    const bx = f.x;
    const top = f.y + 0.4 * k;
    const tip: Pt = [bx + 0.6 * k, top + 0.9 * k];
    const front: Pt[] = [tip, [bx + 1.2 * k, top], [bx, top]];
    const depth: Pt = [0.8 * k, -0.38 * k];
    obliquePrism(v, front, depth, v.th.series[5]!, tone(v.th.series[5]!, 0.45));
    const share = Math.sqrt(s.water);
    const y = tip[1] - 0.9 * k * share;
    path(g, [tip, [tip[0] + 0.6 * k * share, y], [tip[0] - 0.6 * k * share, y]]);
    g.fillStyle = v.th.series[0]!;
    g.globalAlpha = 0.7;
    g.fill();
    g.globalAlpha = 1;
    // Breite über der hinteren Oberkante: dort liegt nichts
    dim(v, [bx + depth[0], top + depth[1]], [bx + 1.2 * k + depth[0], top + depth[1]], t(s.w), [0, -9], { size });
    dim(v, [bx, top], [bx, tip[1]], t(s.h), [-8, 0], { size });
    dim(v, [bx + 2 * k, y + depth[1]], [bx + 2 * k, tip[1] + depth[1]], t(s.level), [8, 0], { size, color: v.th.series[0]! });
    dim(v, tip, [tip[0] + depth[0], tip[1] + depth[1]], t(s.l), [10, 14], { size });
  } else {
    const { rx, ry, top, bottom } = upright(r, 0, s.ratio);
    const cx = r.x + r.w / 2 - 14;
    cylinder(v, cx, top, bottom, rx, ry, { color: v.th.series[5]!, hidden: true });
    line(v, [cx, top], [cx + rx, top], v.th.text, 1.6);
    label(v, t(s.r), cx, top - ry - 9, { size });
    dim(v, [cx + rx, top], [cx + rx, bottom], t(s.h), [12, 0], { size, maxW: r.w / 2 - rx });
    label(v, t(s.v), cx, (top + bottom) / 2 + rx * 0.15, { size, maxW: rx * 1.9 });
  }
}

/** Kleines Netz (Dreiecksprisma bzw. Zylinder), richtig oder mit typischem Fehler. */
function drawNet(v: View, r: Rect, cyl: boolean, variant: NetVariant): void {
  const g = v.g;
  const paintShape = (pts: Pt[], color: string) => {
    path(g, pts);
    g.fillStyle = color;
    g.fill();
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.2;
    g.stroke();
  };
  const mantle = tone(v.th.series[0]!, v.th.dark ? -0.2 : 0.45);
  const baseColor = tone(v.th.series[3]!, v.th.dark ? -0.1 : 0.35);
  const rect = (x: number, y: number, w: number, h: number): Pt[] => [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ];
  if (cyl) {
    // Einheiten: Kreis r = 0,5, Mantel π breit, 1,1 hoch
    const f = fit(r, Math.PI + 1.1, 3.1);
    const k = f.k;
    const x = f.x + 0.05 * k;
    const y = f.y + 1 * k;
    paintShape(rect(x, y, Math.PI * k, 1.1 * k), mantle);
    const disc = (cx: number, cy: number) => {
      g.beginPath();
      ellipse(g, cx, cy, 0.5 * k, 0.5 * k);
      g.fillStyle = baseColor;
      g.fill();
      g.stroke();
    };
    disc(x + 0.9 * k, y - 0.5 * k);
    if (variant === 'ok') disc(x + 2.2 * k, y + 1.6 * k);
    else if (variant === 'sameSide') disc(x + 2.3 * k, y - 0.5 * k);
    else if (variant === 'wrongEdge') disc(x + Math.PI * k + 0.5 * k, y + 0.55 * k);
    return;
  }
  const f = fit(r, 3.1, 3.1);
  const k = f.k;
  const x = f.x + 0.05 * k;
  const y = f.y + 0.95 * k;
  const count = variant === 'wrongEdge' ? 2 : 3;
  for (let i = 0; i < count; i++) paintShape(rect(x + i * k, y, k, 1.2 * k), mantle);
  const tri = (i: number, up: boolean) => {
    const yy = up ? y : y + 1.2 * k;
    paintShape(
      [
        [x + i * k, yy],
        [x + (i + 1) * k, yy],
        [x + (i + 0.5) * k, yy + (up ? -0.87 : 0.87) * k],
      ],
      baseColor,
    );
  };
  tri(1, true);
  if (variant === 'ok' || variant === 'wrongEdge') tri(1, false);
  else if (variant === 'sameSide') tri(0, true);
}
