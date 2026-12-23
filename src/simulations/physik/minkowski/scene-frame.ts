/**
 * Ansicht „Zweites System“: gekippte Achsen von S′, paralleles Ablesen, Einheiten über die
 * Hyperbeln und Geschwindigkeitsaddition.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, badColor, chips, coord, mainColor, okColor, say, speed, title, warnColor, type Message, type View } from './common';
import { Diagram, type Placed } from './diagram';
import { frame } from './layout';
import { addVelocities, axisAngle, gamma, hyperbola, interval, lorentz, onTPrime, onXPrime, perpendicularReading, unitLength, type Vec } from './model';

export type FrameTopic = 'ereignis' | 'einheiten' | 'addition';

export interface FrameState {
  topic: FrameTopic;
  beta: number;
  ex: number;
  et: number;
  /** Parallelen zu den gekippten Achsen. */
  par: boolean;
  /** Falsches Ablesen mit dem Lot zum Vergleich. */
  lot: boolean;
  /** Hyperbeln zeigen. */
  hyp: boolean;
  /** Falsche Vorstellung „gleiche Länge auf dem Papier“ (Kreis) zeigen. */
  eq: boolean;
  /** Geschwindigkeit im System S′ (Addition). */
  u: number;
  hidden: boolean;
}

export const eventPrime = (s: Pick<FrameState, 'ex' | 'et' | 'beta'>): Vec => lorentz(s.ex, s.et, s.beta);
export const speedSum = (s: Pick<FrameState, 'u' | 'beta'>): { rel: number; classic: number } => ({ rel: addVelocities(s.u, s.beta), classic: s.u + s.beta });

export function frameMessage(v: Pick<View, 'lang' | 'fmt'>, s: FrameState): Message {
  if (s.topic === 'einheiten') {
    if (s.hidden) return { tone: 'info', text: say(v, 'Wie lang ist eine Einheit auf den gekippten Achsen?', 'How long is one unit on the tilted axes?') };
    if (s.eq)
      return {
        tone: 'no',
        text: say(
          v,
          'Falsch: Der Kreis gibt gleiche Papierlänge. Die Einheit von S′ liegt aber auf der Hyperbel, nicht auf dem Kreis.',
          'Wrong: the circle gives equal length on paper. The unit of S′ lies on the hyperbola, not on the circle.',
        ),
      };
    return {
      tone: 'info',
      text: say(
        v,
        `Die Hyperbeln x² − (ct)² = ±1 treffen jede Achse bei ihrer 1. Auf den gekippten Achsen ist sie ${v.fmt.num(unitLength(s.beta), 3)}-mal so lang.`,
        `The hyperbolas x² − (ct)² = ±1 hit every axis at its 1. On the tilted axes it is ${v.fmt.num(unitLength(s.beta), 3)} times as long.`,
      ),
    };
  }
  if (s.topic === 'addition') {
    const { rel, classic } = speedSum(s);
    if (s.hidden) return { tone: 'info', text: say(v, 'Wie schnell ist das Objekt von S aus gesehen?', 'How fast is the object as seen from S?') };
    if (Math.abs(classic) > 1)
      return {
        tone: 'no',
        text: say(v, `Klassisch ergäben sich ${speed(v, classic)}, also mehr als c. Relativistisch bleibt es bei ${speed(v, rel)}.`, `Classically it would be ${speed(v, classic)}, more than c. Relativistically it stays at ${speed(v, rel)}.`),
      };
    return {
      tone: 'ok',
      text: say(v, 'Die Weltlinie bleibt steiler als die Lichtlinie: Aus S′ und S gesehen ist das Objekt langsamer als Licht.', 'The world line stays steeper than the light line: seen from S′ and S the object is slower than light.'),
    };
  }
  if (s.hidden) return { tone: 'info', text: say(v, 'Lies x′ und ct′ parallel zu den gekippten Achsen ab.', 'Read x′ and ct′ parallel to the tilted axes.') };
  if (s.lot)
    return {
      tone: 'no',
      text: say(
        v,
        'Falsch: Mit dem Lot (grau) liest man andere Werte ab. Richtig ist die Parallele zur anderen gekippten Achse.',
        'Wrong: dropping a perpendicular (grey) gives different values. Correct is the parallel to the other tilted axis.',
      ),
    };
  if (Math.abs(Math.abs(s.ex) - Math.abs(s.et)) < 1e-9)
    return { tone: 'ok', text: say(v, 'Ein Ereignis auf der Lichtlinie: In S und S′ ist |x| = |ct|. Die Lichtlinie halbiert beide Achsenpaare.', 'An event on the light line: |x| = |ct| in S and S′. The light line bisects both pairs of axes.') };
  return { tone: 'info', text: say(v, 'Parallel zur ct′-Achse bis zur x′-Achse ergibt x′, parallel zur x′-Achse bis zur ct′-Achse ergibt ct′.', 'Parallel to the ct′ axis down to the x′ axis gives x′; parallel to the x′ axis over to the ct′ axis gives ct′.') };
}

function topicChips(v: View, r: Rect, y: number, s: FrameState): number {
  const list = [
    { id: 'th-ereignis', label: say(v, 'Ereignis ablesen', 'Read an event'), active: s.topic === 'ereignis' },
    { id: 'th-einheiten', label: say(v, 'Einheiten', 'Units'), active: s.topic === 'einheiten' },
    { id: 'th-addition', label: v.compact ? say(v, 'Addition', 'Adding') : say(v, 'Geschwindigkeiten', 'Velocities'), active: s.topic === 'addition' },
  ];
  let h = chips(v, r.x + 8, y, r.w - 16, list, 3) + 6;
  const extra =
    s.topic === 'ereignis'
      ? [
          { id: `pa-${s.par ? 0 : 1}`, label: say(v, 'Parallelen', 'parallels'), active: s.par },
          { id: `lot-${s.lot ? 0 : 1}`, label: say(v, 'Lot (falsch)', 'perpendicular (wrong)'), active: s.lot },
        ]
      : s.topic === 'einheiten'
        ? [
            { id: `hy-${s.hyp ? 0 : 1}`, label: say(v, 'Hyperbeln', 'hyperbolas'), active: s.hyp },
            { id: `eq-${s.eq ? 0 : 1}`, label: say(v, 'Kreis (falsch)', 'circle (wrong)'), active: s.eq },
          ]
        : [];
  if (extra.length) h += chips(v, r.x + 8, y + h, r.w - 16, extra, 2, 32) + 8;
  return h;
}

/** Gekippte Achsen von S′ mit Namen. */
export function primeAxes(d: Diagram, beta: number, color: string): void {
  d.ray({ x: 0, ct: 0 }, 1, beta, { color, width: 2.2 });
  d.ray({ x: 0, ct: 0 }, beta, 1, { color, width: 2.2 });
  const xr = d.range.x1 - 0.6;
  const tr = d.range.t1 - 0.6;
  d.label({ x: xr, ct: xr * beta }, 'x′', color, 14);
  d.label({ x: tr * beta, ct: tr }, 'ct′', color, 14);
}

export function lightLines(d: Diagram, color: string): void {
  d.ray({ x: 0, ct: 0 }, 1, 1, { color, width: 1.3, dash: [6, 4] });
  d.ray({ x: 0, ct: 0 }, -1, 1, { color, width: 1.3, dash: [6, 4] });
}

const photos = (v: View) => [
  { key: 'station' as const, caption: say(v, 'ruhendes System', 'resting frame') },
  { key: 'rakete' as const, caption: say(v, 'bewegtes System', 'moving frame') },
  { key: 'lineal' as const, caption: say(v, 'Maßstäbe vergleichen', 'compare rulers') },
];

export function eventRows(v: Pick<View, 'lang' | 'fmt'>, s: FrameState): string[][] {
  const p = eventPrime(s);
  const s2 = coord(v, interval(s.ex, s.et));
  const hide = (t: string) => (s.hidden ? '?' : t);
  const rows = [
    [say(v, 'Ort x', 'position x'), coord(v, s.ex), hide(coord(v, p.x))],
    [say(v, 'Zeit ct', 'time ct'), coord(v, s.et), hide(coord(v, p.ct))],
    ['(ct)² − x²', s2, hide(s2)],
  ];
  if (s.lot) {
    const w = perpendicularReading({ x: s.ex, ct: s.et }, s.beta);
    rows.push([say(v, 'Lot: x | ct', 'perp.: x | ct'), '', hide(`${coord(v, w.x)} | ${coord(v, w.ct)}`)]);
  }
  return rows;
}

export function drawFrame(v: View, r: Rect, s: FrameState): Placed[] {
  title(v, say(v, 'Zweites Bezugssystem S′', 'The second frame S′'), r.w, `β = ${v.fmt.num(s.beta, 2)}`);
  let y = r.y + 30;
  y += topicChips(v, r, y, s);
  const S = mainColor(v);
  const P = badColor(v);
  if (s.topic === 'einheiten') {
    const k = unitLength(s.beta);
    const g = gamma(s.beta);
    const diag = frame(v, r, y, {
      head: [say(v, 'Größe', 'quantity'), say(v, 'Wert', 'value')],
      rows: [
        ['β', v.fmt.num(s.beta, 2)],
        ['γ', s.hidden ? '?' : v.fmt.num(g, 3)],
        [say(v, 'Kippwinkel α (tan α = β)', 'tilt angle α (tan α = β)'), s.hidden ? '?' : `${v.fmt.num(axisAngle(s.beta), 1)}°`],
        [say(v, '1 Einheit auf x′, ct′', '1 unit on x′, ct′'), s.hidden ? '?' : say(v, `${v.fmt.num(k, 3)} Einheiten von S`, `${v.fmt.num(k, 3)} units of S`)],
      ],
      table: { widths: [1.3, 1] },
      msg: frameMessage(v, s),
      photos: photos(v),
    });
    const d = new Diagram(v, diag, { x0: -0.5, x1: 3.2, t0: -0.5, t1: 3.2 }, { x: 'x in Ls', t: 'ct in Ls' });
    d.base();
    lightLines(d, altColor(v));
    primeAxes(d, s.beta, P);
    if (s.hyp) {
      for (const sign of [1, -1]) {
        d.poly(hyperbola(sign, 'space', -1.9, 1.9), { color: okColor(v), width: 1.5 });
        d.poly(hyperbola(sign, 'time', -1.9, 1.9), { color: warnColor(v), width: 1.5 });
      }
    }
    if (s.eq && !s.hidden) {
      const circle = Array.from({ length: 49 }, (_, i) => ({ x: Math.cos((i / 48) * 2 * Math.PI), ct: Math.sin((i / 48) * 2 * Math.PI) }));
      d.poly(circle, { color: v.th.muted, width: 1.5, dash: [3, 4] });
      const n = Math.hypot(1, s.beta);
      d.point({ x: 1 / n, ct: s.beta / n }, v.th.muted, 4, true);
      d.point({ x: s.beta / n, ct: 1 / n }, v.th.muted, 4, true);
    }
    for (const [p, c] of [[{ x: 1, ct: 0 }, S], [{ x: 0, ct: 1 }, S]] as const) d.point(p, c, 4);
    d.label({ x: 1, ct: 0 }, 'x = 1', S, 12);
    d.label({ x: 0, ct: 1 }, 'ct = 1', S, 12);
    if (!s.hidden) {
      for (let a = 1; a <= 3; a++) {
        d.point(onXPrime(a, s.beta), P, a === 1 ? 5 : 3);
        d.point(onTPrime(a, s.beta), P, a === 1 ? 5 : 3);
      }
      d.label(onXPrime(1, s.beta), 'x′ = 1', P, 12);
      d.label(onTPrime(1, s.beta), 'ct′ = 1', P, 12);
    }
    return d.done();
  }
  if (s.topic === 'addition') {
    const { rel, classic } = speedSum(s);
    const diag = frame(v, r, y, {
      head: [say(v, 'Geschwindigkeit', 'velocity'), say(v, 'Wert', 'value')],
      rows: [
        [say(v, 'u′ (in S′)', 'u′ (in S′)'), speed(v, s.u)],
        [say(v, 'v von S′ gegen S', 'v of S′ against S'), speed(v, s.beta)],
        [say(v, 'u = (u′ + v)/(1 + u′v/c²)', 'u = (u′ + v)/(1 + u′v/c²)'), s.hidden ? '?' : speed(v, rel)],
        [say(v, 'klassisch u′ + v', 'classical u′ + v'), s.hidden ? '?' : speed(v, classic)],
      ],
      table: { widths: [1.5, 1] },
      msg: frameMessage(v, s),
      photos: [
        { key: 'zug', caption: say(v, 'Zug mit v', 'train at v') },
        { key: 'sonde', caption: say(v, 'Sonde mit u′', 'probe at u′') },
      ],
    });
    const left = s.beta < 0 || rel < 0 || classic < 0;
    const right = s.beta > 0 || rel > 0 || classic > 0;
    const d = new Diagram(v, diag, { x0: left ? -3.5 : -1, x1: right ? 3.5 : 1, t0: 0, t1: 4 }, { x: 'x in Ls', t: 'ct in Ls' });
    d.base();
    lightLines(d, altColor(v));
    primeAxes(d, s.beta, P);
    // So wählen, dass der Objektpunkt im Ausschnitt liegt.
    const t = Math.min(2, 2.7 / Math.max(1, gamma(s.beta) * Math.abs(s.u + s.beta)));
    const obj = lorentz(s.u * t, t, -s.beta);
    d.line({ x: 0, ct: 0 }, { x: rel * (d.range.t1 + 1), ct: d.range.t1 + 1 }, { color: okColor(v), width: 3 });
    if (!s.hidden && Math.abs(classic) <= 2) d.line({ x: 0, ct: 0 }, { x: classic * (d.range.t1 + 1), ct: d.range.t1 + 1 }, { color: v.th.muted, width: 1.6, dash: [5, 4] });
    const tail = onTPrime(t, s.beta);
    if (!s.hidden) {
      d.line(obj, tail, { color: P, width: 1.4, dash: [4, 4] });
      d.point(obj, okColor(v), 5);
      d.label(obj, say(v, 'Objekt', 'object'), okColor(v));
    }
    d.label({ x: rel * 3.4, ct: 3.4 }, 'u', okColor(v), 14);
    if (!s.hidden && Math.abs(classic) <= 2) d.label({ x: classic * 1.6, ct: 1.6 }, say(v, 'klassisch', 'classical'), v.th.muted, 12);
    return d.done();
  }
  const diag = frame(v, r, y, {
    head: ['', 'S', 'S′'],
    rows: eventRows(v, s),
    table: { widths: [1.2, 1, 1] },
    msg: frameMessage(v, s),
    photos: photos(v),
  });
  const p = eventPrime(s);
  const d = new Diagram(v, diag, { x0: Math.min(-2, s.ex - 1), x1: Math.max(5, s.ex + 1), t0: Math.min(-1, s.et - 0.8), t1: Math.max(5, s.et + 1) }, { x: 'x in Ls', t: 'ct in Ls' });
  d.base();
  lightLines(d, altColor(v));
  primeAxes(d, s.beta, P);
  const e: Vec = { x: s.ex, ct: s.et };
  const fx = onXPrime(p.x, s.beta);
  const ft = onTPrime(p.ct, s.beta);
  if (s.par) {
    d.line(e, fx, { color: P, width: 1.6, dash: [6, 4] });
    d.line(e, ft, { color: P, width: 1.6, dash: [6, 4] });
    d.point(fx, P, 4);
    d.point(ft, P, 4);
    if (!s.hidden) {
      d.label(fx, `x′ = ${coord(v, p.x)}`, P, 12);
      d.label(ft, `ct′ = ${coord(v, p.ct)}`, P, 12);
    }
  }
  if (s.lot) {
    const n = Math.hypot(1, s.beta);
    const k = unitLength(s.beta);
    const w = perpendicularReading(e, s.beta);
    const lx: Vec = { x: (w.x * k) / n, ct: (w.x * k * s.beta) / n };
    const lt: Vec = { x: (w.ct * k * s.beta) / n, ct: (w.ct * k) / n };
    d.line(e, lx, { color: v.th.muted, width: 1.4, dash: [2, 3] });
    d.line(e, lt, { color: v.th.muted, width: 1.4, dash: [2, 3] });
    d.point(lx, v.th.muted, 3, true);
    d.point(lt, v.th.muted, 3, true);
  }
  d.line(e, { x: s.ex, ct: 0 }, { color: withAlpha(S, 0.8), width: 1, dash: [2, 3] });
  d.line(e, { x: 0, ct: s.et }, { color: withAlpha(S, 0.8), width: 1, dash: [2, 3] });
  d.point(e, warnColor(v), 7);
  d.label(e, 'E', warnColor(v), 15);
  return d.done();
}
