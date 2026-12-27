/**
 * Das Herz im Längsschnitt: vier Räume, Klappen, große Gefäße und Blutkörperchen,
 * die nur strömen, wenn eine Klappe offen ist. Eigene Koordinaten: etwa −100…100 quer,
 * −135…120 hoch; die rechte Herzhälfte liegt im Bild links (Sicht von vorn).
 */
import { withAlpha } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { endDiastolic, heartSound, type HeartState } from './model';

export interface Palette {
  /** sauerstoffreich und sauerstoffarm (Modellfarben) */
  rich: string;
  poor: string;
  muscle: string;
  valve: string;
}

export function palette(v: PanelView): Palette {
  return {
    rich: v.th.dark ? '#ef5b57' : '#d6322f',
    poor: v.th.dark ? '#5b8ff0' : '#3566d6',
    muscle: v.th.dark ? '#a4565a' : '#d98d86',
    valve: v.th.dark ? '#ffe9b8' : '#fff3cf',
  };
}

type Pt = readonly [number, number];

const RA: readonly Pt[] = [[-74, -58], [-48, -64], [-28, -44], [-26, -14], [-34, -3], [-68, -3], [-82, -24]];
const LA: readonly Pt[] = [[34, -56], [60, -58], [80, -44], [78, -18], [66, -5], [38, -5], [30, -28]];
const RV: readonly Pt[] = [[-72, 2], [-48, 0], [-26, 0], [-7, -2], [0, 26], [12, 62], [18, 90], [-14, 82], [-52, 58], [-72, 28]];
const LV: readonly Pt[] = [[17, -2], [36, 0], [66, 1], [74, 22], [70, 50], [52, 80], [38, 94], [28, 70], [20, 40], [15, 16]];

/** geschlossene weiche Kurve durch Punkte */
function smooth(g: CanvasRenderingContext2D, pts: readonly Pt[]): Path2D {
  void g;
  const p = new Path2D();
  const n = pts.length;
  const at = (i: number) => pts[(i + n) % n]!;
  p.moveTo((at(0)[0] + at(1)[0]) / 2, (at(0)[1] + at(1)[1]) / 2);
  for (let i = 1; i <= n; i++) {
    const c = at(i);
    const d = at(i + 1);
    p.quadraticCurveTo(c[0], c[1], (c[0] + d[0]) / 2, (c[1] + d[1]) / 2);
  }
  p.closePath();
  return p;
}

const squeeze = (pts: readonly Pt[], cx: number, s: number, h: number): Pt[] =>
  pts.map(([x, y]) => {
    // Klappenebene bleibt stehen, die Spitze rückt heran
    const k = Math.min(1, Math.max(0, y / 26));
    return [cx + (x - cx) * (1 - (1 - s) * k), y > 0 ? y * (1 - (1 - h) * 0.75) : y] as const;
  });
const shrink = (pts: readonly Pt[], cx: number, cy: number, s: number): Pt[] => pts.map(([x, y]) => [cx + (x - cx) * s, cy + (y - cy) * (y > -8 ? 1 : s)] as const);

/** Punkt auf einem Streckenzug, f = 0…1 */
export function along(pts: readonly Pt[], f: number): Pt {
  const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]));
  let d = Math.max(0, Math.min(1, f)) * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length; i++) {
    if (d <= len[i]! || i === len.length - 1) {
      const t = len[i]! > 0 ? d / len[i]! : 0;
      return [pts[i]![0] + (pts[i + 1]![0] - pts[i]![0]) * t, pts[i]![1] + (pts[i + 1]![1] - pts[i]![1]) * t];
    }
    d -= len[i]!;
  }
  return pts[pts.length - 1]!;
}

export const VEIN_R: readonly Pt[] = [[-60, -132], [-60, -80], [-54, -40]];
const VEIN_R2: readonly Pt[] = [[-86, 112], [-86, 40], [-76, 2], [-60, -30]];
export const FILL_R: readonly Pt[] = [[-54, -40], [-50, -14], [-48, 18], [-22, 44]];
export const OUT_R: readonly Pt[] = [[-22, 44], [-16, 14], [-14, -10], [-4, -40], [14, -74], [48, -84], [96, -82]];
const VEIN_L: readonly Pt[] = [[104, -44], [84, -40], [58, -36]];
const VEIN_L2: readonly Pt[] = [[104, -24], [84, -26], [58, -32]];
export const FILL_L: readonly Pt[] = [[58, -36], [54, -14], [52, 18], [46, 48]];
export const OUT_L: readonly Pt[] = [[46, 48], [32, 20], [26, -8], [4, -46], [-12, -78], [-6, -108], [22, -124], [52, -112], [66, -88]];

/** rotes Blutkörperchen von schräg oben: Scheibe mit Delle */
export function drawCell(v: PanelView, x: number, y: number, r: number, color: string, rot = 0, alpha = 1): void {
  const g = v.g;
  g.save();
  g.globalAlpha *= alpha;
  g.translate(x, y);
  g.rotate(rot);
  g.fillStyle = mixColor(color, '#ffffff', 0.45);
  g.beginPath();
  g.ellipse(0, 0, r, r * 0.7, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = mixColor(color, '#000000', 0.45);
  g.lineWidth = Math.max(0.8, r * 0.16);
  g.stroke();
  g.fillStyle = withAlpha(mixColor(color, '#000000', 0.2), 0.55);
  g.beginPath();
  g.ellipse(0, 0, r * 0.44, r * 0.26, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export interface HeartOptions {
  x: number;
  y: number;
  /** Pixel je Einheit */
  s: number;
  state: HeartState;
  /** Anteil des Zyklus, für Töne und Blutkörperchen */
  phase: number;
  /** Zahl der Schläge seit Beginn (mit Anteil), treibt das Nachströmen in den Venen */
  beats: number;
  cells: boolean;
}

/** Bildpunkt zu Herz-Koordinaten */
export const heartPoint = (o: Pick<HeartOptions, 'x' | 'y' | 's'>, p: Pt): { x: number; y: number } => ({ x: o.x + p[0] * o.s, y: o.y + p[1] * o.s });

export function drawHeart(v: PanelView, o: HeartOptions): void {
  const g = v.g;
  const c = palette(v);
  const dark = v.th.dark;
  const st = o.state;
  const ed = endDiastolic();
  const sq = Math.cbrt(st.vol / ed);
  const sV = 1 - (1 - sq) * 1.35;
  const sA = 1.02 - 0.16 * st.tensionA;
  const line = mixColor(c.muscle, dark ? '#2a0f12' : '#6d2a28', 0.62);
  g.save();
  g.translate(o.x, o.y);
  g.scale(o.s, o.s);
  g.lineJoin = 'round';
  g.lineCap = 'round';

  const tube = (pts: readonly Pt[], w: number, color: string) => {
    const p = new Path2D();
    p.moveTo(pts[0]![0], pts[0]![1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i]!;
      const b = pts[i + 1]!;
      const end = i === pts.length - 2;
      p.quadraticCurveTo(a[0], a[1], end ? b[0] : (a[0] + b[0]) / 2, end ? b[1] : (a[1] + b[1]) / 2);
    }
    if (pts.length === 2) p.lineTo(pts[1]![0], pts[1]![1]);
    g.strokeStyle = mixColor(color, dark ? '#000000' : '#3b0d12', 0.42);
    g.lineWidth = w + 5;
    g.lineCap = 'butt';
    g.stroke(p);
    g.strokeStyle = mixColor(color, '#ffffff', 0.12);
    g.lineWidth = w;
    g.stroke(p);
    g.strokeStyle = withAlpha('#ffffff', 0.2);
    g.lineWidth = w * 0.25;
    g.stroke(p);
  };
  const out = st.aortic ? 1 : 0;
  // hinter dem Herzen: absteigende Aorta, untere Hohlvene, rechter Ast der Lungenarterie
  tube([[60, -100], [68, -60], [30, 20], [20, 118]], 15, c.rich);
  tube([[-86, 116], [-86, 40], [-78, 0], [-64, -22]], 17, c.poor);
  tube([[18, -78], [-30, -84], [-98, -80]], 13, c.poor);
  // Lungenvenen
  tube([[106, -46], [84, -41], [62, -36]], 11, c.rich);
  tube([[106, -24], [84, -26], [62, -30]], 11, c.rich);
  // obere Hohlvene
  tube([[-60, -134], [-60, -80], [-56, -44]], 17, c.poor);

  // Muskel
  const outerS = 1 - (1 - sV) * 0.3;
  const wall: Pt[] = ([[-88, -42], [-62, -72], [-26, -56], [2, -34], [26, -58], [60, -68], [90, -46], [90, -4], [98, 28], [84, 74], [44, 116], [18, 106], [-24, 88], [-62, 62], [-84, 28], [-90, -10]] as Pt[]).map(([x, y]) => [x > 0 && y > 0 ? 40 + (x - 40) * outerS : x, y > 0 ? y * (1 - (1 - outerS) * 0.7) : y] as const);
  const body = smooth(g, wall);
  const mg = g.createRadialGradient(-10, -20, 10, 10, 30, 130);
  mg.addColorStop(0, mixColor(c.muscle, '#ffffff', dark ? 0.1 : 0.22));
  mg.addColorStop(1, mixColor(c.muscle, dark ? '#000000' : '#7a2a2a', 0.22 + 0.16 * st.tension));
  g.fillStyle = mg;
  g.fill(body);
  g.strokeStyle = line;
  g.lineWidth = 2.4;
  g.stroke(body);

  const cavity = (pts: readonly Pt[], color: string) => {
    const p = smooth(g, pts);
    const gr = g.createLinearGradient(0, -60, 0, 95);
    gr.addColorStop(0, mixColor(color, '#ffffff', 0.14));
    gr.addColorStop(1, mixColor(color, '#000000', 0.12));
    g.fillStyle = gr;
    g.fill(p);
    g.strokeStyle = line;
    g.lineWidth = 1.8;
    g.stroke(p);
  };
  const cell = (pts: readonly Pt[], f: number, color: string, k: number) => {
    const a = Math.min(1, Math.min(f, 1 - f) * 9);
    if (a <= 0) return;
    const [x, y] = along(pts, f);
    drawCell(v, x + Math.sin(k * 2.4) * 4, y + Math.cos(k * 1.7) * 3, 4.3, color, k * 0.9 + f * 3, a);
  };
  const wrap = (x: number) => ((x % 1) + 1) % 1;
  // Plätze abseits der Klappen, damit bei geschlossener Klappe nichts darin steckt
  const fillAt = [0.06, 0.16, 0.26, 0.62, 0.72, 0.82, 0.92];
  const outAt = [0.04, 0.12, 0.2, 0.42, 0.52, 0.62, 0.72, 0.82, 0.92];
  const veins = (a: readonly Pt[], b: readonly Pt[], col: string) => {
    for (let i = 0; i < 4; i++) {
      cell(a, wrap(o.beats * 0.5 + i / 4), col, i);
      cell(b, wrap(o.beats * 0.5 + i / 4 + 0.1), col, i + 4);
    }
  };
  // Aorta steigt hinter der Lungenarterie auf
  tube([[25, 4], [22, -16], [0, -50], [-14, -84], [-2, -116], [26, -126], [56, -116], [64, -84]], 18, c.rich);
  for (const [x, dx] of [[2, -3], [20, 0], [40, 4]] as const) tube([[x, -116], [x + dx, -140]], 7, c.rich);
  cavity(shrink(RA, -54, -28, sA), c.poor);
  cavity(shrink(LA, 56, -28, sA), c.rich);
  cavity(squeeze(LV, 44, sV, sV), c.rich);
  if (o.cells) outAt.forEach((q, i) => cell(OUT_L, wrap(q + st.ejected), c.rich, i + 20));
  cavity(squeeze(RV, -28, sV, sV), c.poor);
  tube([[-16, 6], [-15, -10], [-4, -44], [18, -78], [56, -86], [98, -80]], 16, c.poor);

  // Öffnungen: Kammern und Vorhöfe gehen ineinander über
  const gate = (x0: number, x1: number, y: number, h: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(x0, y - h, x1 - x0, 2 * h);
  };
  gate(-67, -31, -1, 7, c.poor);
  gate(38, 66, -2, 7, c.rich);

  // Blutkörperchen
  if (o.cells) {
    veins(VEIN_R, VEIN_R2, c.poor);
    veins(VEIN_L, VEIN_L2, c.rich);
    fillAt.forEach((q, i) => {
      cell(FILL_R, wrap(q + st.filled), c.poor, i + 9);
      cell(FILL_L, wrap(q + st.filled), c.rich, i + 9);
    });
    outAt.forEach((q, i) => cell(OUT_R, wrap(q + st.ejected), c.poor, i + 20));
  }

  // Segelklappen: offen hängen sie in die Kammer, geschlossen treffen sie sich in der Mitte
  const leaflet = (x0: number, x1: number, y: number, open: boolean, dir: 1 | -1, len: number) => {
    const m = (x0 + x1) / 2;
    g.strokeStyle = line;
    const path = new Path2D();
    if (open) {
      path.moveTo(x0, y);
      path.quadraticCurveTo(x0 + 6, y + dir * len * 0.5, x0 + 4, y + dir * len);
      path.moveTo(x1, y);
      path.quadraticCurveTo(x1 - 6, y + dir * len * 0.5, x1 - 4, y + dir * len);
    } else {
      path.moveTo(x0, y);
      path.quadraticCurveTo(x0 + (m - x0) * 0.6, y - dir * 1, m, y + dir * len * 0.34);
      path.moveTo(x1, y);
      path.quadraticCurveTo(x1 - (x1 - m) * 0.6, y - dir * 1, m, y + dir * len * 0.34);
    }
    g.lineWidth = 6.2;
    g.stroke(path);
    g.strokeStyle = c.valve;
    g.lineWidth = 3.8;
    g.stroke(path);
  };
  g.lineCap = 'round';
  leaflet(-67, -31, 0, st.mitral, 1, 17);
  leaflet(38, 66, 0, st.mitral, 1, 17);
  // Taschenklappen: offen liegen sie an der Gefäßwand
  leaflet(-24, -7, -8, out === 1, -1, 11);
  leaflet(16, 33, -8, out === 1, -1, 11);

  // Herztöne: Ringe an den Klappen, die gerade schließen
  const snd = heartSound(o.phase);
  if (snd && !v.hide) {
    const spots: Pt[] = snd.nr === 1 ? [[-49, 2], [52, 2]] : [[-15, -10], [24, -10]];
    for (const [x, y] of spots) {
      g.strokeStyle = withAlpha(v.th.series[3]!, snd.strength);
      g.lineWidth = 3;
      for (const k of [1, 1.6]) {
        g.beginPath();
        g.arc(x, y, (14 + 16 * (1 - snd.strength)) * k, 0, Math.PI * 2);
        g.stroke();
      }
    }
  }
  g.restore();
}

/** Stellen für Beschriftungen in Herz-Koordinaten */
export const SPOTS = {
  segelR: [-49, 4],
  taschenR: [-15, -12],
  rv: [-56, -32],
  rk: [-40, 32],
  lvh: [58, -34],
  lka: [48, 40],
  aorta: [6, -122],
  lungenarterie: [60, -86],
  lungenvenen: [98, -36],
  hohlvene: [-60, -112],
  scheidewand: [10, 30],
} as const satisfies Record<string, Pt>;
