/** Ansicht „Wovon hängt T ab?“: Diagramm mit logarithmischer Achse und Vergleichstabelle. */
import { withAlpha, type Rect } from '../../../sim-core';
import { axes, badColor, card, chips, curve, dot, legend, mainColor, okColor, polyline, prob, say, table, text, title, type Message, type Tv, type View } from './common';
import { page, tail } from './layout';
import { approxExp, approxFull, kappa, lnTransmission, log10T, PARTICLES, particleOf, resonanceEnergy, type ParticleId } from './model';
import { shot, type Shot } from './tiles';

export type Variable = 'd' | 'V' | 'E' | 'm';
export const variableOf = (x: unknown): Variable => (x === 'V' || x === 'E' || x === 'm' ? x : 'd');

export interface DependState {
  x: Variable;
  E: number;
  V: number;
  d: number;
  particle: ParticleId;
  approx: boolean;
  hidden: boolean;
}

export const particleName = (t: Pick<Tv, 'lang'>, p: ParticleId): string =>
  p === 'e' ? say(t, 'Elektron', 'electron') : p === 'mu' ? say(t, 'Myon', 'muon') : say(t, 'Proton', 'proton');

const massOf = (s: DependState): number => PARTICLES[particleOf(s.particle)].mass;
const lg = (s: DependState, E: number, V: number, d: number, m: number): number => log10T(E, V, d, m);

/** Grenzen der x-Achse je Variable (Regelbereich der Regler). */
export const RANGE: Record<Variable, [number, number]> = { d: [0, 1.5], V: [1, 10], E: [0.2, 12], m: [0, 3.5] };

/** Funktionswert lg T an der Stelle x der gewählten Variablen. */
export function lgAt(s: DependState, x: number): number {
  const m = massOf(s);
  if (s.x === 'd') return lg(s, s.E, s.V, x, m);
  if (s.x === 'V') return lg(s, s.E, x, s.d, m);
  if (s.x === 'E') return lg(s, x, s.V, s.d, m);
  return lg(s, s.E, s.V, s.d, 10 ** x);
}

export const currentX = (s: DependState): number => (s.x === 'd' ? s.d : s.x === 'V' ? s.V : s.x === 'E' ? s.E : Math.log10(massOf(s)));

/** Vergleichszeilen: [Wert, T, Näherung]. */
export function dependRows(t: Pick<Tv, 'lang' | 'fmt'>, s: DependState): string[][] {
  const m = massOf(s);
  const q = (x: string): string => (s.hidden ? '?' : x);
  const tt = (E: number, V: number, d: number, mass: number): string => q(prob(t, lnTransmission(E, V, d, mass)));
  const app = (E: number, V: number, d: number, mass: number): string => (E >= V ? '—' : q(prob(t, Math.log(approxExp(E, V, d, mass)))));
  const row = (label: string, E: number, V: number, d: number, mass = m): string[] => [label, tt(E, V, d, mass), app(E, V, d, mass)];
  const nm = (d: number): string => `${t.fmt.fixed(d, 2)} nm`;
  const ev = (E: number): string => `${t.fmt.fixed(E, 1)} eV`;
  if (s.x === 'd') return [row(nm(s.d), s.E, s.V, s.d), row(`+${t.fmt.fixed(0.1, 1)} → ${nm(s.d + 0.1)}`, s.E, s.V, s.d + 0.1), row(`×2 → ${nm(2 * s.d)}`, s.E, s.V, 2 * s.d)];
  if (s.x === 'V') return [row(ev(s.V), s.E, s.V, s.d), row(`+1 → ${ev(s.V + 1)}`, s.E, s.V + 1, s.d), row(`+2 → ${ev(s.V + 2)}`, s.E, s.V + 2, s.d)];
  if (s.x === 'E') {
    const res = resonanceEnergy(s.V, s.d, 1, m);
    return [row(ev(s.E), s.E, s.V, s.d), row(ev(s.V), s.V, s.V, s.d), row(`${say(t, 'Resonanz', 'resonance')} ${t.fmt.fixed(res, 2)} eV`, res, s.V, s.d)];
  }
  return (['e', 'mu', 'p'] as const).map((id) => row(particleName(t, id), s.E, s.V, s.d, PARTICLES[id].mass));
}

export function dependMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: DependState): Message {
  if (s.hidden) return { tone: 'info', text: say(t, 'Sage voraus, bevor du die Werte ansiehst.', 'Predict before you look at the values.') };
  const m = massOf(s);
  const k = kappa(s.E, s.V, m);
  if (s.x === 'E')
    return {
      tone: 'info',
      text: say(
        t,
        'Unterhalb von V wächst T steil mit der Energie. Darüber schwankt T: Bei Resonanzen ist T = 1, dazwischen wird reflektiert.',
        'Below V, T rises steeply with energy. Above it, T oscillates: at resonances T = 1, in between there is reflection.',
      ),
    };
  if (s.x === 'm')
    return {
      tone: 'info',
      text: say(t, 'κ wächst mit √m. Ein Proton tunnelt durch dieselbe Barriere sehr viel schlechter als ein Elektron.', 'κ grows with √m. A proton tunnels through the same barrier far less than an electron.'),
    };
  if (s.E >= s.V) return { tone: 'info', text: say(t, 'Hier liegt E nicht unter V: Die exponentielle Näherung gilt nicht.', 'Here E is not below V: the exponential approximation does not apply.') };
  const f = Math.exp(2 * k * 0.1);
  return {
    tone: 'info',
    text:
      s.x === 'd'
        ? say(t, `Jede zusätzliche Dicke von 0,1 nm macht T etwa ${t.fmt.num(f, f >= 10 ? 0 : 1)}-mal so klein. Die Gerade im Diagramm zeigt: T fällt exponentiell, nicht „halb bei doppelter Breite“.`, `Every extra 0.1 nm makes T about ${t.fmt.num(f, f >= 10 ? 0 : 1)} times smaller. The straight line shows exponential decay, not “half for double the width”.`)
        : say(t, 'Eine höhere Barriere vergrößert κ und damit den Abfall: T sinkt rasch.', 'A higher barrier increases κ and with it the decay: T drops quickly.'),
  };
}

export const dependShots = (): Shot[] => [shot('papier'), shot('blei'), shot('berg'), shot('wafer'), shot('sdkarte'), shot('gold')];

const AXIS: Record<Variable, { de: string; en: string }> = {
  d: { de: 'Breite d in nm', en: 'width d in nm' },
  V: { de: 'Höhe V in eV', en: 'height V in eV' },
  E: { de: 'Energie E in eV', en: 'energy E in eV' },
  m: { de: 'Masse in Elektronenmassen', en: 'mass in electron masses' },
};

function chart(v: View, r: Rect, s: DependState, phase: number): void {
  card(v, r);
  const [x0, x1] = RANGE[s.x];
  let low = 0;
  for (let i = 0; i <= 60; i++) {
    const y = lgAt(s, x0 + ((x1 - x0) * i) / 60 || 1e-4);
    if (Number.isFinite(y)) low = Math.min(low, y);
  }
  const floor = s.hidden ? -12 : -Math.min(40, Math.max(4, Math.ceil(-low / (-low > 20 ? 20 : 4)) * (-low > 20 ? 20 : 4)));
  const inner = { x: r.x + 2, y: r.y, w: r.w - 6, h: r.h - (s.approx ? 20 : 2) };
  const ax = axes(v, inner, {
    xMin: x0,
    xMax: x1,
    yMin: floor,
    yMax: 0,
    xLabel: AXIS[s.x][v.lang],
    yLabel: 'T',
    left: 52,
    yTicks: [0, 1, 2, 3, 4].map((k) => (floor * k) / 4).filter((t) => Number.isInteger(t)),
    yFormat: (t) => (t === 0 ? '1' : `10^{−${Math.abs(t)}}`),
    xFormat: s.x === 'm' ? (t) => v.fmt.num(10 ** t, 0) : undefined,
    xTicks: s.x === 'm' ? [0, 1, 2, 3] : undefined,
  });
  const f = (x: number): number => Math.max(floor - 5, lgAt(s, Math.max(x, 1e-4)));
  // Verdeckt: nur die Achsen, sonst ließe sich T ablesen
  if (s.hidden) return;
  if (s.approx && s.x !== 'm') {
    const m = massOf(s);
    const approx = (x: number): number => {
      const E = s.x === 'E' ? x : s.E;
      const V = s.x === 'V' ? x : s.V;
      const d = s.x === 'd' ? x : s.d;
      return E < V ? Math.log10(approxExp(E, V, d, m)) : Number.NaN;
    };
    const full = (x: number): number => {
      const E = s.x === 'E' ? x : s.E;
      const V = s.x === 'V' ? x : s.V;
      const d = s.x === 'd' ? x : s.d;
      return E < V ? Math.min(0, Math.log10(Math.max(1e-300, approxFull(E, V, d, m)))) : Number.NaN;
    };
    curve(v, ax, approx, x0, x1, badColor(v), { width: 1.6, dash: [6, 4] });
    curve(v, ax, full, x0, x1, okColor(v), { width: 1.6, dash: [2, 3] });
    legend(v, r.x + 8, r.y + r.h - 20, r.w - 12, [
      { label: say(v, 'exakt', 'exact'), color: mainColor(v) },
      { label: 'e^{−2κd}', color: badColor(v), dash: true },
      { label: say(v, 'mit Vorfaktor', 'with prefactor'), color: okColor(v), dash: true },
    ]);
  }
  curve(v, ax, f, x0, x1, mainColor(v), { width: 2.6, samples: 600 });
  if (s.x === 'm')
    for (const id of ['e', 'mu', 'p'] as const) {
      const x = Math.log10(PARTICLES[id].mass);
      const y = lgAt(s, x);
      const py = ax.y(Math.max(floor, y));
      polyline(v, [[ax.x(x), ax.area.y], [ax.x(x), ax.area.y + ax.area.h]], withAlpha(v.th.text, 0.3), 1, [3, 3]);
      if (y >= floor) dot(v, ax.x(x), py, 5, mainColor(v));
      // Elektron unten (oben beginnt die Kurve), die schweren Teilchen oben über der Kurve, versetzt
      text(v, particleName(v, id), ax.x(x) + (id === 'p' ? -4 : 4), id === 'e' ? ax.area.y + ax.area.h - 8 : ax.area.y + (id === 'p' ? 28 : 12), { size: 12, color: v.th.muted, align: id === 'p' ? 'right' : 'left', halo: true });
    }
  const x = currentX(s);
  const y = lgAt(s, x);
  if (y >= floor) {
    dot(v, ax.x(x), ax.y(y), 6.5, badColor(v));
    dot(v, ax.x(x), ax.y(y), 2.5, v.th.bg);
  }
  // wandernder Punkt beim Abspielen
  if (phase > 0) {
    const sx = x0 + (x1 - x0) * phase;
    const sy = lgAt(s, Math.max(sx, 1e-4));
    if (sy >= floor) {
      polyline(v, [[ax.x(sx), ax.area.y], [ax.x(sx), ax.area.y + ax.area.h]], withAlpha(mainColor(v), 0.5), 1);
      dot(v, ax.x(sx), ax.y(sy), 5, mainColor(v));
      const label = s.x === 'm' ? v.fmt.num(10 ** sx, 0) : v.fmt.fixed(sx, s.x === 'd' ? 2 : 1);
      text(v, `${label} → T = ${prob(v, sy * Math.LN10, 1)}`, ax.area.x + ax.area.w, ax.area.y - 6, { size: 12, align: 'right', color: v.th.muted });
    }
  }
}

export function drawDepend(v: View, r: Rect, s: DependState, phase: number): void {
  const head0 = title(v, say(v, 'Wovon hängt der Durchlass ab?', 'What does transmission depend on?'), r.w, `E = ${v.fmt.fixed(s.E, 1)} eV · V = ${v.fmt.fixed(s.V, 1)} eV · d = ${v.fmt.fixed(s.d, 2)} nm`);
  let y = r.y + head0;
  const labels: [Variable, string][] = [
    ['d', say(v, 'Breite', 'width')],
    ['V', say(v, 'Höhe', 'height')],
    ['E', say(v, 'Energie', 'energy')],
    ['m', say(v, 'Masse', 'mass')],
  ];
  y += chips(v, r.x + 8, y, r.w - 16, labels.map(([id, label]) => ({ id: `x-${id}`, label, active: s.x === id })), 4, 32) + 8;
  const p = page(v, r, y);
  const head = [s.x === 'm' ? say(v, 'Teilchen', 'particle') : say(v, 'Wert', 'value'), say(v, 'T exakt', 'T exact'), 'e^{−2κd}'];
  const rows = dependRows(v, s);
  const rowH = p.wide ? 24 : 19;
  const th = rowH * (rows.length + 1);
  const chartH = p.wide ? Math.min(400, p.bottom - y - th - 8) : Math.max(150, p.limit - y - th - 8);
  chart(v, { x: p.left.x, y, w: p.left.w, h: chartH }, s, s.hidden ? 0 : phase);
  table(v, p.left.x, y + chartH + 8, p.left.w, head, rows, { widths: [1.5, 1, 1], rowH, mark: s.x === 'm' ? ['e', 'mu', 'p'].indexOf(s.particle) : 0 });
  tail(v, p, p.wide ? y : y + chartH + th + 14, dependMessage(v, s), dependShots());
}
