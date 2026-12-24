/** Ansicht „Alphazerfall“: Coulombwall, Gamow-Modell und Halbwertszeit gegen Energie. */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, altColor, axes, badColor, card, chips, curve, dot, mainColor, okColor, polyline, say, sci, table, text, title, warnColor, type Message, type Tv, type View } from './common';
import { page, tail } from './layout';
import { alphaDecay, coulomb, NUCLIDES, timeSpan, type Nuclide } from './model';
import { shot, type Shot } from './tiles';

export interface AlphaState {
  nuclide: Nuclide;
  /** Abweichung der Zerfallsenergie vom Literaturwert in MeV. */
  dQ: number;
  hidden: boolean;
}

export const energyOf = (s: AlphaState): number => Math.max(3, s.nuclide.Q + s.dQ);

/** Zeit mit passender Einheit, große Jahreszahlen als Zehnerpotenz. */
export function spanText(t: Pick<Tv, 'lang' | 'fmt'>, seconds: number): string {
  const sp = timeSpan(seconds);
  const unit = sp.unit === 'a' ? (t.lang === 'de' ? 'a' : 'a') : sp.unit;
  if (sp.value >= 1000) return `${sci(t, sp.value, 1)} ${unit}`;
  return `${t.fmt.num(sp.value, sp.value >= 100 ? 0 : sp.value >= 10 ? 1 : 2)} ${unit}`;
}

export function alphaRows(t: Pick<Tv, 'lang' | 'fmt'>, s: AlphaState): string[][] {
  const Q = energyOf(s);
  const d = alphaDecay(s.nuclide.Z, s.nuclide.A, Q);
  const q = (v: string): string => (s.hidden ? '?' : v);
  return [
    [say(t, 'Zerfallsenergie Q', 'decay energy Q'), `${t.fmt.fixed(Q, 2)} MeV`],
    [say(t, 'Kernradius R', 'nuclear radius R'), `${t.fmt.fixed(d.R, 1)} fm`],
    [say(t, 'Umkehrpunkt r_{c}', 'turning point r_{c}'), q(`${t.fmt.fixed(d.turn, 1)} fm`)],
    [say(t, 'Wall bei R', 'wall at R'), q(`${t.fmt.fixed(d.barrier, 1)} MeV`)],
    [say(t, 'Gamow-Exponent G', 'Gamow exponent G'), q(t.fmt.fixed(d.G, 1))],
    [say(t, 'T½ im Modell', 'T½ in the model'), q(spanText(t, d.half))],
    [say(t, 'T½ gemessen', 'T½ measured'), q(s.dQ === 0 ? spanText(t, s.nuclide.half) : '—')],
  ];
}

export function alphaMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: AlphaState): Message {
  if (s.hidden) return { tone: 'info', text: say(t, 'Sage voraus: Was ändert mehr Energie an der Halbwertszeit?', 'Predict: what does more energy do to the half-life?') };
  const Q = energyOf(s);
  const a = alphaDecay(s.nuclide.Z, s.nuclide.A, Q);
  const b = alphaDecay(s.nuclide.Z, s.nuclide.A, Q + 1);
  const f = a.half / b.half;
  const times = f >= 10000 ? sci(t, f, 1) : t.fmt.num(Math.round(f), 0);
  return {
    tone: 'info',
    text: say(
      t,
      `${s.nuclide.name}: Schon 1 MeV mehr verkürzt T½ im Modell um das ${times}-Fache. Das einfache Gamow-Modell trifft den Verlauf; einzelne Werte liegen bis etwa 40-fach daneben.`,
      `${s.nuclide.name}: just 1 MeV more shortens T½ in the model by a factor of ${times}. The simple Gamow model follows the trend; single values are off by up to about a factor of 40.`,
    ),
  };
}

export const alphaShots = (): Shot[] => [shot('uranerz'), shot('gluehstrumpf'), shot('granit'), shot('zaehlrohr'), shot('papier'), shot('blei')];

const R_MAX = 70;

function wall(v: View, r: Rect, s: AlphaState, phase: number): void {
  card(v, r);
  const d = alphaDecay(s.nuclide.Z, s.nuclide.A, energyOf(s));
  const Q = energyOf(s);
  const rMax = Math.max(R_MAX, d.turn * 1.15);
  const top = 34;
  const ax = axes(v, { x: r.x + 2, y: r.y, w: r.w - 6, h: r.h - 2 }, {
    xMin: 0,
    xMax: rMax,
    yMin: -10,
    yMax: top,
    xLabel: say(v, 'Abstand r in fm', 'distance r in fm'),
    yLabel: say(v, 'Energie in MeV', 'energy in MeV'),
    yTicks: [0, 10, 20, 30],
    left: 42,
  });
  const g = v.g;
  // verbotener Bereich
  if (!s.hidden && d.turn > d.R) {
    g.save();
    g.beginPath();
    g.moveTo(ax.x(d.R), ax.y(Q));
    for (let i = 0; i <= 60; i++) {
      const rr = d.R + ((d.turn - d.R) * i) / 60;
      g.lineTo(ax.x(rr), ax.y(Math.min(top, coulomb(d.Zd, rr))));
    }
    g.lineTo(ax.x(d.turn), ax.y(Q));
    g.closePath();
    g.fillStyle = withAlpha(altColor(v), v.th.dark ? 0.35 : 0.22);
    g.fill();
    g.restore();
  }
  // Kernmulde (schematisch) und Coulombwall
  polyline(v, [[ax.x(0), ax.y(-8)], [ax.x(d.R), ax.y(-8)], [ax.x(d.R), ax.y(d.barrier)]], v.th.text, 2.2);
  // Verdeckt: Wall nur angedeutet und Q nur im Kern, sonst ließe sich r_c ablesen
  const wallEnd = s.hidden ? Math.min(d.R * 1.4, d.turn * 0.7) : rMax;
  curve(v, ax, (x) => coulomb(d.Zd, x), d.R, wallEnd, v.th.text, { width: 2.2 });
  polyline(v, [[ax.x(0), ax.y(Q)], [ax.x(s.hidden ? d.R : rMax), ax.y(Q)]], badColor(v), 1.6, [6, 4]);
  text(v, 'Q', ax.x(s.hidden ? d.R * 0.8 : rMax) - 2, ax.y(Q) - 6, { size: 13, weight: 700, color: badColor(v), align: 'right', halo: true });
  text(v, say(v, 'Kern', 'nucleus'), ax.x(d.R / 2), ax.y(-8) - 6, { size: 12, color: v.th.muted, align: 'center', halo: true });
  text(v, say(v, 'Coulombwall', 'Coulomb wall'), ax.x(rMax * 0.33), ax.y(Math.min(top - 3, coulomb(d.Zd, rMax * 0.33))) - 8, { size: 12, color: v.th.muted, halo: true });
  if (!s.hidden) {
    dot(v, ax.x(d.turn), ax.y(Q), 4.5, altColor(v));
    text(v, 'r_{c}', ax.x(d.turn) + 2, ax.y(Q) + 17, { size: 12, color: v.th.muted, halo: true });
  }
  // Alphateilchen: stößt im Kern an, tritt gelegentlich aus
  const cycle = (phase * 6) % 6;
  let px: number;
  if (cycle < 5) px = d.R * (0.15 + 0.7 * Math.abs(((cycle * 2) % 2) - 1));
  else px = d.turn + (cycle - 5) * (rMax - d.turn) * 0.9;
  const py = ax.y(Q);
  if (cycle >= 5 && !s.hidden) arrow(v, ax.x(d.turn) + 8, ax.y(Q), Math.max(ax.x(d.turn) + 12, ax.x(px) - 8), ax.y(Q), okColor(v), 1.6);
  for (const [dx, dy, c] of [[-3, -3, warnColor(v)], [3, -3, mainColor(v)], [-3, 3, mainColor(v)], [3, 3, warnColor(v)]] as const)
    dot(v, ax.x(px) + dx, py + dy, 3.4, c);
}

/** Diagramm: lg(T½/s) gegen 1/√Q (Geiger-Nuttall). */
function geiger(v: View, r: Rect, s: AlphaState): void {
  card(v, r);
  const X = (Q: number): number => 1 / Math.sqrt(Q);
  const ax = axes(v, { x: r.x + 2, y: r.y, w: r.w - 6, h: r.h - 2 }, {
    xMin: X(9.5),
    xMax: X(3.8),
    yMin: -10,
    yMax: 20,
    xLabel: say(v, '1/√Q in MeV^{−½}', '1/√Q in MeV^{−½}'),
    yLabel: 'lg(T½/s)',
    left: 40,
    xFormat: (t) => v.fmt.fixed(t, 2),
  });
  if (s.hidden) return;
  const n = s.nuclide;
  curve(v, ax, (x) => Math.log10(alphaDecay(n.Z, n.A, 1 / (x * x)).half), X(9.5), X(3.8), withAlpha(mainColor(v), 0.8), { width: 1.6, dash: [5, 3] });
  for (const k of NUCLIDES) {
    const x = ax.x(X(k.Q));
    dot(v, x, ax.y(Math.log10(k.half)), k.id === n.id ? 5.5 : 3.6, k.id === n.id ? badColor(v) : v.th.text);
  }
  const Q = energyOf(s);
  const m = Math.log10(alphaDecay(n.Z, n.A, Q).half);
  dot(v, ax.x(X(Q)), ax.y(m), 6, mainColor(v));
  dot(v, ax.x(X(Q)), ax.y(m), 2.6, v.th.bg);
  // Legende unten rechts: dort liegen weder Messpunkte noch die Modellkurve
  const right = ax.area.x + ax.area.w - 6;
  const low = ax.area.y + ax.area.h;
  text(v, say(v, '● gemessen', '● measured'), right, low - 24, { size: 12, color: v.th.muted, align: 'right', halo: true });
  text(v, say(v, `- - Modell (${n.name}-Kern)`, `- - model (${n.name} nucleus)`), right, low - 8, { size: 12, color: mainColor(v), align: 'right', halo: true });
}

export function drawAlpha(v: View, r: Rect, s: AlphaState, phase: number): void {
  const head0 = title(v, say(v, 'Alphazerfall als Tunneleffekt', 'Alpha decay as tunnelling'), r.w, say(v, `${s.nuclide.name} → ${s.nuclide.daughter} + α`, `${s.nuclide.name} → ${s.nuclide.daughter} + α`));
  let y = r.y + head0;
  y += chips(v, r.x + 8, y, r.w - 16, NUCLIDES.map((n) => ({ id: `nu-${n.id}`, label: n.name, active: n.id === s.nuclide.id })), v.compact ? 5 : 9, 28) + 8;
  const p = page(v, r, y);
  const rows = alphaRows(v, s);
  const head = [say(v, 'Größe', 'quantity'), say(v, 'Wert', 'value')];
  if (p.wide) {
    const h = p.bottom - y;
    const wH = Math.min(280, h * 0.52);
    wall(v, { x: p.left.x, y, w: p.left.w, h: wH }, s, phase);
    geiger(v, { x: p.left.x, y: y + wH + 8, w: p.left.w, h: h - wH - 8 }, s);
    const th = table(v, p.right.x, y, p.right.w, head, rows, { widths: [1.35, 1], rowH: 23 });
    tail(v, p, y + th + 8, alphaMessage(v, s), alphaShots());
  } else {
    const free = p.limit - y - 8 * 20 - 16;
    const wH = Math.max(176, free * 0.58);
    wall(v, { x: p.left.x, y, w: p.left.w, h: wH }, s, phase);
    const gH = Math.max(124, free - wH);
    geiger(v, { x: p.left.x, y: y + wH + 6, w: p.left.w, h: gH }, s);
    const top = y + wH + gH + 12;
    const th = table(v, p.left.x, top, p.left.w, head, rows, { widths: [1.3, 1], rowH: 19 });
    tail(v, p, top + th + 6, alphaMessage(v, s), alphaShots());
  }
}
