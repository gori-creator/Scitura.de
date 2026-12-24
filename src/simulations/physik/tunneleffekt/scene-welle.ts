/** Ansicht „Welle in der Barriere“: Realteil und Betragsquadrat mit den Werten an den Rändern. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, axes, badColor, card, chips, curve, dot, legend, mainColor, okColor, polyline, say, sci, table, text, title, warnColor, type Message, type Tv, type View } from './common';
import { page, tail } from './layout';
import { abs2, kappa, lnTransmission, solveBarrier, standingRange, wavelength, type Barrier, type Cx } from './model';
import { percentPair, percentText } from './scene-vergleich';
import { shot, type Shot } from './tiles';

export type WaveShow = 're' | 'rho';

export interface WaveState {
  E: number;
  V: number;
  d: number;
  show: WaveShow;
  hidden: boolean;
}

export const X_MIN = -1.2;
export const xMax = (d: number): number => d + 1.2;

/** Realteil von ψ·e^{−iωt}; `angle` = ωt. */
export const realPart = (z: Cx, angle: number): number => z[0] * Math.cos(angle) + z[1] * Math.sin(angle);

export function waveRows(t: Pick<Tv, 'lang' | 'fmt'>, s: WaveState): string[][] {
  const b = solveBarrier(s.E, s.V, s.d);
  const q = (x: string): string => (s.hidden ? '?' : x);
  const lam = `${t.fmt.fixed(wavelength(s.E), 2)} nm`;
  const inside = s.E < s.V ? `1/κ = ${t.fmt.fixed(1 / kappa(s.E, s.V), 2)} nm` : s.E === s.V ? say(t, 'Gerade', 'straight line') : `λ = ${t.fmt.fixed(wavelength(s.E - s.V), 2)} nm`;
  const range = standingRange(b.R);
  const edge = `${t.fmt.fixed(abs2(b.psi(0)), 2)} → ${t.fmt.fixed(abs2(b.psi(s.d)), 2)}`;
  return [
    [say(t, 'Energie', 'energy'), `${t.fmt.fixed(s.E, 1)} eV`, `${t.fmt.fixed(s.E, 1)} eV`, `${t.fmt.fixed(s.E, 1)} eV`],
    [say(t, 'λ / Abfall', 'λ / decay'), lam, q(inside), lam],
    ['|ψ|^{2}', q(`${t.fmt.fixed(range.min, 2)} … ${t.fmt.fixed(range.max, 2)}`), q(edge), q(b.T >= 0.1 ? t.fmt.fixed(b.T, 3) : b.T >= 0.001 ? t.fmt.fixed(b.T, 4) : sci(t, b.T, 1))],
  ];
}

export function waveMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: WaveState): Message {
  if (s.hidden) return { tone: 'info', text: say(t, 'Sage voraus: Wie sieht die Welle rechts aus?', 'Predict: what does the wave look like on the right?') };
  const ln = lnTransmission(s.E, s.V, s.d);
  const p = percentPair(ln);
  const sum = p.T === 0 ? '' : ` T + R = ${t.fmt.fixed(p.T, p.digits)} % + ${t.fmt.fixed(p.R, p.digits)} % = 100 %.`;
  const resonance = s.E > s.V && p.T > 99.9;
  const lead = resonance
    ? say(t, 'Resonanz: In die Barriere passt ein Vielfaches der halben Wellenlänge, die Reflexionen heben sich fast ganz auf.', 'Resonance: a multiple of half the wavelength fits into the barrier, the reflections almost cancel.')
    : s.E < s.V
      ? say(t, 'In der Barriere klingt die Welle ab; rechts läuft sie mit gleicher Wellenlänge und kleinerer Amplitude weiter.', 'Inside the barrier the wave decays; on the right it continues with the same wavelength and a smaller amplitude.')
      : say(t, 'Über der Barriere schwingt die Welle auch innen, nur langsamer (längere Wellenlänge). Ein Teil wird trotzdem reflektiert.', 'Above the barrier the wave also oscillates inside, only more slowly (longer wavelength). A part is still reflected.');
  return { tone: 'info', text: `${lead} T = ${percentText(t, ln)}.${sum}` };
}

export const waveShots = (): Shot[] => [shot('wafer'), shot('chip'), shot('oszi'), shot('lupe'), shot('germanium'), shot('kupfer')];

/** Energieschema oben: Barriere V und Energie E des Elektrons. */
function potential(v: View, r: Rect, s: WaveState): { X: (x: number) => number } {
  card(v, r);
  const top = Math.max(s.V, s.E) * 1.2;
  const left = r.x + 40;
  const right = r.x + r.w - 10;
  const base = r.y + r.h - 8;
  const X = (x: number): number => left + ((x - X_MIN) / (xMax(s.d) - X_MIN)) * (right - left);
  const Y = (E: number): number => base - (E / top) * (r.h - 26);
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(altColor(v), v.th.dark ? 0.35 : 0.22);
  g.fillRect(X(0), Y(s.V), X(s.d) - X(0), base - Y(s.V));
  g.restore();
  polyline(v, [[left, base], [X(0), base], [X(0), Y(s.V)], [X(s.d), Y(s.V)], [X(s.d), base], [right, base]], v.th.text, 2);
  polyline(v, [[left, Y(s.E)], [right, Y(s.E)]], badColor(v), 1.6, [6, 4]);
  text(v, 'V', X(s.d) + 6, Y(s.V) + 5, { size: 13, weight: 700, halo: true });
  text(v, 'E', left - 16, Y(s.E) + 4, { size: 13, weight: 700, color: badColor(v) });
  text(v, say(v, 'Energie', 'energy'), r.x + 8, r.y + 15, { size: 12, color: v.th.muted });
  return { X };
}

function waveChart(v: View, r: Rect, s: WaveState, angle: number, b: Barrier): void {
  card(v, r);
  const range = standingRange(b.R);
  const rho = s.show === 'rho';
  // auch das Maximum in der Barriere zählt (bei Resonanz deutlich über dem Rand)
  const peak = Math.max(range.max, ...Array.from({ length: 81 }, (_, i) => abs2(b.psi((s.d * i) / 80))));
  const yMax = rho ? Math.max(1.2, Math.ceil(peak * 1.1 * 2) / 2) : Math.max(1.2, Math.ceil((1 + Math.sqrt(b.R)) * 1.1 * 2) / 2);
  const ax = axes(v, { x: r.x + 2, y: r.y, w: r.w - 6, h: r.h - 2 }, {
    xMin: X_MIN,
    xMax: xMax(s.d),
    yMin: rho ? 0 : -yMax,
    yMax,
    xLabel: 'x in nm',
    yLabel: rho ? '|ψ|^{2}' : 'Re ψ',
    left: 40,
  });
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(altColor(v), v.th.dark ? 0.2 : 0.12);
  g.fillRect(ax.x(0), ax.area.y, ax.x(s.d) - ax.x(0), ax.area.h);
  g.restore();
  const f = (x: number): number => {
    const z = b.psi(x);
    return rho ? abs2(z) : realPart(z, angle);
  };
  if (!rho) {
    curve(v, ax, (x) => Math.sqrt(abs2(b.psi(x))), X_MIN, xMax(s.d), withAlpha(warnColor(v), 0.9), { width: 1.4, dash: [5, 3], samples: 600 });
    curve(v, ax, (x) => -Math.sqrt(abs2(b.psi(x))), X_MIN, xMax(s.d), withAlpha(warnColor(v), 0.9), { width: 1.4, dash: [5, 3], samples: 600 });
  }
  curve(v, ax, f, X_MIN, xMax(s.d), rho ? okColor(v) : mainColor(v), { samples: 800 });
  // Stetigkeit: Punkte an beiden Rändern
  for (const x of [0, s.d]) {
    const y = f(x);
    dot(v, ax.x(x), ax.y(y), 4.5, v.th.text);
    dot(v, ax.x(x), ax.y(y), 2, v.th.bg);
  }
}

export function drawWave(v: View, r: Rect, s: WaveState, angle: number): void {
  const head0 = title(v, say(v, 'Die Welle an der Barriere', 'The wave at the barrier'), r.w, `E = ${v.fmt.fixed(s.E, 1)} eV · V = ${v.fmt.fixed(s.V, 1)} eV · d = ${v.fmt.fixed(s.d, 2)} nm`);
  let y = r.y + head0;
  y += chips(v, r.x + 8, y, r.w - 16, [
    { id: 'z-re', label: say(v, 'Realteil Re ψ', 'real part Re ψ'), active: s.show === 're' },
    { id: 'z-rho', label: say(v, 'Betragsquadrat |ψ|^{2}', 'squared magnitude |ψ|^{2}'), active: s.show === 'rho' },
  ], 2, 32) + 8;
  const p = page(v, r, y);
  const b = solveBarrier(s.E, s.V, s.d);
  const head = [say(v, 'Bereich', 'region'), say(v, 'links', 'left'), say(v, 'Barriere', 'barrier'), say(v, 'rechts', 'right')];
  const rows = waveRows(v, s);
  const tableRow = p.wide ? 24 : 19;
  const potH = p.wide ? Math.min(150, (p.bottom - y) * 0.24) : 88;
  const lg = 20;
  const chartH = p.wide ? Math.min(360, p.bottom - y - potH - 8 - lg - tableRow * 4 - 14) : Math.max(120, p.limit - y - potH - 8 - lg - tableRow * 4 - 12);
  potential(v, { x: p.left.x, y, w: p.left.w, h: potH }, s);
  const cy = y + potH + 8;
  if (s.hidden) {
    card(v, { x: p.left.x, y: cy, w: p.left.w, h: chartH });
    text(v, say(v, 'Die Welle wird nach der Vorhersage gezeigt.', 'The wave appears after your prediction.'), p.left.x + p.left.w / 2, cy + chartH / 2, { size: 13, align: 'center', color: v.th.muted });
  } else waveChart(v, { x: p.left.x, y: cy, w: p.left.w, h: chartH }, s, angle, b);
  const ly = cy + chartH + 4;
  const items = s.show === 're' ? [{ label: 'Re ψ', color: mainColor(v) }, { label: '± |ψ|', color: warnColor(v), dash: true }] : [{ label: '|ψ|^{2}', color: okColor(v) }];
  legend(v, p.left.x + 4, ly, p.left.w - 8, items);
  const yt = ly + lg;
  table(v, p.left.x, yt, p.left.w, head, rows, { widths: [1.15, 1, 1.15, 0.9], rowH: tableRow });
  const msg = waveMessage(v, s);
  tail(v, p, p.wide ? y : yt + tableRow * 4 + 6, msg, waveShots());
}
