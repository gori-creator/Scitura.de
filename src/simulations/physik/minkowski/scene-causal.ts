/** Ansicht „Kausalität“: zeitartig, lichtartig, raumartig und die Reihenfolge zweier Ereignisse. */
import { withAlpha, type Rect } from '../../../sim-core';
import { altColor, badColor, box, chips, coord, line, mainColor, okColor, say, text, title, warnColor, type Message, type View } from './common';
import { Diagram, type Placed } from './diagram';
import { frame } from './layout';
import { canCause, classify, deltaPrime, interval, properMagnitude, simultaneityBeta, type Separation } from './model';
import { lightLines, primeAxes } from './scene-frame';

export interface CausalState {
  /** Ereignis B relativ zu A im System S. */
  dx: number;
  dct: number;
  beta: number;
  hidden: boolean;
}

export const separationName = (v: Pick<View, 'lang'>, k: Separation): string =>
  ({ zeit: say(v, 'zeitartig', 'timelike'), licht: say(v, 'lichtartig', 'lightlike'), raum: say(v, 'raumartig', 'spacelike') })[k];

const two = (x: number): number => Math.round(x * 100) / 100 || 0;

export function causalRows(v: Pick<View, 'lang' | 'fmt'>, s: CausalState): string[][] {
  const p = deltaPrime(s.dx, s.dct, s.beta);
  const s2 = coord(v, interval(s.dx, s.dct));
  const hide = (t: string) => (s.hidden ? '?' : t);
  return [
    ['Δx (Ls)', coord(v, s.dx), hide(coord(v, p.x))],
    ['Δct (Ls)', coord(v, s.dct), hide(coord(v, p.ct))],
    ['(Δct)² − (Δx)²', s2, hide(s2)],
    [say(v, 'Art', 'type'), hide(separationName(v, classify(s.dx, s.dct))), hide(separationName(v, classify(p.x, p.ct)))],
  ];
}

export function causalMessage(v: Pick<View, 'lang' | 'fmt'>, s: CausalState): Message {
  if (s.hidden) return { tone: 'info', text: say(v, 'Zeitartig, lichtartig oder raumartig? Kann A die Ursache von B sein?', 'Timelike, lightlike or spacelike? Can A be the cause of B?') };
  const kind = classify(s.dx, s.dct);
  if (Math.abs(s.dx) < 1e-9 && Math.abs(s.dct) < 1e-9) return { tone: 'info', text: say(v, 'B ist dasselbe Ereignis wie A.', 'B is the same event as A.') };
  if (kind === 'raum') {
    const b0 = simultaneityBeta(s.dx, s.dct)!;
    return Math.abs(b0) < 0.99
      ? {
          tone: 'no',
          text: say(
            v,
            `Raumartig: Bei β = ${v.fmt.num(two(b0), 2)} sind A und B gleichzeitig, jenseits davon kehrt sich die Reihenfolge um. Deshalb kann keins das andere verursachen (Eigenabstand ${v.fmt.num(two(properMagnitude(s.dx, s.dct)), 2)} Ls).`,
            `Spacelike: at β = ${v.fmt.num(two(b0), 2)} A and B are simultaneous, beyond that their order is reversed. So neither can cause the other (proper distance ${v.fmt.num(two(properMagnitude(s.dx, s.dct)), 2)} ls).`,
          ),
        }
      : { tone: 'no', text: say(v, 'Raumartig: Kein Signal mit Lichtgeschwindigkeit verbindet A und B, sie können einander nicht verursachen.', 'Spacelike: no signal at the speed of light connects A and B, so neither can cause the other.') };
  }
  if (kind === 'licht') return { tone: 'ok', text: say(v, 'Lichtartig: Nur Licht verbindet A und B. Die Reihenfolge ist für alle gleich.', 'Lightlike: only light connects A and B. The order is the same for everyone.') };
  const tau = v.fmt.num(two(properMagnitude(s.dx, s.dct)), 2);
  return {
    tone: 'ok',
    text: canCause(s.dx, s.dct)
      ? say(v, `Zeitartig: B kann eine Wirkung von A sein. Die Reihenfolge bleibt für alle gleich; eine mitreisende Uhr misst ${tau} s.`, `Timelike: B can be an effect of A. The order is the same for everyone; a clock travelling along reads ${tau} s.`)
      : say(v, `Zeitartig: B kann eine Ursache von A sein. Die Reihenfolge bleibt für alle gleich; eine mitreisende Uhr misst ${tau} s.`, `Timelike: B can be a cause of A. The order is the same for everyone; a clock travelling along reads ${tau} s.`),
  };
}

/** Kleines Diagramm Δct′ über β. */
function orderChart(v: View, rr: Rect, s: CausalState): void {
  box(v, rr);
  line(v, say(v, 'Δct′ über β (über 0: B nach A)', 'Δct′ against β (above 0: B after A)'), rr.x + 8, rr.y + 16, rr.w - 16, { size: 12, color: v.th.muted });
  const px = rr.x + 34;
  const pw = rr.w - 44;
  const py = rr.y + 24;
  const ph = rr.h - 42;
  const at = (b: number) => deltaPrime(s.dx, s.dct, b).ct;
  const max = Math.max(1, Math.min(40, Math.abs(at(-0.95)), 1e9), Math.abs(at(0.95)), Math.abs(s.dct));
  const X = (b: number) => px + ((b + 1) / 2) * pw;
  const Y = (t: number) => py + ph / 2 - (t / max) * (ph / 2);
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(px, Y(0));
  g.lineTo(px + pw, Y(0));
  g.moveTo(px, py);
  g.lineTo(px, py + ph);
  g.stroke();
  if (!s.hidden) {
    g.beginPath();
    g.rect(px, py, pw, ph);
    g.clip();
    g.strokeStyle = mainColor(v);
    g.lineWidth = 2.4;
    g.beginPath();
    for (let i = 0; i <= 120; i++) {
      const b = -0.97 + (1.94 * i) / 120;
      if (i) g.lineTo(X(b), Y(at(b)));
      else g.moveTo(X(b), Y(at(b)));
    }
    g.stroke();
    g.fillStyle = badColor(v);
    g.beginPath();
    g.arc(X(s.beta), Y(at(s.beta)), 5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  text(v, '0', px - 8, Y(0) + 4, { size: 12, align: 'right', color: v.th.muted });
  for (const [b, label] of [[-1, '−1'], [0, '0'], [1, '1']] as const) text(v, label, X(b) - (b === 1 ? 6 : 0), py + ph + 14, { size: 12, align: 'center', color: v.th.muted });
}

export function drawCausal(v: View, r: Rect, s: CausalState): Placed[] {
  title(v, say(v, 'Ursache und Wirkung', 'Cause and effect'), r.w, `β = ${v.fmt.num(s.beta, 2)}`);
  let y = r.y + 30;
  const kinds: [string, string, number, number][] = [
    ['zeit', say(v, 'zeitartig', 'timelike'), 1, 3],
    ['licht', say(v, 'lichtartig', 'lightlike'), 3, 3],
    ['raum', say(v, 'raumartig', 'spacelike'), 4, 2],
    ['davor', say(v, 'B vor A', 'B before A'), 1, -3],
  ];
  y +=
    chips(
      v,
      r.x + 8,
      y,
      r.w - 16,
      kinds.map(([id, label, x, t]) => ({ id: `k-${id}`, label, active: s.dx === x && s.dct === t })),
      4,
      v.compact ? 44 : 34,
    ) + 8;
  const diag = frame(v, r, y, {
    head: ['', 'S', 'S′'],
    rows: causalRows(v, s),
    table: { widths: [1.3, 1, 1] },
    msg: causalMessage(v, s),
    extra: { h: v.compact ? 96 : 130, draw: (rr) => orderChart(v, rr, s) },
    photos: [
      { key: 'blitz', caption: say(v, 'Ereignis A', 'event A') },
      { key: 'sonne', caption: say(v, 'Sonnenlicht: 500 s', 'sunlight: 500 s') },
      { key: 'signallampe', caption: say(v, 'Lichtsignal', 'light signal') },
    ],
  });
  const reach = Math.max(5, Math.abs(s.dx) + 1, Math.abs(s.dct) + 1);
  const d = new Diagram(v, diag, { x0: -reach, x1: reach, t0: -reach, t1: reach, center: true }, { x: 'x in Ls', t: 'ct in Ls' });
  d.cone({ x: 0, ct: 0 }, mainColor(v), warnColor(v));
  d.base();
  lightLines(d, altColor(v));
  primeAxes(d, s.beta, badColor(v));
  const A = { x: 0, ct: 0 };
  const B = { x: s.dx, ct: s.dct };
  d.line(A, B, { color: okColor(v), width: 2.4 });
  d.point(A, v.th.text, 6);
  d.point(B, okColor(v), 7);
  d.label(A, 'A', v.th.text, 15);
  d.label(B, `B (${coord(v, s.dx)} | ${coord(v, s.dct)})`, okColor(v), 13);
  const half = Math.min(d.range.t1, reach) * 0.8;
  d.label({ x: 0, ct: half }, v.compact ? say(v, 'Zukunft', 'future') : say(v, 'Zukunft von A', 'future of A'), mainColor(v), 12);
  d.label({ x: 0, ct: -half }, say(v, 'Vergangenheit', 'past'), warnColor(v), 12);
  d.label({ x: -reach * 0.8, ct: 0 }, say(v, 'weder noch', 'neither'), v.th.muted, 12);
  return d.done();
}
