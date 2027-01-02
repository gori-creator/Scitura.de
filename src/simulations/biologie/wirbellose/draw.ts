/** Zeichnungen „Wirbellose Tiere“: Baupläne von oben, Schnitte durch vier Tiere. */
import { mixColor, withAlpha, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { LEGS, type Inside, type Legged, type Organ } from './model';

type G = CanvasRenderingContext2D;
type Pt = readonly [number, number];
export const dot = (g: G, x: number, y: number, r: number, color: string): void => {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
  g.fill();
};
export const oval = (g: G, x: number, y: number, rx: number, ry: number, color: string | CanvasGradient, rot = 0): void => {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  g.fill();
};
export function line(g: G, pts: readonly Pt[], color: string, width: number): void {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
}
/** gewölbter Körper: oben hell, unten dunkel */
function shade(g: G, x: number, y: number, r: number, color: string): CanvasGradient {
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r * 1.1);
  gr.addColorStop(0, mixColor(color, '#ffffff', 0.35));
  gr.addColorStop(1, mixColor(color, '#000000', 0.25));
  return gr;
}

/* ---------- Bauplan von oben, Kopf oben ---------- */
const COLORS: Record<Legged, string> = { honigbiene: '#c98a1e', kreuzspinne: '#9a6b3c', flusskrebs: '#7d6a3a', kellerassel: '#7b838f', hundertfuesser: '#a9592b' };
/** Mitte jedes Körperabschnitts und halbe Breite, in Anteilen der Länge */
function bodyOf(k: Legged): { y: number; rx: number; ry: number }[] {
  if (k === 'honigbiene') return [{ y: -0.36, rx: 0.1, ry: 0.08 }, { y: -0.14, rx: 0.13, ry: 0.13 }, { y: 0.24, rx: 0.15, ry: 0.25 }];
  if (k === 'kreuzspinne') return [{ y: -0.2, rx: 0.13, ry: 0.15 }, { y: 0.18, rx: 0.22, ry: 0.25 }];
  if (k === 'flusskrebs') return [{ y: -0.2, rx: 0.13, ry: 0.24 }, ...Array.from({ length: 6 }, (_, i) => ({ y: 0.07 + i * 0.062, rx: 0.115 - i * 0.009, ry: 0.045 })), { y: 0.45, rx: 0.17, ry: 0.06 }];
  if (k === 'kellerassel') return [{ y: -0.4, rx: 0.1, ry: 0.06 }, ...Array.from({ length: 7 }, (_, i) => ({ y: -0.31 + i * 0.088, rx: 0.21 - Math.abs(i - 3) * 0.014, ry: 0.055 })), ...Array.from({ length: 4 }, (_, i) => ({ y: 0.3 + i * 0.045, rx: 0.14 - i * 0.028, ry: 0.032 }))];
  return [{ y: -0.45, rx: 0.06, ry: 0.045 }, ...Array.from({ length: 15 }, (_, i) => ({ y: -0.39 + i * 0.056, rx: 0.056, ry: 0.032 })), { y: 0.45, rx: 0.035, ry: 0.03 }];
}
function legY(k: Legged, i: number): number {
  if (k === 'honigbiene') return -0.22 + i * 0.08;
  if (k === 'kreuzspinne') return -0.29 + i * 0.06;
  if (k === 'flusskrebs') return -0.32 + i * 0.07;
  if (k === 'kellerassel') return -0.31 + i * 0.088;
  return -0.39 + i * 0.056;
}
/** Bauplan mit laufenden Beinen; gibt die Fußpunkte zum Beschriften zurück */
export function planTop(v: PanelView, k: Legged, cx: number, cy: number, s: number, t: number): { x: number; y: number; n: number }[] {
  const g = v.g;
  const c = COLORS[k];
  const leg = v.th.series[1]!;
  const { pairs, antennae } = LEGS[k];
  const reach = k === 'kreuzspinne' ? 0.48 : k === 'flusskrebs' ? 0.36 : k === 'kellerassel' ? 0.33 : k === 'hundertfuesser' ? 0.19 : 0.36;
  const feet: { x: number; y: number; n: number }[] = [];
  for (let i = 0; i < pairs; i++)
    for (const side of [-1, 1] as const) {
      const claw = k === 'flusskrebs' && i === 0;
      const swing = claw ? 0 : Math.sin(t * 3 - i * (k === 'hundertfuesser' ? 0.9 : 1.6) + (side > 0 ? Math.PI : 0)) * 0.025;
      const fan = k === 'hundertfuesser' || k === 'kellerassel' ? (i - pairs / 2) * 0.006 : (i - (pairs - 1) / 2) * (k === 'kreuzspinne' ? 0.17 : 0.12);
      const y0 = cy + legY(k, i) * s;
      const x1 = cx + side * reach * 0.6 * s;
      const y1 = y0 + (fan * 0.45 - (k === 'hundertfuesser' ? 0 : 0.04)) * s;
      const x2 = cx + side * reach * s * (claw ? 0.72 : 1);
      const y2 = claw ? y0 - 0.2 * s : y0 + (fan + swing) * s;
      const wd = Math.max(1.6, s * (claw ? 0.028 : k === 'hundertfuesser' ? 0.011 : 0.016));
      line(g, [[cx, y0], [x1, y1], [x2, y2]], leg, wd);
      if (claw) {
        oval(g, x2, y2 - 0.07 * s, 0.045 * s, 0.085 * s, leg, side * 0.12);
        line(g, [[x2, y2 - 0.16 * s], [x2 - side * 0.01 * s, y2 - 0.08 * s]], v.th.dark ? '#10161f' : '#ffffff', 2);
      }
      feet.push({ x: x2, y: claw ? y2 - 0.1 * s : y0 + fan * s, n: i * 2 + (side < 0 ? 1 : 2) });
    }
  const head = bodyOf(k)[0]!;
  for (let i = 0; i < antennae; i++)
    for (const side of [-1, 1]) line(g, [[cx + side * 0.03 * s, cy + (head.y - head.ry * 0.8) * s], [cx + side * (antennae > 1 ? 0.035 + i * 0.035 : 0.08) * s, cy + (head.y - head.ry - 0.06) * s], [cx + side * (antennae > 1 ? 0.045 + i * 0.08 : 0.13) * s, cy + (head.y - head.ry - (antennae > 1 ? 0.08 + i * 0.09 : 0.15)) * s]], v.th.series[0]!, Math.max(1.5, s * 0.009));
  for (const p of [...bodyOf(k)].reverse()) {
    oval(g, cx, cy + p.y * s, p.rx * s, p.ry * s, shade(g, cx, cy + p.y * s, Math.max(p.rx, p.ry) * s, c));
    g.strokeStyle = mixColor(c, '#000000', 0.45);
    g.lineWidth = 1.2;
    g.stroke();
  }
  return feet;
}

/* ---------- Schnitt von der Seite, Kopf rechts ---------- */
const SKIN = { regenwurm: '#c98378', weinbergschnecke: '#c9b48c', kreuzspinne: '#a97c4e', flusskrebs: '#8d7a4a' } as const;
const BLOOD = '#d2453f';
const NERVE = '#e0b11c';
const GUT = '#9c8b6a';
/** Farben der vier Organsysteme, auch für die Knöpfe */
export const organColor = (v: PanelView, o: Organ): string => (o === 'halt' ? v.th.series[4]! : o === 'atmung' ? v.th.series[0]! : o === 'kreislauf' ? v.th.series[1]! : v.th.series[3]!);

export function section(v: PanelView, k: Inside, on: Organ, r: Rect): void {
  const g = v.g;
  const s = Math.min(r.w / 2.06, r.h / 1.16);
  const ox = r.x + r.w / 2;
  const oy = r.y + r.h / 2;
  const P = (x: number, y: number): Pt => [ox + x * s, oy + y * s];
  const t = v.still ? 0.4 : v.time;
  const skin = SKIN[k];
  const inside = mixColor(skin, v.th.dark ? '#1b222d' : '#ffffff', 0.62);
  const a = (o: Organ, c: string): string => (on === o ? c : withAlpha(c, 0.3));
  const w = (o: Organ, n: number): number => s * n * (on === o ? 1.5 : 1);
  const beat = 1 + 0.16 * Math.sin(t * 5);
  const shape = (pts: readonly Pt[], fill: string, edge: string, width: number): void => {
    g.beginPath();
    pts.forEach(([x, y], i) => {
      const n = pts[(i + 1) % pts.length]!;
      const p = pts[(i + pts.length - 1) % pts.length]!;
      const m0: Pt = [(p[0] + x) / 2, (p[1] + y) / 2];
      const m1: Pt = [(x + n[0]) / 2, (y + n[1]) / 2];
      if (!i) g.moveTo(...P(...m0));
      g.quadraticCurveTo(...P(x, y), ...P(...m1));
    });
    g.closePath();
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = edge;
    g.lineWidth = width;
    g.stroke();
  };
  const edge = on === 'halt' ? organColor(v, 'halt') : mixColor(skin, '#000000', 0.25);
  const ew = on === 'halt' ? s * 0.035 : s * 0.018;
  const path = (pts: readonly Pt[], c: string, n: number): void => line(g, pts.map(([x, y]) => P(x, y)), c, n);
  const ball = (x: number, y: number, rx: number, ry: number, c: string): void => oval(g, ...P(x, y), rx * s, ry * s, c);

  if (k === 'regenwurm') {
    shape([[-1, 0], [-0.9, -0.2], [-0.5, -0.22], [0, -0.22], [0.5, -0.22], [0.85, -0.2], [1.02, 0], [0.85, 0.2], [0.5, 0.22], [0, 0.22], [-0.5, 0.22], [-0.9, 0.2]], inside, on === 'atmung' ? organColor(v, 'atmung') : edge, on === 'atmung' ? s * 0.04 : ew);
    for (let i = -8; i <= 8; i++) {
      path([[i * 0.1, -0.2], [i * 0.1, 0.2]], on === 'halt' ? withAlpha(organColor(v, 'halt'), 0.75) : withAlpha(mixColor(skin, '#000000', 0.2), 0.35), s * 0.01);
      if (on === 'halt') ball(i * 0.1 + 0.05, 0.1, 0.03, 0.045, withAlpha('#58a6e0', 0.75));
      path([[i * 0.1 + 0.05, 0.215], [i * 0.1 + 0.035, 0.26]], mixColor(skin, '#000000', 0.5), s * 0.008);
    }
    path([[-0.95, 0], [0.5, 0], [0.72, 0], [0.97, 0.02]], a('halt', GUT).replace(/^#.*/, withAlpha(GUT, 0.55)), s * 0.085);
    path([[-0.92, -0.14], [0.86, -0.14]], a('kreislauf', BLOOD), w('kreislauf', 0.018));
    path([[-0.92, 0.12], [0.8, 0.12]], a('kreislauf', BLOOD), w('kreislauf', 0.014));
    for (let i = 0; i < 5; i++) {
      const x = 0.42 + i * 0.07;
      path([[x, -0.14], [x + 0.02, 0], [x, 0.12]], a('kreislauf', BLOOD), w('kreislauf', 0.018) * (on === 'kreislauf' ? beat : 1));
    }
    path([[-0.95, 0.17], [0.78, 0.17], [0.86, 0.05], [0.84, -0.06]], a('nerven', NERVE), w('nerven', 0.016));
    for (let i = -9; i <= 7; i++) ball(i * 0.1 + 0.05, 0.17, 0.02, 0.02, a('nerven', NERVE));
    ball(0.84, -0.08, 0.04, 0.03, a('nerven', NERVE));
    if (on === 'atmung') oxygen(v, Array.from({ length: 14 }, (_, i) => [P(-0.85 + i * 0.13, i % 2 ? 0.4 : -0.4), P(-0.85 + i * 0.13, i % 2 ? 0.14 : -0.14)] as const), t, s);
  } else if (k === 'weinbergschnecke') {
    shape([[-0.95, 0.5], [-0.75, 0.36], [-0.2, 0.3], [0.35, 0.22], [0.62, 0.02], [0.86, 0.02], [0.94, 0.2], [0.8, 0.42], [0.7, 0.52], [0, 0.54]], inside, mixColor(skin, '#000000', 0.25), s * 0.018);
    path([[0.72, 0.06], [0.8, -0.24]], mixColor(skin, '#000000', 0.15), s * 0.035);
    path([[0.82, 0.06], [0.96, -0.18]], mixColor(skin, '#000000', 0.15), s * 0.035);
    ball(0.8, -0.26, 0.03, 0.03, '#2a2320');
    ball(0.97, -0.2, 0.03, 0.03, '#2a2320');
    // Haus mit Windung
    const shell = '#b0763c';
    ball(-0.14, -0.08, 0.52, 0.44, on === 'halt' ? withAlpha(organColor(v, 'halt'), 0.55) : withAlpha(shell, 0.42));
    g.strokeStyle = on === 'halt' ? organColor(v, 'halt') : mixColor(shell, '#000000', 0.2);
    g.lineWidth = on === 'halt' ? s * 0.035 : s * 0.018;
    g.stroke();
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const [x, y] = P(-0.24 + Math.cos(u * 12) * 0.34 * (1 - u), -0.06 + Math.sin(u * 12) * 0.3 * (1 - u));
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.strokeStyle = withAlpha(mixColor(shell, '#000000', 0.3), 0.6);
    g.stroke();
    path([[0.9, 0.24], [0.6, 0.26], [0.2, 0.2], [-0.1, 0.05], [-0.3, -0.1], [-0.05, -0.2], [0.24, 0.05]], withAlpha(GUT, 0.6), s * 0.06);
    ball(0.18, -0.16, 0.19, 0.13, a('atmung', '#7fb9e6'));
    path([[0.33, -0.13], [0.45, -0.1]], a('atmung', '#3f86c6'), s * 0.03);
    for (let i = 0; i < 4; i++) path([[0.06 + i * 0.07, -0.26], [0.1 + i * 0.07, -0.08]], a('atmung', BLOOD), s * 0.009);
    path([[-0.02, -0.16], [-0.16, -0.1], [-0.2, 0.2], [0.5, 0.32], [0.78, 0.2]], a('kreislauf', BLOOD), w('kreislauf', 0.016));
    ball(-0.03, -0.18, 0.06 * (on === 'kreislauf' ? beat : 1), 0.06 * (on === 'kreislauf' ? beat : 1), a('kreislauf', BLOOD));
    path([[0.66, 0.16], [0.5, 0.42], [-0.6, 0.44]], a('nerven', NERVE), w('nerven', 0.015));
    path([[0.66, 0.16], [0.74, 0.02], [0.8, -0.2]], a('nerven', NERVE), w('nerven', 0.012));
    for (const [x, y] of [[0.66, 0.14], [0.6, 0.24], [0.7, 0.28]] as const) ball(x, y, 0.045, 0.04, a('nerven', NERVE));
    if (on === 'atmung') oxygen(v, Array.from({ length: 5 }, (_, i) => [P(0.64, -0.2 + i * 0.05), P(0.18, -0.16 + i * 0.01)] as const), t, s);
  } else if (k === 'kreuzspinne') {
    for (let i = 0; i < 4; i++) path([[0.42 + i * 0.07, 0.1], [0.3 + i * 0.24 - 0.12, -0.34 + Math.abs(i - 1.5) * 0.06], [0.1 + i * 0.3, 0.52]], on === 'halt' ? organColor(v, 'halt') : mixColor(skin, '#000000', 0.2), s * (on === 'halt' ? 0.035 : 0.028));
    shape([[-0.98, 0.08], [-0.9, -0.28], [-0.55, -0.48], [-0.1, -0.36], [0.12, 0.02], [-0.05, 0.3], [-0.5, 0.42], [-0.86, 0.3]], inside, edge, ew);
    shape([[0.12, 0.06], [0.2, -0.18], [0.5, -0.24], [0.78, -0.08], [0.82, 0.1], [0.6, 0.22], [0.24, 0.2]], inside, edge, ew);
    path([[0.8, 0.08], [0.5, 0.02], [0.1, 0.02], [-0.4, 0.02], [-0.92, 0.12]], withAlpha(GUT, 0.6), s * 0.06);
    path([[-0.78, -0.24], [-0.5, -0.32], [-0.15, -0.22], [0.1, -0.04], [0.45, -0.12]], a('kreislauf', BLOOD), w('kreislauf', 0.022));
    ball(-0.46, -0.31, 0.24, 0.05 * (on === 'kreislauf' ? beat : 1), a('kreislauf', BLOOD));
    for (let i = 0; i < 7; i++) path([[-0.18 + i * 0.022, 0.26 - i * 0.012], [-0.3 + i * 0.022, 0.12 - i * 0.012]], a('atmung', '#3f86c6'), s * 0.012);
    ball(0.48, 0.12, 0.14, 0.06, a('nerven', NERVE));
    ball(0.58, -0.02, 0.07, 0.05, a('nerven', NERVE));
    path([[0.4, 0.12], [0.1, 0.1], [-0.5, 0.2]], a('nerven', NERVE), w('nerven', 0.014));
    for (let i = 0; i < 3; i++) ball(-0.88 + i * 0.05, 0.32 + i * 0.03, 0.04, 0.03, mixColor(skin, '#000000', 0.3));
    for (const [x, y] of [[0.72, -0.1], [0.64, -0.16]] as const) ball(x, y, 0.022, 0.022, '#1d1713');
    if (on === 'atmung') oxygen(v, Array.from({ length: 5 }, (_, i) => [P(-0.34 + i * 0.07, 0.56), P(-0.28 + i * 0.04, 0.22)] as const), t, s);
  } else {
    for (let i = 0; i < 4; i++) path([[0.2 + i * 0.1, 0.16], [0.16 + i * 0.13, 0.34], [0.1 + i * 0.14, 0.54]], on === 'halt' ? organColor(v, 'halt') : mixColor(skin, '#000000', 0.2), s * 0.03);
    shape([[-0.98, 0.3], [-0.9, 0.1], [-0.6, -0.1], [-0.15, -0.2], [0.3, -0.26], [0.66, -0.16], [0.88, -0.02], [0.7, 0.18], [0.2, 0.22], [-0.3, 0.16], [-0.66, 0.16], [-0.86, 0.34]], inside, edge, ew);
    for (let i = 0; i < 5; i++) path([[-0.14 - i * 0.14, -0.17 + i * 0.045], [-0.16 - i * 0.14, 0.15]], withAlpha(mixColor(skin, '#000000', 0.3), 0.6), s * 0.014);
    path([[0.72, -0.1], [1, -0.4]], mixColor(skin, '#000000', 0.1), s * 0.014);
    path([[0.74, -0.06], [1.02, -0.22]], mixColor(skin, '#000000', 0.1), s * 0.014);
    // Schere
    path([[0.56, 0.16], [0.8, 0.3]], mixColor(skin, '#000000', 0.15), s * 0.05);
    ball(0.9, 0.34, 0.13, 0.06, mixColor(skin, '#000000', 0.1));
    path([[0.5, 0.08], [0.56, -0.04], [0.3, -0.06], [-0.3, 0], [-0.9, 0.2]], withAlpha(GUT, 0.6), s * 0.055);
    path([[0.06, -0.17], [-0.4, -0.08], [-0.86, 0.12]], a('kreislauf', BLOOD), w('kreislauf', 0.016));
    path([[0.2, -0.17], [0.6, -0.1]], a('kreislauf', BLOOD), w('kreislauf', 0.016));
    ball(0.12, -0.16, 0.09 * (on === 'kreislauf' ? beat : 1), 0.055 * (on === 'kreislauf' ? beat : 1), a('kreislauf', BLOOD));
    for (let i = 0; i < 6; i++) ball(0.12 + i * 0.075, 0.07, 0.03, 0.09, a('atmung', '#5a9fd8'));
    path([[0.7, 0], [0.56, 0.17], [-0.3, 0.12], [-0.85, 0.24]], a('nerven', NERVE), w('nerven', 0.015));
    ball(0.7, -0.03, 0.045, 0.035, a('nerven', NERVE));
    for (let i = 0; i < 9; i++) ball(0.5 - i * 0.14, 0.165 - Math.min(i, 5) * 0.008 + Math.max(0, i - 6) * 0.03, 0.022, 0.022, a('nerven', NERVE));
    ball(0.72, -0.13, 0.03, 0.03, '#1d1713');
    if (on === 'atmung') oxygen(v, Array.from({ length: 5 }, (_, i) => [P(-0.05 + i * 0.1, 0.42), P(0.1 + i * 0.08, 0.08)] as const), t, s);
  }
}
/** Sauerstoffteilchen wandern zu den Atmungsorganen */
function oxygen(v: PanelView, ways: readonly (readonly [Pt, Pt])[], t: number, s: number): void {
  ways.forEach(([p, q], i) => {
    const u = (t * 0.35 + i * 0.37) % 1;
    const x = p[0] + (q[0] - p[0]) * u;
    const y = p[1] + (q[1] - p[1]) * u;
    dot(v.g, x - s * 0.013, y, s * 0.02, '#e2504a');
    dot(v.g, x + s * 0.013, y, s * 0.02, '#e2504a');
  });
}
