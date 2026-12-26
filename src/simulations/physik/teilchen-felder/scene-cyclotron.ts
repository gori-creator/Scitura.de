/** Ansicht „Zyklotron“: Spiralbahn, Beschleunigung im Spalt, Energie über der Zeit. */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, dot } from './chart';
import { arrow, fieldColor, fieldMarks, foot, layout, magColor, num, particle, path, plusColor, q, sci, tag, text, title, values, type Message, type Tv, type View } from './common';
import { cyclotron, cyclotronEnergy, cyclotronMaxEnergy, E, gammaOf, MP } from './model';

export interface CycState {
  B: number;
  /** Spannung zwischen den Duanten in kV */
  Uz: number;
  /** Zahl der gezeigten Umläufe */
  turns: number;
  t: number;
  hidden: boolean;
}

/** Duantenradius für die größte Energie (Modellwert). */
export const DEE_R = 0.5;

const energy = (s: Pick<CycState, 'turns' | 'Uz'>) => cyclotronEnergy(s.turns, s.Uz * 1e3);
const speedOf = (ek: number) => Math.sqrt((2 * ek) / MP);
/** Dauer einer halben Runde (s): π·m / (qB), unabhängig von der Geschwindigkeit. */
export const halfTurn = (B: number): number => Math.PI * MP / (E * B);

export function cyclotronMessage(tv: Tv, s: CycState): Message {
  const g = gammaOf(cyclotronMaxEnergy(s.B, DEE_R));
  if (g > 1.02) return { tone: 'no', text: tv.tr('cRel', { p: num(tv, (g - 1) * 100, 2) }) };
  return { tone: 'info', text: tv.tr('cInfo') };
}

export function cyclotronSummary(tv: Tv, s: CycState): string {
  const ek = energy(s);
  const c = cyclotron(s.B, speedOf(ek));
  return tv.tr('cSum', { f: s.hidden ? '?' : num(tv, c.f / 1e6, 3), r: s.hidden ? '?' : num(tv, c.r * 100, 3), n: s.turns });
}

/** Spirale aus Halbkreisen, Radius ∝ √(Zahl der Spaltdurchgänge). */
export function spiral(cx: number, cy: number, R: number, gap: number, turns: number): [number, number][][] {
  const halves = 2 * turns;
  const r1 = (0.8 * R) / Math.sqrt(halves);
  const out: [number, number][][] = [];
  let ya = cy + 0;
  for (let k = 0; k < halves; k++) {
    const rk = r1 * Math.sqrt(k + 1);
    const right = k % 2 === 0;
    const xs = cx + (right ? gap / 2 : -gap / 2);
    const yc = right ? ya - rk : ya + rk;
    const pts: [number, number][] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const ang = right ? Math.PI / 2 - t * Math.PI : -Math.PI / 2 - t * Math.PI;
      pts.push([xs + Math.cos(ang) * rk, yc + Math.sin(ang) * rk]);
    }
    out.push(pts);
    ya = right ? ya - 2 * rk : ya + 2 * rk;
  }
  return out;
}

function scene(v: View, r: Rect, s: CycState): void {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const R = Math.min(r.w / 2 - 12, r.h / 2 - 4);
  const gap = 16;
  for (const side of [-1, 1]) {
    g.save();
    g.beginPath();
    g.arc(cx + (side * gap) / 2, cy, R, side < 0 ? Math.PI / 2 : -Math.PI / 2, side < 0 ? (3 * Math.PI) / 2 : Math.PI / 2);
    g.closePath();
    g.fillStyle = withAlpha(magColor(v), 0.14);
    g.fill();
    g.strokeStyle = withAlpha(magColor(v), 0.8);
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  }
  fieldMarks(v, { x: cx - R * 0.72, y: cy - R * 0.72, w: R * 1.44, h: R * 1.44 }, true, Math.max(26, R / 3.2), 0.3);
  const halves = spiral(cx, cy, R, gap, s.turns);
  const all: [number, number][] = halves.flat();
  path(v, all, withAlpha(plusColor(v), 0.6), 1.5);
  // Zeit läuft in halben Umläufen: jede dauert gleich lang
  const u = (s.t * 1.6) % (halves.length + 1);
  const k = Math.min(halves.length - 1, Math.floor(u));
  const f = Math.min(1, u - k);
  const half = halves[k]!;
  const i = Math.round(f * (half.length - 1));
  const [px, py] = half[i]!;
  path(v, half.slice(0, i + 1), plusColor(v), 3, true);
  // Feld im Spalt: zeigt immer in die Richtung, in die das Proton dort fliegt
  const atTop = k % 2 === 0;
  const mid = half[half.length - 1]!;
  const ey = f > 0.75 || f < 0.25 ? (f > 0.75 ? mid[1] : half[0]![1]) : null;
  g.save();
  g.fillStyle = withAlpha(fieldColor(v), ey === null ? 0.06 : 0.28);
  g.fillRect(cx - gap / 2, cy - R, gap, 2 * R);
  g.restore();
  if (ey !== null) {
    const dir = f > 0.75 ? (atTop ? -1 : 1) : atTop ? 1 : -1;
    arrow(v, cx - dir * 17, ey, cx + dir * 17, ey, fieldColor(v), 3);
    tag(v, 'E', cx + dir * 30, ey, fieldColor(v));
  }
  particle(v, px, py, 7, plusColor(v), '+');
  text(v, v.tr('dee'), cx - R - 8, cy - R * 0.5, { size: 12, color: v.th.muted, align: 'right' });
  text(v, v.tr('dee'), cx + R + 8, cy - R * 0.5, { size: 12, color: v.th.muted });
  tag(v, `B = ${num(v, s.B, 2)} T`, r.x + 2, r.y + r.h - 12, magColor(v), 'left');
}

/** Energie als Treppe: Sprung bei jedem Spaltdurchgang, dazwischen konstant (nur das Magnetfeld). */
function stairs(v: View, r: Rect, s: CycState): void {
  const halves = 2 * s.turns;
  const emax = s.hidden ? 100 : cyclotronEnergy(s.turns, s.Uz * 1e3) / E / 1e3;
  const a = axes(v, r, { min: 0, max: s.turns, label: v.tr('axisTurns'), format: (x) => String(x) }, { min: 0, max: emax * 1.1, label: v.tr('axisEk'), ticks: s.hidden ? [0] : undefined });
  if (s.hidden) return;
  const pts: [number, number][] = [[a.X(0), a.Y(0)]];
  for (let k = 0; k < halves; k++) {
    const y = a.Y(((k + 1) * s.Uz * 1e3 * E) / E / 1e3);
    pts.push([a.X(k / 2), y], [a.X((k + 1) / 2), y]);
  }
  path(v, pts, plusColor(v), 2.2);
  const u = Math.min(halves - 1, Math.floor((s.t * 1.6) % (halves + 1)));
  dot(v, a.X((u + 0.5) / 2), a.Y((u + 1) * s.Uz), plusColor(v));
}

export function drawCyclotron(v: View, r: Rect, s: CycState): void {
  title(v, v.tr('cTitle'), r.w);
  const L = layout(v, r, 0, { a: 0.33, b: 0.23 });
  scene(v, L.a, s);
  stairs(v, L.b, s);
  const ek = energy(s);
  const vv = speedOf(ek);
  const c = cyclotron(s.B, vv);
  const h = s.hidden;
  values(v, L.t, [
    { label: v.tr('freq'), value: q(v, c.f / 1e6, 'MHz', h), strong: true },
    { label: v.tr('halfT'), value: q(v, halfTurn(s.B) * 1e9, 'ns', h) },
    { label: v.tr('afterN', { n: s.turns }), value: q(v, ek / E / 1e3, 'keV', h) },
    { label: v.tr('speed'), value: h ? '?' : `${sci(v, vv)}\u00A0m/s` },
    { label: v.tr('radius'), value: q(v, c.r * 100, 'cm', h) },
    { label: v.tr('eMax'), value: q(v, cyclotronMaxEnergy(s.B, DEE_R) / E / 1e6, 'MeV', h) },
  ]);
  foot(v, L.foot, cyclotronMessage(v, s), ['zyklotron', 'pet']);
}
