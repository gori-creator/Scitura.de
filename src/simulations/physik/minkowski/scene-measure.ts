/** Ansicht „Dilatation und Kontraktion“: bewegte Uhren und Stäbe als Geometrie im Diagramm. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, badColor, chips, coord, mainColor, okColor, say, title, warnColor, type Message, type View } from './common';
import { Diagram, type Placed } from './diagram';
import { frame } from './layout';
import { clockReading, gamma, hyperbola, movingLength, onTPrime, onXPrime, type Vec } from './model';
import { lightLines, primeAxes } from './scene-frame';

export interface MeasureState {
  what: 'uhr' | 'stab';
  /** Uhr bzw. Stab ruht in S′ (bewegt sich in S) statt in S. */
  inPrime: boolean;
  beta: number;
  /** Uhrzeit τ der Uhr bzw. Ruhelänge L₀ des Stabs. */
  size: number;
  hyp: boolean;
  hidden: boolean;
}

export function measureValues(s: Pick<MeasureState, 'what' | 'inPrime' | 'beta' | 'size'>): { rest: number; other: number; factor: number } {
  const g = gamma(s.beta);
  if (s.what === 'uhr') {
    const c = clockReading(s.beta, s.size, s.inPrime);
    return { rest: s.size, other: s.inPrime ? c.s : c.z, factor: g };
  }
  return { rest: s.size, other: movingLength(s.beta, s.size), factor: g };
}

export function measureMessage(v: Pick<View, 'lang' | 'fmt'>, s: MeasureState): Message {
  if (s.hidden) return { tone: 'info', text: say(v, 'Lies im Diagramm ab, was das andere System misst.', 'Read off in the diagram what the other frame measures.') };
  const rest = s.inPrime ? 'S′' : 'S';
  const other = s.inPrime ? 'S' : 'S′';
  if (s.what === 'uhr')
    return {
      tone: 'info',
      text: say(
        v,
        `Die Uhr ruht in ${rest}. Für ${other} geht sie langsamer. Gleichzeitig heißt in ${other}: parallel zu dessen Ortsachse. Wechselt man die Seite, gilt dasselbe umgekehrt.`,
        `The clock rests in ${rest}. For ${other} it runs slower. Simultaneous in ${other} means: parallel to its position axis. Swap sides and the same holds the other way round.`,
      ),
    };
  return {
    tone: 'info',
    text: say(
      v,
      `Der Stab ruht in ${rest}. ${other} misst Anfang und Ende gleichzeitig und findet ihn kürzer. Das ist eine Messung, kein Foto.`,
      `The rod rests in ${rest}. ${other} measures both ends at the same time and finds it shorter. This is a measurement, not a photograph.`,
    ),
  };
}

export function measureRows(v: Pick<View, 'lang' | 'fmt'>, s: MeasureState): string[][] {
  const m = measureValues(s);
  const rest = s.inPrime ? 'S′' : 'S';
  const other = s.inPrime ? 'S' : 'S′';
  const unit = s.what === 'uhr' ? 's' : 'Ls';
  const hide = (t: string) => (s.hidden ? '?' : t);
  return [
    ['β', v.fmt.num(s.beta, 2)],
    ['γ', hide(v.fmt.num(m.factor, 3))],
    [s.what === 'uhr' ? say(v, `Uhr zeigt (Eigenzeit, ${rest})`, `clock reads (proper time, ${rest})`) : say(v, `Ruhelänge L₀ (${rest})`, `rest length L₀ (${rest})`), `${coord(v, m.rest)} ${unit}`],
    [s.what === 'uhr' ? say(v, `vergangen in ${other}: γ·τ`, `elapsed in ${other}: γ·τ`) : say(v, `gemessen in ${other}: L₀/γ`, `measured in ${other}: L₀/γ`), hide(`${coord(v, m.other)} ${unit}`)],
  ];
}

export function drawMeasure(v: View, r: Rect, s: MeasureState): Placed[] {
  title(v, s.what === 'uhr' ? say(v, 'Zeitdilatation im Diagramm', 'Time dilation in the diagram') : say(v, 'Längenkontraktion im Diagramm', 'Length contraction in the diagram'), r.w, `β = ${v.fmt.num(s.beta, 2)}`);
  let y = r.y + 30;
  const cols = v.compact ? 2 : 5;
  y +=
    chips(
      v,
      r.x + 8,
      y,
      r.w - 16,
      [
        { id: 'mw-uhr', label: say(v, 'Uhr', 'clock'), active: s.what === 'uhr' },
        { id: 'mw-stab', label: say(v, 'Stab', 'rod'), active: s.what === 'stab' },
        { id: 'mr-sp', label: say(v, 'ruht in S′', 'rests in S′'), active: s.inPrime },
        { id: 'mr-s', label: say(v, 'ruht in S', 'rests in S'), active: !s.inPrime },
        { id: `mh-${s.hyp ? 0 : 1}`, label: say(v, 'Hyperbel', 'hyperbola'), active: s.hyp },
      ],
      cols,
    ) + 8;
  const m = measureValues(s);
  const diag = frame(v, r, y, {
    head: [say(v, 'Größe', 'quantity'), say(v, 'Wert', 'value')],
    rows: measureRows(v, s),
    table: { widths: [1.6, 1] },
    msg: measureMessage(v, s),
    photos:
      s.what === 'uhr'
        ? [
            { key: 'atomuhr', caption: say(v, 'sehr genaue Uhr', 'very precise clock') },
            { key: 'uhr', caption: say(v, 'Wanduhr', 'wall clock') },
            { key: 'ring', caption: say(v, 'schnelle Teilchen', 'fast particles') },
          ]
        : [
            { key: 'lineal', caption: say(v, 'Maßstab', 'ruler') },
            { key: 'zug', caption: say(v, 'bewegter Stab: Zug', 'moving rod: train') },
            { key: 'tunnel', caption: say(v, 'Zug und Tunnel', 'train and tunnel') },
          ],
  });
  const S = mainColor(v);
  const P = badColor(v);
  const g = gamma(s.beta);
  if (s.what === 'uhr') {
    const top = Math.max(4, s.size * g + 1);
    const d = new Diagram(v, diag, { x0: -1.2, x1: Math.max(3, s.size * g * s.beta + 1.5), t0: -0.4, t1: top }, { x: 'x in Ls', t: 'ct in Ls' });
    d.base();
    lightLines(d, altColor(v));
    primeAxes(d, s.beta, P);
    const c = clockReading(s.beta, s.size, s.inPrime);
    const e = c.event;
    if (s.hyp) d.poly(hyperbola(s.size, 'time', -1.2, 1.8), { color: okColor(v), width: 1.5 });
    if (s.inPrime) {
      d.line({ x: 0, ct: 0 }, e, { color: P, width: 3.4 });
      if (!s.hidden) {
        d.line(e, { x: 0, ct: c.s }, { color: S, width: 1.6, dash: [5, 4] });
        d.point({ x: 0, ct: c.s }, S, 4);
        d.label({ x: 0, ct: c.s }, `ct = ${coord(v, c.s)}`, S, 12);
      }
    } else {
      d.line({ x: 0, ct: 0 }, e, { color: S, width: 3.4 });
      if (!s.hidden) {
        const foot = onTPrime(c.z, s.beta);
        d.line(e, foot, { color: P, width: 1.6, dash: [5, 4] });
        d.point(foot, P, 4);
        d.label(foot, `ct′ = ${coord(v, c.z)}`, P, 12);
      }
    }
    d.point(e, warnColor(v), 6);
    d.label(e, `T: τ = ${coord(v, s.size)}`, warnColor(v), 13);
    return d.done();
  }
  const len = movingLength(s.beta, s.size);
  const x1 = Math.max(3.5, s.size * g + 0.6);
  const d = new Diagram(v, diag, { x0: -1, x1, t0: -0.6, t1: Math.max(3.5, s.size * g * s.beta + 1.2) }, { x: 'x in Ls', t: 'ct in Ls' });
  d.base();
  lightLines(d, altColor(v));
  primeAxes(d, s.beta, P);
  if (s.hyp) d.poly(hyperbola(s.size, 'space', -1.3, 1.7), { color: okColor(v), width: 1.5 });
  if (s.inPrime) {
    // Stab in S′: Weltlinien x′ = 0 und x′ = L₀; in S: x = βct und x = βct + L₀/γ.
    const at = (start: number, ct: number): Vec => ({ x: start + s.beta * ct, ct });
    d.area([at(0, d.range.t0), at(len, d.range.t0), at(len, d.range.t1), at(0, d.range.t1)], withAlpha(P, v.th.dark ? 0.16 : 0.09));
    d.line(at(0, d.range.t0), at(0, d.range.t1), { color: P, width: 1.8 });
    d.line(at(len, d.range.t0), at(len, d.range.t1), { color: P, width: 1.8 });
    d.line({ x: 0, ct: 0 }, onXPrime(s.size, s.beta), { color: P, width: 4.5 });
    d.point(onXPrime(s.size, s.beta), P, 4);
    if (!s.hidden) {
      d.line({ x: 0, ct: 0 }, { x: len, ct: 0 }, { color: S, width: 4.5 });
      d.point({ x: len, ct: 0 }, S, 4);
      d.label({ x: len, ct: 0 }, `L = ${coord(v, len)}`, S, 12);
    }
    d.label(onXPrime(s.size, s.beta), `L₀ = ${coord(v, s.size)}`, P, 12);
  } else {
    d.area([{ x: 0, ct: d.range.t0 }, { x: s.size, ct: d.range.t0 }, { x: s.size, ct: d.range.t1 }, { x: 0, ct: d.range.t1 }], withAlpha(S, v.th.dark ? 0.16 : 0.09));
    d.line({ x: s.size, ct: d.range.t0 }, { x: s.size, ct: d.range.t1 }, { color: S, width: 1.8 });
    d.line({ x: 0, ct: 0 }, { x: s.size, ct: 0 }, { color: S, width: 4.5 });
    d.point({ x: s.size, ct: 0 }, S, 4);
    if (!s.hidden) {
      const q: Vec = { x: s.size, ct: s.beta * s.size };
      d.line({ x: 0, ct: 0 }, q, { color: P, width: 4.5 });
      d.point(q, P, 4);
      d.label(q, `L = ${coord(v, m.other)}`, P, 12);
    }
    d.label({ x: s.size, ct: 0 }, `L₀ = ${coord(v, s.size)}`, S, 12);
  }
  return d.done();
}
