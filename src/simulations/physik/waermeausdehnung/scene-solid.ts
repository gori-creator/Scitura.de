/** Ansicht „Feste Körper“: Stäbe und Bimetall, doppelte Länge, Platte mit Loch, Teilchenbild. */
import { softShadow, withAlpha, type Rect } from '../../../sim-core';
import { arrow, chips, dot, fx, layout, legend, nf, say, segment, text, values, type Row, type View } from './common';
import { axes, curve, point } from './graph';
import { ALPHA, lengthChange, T0, type SolidId } from './physics';
import { NAMES } from './tasks';
import { footer } from './tiles';

export type SolidView = 'stab' | 'laenge' | 'loch' | 'teilchen';
export interface SolidState {
  view: SolidView;
  mat: SolidId;
  t: number;
  L0: number;
  /** Zeit der Teilchenschwingung (s). */
  time: number;
}

export const MATERIALS: readonly SolidId[] = ['aluminium', 'copper', 'steel', 'glass', 'invar'];
/** Vergrößerung der Längenänderung in den Zeichnungen. */
export const ROD_ZOOM = 400;
export const PLATE_ZOOM = 100;
export const PARTICLE_ZOOM = 100;
/** Platte mit Loch (Maße bei 20 °C in mm). */
export const PLATE = { side: 200, hole: 80 };

export function materialColor(v: View, m: SolidId): string {
  const s = v.th.series;
  return { aluminium: s[0]!, copper: s[1]!, steel: v.th.muted, glass: s[3]!, invar: s[2]!, concrete: v.th.muted }[m];
}

const name = (v: View, m: SolidId): string => {
  const n = NAMES[m][v.lang];
  return n.charAt(0).toUpperCase() + n.slice(1);
};
const shown = (v: View, x: number, d: number): string => (v.hidden ? '?' : fx(v, x, d));

export function drawSolids(v: View, r: Rect, s: SolidState): void {
  chips(v, r.x + 8, r.y + 6, r.w - 16, [
    { id: 'fv-stab', label: say(v, 'Stab und Bimetall', 'Rod and bimetal'), active: s.view === 'stab' },
    { id: 'fv-laenge', label: say(v, 'Doppelte Länge', 'Double length'), active: s.view === 'laenge' },
    { id: 'fv-loch', label: say(v, 'Platte mit Loch', 'Plate with hole'), active: s.view === 'loch' },
    { id: 'fv-teilchen', label: say(v, 'Teilchen', 'Particles'), active: s.view === 'teilchen' },
  ], 36);
  if (s.view === 'laenge') drawLength(v, r, s);
  else if (s.view === 'loch') drawPlate(v, r, s);
  else if (s.view === 'teilchen') drawParticles(v, r, s);
  else drawRods(v, r, s);
}

/** Metallstab mit Glanzstreifen. */
function bar(v: View, x: number, y: number, w: number, h: number, color: string): void {
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(color, 0.75);
  g.fillRect(x, y, w, h);
  g.fillStyle = withAlpha(v.th.bg, 0.45);
  g.fillRect(x, y + h * 0.2, w, h * 0.22);
  g.strokeStyle = v.th.text;
  g.lineWidth = 1;
  g.strokeRect(x, y, w, h);
  g.restore();
}

function wall(v: View, x: number, y: number, h: number): void {
  v.g.fillStyle = withAlpha(v.th.text, 0.35);
  v.g.fillRect(x - 8, y, 8, h);
  for (let yy = y; yy < y + h; yy += 9) segment(v, x - 14, yy + 2, x - 8, yy + 8, withAlpha(v.th.text, 0.4), 1);
}

function drawRods(v: View, r: Rect, s: SolidState): void {
  const L = layout(v, r, 44, { a: 0.34, b: 0.27, t: 0.19 });
  const dT = s.t - T0;
  const a = L.a;
  const other: SolidId = s.mat === 'steel' ? 'aluminium' : 'steel';
  const x0 = a.x + 16;
  const base = (a.w - 26) / 1.8;
  text(v, say(v, `Längenänderung ${ROD_ZOOM}-fach vergrößert`, `change in length magnified ${ROD_ZOOM} times`), x0, a.y + 13, { size: 12, color: v.th.muted });
  const rodsTop = a.y + 22;
  [s.mat, other].forEach((m, i) => {
    const y = rodsTop + i * 36 + 16;
    text(v, name(v, m), x0, y - 4, { size: 12, weight: 700 });
    bar(v, x0, y, base * (1 + ALPHA[m] * dT * ROD_ZOOM), 13, materialColor(v, m));
  });
  segment(v, x0 + base, rodsTop + 8, x0 + base, rodsTop + 72, v.th.text, 1.2, [4, 3]);
  text(v, `${nf(v, T0)}\u00a0°C`, x0 + base, rodsTop + 86, { size: 12, color: v.th.muted, align: 'center' });
  wall(v, x0, rodsTop + 8, 62);

  // Bimetall: oben das gewählte Material, unten der Vergleichsstoff
  const by = rodsTop + 96;
  const room = a.y + a.h - by;
  const bl = base * 1.2;
  const diff = v.hidden ? 0 : (ALPHA[s.mat] - ALPHA[other]) * dT;
  const bend = Math.max(-1, Math.min(1, diff * 1000)) * Math.min(34, Math.max(8, room * 0.3));
  const mid = by + Math.min(40, room * 0.45);
  text(v, say(v, `Bimetall: oben ${name(v, s.mat)}, unten ${name(v, other)}`, `Bimetal: ${name(v, s.mat)} on top, ${name(v, other)} below`), x0, by + 4, { size: 12, weight: 700 });
  const g = v.g;
  g.save();
  g.lineWidth = 8;
  for (const [off, m] of [
    [-4, s.mat],
    [4, other],
  ] as const) {
    g.strokeStyle = materialColor(v, m);
    g.beginPath();
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const x = x0 + bl * u;
      const y = mid + off + bend * u * u;
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.stroke();
  }
  g.restore();
  wall(v, x0, mid - 16, 32);
  heatMark(v, x0 + bl * 0.45, Math.min(a.y + a.h, mid + Math.max(34, bend + 30)), s.t);
  if (bend !== 0) text(v, say(v, 'Biegung übertrieben', 'bending exaggerated'), a.x + a.w - 4, by + 20, { size: 12, color: v.th.muted, align: 'right' });

  drawDeltaChart(v, L.b, s);
  values(
    v,
    L.t,
    MATERIALS.map((m) => ({
      label: `${name(v, m)}: α = ${fx(v, ALPHA[m] * 1e6, 1)}\u00a0·\u00a010⁻⁶\u00a01/K`,
      value: `${shown(v, lengthChange(ALPHA[m], s.L0, dT) * 1000, 2)}\u00a0mm`,
      color: materialColor(v, m),
      strong: m === s.mat,
    })),
  );
  footer(
    v,
    L.foot,
    v.hidden
      ? { text: say(v, 'Überlege zuerst: Wie ändern sich die Stäbe, und was macht das Bimetall?', 'Think first: how do the rods change, and what does the bimetal do?'), tone: 'info' }
      : {
      text: say(v, `Alle Stoffe wachsen um ΔL = α · L₀ · ΔT. Beim Bimetall liegt die Schicht mit dem größeren α außen am Bogen. α-Werte sind Richtwerte.`, `Every material grows by ΔL = α · L₀ · ΔT. In a bimetal the layer with the larger α is on the outside of the curve. The α values are typical values.`),
      tone: 'info',
    },
    ['rods', 'bimetal', 'pipe', 'loop'],
  );
}

/** Flamme beim Erwärmen (Teelichter als Foto), Schneeflocke beim Abkühlen. */
function heatMark(v: View, x: number, floor: number, t: number): void {
  const g = v.g;
  if (t > T0 + 5) {
    const tea = v.image('tealights');
    if (tea) {
      const crop = { x: 15, y: 50, w: 481, h: 90 };
      const w = 130;
      const h = (w * crop.h) / crop.w;
      g.drawImage(tea, crop.x, crop.y, crop.w, crop.h, x - w / 2, floor - h, w, h);
      return;
    }
    for (const dx of [-30, 0, 30]) {
      g.fillStyle = withAlpha(v.th.series[1]!, 0.8);
      g.beginPath();
      g.moveTo(x + dx - 6, floor);
      g.quadraticCurveTo(x + dx - 7, floor - 10, x + dx, floor - 18);
      g.quadraticCurveTo(x + dx + 7, floor - 10, x + dx + 6, floor);
      g.fill();
    }
  } else if (t < T0 - 5) {
    for (const dx of [-28, 0, 28])
      for (let k = 0; k < 3; k++) {
        const an = (k * Math.PI) / 3;
        segment(v, x + dx - 8 * Math.cos(an), floor - 10 - 8 * Math.sin(an), x + dx + 8 * Math.cos(an), floor - 10 + 8 * Math.sin(an), v.th.series[0]!, 1.8);
      }
  }
}

/** Δl über ϑ für alle Stoffe (Länge L₀). */
function drawDeltaChart(v: View, b: Rect, s: SolidState): void {
  const max = lengthChange(ALPHA.aluminium, s.L0, 80) * 1000;
  const lh = legend(v, b.x + 4, b.y, b.w - 8, MATERIALS.map((m) => ({ label: name(v, m), color: materialColor(v, m) })));
  const ax = axes(v, { x: b.x, y: b.y + lh + 2, w: b.w, h: b.h - lh - 2 }, {
    xMin: -20,
    xMax: 100,
    yMin: -max / 2,
    yMax: max,
    xLabel: say(v, 'ϑ in °C', 'ϑ in °C'),
    yLabel: say(v, `ΔL in mm (L₀ = ${nf(v, s.L0)}\u00a0m)`, `ΔL in mm (L₀ = ${nf(v, s.L0)}\u00a0m)`),
    yDigits: max < 4 ? 1 : 0,
  });
  for (const m of MATERIALS) curve(v, ax, (t) => lengthChange(ALPHA[m], s.L0, t - T0) * 1000, -20, 100, materialColor(v, m), m === s.mat ? 4 : 1.8);
  point(v, ax, s.t, lengthChange(ALPHA[s.mat], s.L0, s.t - T0) * 1000, materialColor(v, s.mat));
}

function drawLength(v: View, r: Rect, s: SolidState): void {
  const L = layout(v, r, 44, { a: 0.3, b: 0.3, t: 0.14 });
  const a = L.a;
  const dT = s.t - T0;
  const al = ALPHA[s.mat];
  const x0 = a.x + 16;
  const unitLen = (a.w - 40) / 2.6;
  const top = a.y + Math.max(8, (a.h - 150) / 2);
  text(v, say(v, `${name(v, s.mat)}, ${ROD_ZOOM}-fach vergrößert`, `${name(v, s.mat)}, magnified ${ROD_ZOOM} times`), x0, top + 12, { size: 12, color: v.th.muted });
  [1, 2].forEach((k, i) => {
    const y = top + 36 + i * 58;
    const len = unitLen * k;
    const ext = len * al * dT * ROD_ZOOM;
    text(v, `${k === 2 ? '2 · ' : ''}L₀ = ${nf(v, k * s.L0)}\u00a0m`, x0, y - 6, { size: 13, weight: 700 });
    bar(v, x0, y, len + ext, 16, materialColor(v, s.mat));
    segment(v, x0 + len, y - 4, x0 + len, y + 24, v.th.text, 1.2, [4, 3]);
    const mm = lengthChange(al, k * s.L0, dT) * 1000;
    text(v, `ΔL = ${shown(v, mm, 2)}\u00a0mm`, x0 + len, y + 38, { size: 13, weight: 700, color: v.th.series[1]!, align: 'center' });
  });
  wall(v, x0, top + 30, 80);

  const max = Math.max(1e-6, lengthChange(al, 2 * s.L0, 80) * 1000);
  const ax = axes(v, L.b, {
    xMin: 0,
    xMax: 2 * s.L0,
    yMin: -max / 2,
    yMax: max,
    xLabel: say(v, 'Länge L₀ in m', 'length L₀ in m'),
    yLabel: say(v, `ΔL in mm bei ΔT = ${nf(v, dT)}\u00a0K`, `ΔL in mm for ΔT = ${nf(v, dT)}\u00a0K`),
    yDigits: max < 4 ? 1 : 0,
  });
  curve(v, ax, (x) => lengthChange(al, x, dT) * 1000, 0, 2 * s.L0, materialColor(v, s.mat), 3.5);
  point(v, ax, s.L0, lengthChange(al, s.L0, dT) * 1000, v.th.series[1]!);
  point(v, ax, 2 * s.L0, lengthChange(al, 2 * s.L0, dT) * 1000, v.th.series[1]!);
  values(v, L.t, [
    { label: say(v, `Stab ${nf(v, s.L0)}\u00a0m: ΔL`, `rod ${nf(v, s.L0)}\u00a0m: ΔL`), value: `${shown(v, lengthChange(al, s.L0, dT) * 1000, 2)}\u00a0mm` },
    { label: say(v, `Stab ${nf(v, 2 * s.L0)}\u00a0m: ΔL`, `rod ${nf(v, 2 * s.L0)}\u00a0m: ΔL`), value: `${shown(v, lengthChange(al, 2 * s.L0, dT) * 1000, 2)}\u00a0mm` },
    { label: say(v, 'je Meter (beide gleich)', 'per metre (same for both)'), value: `${shown(v, al * dT * 1000, 3)}\u00a0mm/m`, strong: true },
  ]);
  footer(
    v,
    L.foot,
    { text: say(v, 'Falsch wäre: „Beide Stäbe werden gleich viel länger.“ Jeder Meter dehnt sich gleich stark, deshalb wird der doppelt so lange Stab doppelt so viel länger.', 'Wrong: “both rods grow by the same amount.” Every metre expands equally, so the rod twice as long grows twice as much.'), tone: 'no' },
    ['loop', 'pipe', 'rods'],
  );
}

function drawPlate(v: View, r: Rect, s: SolidState): void {
  const L = layout(v, r, 44, { a: 0.32, b: 0.27, t: 0.17 });
  const a = L.a;
  const dT = s.t - T0;
  const al = ALPHA[s.mat];
  const k = 1 + al * dT * PLATE_ZOOM;
  const side = Math.max(60, Math.min(a.h - 42, a.w - 40) / 1.22);
  const cx = a.x + a.w / 2;
  const cy = a.y + (a.h - 24) / 2;
  const g = v.g;
  const plate = (size: number, fill: string | null, dash: number[]) => {
    g.save();
    g.beginPath();
    g.rect(cx - size / 2, cy - size / 2, size, size);
    g.moveTo(cx + (size * PLATE.hole) / PLATE.side / 2, cy);
    g.arc(cx, cy, (size * PLATE.hole) / PLATE.side / 2, 0, Math.PI * 2, true);
    if (fill) {
      g.fillStyle = fill;
      g.fill('evenodd');
    }
    g.strokeStyle = v.th.text;
    g.lineWidth = dash.length ? 1.5 : 2;
    g.setLineDash(dash);
    g.stroke();
    g.restore();
  };
  g.save();
  softShadow(g, v.th.dark, 8, 3);
  plate(side * k, withAlpha(materialColor(v, s.mat), 0.55), []);
  g.restore();
  plate(side, null, [6, 4]);
  text(v, say(v, `gestrichelt: 20\u00a0°C · ${PLATE_ZOOM}-fach vergrößert`, `dashed: 20\u00a0°C · magnified ${PLATE_ZOOM} times`), cx, a.y + a.h - 4, { size: 12, color: v.th.muted, align: 'center' });

  const change = (len: number, t: number) => lengthChange(al, len, t - T0);
  const max = Math.max(change(PLATE.side, 100), 0.001);
  const lh = legend(v, L.b.x + 4, L.b.y, L.b.w - 8, [
    { label: say(v, 'Kante der Platte', 'edge of the plate'), color: v.th.series[0]! },
    { label: say(v, 'Durchmesser des Lochs', 'diameter of the hole'), color: v.th.series[1]! },
  ]);
  const ax = axes(v, { x: L.b.x, y: L.b.y + lh, w: L.b.w, h: L.b.h - lh }, { xMin: -20, xMax: 100, yMin: -max / 2, yMax: max, xLabel: 'ϑ in °C', yLabel: say(v, 'Änderung in mm', 'change in mm'), yDigits: 2 });
  curve(v, ax, (t) => change(PLATE.side, t), -20, 100, v.th.series[0]!);
  curve(v, ax, (t) => change(PLATE.hole, t), -20, 100, v.th.series[1]!);
  point(v, ax, s.t, change(PLATE.side, s.t), v.th.series[0]!);
  point(v, ax, s.t, change(PLATE.hole, s.t), v.th.series[1]!);
  values(v, L.t, [
    { label: say(v, `Kante bei 20\u00a0°C: ${nf(v, PLATE.side)}\u00a0mm, jetzt`, `edge at 20\u00a0°C: ${nf(v, PLATE.side)}\u00a0mm, now`), value: `${shown(v, PLATE.side + change(PLATE.side, s.t), 3)}\u00a0mm`, color: v.th.series[0]! },
    { label: say(v, `Loch bei 20\u00a0°C: ${nf(v, PLATE.hole)}\u00a0mm, jetzt`, `hole at 20\u00a0°C: ${nf(v, PLATE.hole)}\u00a0mm, now`), value: `${shown(v, PLATE.hole + change(PLATE.hole, s.t), 3)}\u00a0mm`, color: v.th.series[1]!, strong: true },
    { label: say(v, `Material: ${name(v, s.mat)}, α`, `material: ${name(v, s.mat)}, α`), value: `${fx(v, al * 1e6, 1)}\u00a0·\u00a010⁻⁶\u00a01/K` },
  ]);
  footer(
    v,
    L.foot,
    v.hidden
      ? { text: say(v, 'Was passiert mit dem Loch? Überlege, bevor du nachsiehst.', 'What happens to the hole? Think before you look.'), tone: 'info' }
      : {
          text: say(v, 'Falsch wäre: „Das Loch wird kleiner, weil das Metall nach innen wächst.“ Alle Längen wachsen im gleichen Verhältnis, auch der Lochrand.', 'Wrong: “the hole gets smaller because the metal grows inwards.” All lengths grow in the same proportion, including the rim of the hole.'),
          tone: 'no',
        },
    ['jar', 'ballRing', 'rods'],
  );
}

/** Gitter aus Teilchen; Abstand `d`, Radius `rad`, Schwingweite `amp`. */
function lattice(v: View, cx: number, cy: number, n: number, d: number, rad: number, amp: number, time: number): void {
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const ph = (i * 7 + j * 13) % 11;
      const x = cx + (j - (n - 1) / 2) * d + amp * Math.sin(time * 9 + ph);
      const y = cy + (i - (n - 1) / 2) * d + amp * Math.cos(time * 11 + ph * 2);
      dot(v, x, y, v.th.series[0]!, rad);
    }
}

function drawParticles(v: View, r: Rect, s: SolidState): void {
  const L = layout(v, r, 44, { a: 0.3, b: 0.25, t: 0.21 });
  const a = L.a;
  const dT = s.t - T0;
  const al = ALPHA[s.mat];
  const n = 5;
  const half = a.w / 2;
  const d = Math.max(12, Math.min(half / (n + 1.2), (a.h - 44) / (n + 0.8)));
  const rad = d * 0.3;
  const k = 1 + al * dT * PARTICLE_ZOOM;
  const amp = (t: number) => d * 0.07 * Math.max(0, (t + 273.15) / 293.15) ** 2;
  const cy = a.y + 20 + (a.h - 40) / 2;
  text(v, `20\u00a0°C`, a.x + half / 2, a.y + 13, { size: 13, weight: 700, align: 'center' });
  text(v, `${nf(v, s.t)}\u00a0°C`, a.x + half * 1.5, a.y + 13, { size: 13, weight: 700, align: 'center', color: v.th.series[1]! });
  lattice(v, a.x + half / 2, cy, n, d, rad, amp(20), s.time);
  lattice(v, a.x + half * 1.5, cy, n, d * k, rad, amp(s.t), s.time);
  text(v, say(v, `Abstände ${PARTICLE_ZOOM}-fach, Schwingung übertrieben`, `spacing ${PARTICLE_ZOOM} times, vibration exaggerated`), a.x + a.w / 2, a.y + a.h - 2, { size: 12, color: v.th.muted, align: 'center' });

  // Das falsche Bild daneben, durchgestrichen
  const b = L.b;
  text(v, say(v, 'So ist es NICHT: Teilchen wachsen', 'NOT like this: particles growing'), b.x + b.w / 2, b.y + 14, { size: 13, weight: 700, color: v.th.series[1]!, align: 'center' });
  const bd = Math.max(12, Math.min((b.h - 36) / 3.4, b.w / 9));
  const by = b.y + 24 + (b.h - 26) / 2;
  lattice(v, b.x + b.w * 0.27, by, 3, bd, bd * 0.28, 0, 0);
  arrow(v, b.x + b.w * 0.44, by, b.x + b.w * 0.56, by, v.th.muted, 2.5);
  lattice(v, b.x + b.w * 0.73, by, 3, bd, bd * 0.48, 0, 0);
  const x = b.x + b.w * 0.73;
  const e = bd * 1.5;
  segment(v, x - e, by - e, x + e, by + e, v.th.series[1]!, 4);
  segment(v, x - e, by + e, x + e, by - e, v.th.series[1]!, 4);

  const pct = al * dT * 100;
  const rows: Row[] = [
    { label: say(v, 'Zahl der Teilchen', 'number of particles'), value: say(v, 'gleich', 'same') },
    { label: say(v, 'Größe eines Teilchens', 'size of a particle'), value: say(v, 'gleich', 'same') },
    { label: say(v, 'mittlerer Abstand', 'average distance'), value: `${pct > 0 ? '+' : ''}${shown(v, pct, 3)}\u00a0%` },
    { label: say(v, 'Masse des Körpers', 'mass of the body'), value: say(v, 'gleich', 'same'), strong: true },
    { label: say(v, 'Dichte', 'density'), value: `${pct < 0 ? '+' : ''}${shown(v, -3 * pct, 2)}\u00a0%` },
  ];
  values(v, L.t, rows);
  footer(
    v,
    L.foot,
    { text: say(v, 'Die Teilchen bleiben gleich groß. Sie schwingen beim Erwärmen heftiger und halten dadurch etwas mehr Abstand. Der Körper wird nicht schwerer.', 'The particles keep their size. When heated they vibrate more strongly and therefore keep a little more distance. The body does not get heavier.'), tone: 'info' },
    ['scale', 'rods'],
  );
}
