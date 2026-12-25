/** Ansichten „Bindungsenergie“ (Messkurve) und „Eine Spaltung“ (Zeitlupe). */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, card, chips, columns, dot, line, mainColor, note, nucleus, okColor, say, segment, table, text, title, warnColor, type View } from './common';
import { channelEnergy, curve, fissionEnergy, fusionEnergy, MEASURED, measuredAt, U_MEV, type FissionChannel } from './model';
import { photoGrid, type ImageKey } from './tiles';

/* ---------------- Bindungsenergie ---------------- */

export interface BindingState {
  A: number;
}

/** Schnellwahl-Knöpfe mit Kernen aus der Messtabelle. */
export const PICKS = [2, 4, 56, 120, 235] as const;

export const nuclideName = (A: number): string => {
  const m = measuredAt(A);
  return m ? `${m.sym}-${A}` : `A = ${A}`;
};

function curvePlot(v: View, r: Rect, A: number): void {
  const th = v.th;
  card(v, r);
  const x0 = r.x + 34;
  const x1 = r.x + r.w - 12;
  const y0 = r.y + r.h - 34;
  const y1 = r.y + 28;
  const X = (a: number) => x0 + (a / 240) * (x1 - x0);
  const Y = (b: number) => y0 - (b / 9.5) * (y0 - y1);
  for (let b = 0; b <= 8; b += 2) {
    segment(v, x0, Y(b), x1, Y(b), withAlpha(th.text, 0.1), 1);
    text(v, String(b), x0 - 6, Y(b) + 4, { size: 12, color: th.muted, align: 'right' });
  }
  for (let a = 0; a <= 200; a += 50) text(v, String(a), X(a), y0 + 16, { size: 12, color: th.muted, align: 'center' });
  segment(v, x0, y0, x1, y0, th.muted, 1);
  text(v, say(v, 'B/A in MeV', 'B/A in MeV'), r.x + 10, r.y + 18, { size: 12, weight: 700 });
  text(v, say(v, 'Massenzahl A', 'mass number A'), x1, y0 + 30, { size: 12, color: th.muted, align: 'right' });
  const g = v.g;
  g.save();
  g.strokeStyle = mainColor(v);
  g.lineWidth = 2.5;
  g.beginPath();
  MEASURED.forEach((m, i) => (i ? g.lineTo(X(m.A), Y(m.b)) : g.moveTo(X(m.A), Y(m.b))));
  g.stroke();
  g.restore();
  for (const m of MEASURED) dot(v, X(m.A), Y(m.b), 2.5, mainColor(v));
  // Linie zum gewählten Kern zuerst, die Beschriftungen liegen mit hellem Hof darüber
  segment(v, X(A), y0, X(A), Y(curve(A)), okColor(v), 1.5, 0, [4, 3]);
  const label = (s: string, x: number, y: number, color: string, weight = 400, align: CanvasTextAlign = 'left') => {
    g.save();
    g.font = `${weight} 12px ${th.font}`;
    g.textAlign = align;
    g.lineWidth = 5;
    g.lineJoin = 'round';
    g.strokeStyle = th.bg;
    g.strokeText(s, x, y);
    g.restore();
    text(v, s, x, y, { size: 12, color, weight, align });
  };
  const yf = Y(5.4);
  segment(v, X(230), yf, X(135), yf, badColor(v), 3, 10);
  label(say(v, 'Spaltung schwerer Kerne', 'fission of heavy nuclei'), X(232), yf - 8, badColor(v), 700, 'right');
  segment(v, X(16), Y(1.5), X(16), Y(5.6), warnColor(v), 3, 10);
  label(say(v, 'Fusion leichter Kerne', 'fusion of light nuclei'), X(22), Y(2.6), warnColor(v), 700);
  label('H-2', X(2) + 7, Y(1.112) + 4, th.muted);
  segment(v, X(4) + 6, Y(7.07), X(21), Y(6.5), th.muted, 1);
  label('He-4', X(22), Y(6.5) + 4, th.muted);
  label('Fe-56', X(56), Y(8.79) - 9, th.muted, 400, 'center');
  label('U-235', X(226), Y(7.59) + 18, th.muted, 400, 'right');
  // gewählter Kern
  dot(v, X(A), Y(curve(A)), 6.5, okColor(v));
}

export function bindingMessage(v: Pick<View, 'lang' | 'fmt'>, s: BindingState): { B: string; E: string } {
  const b = curve(s.A);
  const about = measuredAt(s.A) ? '' : say(v, ' (zwischen Messwerten geschätzt)', ' (estimated between measured values)');
  return {
    B: say(
      v,
      `${nuclideName(s.A)}: etwa ${v.fmt.num(b, 2)}\u00a0MeV je Nukleon, zusammen etwa ${v.fmt.num(b * s.A, 0)}\u00a0MeV${about}`,
      `${nuclideName(s.A)}: about ${v.fmt.num(b, 2)}\u00a0MeV per nucleon, in total about ${v.fmt.num(b * s.A, 0)}\u00a0MeV${about}`,
    ),
    E: say(
      v,
      `Spaltung von U-235: sofort etwa ${v.fmt.num(fissionEnergy(), 0)}\u00a0MeV; Fusion D\u00a0+\u00a0T: etwa ${v.fmt.num(fusionEnergy(), 1)}\u00a0MeV (rund ${v.fmt.num(fusionEnergy() / 5, 1)}\u00a0MeV je Nukleon)`,
      `Fission of U-235: about ${v.fmt.num(fissionEnergy(), 0)}\u00a0MeV at once; fusion D\u00a0+\u00a0T: about ${v.fmt.num(fusionEnergy(), 1)}\u00a0MeV (about ${v.fmt.num(fusionEnergy() / 5, 1)}\u00a0MeV per nucleon)`,
    ),
  };
}

export function drawBinding(v: View, r: Rect, s: BindingState): void {
  title(v, say(v, 'Wie fest sind die Nukleonen gebunden?', 'How tightly are the nucleons bound?'), r.w);
  const { left, right, wide } = columns(v, r, 32, 0.6);
  const plotH = wide ? left.h * 0.74 : Math.min(left.h * 0.4, 300);
  curvePlot(v, { x: left.x, y: left.y, w: left.w, h: plotH }, s.A);
  let y = left.y + plotH + 8;
  const ch = chips(
    v,
    left.x,
    y,
    left.w,
    PICKS.map((a) => ({ id: `A-${a}`, label: nuclideName(a), active: s.A === a })),
    5,
    32,
  );
  y += ch + 8;
  const x = wide ? right.x : left.x;
  const w = wide ? right.w : left.w;
  let ry = wide ? right.y : y;
  const b = curve(s.A);
  if (!v.hidden) {
    const m = measuredAt(s.A);
    const rows: string[][] = [
      [say(v, 'Kern', 'nucleus'), m ? `${m.sym}-${s.A}` : `A = ${s.A}`],
      [say(v, 'Nukleonen A', 'nucleons A'), String(s.A)],
      [say(v, 'B je Nukleon', 'B per nucleon'), `${m ? '' : '≈ '}${v.fmt.fixed(b, 2)}\u00a0MeV`],
      [say(v, 'B gesamt', 'total B'), `${v.fmt.num(b * s.A, 0)}\u00a0MeV`],
      [say(v, 'Massendefekt', 'mass defect'), `${v.fmt.fixed((b * s.A) / U_MEV, 3)}\u00a0u`],
    ];
    ry += table(v, x, ry, w, [say(v, 'Größe', 'quantity'), say(v, 'Wert', 'value')], rows, { widths: [1, 1] }) + 8;
  } else ry += note(v, x, ry, w, say(v, 'Die Werte sind für die Aufgabe verdeckt.', 'The values are hidden for the task.')) + 8;
  ry += note(
    v,
    x,
    ry,
    w,
    say(
      v,
      'Je höher der Punkt, desto fester sind die Nukleonen gebunden. Energie wird frei, wenn die Kerne nachher höher liegen als vorher. Punkte: Messwerte.',
      'The higher the point, the more tightly the nucleons are bound. Energy is released when the nuclei lie higher afterwards. Points: measured values.',
    ),
  ) + 8;
  const bottom = r.y + r.h - 8;
  const list: ImageKey[] = s.A < 30 ? ['sonne', 'wasser', 'tokamak', 'stellarator'] : ['uranerz', 'pellets', 'reactor', 'brennelement'];
  photoGrid(v, x, ry, w, bottom, list, 170);
  if (wide) photoGrid(v, left.x, y, left.w, bottom, ['sonne', 'uranerz', 'reactor', 'tokamak'].filter((k) => !list.includes(k as ImageKey)) as ImageKey[], 150);
}

/* ---------------- Eine Spaltung ---------------- */

export interface FissionState {
  channel: FissionChannel;
  /** Zeit in der Animation in Sekunden (0–4,2). */
  t: number;
}

function neutron(v: View, x: number, y: number, r = 8): void {
  dot(v, x, y, r, v.th.muted);
  text(v, 'n', x, y, { size: 12, weight: 700, color: v.th.bg, align: 'center', base: 'middle' });
}

function stage(v: View, r: Rect, s: FissionState): void {
  const th = v.th;
  const c = s.channel;
  card(v, r, mainColor(v));
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h * 0.5;
  const R0 = Math.min(r.w * 0.11, r.h * 0.2);
  const t = s.t;
  if (R0 <= 0) return;
  const ball = (x: number, y: number, rad: number, label: string, col: string, sx = 1, sy = 1) => {
    v.g.save();
    v.g.translate(x, y);
    v.g.scale(sx, sy);
    nucleus(v, 0, 0, rad, col);
    v.g.restore();
    text(v, label, x, y, { size: Math.max(12, Math.min(16, rad * 0.36)), weight: 800, color: th.bg, align: 'center', base: 'middle' });
  };
  let phase: string;
  if (t < 1) {
    ball(cx, cy, R0, 'U-235', mainColor(v));
    neutron(v, r.x + 18 + (cx - R0 - r.x - 26) * t, cy);
    phase = say(v, '1 · Ein langsames Neutron nähert sich.', '1 · A slow neutron approaches.');
  } else if (t < 2.2) {
    const u = (t - 1) / 1.2;
    const wob = Math.sin(u * Math.PI * 6) * 0.08 * (1 - u) + u * 0.45;
    ball(cx, cy, R0, 'U-236*', warnColor(v), 1 + wob, 1 - wob * 0.55);
    phase = say(v, '2 · Der angeregte Kern schwingt und verformt sich.', '2 · The excited nucleus oscillates and deforms.');
  } else {
    const u = Math.min(1, (t - 2.2) / 1.6);
    const ra = R0 * Math.cbrt(c.a.A / 236);
    const rb = R0 * Math.cbrt(c.b.A / 236);
    const dist = u * (r.w / 2 - Math.max(ra, rb) - 12);
    ball(cx - dist - ra * 0.3 * (1 - u), cy, ra, `${c.a.sym}-${c.a.A}`, badColor(v));
    ball(cx + dist + rb * 0.3 * (1 - u), cy, rb, `${c.b.sym}-${v.hidden ? '?' : c.b.A}`, okColor(v));
    for (let k = 0; k < c.n; k++) {
      const ang = -Math.PI / 2 + (k - (c.n - 1) / 2) * 0.9;
      neutron(v, cx + Math.cos(ang) * (R0 * 0.4 + u * r.w * 0.2), cy + Math.sin(ang) * (R0 * 0.4 + u * r.h * 0.26));
    }
    if (u < 0.5) {
      v.g.beginPath();
      v.g.arc(cx, cy, R0 * (0.6 + u * 3), 0, Math.PI * 2);
      v.g.strokeStyle = withAlpha(warnColor(v), 0.6 * (1 - u * 2));
      v.g.lineWidth = 4;
      v.g.stroke();
    }
    phase = say(v, '3 · Zwei Bruchstücke und Neutronen fliegen fort.', '3 · Two fragments and neutrons fly apart.');
  }
  line(v, phase, r.x + 10, r.y + r.h - 10, r.w - 20, { size: 13, weight: 600, color: th.muted });
}

export function drawFission(v: View, r: Rect, s: FissionState): void {
  const c = s.channel;
  // Bei verdeckten Ergebnissen bleibt der zweite Kern unbekannt
  const second = v.hidden ? '?' : String(c.b.A);
  title(v, `U-235 + n → ${c.a.sym}-${c.a.A} + ${c.b.sym}-${second} + ${c.n}\u00a0n`, r.w);
  const { left, right, wide } = columns(v, r, 32, 0.55);
  const sh = wide ? left.h * 0.62 : Math.min(left.h * 0.3, 240);
  stage(v, { x: left.x, y: left.y, w: left.w, h: sh }, s);
  const x = wide ? right.x : left.x;
  const w = wide ? right.w : left.w;
  let y = wide ? right.y : left.y + sh + 8;
  const rows: string[][] = [
    [say(v, 'Nukleonen', 'nucleons'), '235 + 1', `${c.a.A} + ${second} + ${c.n}`, '236'],
    [say(v, 'Protonen', 'protons'), '92 + 0', `${c.a.Z} + ${v.hidden ? '?' : c.b.Z} + 0`, '92'],
    [say(v, 'Neutronen', 'neutrons'), '143 + 1', `${c.a.A - c.a.Z} + ${v.hidden ? '?' : c.b.A - c.b.Z} + ${c.n}`, '144'],
  ];
  y += table(v, x, y, w, [say(v, 'Bilanz', 'balance'), say(v, 'vorher', 'before'), say(v, 'nachher', 'after'), say(v, 'Summe', 'sum')], rows, { widths: [1.25, 0.85, 1.35, 0.6] }) + 8;
  if (!v.hidden) {
    const E = v.fmt.num(channelEnergy(c), 0);
    y += note(
      v,
      x,
      y,
      w,
      say(
        v,
        `Sofort werden etwa ${E}\u00a0MeV frei, vor allem als Bewegung der Bruchstücke. Sie zerfallen danach weiter; zusammen sind es rund 200\u00a0MeV je Spaltung.`,
        `About ${E}\u00a0MeV are released at once, mainly as motion of the fragments. These decay further; altogether it is about 200\u00a0MeV per fission.`,
      ),
      warnColor(v),
    ) + 8;
  }
  const bottom = r.y + r.h - 8;
  photoGrid(v, x, y, w, bottom, ['uranerz', 'pellets', 'brennelement', 'brennstab'], 160);
  if (wide) photoGrid(v, left.x, left.y + sh + 8, left.w, bottom, ['reactor', 'becken', 'cask'], 160);
}

