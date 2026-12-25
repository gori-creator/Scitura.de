/** Ansicht „Massendefekt und Fusion“: Masse vor und nach der Reaktion, Sonne und Fusionsanlage. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, box, card, chips, columns, dot, line, mainColor, note, nucleus, okColor, say, segment, text, title, warnColor, type View } from './common';
import { massDefect, REACTIONS, U_MEV, type ReactionId } from './model';
import { photoGrid } from './tiles';

export interface MassState {
  re: ReactionId;
  /** Phase der pulsierenden Markierung (s). */
  t: number;
}

/** Anteil der Balken, den die Lupe zeigt: die letzten 1 %. */
export const ZOOM = 0.01;

function bars(v: View, r: Rect, s: MassState): void {
  const th = v.th;
  const re = REACTIONS[s.re];
  const md = massDefect(s.re);
  card(v, r);
  const x0 = r.x + 76;
  const bw = r.x + r.w - x0 - 10;
  const bh = Math.min(30, (r.h - 120) / 5);
  if (bh < 12 || bw < 60) return;
  const bar = (y: number, frac: number, col: string, label: string, value: string) => {
    text(v, label, x0 - 8, y + bh / 2, { size: 13, weight: 700, align: 'right', base: 'middle' });
    v.g.fillStyle = withAlpha(col, 0.8);
    v.g.fillRect(x0, y, bw * frac, bh);
    text(v, value, x0 + 8, y + bh / 2, { size: 13, weight: 700, color: th.bg, base: 'middle' });
  };
  let y = r.y + 10;
  bar(y, 1, mainColor(v), say(v, 'vorher', 'before'), `${v.fmt.fixed(re.before, 4)}\u00a0u`);
  y += bh + 6;
  bar(y, 1 - md.share, okColor(v), say(v, 'nachher', 'after'), `${v.fmt.fixed(re.after, 4)}\u00a0u`);
  // Lupe
  y += bh + 24;
  text(v, say(v, 'Lupe: die letzten 1\u00a0% der Balken', 'magnified: the last 1\u00a0% of the bars'), x0, y - 6, { size: 12, color: th.muted });
  const zh = bh;
  const missing = Math.min(1, md.share / ZOOM);
  v.g.fillStyle = withAlpha(mainColor(v), 0.8);
  v.g.fillRect(x0, y, bw, zh);
  v.g.fillStyle = withAlpha(okColor(v), 0.8);
  v.g.fillRect(x0, y + zh + 4, bw * (1 - missing), zh);
  const pulse = 0.5 + 0.5 * Math.sin(s.t * 4);
  box(v, { x: x0 + bw * (1 - missing), y: y + zh + 4, w: bw * missing, h: zh }, { fill: withAlpha(warnColor(v), 0.35 + 0.3 * pulse), stroke: warnColor(v), width: 1.5 });
  text(v, 'Δm', x0 - 8, y + zh + 4 + zh / 2, { size: 14, weight: 800, color: warnColor(v), align: 'right', base: 'middle' });
  y += 2 * zh + 26;
  line(v, `Δm = ${v.fmt.fixed(md.dm, 4)}\u00a0u, ${say(v, 'das sind', 'that is')} ${v.fmt.fixed(md.share * 100, 2)}\u00a0% ${say(v, 'der Masse', 'of the mass')}`, r.x + 10, y, r.w - 20, { size: 13, weight: 700 });
  y += 22;
  if (!v.hidden)
    line(v, `E = Δm · c² = ${v.fmt.fixed(md.dm, 4)} · ${v.fmt.num(U_MEV, 1)}\u00a0MeV ≈ ${v.fmt.num(md.E, 1)}\u00a0MeV`, r.x + 10, y, r.w - 20, { size: 14, weight: 800, color: warnColor(v) });
}

/** Ringförmiges Gefäß mit Plasma und Magnetspulen, schematisch im Querschnitt von oben. */
function torus(v: View, r: Rect, t: number): void {
  const g = v.g;
  const th = v.th;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const R = Math.min(r.w / 2 - 10, r.h / 2 - 10);
  if (R < 24) return;
  g.save();
  g.lineWidth = R * 0.34;
  g.strokeStyle = withAlpha(badColor(v), 0.35);
  g.beginPath();
  g.arc(cx, cy, R * 0.75, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = 2;
  g.strokeStyle = th.muted;
  for (const f of [0.54, 0.96]) {
    g.beginPath();
    g.arc(cx, cy, R * f, 0, Math.PI * 2);
    g.stroke();
  }
  g.strokeStyle = mainColor(v);
  g.lineWidth = 4;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * R * 0.5, cy + Math.sin(a) * R * 0.5);
    g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    g.stroke();
  }
  g.restore();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + t * 0.7;
    const rr = R * (0.7 + 0.1 * (i % 2));
    dot(v, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 3.5, warnColor(v));
  }
}

/** Die drei Schritte der Proton-Proton-Kette als Zeichnung aus Kernen. */
function ppChain(v: View, r: Rect): void {
  const rows: readonly (readonly [string, readonly number[], readonly number[]])[] = [
    ['p + p → ²H', [1, 1], [2]],
    ['²H + p → ³He', [2, 1], [3]],
    ['³He + ³He → ⁴He + 2 p', [3, 3], [4, 1, 1]],
  ];
  const h = r.h / rows.length;
  // Viel Höhe: Reaktionsgleichung unter die Kugeln, dann ist Platz für größere
  const tall = h > 80;
  const rad = tall ? Math.min(14, h / 6, r.w / 28) : Math.min(9, h / 4, r.w / 60);
  if (rad < 3) return;
  const cluster = (x: number, y: number, n: number) => {
    const pts: [number, number][] = n === 1 ? [[0, 0]] : n === 2 ? [[-1, 0], [1, 0]] : n === 3 ? [[-1, 0.7], [1, 0.7], [0, -0.9]] : [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    pts.forEach(([dx, dy], i) => nucleus(v, x + dx * rad * 0.85, y + dy * rad * 0.85, rad, i % 2 ? v.th.muted : badColor(v)));
  };
  rows.forEach(([label, from, to], i) => {
    const y = r.y + i * h + (tall ? h * 0.42 : h / 2);
    const left = r.x + 8;
    if (tall) text(v, label, left, y + rad * 2 + 16, { size: 13, weight: 600 });
    else text(v, label, r.x + r.w - 8, y, { size: 12, weight: 600, align: 'right', base: 'middle' });
    const step = tall ? Math.min(70, (r.w - 16) / 6) : Math.min(46, Math.max(120, r.w - 160) / 6);
    let x = left + step * 0.5;
    for (const n of from) {
      cluster(x, y, n);
      x += step;
    }
    segment(v, x - step * 0.4, y, x + step * 0.2, y, v.th.muted, 2, 7);
    x += step * 0.8;
    for (const n of to) {
      cluster(x, y, n);
      x += step * 0.8;
    }
  });
}

export function drawMass(v: View, r: Rect, s: MassState): void {
  const re = REACTIONS[s.re];
  title(v, v.lang === 'de' ? re.de : re.en, r.w);
  const { left, right, wide } = columns(v, r, 32, 0.54);
  let y = left.y;
  y +=
    chips(
      v,
      left.x,
      y,
      left.w,
      [
        { id: 're-spaltung', label: say(v, 'Spaltung', 'fission'), active: s.re === 'spaltung' },
        { id: 're-dt', label: say(v, 'Fusion D + T', 'fusion D + T'), active: s.re === 'dt' },
        { id: 're-sonne', label: say(v, 'Sonne', 'Sun'), active: s.re === 'sonne' },
      ],
      3,
      32,
    ) + 8;
  const barsH = wide ? Math.min(300, left.h * 0.5) : 212;
  bars(v, { x: left.x, y, w: left.w, h: barsH }, s);
  y += barsH + 8;
  const x = wide ? right.x : left.x;
  const w = wide ? right.w : left.w;
  let ry = wide ? right.y : y;
  const text1 =
    s.re === 'spaltung'
      ? say(v, 'Im Reaktor spalten langsame Neutronen Uran-235. Die Sofortenergie (etwa 173\u00a0MeV) wird im Brennstab zu Wärme; dazu kommt die Wärme der Zerfälle.', 'In a reactor slow neutrons split uranium-235. The prompt energy (about 173\u00a0MeV) becomes heat in the fuel rod; decay heat is added.')
      : s.re === 'dt'
        ? say(v, 'Fusionsanlagen heizen ein Plasma auf über 100\u00a0Millionen °C und halten es mit Magnetfeldern (Tokamak, Stellarator) von den Wänden fern. Kraftwerke dieser Art gibt es noch nicht.', 'Fusion devices heat a plasma to over 100\u00a0million °C and keep it off the walls with magnetic fields (tokamak, stellarator). Power plants of this kind do not exist yet.')
        : say(v, 'Im Inneren der Sonne herrschen rund 15\u00a0Millionen °C und ein enormer Druck. In mehreren Schritten werden vier Protonen zu Helium (26,7\u00a0MeV samt Vernichtung der Positronen).', 'In the core of the Sun there are about 15\u00a0million °C and enormous pressure. In several steps four protons become helium (26.7\u00a0MeV including positron annihilation).');
  ry += note(v, x, ry, w, text1, warnColor(v)) + 8;
  if (s.re !== 'spaltung') {
    const h = wide ? Math.max(120, r.y + r.h - ry - 72) : Math.min(120, Math.max(90, r.y + r.h - ry - 190));
    card(v, { x, y: ry, w, h }, badColor(v));
    if (s.re === 'dt') torus(v, { x, y: ry, w, h }, s.t);
    else ppChain(v, { x: x + 4, y: ry + 4, w: w - 8, h: h - 8 });
    ry += h + 4;
    ry += note(v, x, ry, w, s.re === 'dt' ? say(v, 'Schema von oben: Plasma (rosa) im ringförmigen Gefäß, Magnetspulen (blau) außen herum.', 'Diagram from above: plasma (pink) in the ring vessel, magnet coils (blue) around it.') : say(v, 'Kugeln: Protonen (farbig) und Neutronen (grau). Die Positronen und Neutrinos sind weggelassen.', 'Balls: protons (coloured) and neutrons (grey). Positrons and neutrinos are omitted.')) + 8;
  }
  const bottom = r.y + r.h - 8;
  const list = s.re === 'spaltung' ? (['reactor', 'pellets', 'brennelement', 'kuehlturm'] as const) : s.re === 'dt' ? (['tokamak', 'stellarator'] as const) : (['sonne'] as const);
  if (!wide) photoGrid(v, x, ry, w, bottom, list, 170);
  else if (s.re === 'spaltung') {
    photoGrid(v, x, ry, w, bottom, list, 170);
    photoGrid(v, left.x, y, left.w, bottom, ['uranerz', 'turbine', 'generator'], 150);
  } else photoGrid(v, left.x, y, left.w, bottom, list, 240);
}
