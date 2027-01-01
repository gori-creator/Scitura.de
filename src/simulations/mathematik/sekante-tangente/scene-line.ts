/** Gleichung der Tangente und der Normalen in P, mit Steigungswinkel und Achsenschnittpunkten. */
import { FUNCTIONS, normalLine, slopeAngle, tangentLine, type FunctionId } from './model';
import { arc, cards, dot, line, paper, par, rel, split, tag, type Card, type Grip, type View } from '../../../sim-core/math-view';

export type LineFn = Exclude<FunctionId, 'abs' | 'car'>;

export const LINE_RANGES: Record<LineFn, { x: readonly [number, number]; y: readonly [number, number]; x0: readonly [number, number] }> = {
  x2: { x: [-4, 4], y: [-2.5, 5], x0: [-2, 2] },
  cubic: { x: [-4, 4], y: [-3, 3], x0: [-3.2, 3.2] },
  sin: { x: [-2, 7], y: [-2.6, 2.6], x0: [-1.5, 6.5] },
  exp: { x: [-4, 3], y: [-1.5, 4.5], x0: [-3, 1.4] },
};

export interface LineState {
  fn: LineFn;
  x0: number;
  normal: boolean;
  secret: boolean;
  setX: (x: number) => void;
}

/** „y = 2x − 1“ mit gerundeten Zahlen; Steigung 1 und Achsenabschnitt 0 wie üblich geschrieben. */
export function lineText(v: View, m: number, b: number): string {
  const ms = v.fmt.num(Math.abs(m), 2);
  const bs = v.fmt.num(Math.abs(b), 2);
  const mx = ms === '0' ? '' : `${m < 0 ? '−' : ''}${ms === '1' ? '' : ms}x`;
  if (!mx) return bs === '0' ? '0' : `${b < 0 ? '−' : ''}${bs}`;
  return bs === '0' ? mx : `${mx} ${b < 0 ? '−' : '+'} ${bs}`;
}

const exact = (x: number) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-7;

export function drawLines(v: View, W: number, H: number, s: LineState): Grip {
  const { th, say, fmt } = v;
  const { scene, side } = split(W, H, 0.6, 0.5);
  const def = FUNCTIONS[s.fn];
  const r = LINE_RANGES[s.fn];
  const p = paper(v, { x: scene.x + 8, y: scene.y + 8, w: scene.w - 16, h: scene.h - 16 }, r.x, r.y, { equal: true });
  const cf = th.series[0]!;
  const ct = th.series[2]!;
  const cn = th.series[4]!;
  const x0 = s.x0;
  const y0 = def.f(x0);
  const t = tangentLine(def.f, def.df, x0);
  const n = normalLine(def.f, def.df, x0);
  p.curve(def.f, cf, 3.5);
  p.ray(x0, y0, t.m, ct, 3);
  if (s.normal) {
    if (n) p.ray(x0, y0, n.m, cn, 2.5, [9, 6]);
    else p.clip(() => line(v, p.X(x0), p.r.y, p.X(x0), p.r.y + p.r.h, cn, 2.5, [9, 6]));
  }
  const inside = (x: number, y: number) => x > p.x[0] && x < p.x[1] && y > p.y[0] && y < p.y[1];
  // Steigungswinkel am Schnittpunkt mit der x-Achse
  const zero = Math.abs(t.m) > 1e-9 ? -t.b / t.m : null;
  if (zero !== null && inside(zero, 0)) {
    const ang = Math.atan(t.m);
    arc(v, p.X(zero), p.Y(0), 26, 0, ang, th.series[3]!, 3);
    tag(v, 'α', p.X(zero) + 40 * Math.cos(ang / 2), p.Y(0) - 40 * Math.sin(ang / 2), p.r, { color: th.series[3]!, size: 15 });
    dot(v, p.X(zero), p.Y(0), 5, ct);
  }
  if (inside(0, t.b)) dot(v, p.X(0), p.Y(t.b), 5, ct);
  // rechter Winkel zwischen Tangente und Normale
  if (s.normal) {
    const len = 13;
    const k = Math.hypot(1, t.m);
    const ux = 1 / k;
    const uy = -t.m / k;
    const cx = p.X(x0);
    const cy = p.Y(y0);
    line(v, cx + ux * len, cy + uy * len, cx + (ux + uy) * len, cy + (uy - ux) * len, th.text, 1.8);
    line(v, cx + uy * len, cy - ux * len, cx + (ux + uy) * len, cy + (uy - ux) * len, th.text, 1.8);
  }
  dot(v, p.X(x0), p.Y(y0), 7.5, cf);
  tag(v, 'P', p.X(x0) + (t.m >= 0 ? -16 : 16), p.Y(y0) - 13, p.r, { color: cf, size: 15 });
  const term = (x: string) => (v.lang === 'de' ? x : x.replace(/(\d),(\d)/g, '$1.$2'));
  tag(v, `f(x) = ${term(def.term)}`, p.r.x + 6, p.r.y + 14, p.r, { align: 'left', color: cf, size: 14 });

  const q = (x: string) => (s.secret ? '= ?' : x);
  const ok = exact(t.m) && exact(y0) && exact(x0);
  const eq = ok && exact(t.b) ? '=' : '≈';
  const ang = slopeAngle(t.m);
  const list: Card[] = [
    {
      title: say('Tangente t', 'Tangent t'),
      accent: ct,
      rows: [
        { text: `P(${fmt.num(x0, 2)}${say(' | ', ', ')}${fmt.num(y0, 2)}), m = f′(${fmt.num(x0, 2)}) ${q(rel(v, t.m))}` },
        { text: 't(x) = m · (x − x₀) + f(x₀)', muted: true, optional: true },
        { text: s.secret ? 't(x) = ?' : `t(x) ${ok ? '=' : '≈'} ${fmt.num(t.m, 2)} · (x ${x0 < 0 ? '+' : '−'} ${fmt.num(Math.abs(x0), 2)}) ${y0 < 0 && fmt.num(y0, 2) !== '0' ? '−' : '+'} ${fmt.num(Math.abs(y0), 2)}`, optional: true },
        { text: s.secret ? 'y = ?' : `y ${eq} ${lineText(v, t.m, t.b)}`, big: true, color: ct },
        { text: say(`Steigungswinkel: tan α = m, α ${q(`${fmt.rel(ang, 1)} ${fmt.num(ang, 1)}°`)}`, `Angle of slope: tan α = m, α ${q(`${fmt.rel(ang, 1)} ${fmt.num(ang, 1)}°`)}`) },
      ],
    },
  ];
  if (s.normal) {
    list.push({
      title: say('Normale n (senkrecht zu t)', 'Normal n (perpendicular to t)'),
      accent: cn,
      rows: n
        ? [
            { text: `mₙ = −1 : m ${q(rel(v, n.m))}` },
            { text: s.secret ? 'y = ?' : `y ${exact(n.m) && exact(n.b) ? '=' : '≈'} ${lineText(v, n.m, n.b)}`, big: true, color: cn },
            ...(exact(n.m) && ok ? [{ text: `${say('Probe', 'Check')}: m · mₙ ${q(`= ${fmt.num(t.m, 2)} · ${par(v, n.m)} = −1`)}`, muted: true, optional: true }] : []),
          ]
        : [{ text: say(`m = 0: Die Normale ist senkrecht, x = ${fmt.num(x0, 2)}.`, `m = 0: the normal is vertical, x = ${fmt.num(x0, 2)}.`) }],
    });
  }
  cards(v, side, list);
  return { x: p.X(x0), y: p.Y(y0), drag: (px) => s.setX(p.toX(px)) };
}
