/**
 * Oberkörper mit Organen (Ansicht von vorn, ohne Person). Entwurfsraum 200 × 352;
 * links im Bild ist rechts aus Sicht der Person. Umriss, Leber und Bauchspeicheldrüse
 * folgen der Zeichnung der Verdauungs-Simulation.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawOrganelle, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';

export const BODY = { w: 200, h: 352 };

export type OrganId = 'gehirn' | 'leber' | 'pankreas' | 'muskel' | 'fett' | 'schilddruese' | 'nebenniere' | 'herz';

export interface Placed {
  x: number;
  y: number;
  s: number;
}
export const fitBody = (r: Rect): Placed => {
  const s = Math.min(r.w / BODY.w, r.h / BODY.h);
  return { x: r.x + (r.w - BODY.w * s) / 2, y: r.y + (r.h - BODY.h * s) / 2, s };
};
export const at = (p: Placed, x: number, y: number): { x: number; y: number } => ({ x: p.x + x * p.s, y: p.y + y * p.s });

/** Mitte jedes Organs im Entwurfsraum */
export const CENTER: Record<OrganId, readonly [number, number]> = {
  gehirn: [100, 30],
  leber: [76, 180],
  pankreas: [128, 222],
  muskel: [166, 292],
  fett: [34, 292],
  schilddruese: [100, 82],
  nebenniere: [64, 232],
  herz: [110, 130],
};

export function organColors(v: PanelView) {
  const [, red, , orange, violet] = v.th.series as unknown as [string, string, string, string, string];
  const dark = v.th.dark;
  const soft = (c: string, k: number) => mixColor(c, dark ? '#10161f' : '#ffffff', dark ? k * 0.45 : k);
  return {
    skin: mixColor(orange, dark ? '#10161f' : '#ffffff', dark ? 0.82 : 0.86),
    skinEdge: withAlpha(mixColor(orange, dark ? '#ffffff' : '#000000', 0.35), 0.55),
    liver: mixColor(red, '#3a1c10', dark ? 0.52 : 0.42),
    pancreas: soft(orange, 0.25),
    brain: soft(mixColor(red, violet, 0.3), 0.45),
    muscle: mixColor(red, '#5a1010', 0.15),
    fat: mixColor(orange, '#ffe27a', 0.65),
    kidney: mixColor(red, '#40140c', 0.3),
    gland: soft(violet, 0.15),
    heart: mixColor(red, '#300808', 0.12),
    vessel: mixColor(red, dark ? '#10161f' : '#ffffff', 0.45),
    edge: dark ? 'rgba(255,255,255,0.55)' : 'rgba(40,20,10,0.55)',
  };
}

function shape(g: CanvasRenderingContext2D, d: () => void, fill: string, edge: string): void {
  g.beginPath();
  d();
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = edge;
  g.lineWidth = 1.2;
  g.stroke();
}

/** Umriss: Kopf, Hals, Schultern, Rumpf */
export function drawTorso(v: PanelView, p: Placed): void {
  const g = v.g;
  const c = organColors(v);
  g.save();
  g.translate(p.x, p.y);
  g.scale(p.s, p.s);
  g.save();
  g.shadowColor = v.th.dark ? 'rgba(0,0,0,0.5)' : 'rgba(30,20,10,0.16)';
  g.shadowBlur = 12;
  g.shadowOffsetY = 4;
  shape(
    g,
    () => {
      g.moveTo(84, 62);
      g.bezierCurveTo(84, 76, 82, 80, 64, 86);
      g.bezierCurveTo(30, 94, 18, 108, 18, 150);
      g.bezierCurveTo(18, 196, 38, 220, 40, 248);
      g.bezierCurveTo(40, 274, 30, 302, 30, 350);
      g.lineTo(170, 350);
      g.bezierCurveTo(170, 302, 160, 274, 160, 248);
      g.bezierCurveTo(162, 220, 182, 196, 182, 150);
      g.bezierCurveTo(182, 108, 170, 94, 136, 86);
      g.bezierCurveTo(118, 80, 116, 76, 116, 62);
    },
    c.skin,
    c.skinEdge,
  );
  g.restore();
  g.beginPath();
  g.ellipse(100, 34, 29, 32, 0, 0, Math.PI * 2);
  g.fillStyle = c.skin;
  g.fill();
  g.strokeStyle = c.skinEdge;
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
}

/** Blutbahn als dickes Rohr entlang eines Streckenzugs (Entwurfsraum) */
export function drawVessel(v: PanelView, p: Placed, pts: readonly (readonly [number, number])[], width = 7): void {
  const g = v.g;
  const c = organColors(v);
  g.save();
  g.translate(p.x, p.y);
  g.scale(p.s, p.s);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.strokeStyle = withAlpha(c.heart, 0.8);
  g.lineWidth = width + 2;
  g.stroke();
  g.strokeStyle = c.vessel;
  g.lineWidth = width;
  g.stroke();
  g.restore();
}

/** Punkt auf einem Streckenzug, f = 0 … 1 nach Länge (Entwurfsraum) */
export function along(pts: readonly (readonly [number, number])[], f: number): { x: number; y: number } {
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  const want = Math.max(0, Math.min(1, f)) * len[len.length - 1]!;
  let i = 1;
  while (i < pts.length - 1 && len[i]! < want) i++;
  const d = len[i]! - len[i - 1]!;
  const t = d > 0 ? (want - len[i - 1]!) / d : 0;
  return { x: pts[i - 1]![0] + (pts[i]![0] - pts[i - 1]![0]) * t, y: pts[i - 1]![1] + (pts[i]![1] - pts[i - 1]![1]) * t };
}

/** Runder Ausschnitt mit Gewebe, als Vergrößerung neben dem Rumpf */
function tissue(g: CanvasRenderingContext2D, x: number, y: number, r: number, bg: string, edge: string, draw: () => void): void {
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = bg;
  g.fill();
  g.clip();
  draw();
  g.restore();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.strokeStyle = edge;
  g.lineWidth = 1.6;
  g.stroke();
}

const DRAW: Record<OrganId, (v: PanelView, g: CanvasRenderingContext2D, c: ReturnType<typeof organColors>) => void> = {
  gehirn(v, g, c) {
    shape(
      g,
      () => {
        g.moveTo(76, 34);
        g.bezierCurveTo(70, 20, 82, 8, 94, 12);
        g.bezierCurveTo(100, 4, 118, 8, 120, 17);
        g.bezierCurveTo(130, 22, 128, 38, 118, 40);
        g.bezierCurveTo(116, 48, 102, 48, 98, 43);
        g.bezierCurveTo(88, 48, 78, 44, 76, 34);
      },
      c.brain,
      c.edge,
    );
    g.strokeStyle = withAlpha('#000000', 0.22);
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(84, 24);
    g.bezierCurveTo(92, 18, 94, 30, 102, 24);
    g.bezierCurveTo(108, 18, 114, 24, 118, 28);
    g.moveTo(82, 36);
    g.bezierCurveTo(90, 30, 96, 40, 104, 34);
    g.bezierCurveTo(110, 30, 114, 36, 118, 34);
    g.moveTo(100, 10);
    g.bezierCurveTo(98, 18, 104, 20, 100, 26);
    g.stroke();
  },
  leber(v, g, c) {
    shape(
      g,
      () => {
        g.moveTo(42, 180);
        g.bezierCurveTo(40, 156, 66, 148, 90, 154);
        g.bezierCurveTo(108, 158, 126, 158, 134, 168);
        g.bezierCurveTo(120, 176, 108, 178, 98, 188);
        g.bezierCurveTo(84, 202, 60, 208, 48, 198);
        g.bezierCurveTo(44, 194, 42, 188, 42, 180);
      },
      c.liver,
      c.edge,
    );
    g.strokeStyle = withAlpha('#ffffff', 0.22);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(50, 172);
    g.bezierCurveTo(60, 160, 78, 158, 92, 163);
    g.stroke();
  },
  pankreas(v, g, c) {
    shape(
      g,
      () => {
        g.moveTo(82, 228);
        g.bezierCurveTo(90, 212, 106, 222, 122, 214);
        g.bezierCurveTo(140, 206, 152, 192, 166, 196);
        g.bezierCurveTo(172, 204, 160, 208, 150, 214);
        g.bezierCurveTo(132, 228, 112, 236, 94, 238);
        g.bezierCurveTo(84, 240, 80, 234, 82, 228);
      },
      c.pancreas,
      c.edge,
    );
    g.fillStyle = withAlpha('#000000', 0.12);
    for (let i = 0; i < 16; i++) {
      g.beginPath();
      g.arc(92 + i * 4.6, 232 - i * 2.1 - (i % 2) * 4, 2, 0, Math.PI * 2);
      g.fill();
    }
  },
  muskel(v, g, c) {
    tissue(g, 166, 292, 27, mixColor(c.muscle, v.th.dark ? '#10161f' : '#ffffff', 0.62), c.edge, () => {
      for (let i = 0; i < 5; i++) {
        const y = 272 + i * 10;
        g.beginPath();
        g.ellipse(166 + (i % 2) * 6 - 3, y, 34, 5.6, -0.25, 0, Math.PI * 2);
        g.fillStyle = c.muscle;
        g.fill();
        g.strokeStyle = withAlpha('#ffffff', 0.35);
        g.lineWidth = 1;
        for (let k = -3; k <= 3; k++) {
          g.beginPath();
          g.moveTo(166 + k * 7, y - 4 - k * 1.7);
          g.lineTo(166 + k * 7 + 2, y + 4 - k * 1.9);
          g.stroke();
        }
      }
    });
  },
  fett(v, g, c) {
    tissue(g, 34, 292, 27, mixColor(c.fat, v.th.dark ? '#10161f' : '#ffffff', v.th.dark ? 0.6 : 0.55), c.edge, () => {
      for (const [x, y, r] of [
        [20, 279, 12],
        [42, 276, 11],
        [52, 296, 12],
        [30, 298, 13],
        [12, 299, 10],
        [42, 314, 11],
        [20, 316, 10],
      ] as const) {
        g.beginPath();
        g.arc(x, y, r, 0, Math.PI * 2);
        g.fillStyle = c.fat;
        g.fill();
        g.strokeStyle = mixColor(c.fat, '#5a3c00', 0.45);
        g.lineWidth = 1.2;
        g.stroke();
        g.fillStyle = mixColor(c.fat, '#5a3c00', 0.6);
        g.beginPath();
        g.ellipse(x + r * 0.55, y + r * 0.3, 2.6, 1.6, 0.6, 0, Math.PI * 2);
        g.fill();
      }
    });
  },
  schilddruese(v, g, c) {
    shape(
      g,
      () => {
        g.moveTo(92, 74);
        g.bezierCurveTo(82, 70, 80, 92, 89, 95);
        g.bezierCurveTo(96, 97, 96, 86, 100, 86);
        g.bezierCurveTo(104, 86, 104, 97, 111, 95);
        g.bezierCurveTo(120, 92, 118, 70, 108, 74);
        g.bezierCurveTo(103, 78, 103, 82, 100, 82);
        g.bezierCurveTo(97, 82, 97, 78, 92, 74);
      },
      c.gland,
      c.edge,
    );
  },
  nebenniere(v, g, c) {
    for (const [x, m] of [
      [66, 1],
      [134, -1],
    ] as const) {
      shape(
        g,
        () => {
          g.moveTo(x, 236);
          g.bezierCurveTo(x - m * 18, 236, x - m * 18, 268, x, 270);
          g.bezierCurveTo(x + m * 12, 270, x + m * 3, 256, x + m * 3, 252);
          g.bezierCurveTo(x + m * 3, 248, x + m * 12, 236, x, 236);
        },
        c.kidney,
        c.edge,
      );
      shape(
        g,
        () => {
          g.moveTo(x - 12, 236);
          g.quadraticCurveTo(x, 214, x + 12, 236);
          g.quadraticCurveTo(x, 231, x - 12, 236);
        },
        mixColor(c.fat, c.gland, 0.3),
        c.edge,
      );
    }
  },
  herz(v, g, c) {
    shape(
      g,
      () => {
        g.moveTo(108, 118);
        g.bezierCurveTo(112, 106, 132, 108, 132, 124);
        g.bezierCurveTo(132, 140, 122, 150, 116, 156);
        g.bezierCurveTo(100, 150, 90, 140, 90, 126);
        g.bezierCurveTo(90, 112, 104, 110, 108, 118);
      },
      c.heart,
      c.edge,
    );
    g.strokeStyle = withAlpha('#ffffff', 0.3);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(108, 118);
    g.bezierCurveTo(112, 130, 112, 142, 116, 150);
    g.stroke();
  },
};

/** ein Organ zeichnen; `glow` hebt es mit farbigem Schein hervor */
export function drawOrgan(v: PanelView, p: Placed, id: OrganId, o: { glow?: string; alpha?: number } = {}): void {
  const g = v.g;
  g.save();
  g.translate(p.x, p.y);
  g.scale(p.s, p.s);
  g.globalAlpha *= o.alpha ?? 1;
  if (o.glow) {
    g.shadowColor = o.glow;
    g.shadowBlur = 18 * p.s;
  }
  DRAW[id](v, g, organColors(v));
  g.restore();
}

/** Zellkern, für die Zellansichten (Entwurf in Bildkoordinaten) */
export const nucleus = (v: PanelView, x: number, y: number, r: number): void => drawOrganelle(v.g, v.th, 'nucleus', x, y, r);
