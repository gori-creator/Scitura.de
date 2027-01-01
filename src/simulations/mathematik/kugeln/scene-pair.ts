/** „Zwei Kugeln“: Ortung mit zwei Satelliten, der Schnittkreis im Querschnitt. */
import { withAlpha, type Rect } from '../../../sim-core';
import { satellite } from './scene-earth';
import { ballDisc } from './scene-form';
import { num } from '../../../sim-core/math';
import { cards, dot, label, line, split, tag, type View } from '../../../sim-core/math-view';
import { pair, type Pair } from './views';

/** Querschnitt durch beide Mittelpunkte. */
export function pairPicture(v: View, box: Rect, a: number, r1: number, r2: number, sat: HTMLImageElement | undefined, o: { secret: boolean }): void {
  const { th, lang } = v;
  const lo = Math.min(-r1, a - r2);
  const hi = Math.max(r1, a + r2);
  const k = Math.min((box.w - 24) / (hi - lo), (box.h - 30) / (2 * Math.max(r1, r2)));
  const x0 = box.x + box.w / 2 - ((lo + hi) / 2) * k;
  const y = box.y + box.h / 2;
  const x1 = x0 + a * k;
  const [c1, c2, c3] = [th.series[0]!, th.series[2]!, th.series[1]!];
  ballDisc(v, x0, y, r1 * k, c1);
  ballDisc(v, x1, y, r2 * k, c2);
  const q = pair(a, r1, r2);
  const show = !o.secret;
  if (show && q.kind === 'circle') {
    const px = x0 + q.x * k;
    line(v, px, y - q.rho * k, px, y + q.rho * k, c3, 4);
    for (const e of [-1, 1]) dot(v, px, y + e * q.rho * k, 6, c3);
    tag(v, `ρ`, px + 8, y + q.rho * k * 0.55, box, { align: 'left', size: 14, color: c3 });
    line(v, x0, y, px, y - q.rho * k, c1, 2.4);
    line(v, x1, y, px, y - q.rho * k, c2, 2.4);
  } else {
    // Radien nach oben, damit sie sich nicht mit dem Abstand überdecken
    line(v, x0, y, x0 - r1 * k * 0.5, y - r1 * k * 0.866, c1, 2.4);
    line(v, x1, y, x1 + r2 * k * 0.5, y - r2 * k * 0.866, c2, 2.4);
    if (show && (q.kind === 'outer' || q.kind === 'inner')) dot(v, x0 + q.x * k, y, 7, c3);
  }
  line(v, x0, y, x1, y, withAlpha(th.text, 0.8), 1.8, [6, 4]);
  const w = Math.min(64, box.w * 0.13, Math.max(r1, r2) * k * 0.8);
  satellite(v, sat, x0, y, w);
  if (a * k > w * 0.5) satellite(v, sat, x1, y, w);
  const n = (x: number) => num(x, lang);
  const wide = show && q.kind === 'circle';
  const px = wide ? x0 + q.x * k : NaN;
  const py = wide ? y - q.rho * k : NaN;
  tag(v, `r₁ = ${n(r1)}`, wide ? (x0 + px) / 2 - 10 : x0 - r1 * k * 0.25 - 8, wide ? (y + py) / 2 - 8 : y - r1 * k * 0.45, box, { align: 'right', size: 13.5, color: c1 });
  tag(v, `r₂ = ${n(r2)}`, wide ? (x1 + px) / 2 + 10 : x1 + r2 * k * 0.25 + 8, wide ? (y + py) / 2 - 8 : y - r2 * k * 0.45, box, { align: 'left', size: 13.5, color: c2 });
  if (a > 0) tag(v, `a = ${n(a)}`, (x0 + x1) / 2, y + w * 0.32 + 14, box, { size: 13.5 });
}

const NAMES: Record<Pair, readonly [string, string]> = {
  apart: ['Die Kugeln treffen sich nicht.', 'The spheres do not meet.'],
  outer: ['Sie berühren sich von außen in einem Punkt.', 'They touch from outside at one point.'],
  circle: ['Sie schneiden sich in einem Kreis.', 'They intersect in a circle.'],
  inner: ['Sie berühren sich von innen in einem Punkt.', 'They touch from inside at one point.'],
  inside: ['Eine Kugel liegt ganz in der anderen.', 'One sphere lies completely inside the other.'],
  same: ['Es ist zweimal dieselbe Kugel.', 'Both spheres are the same.'],
};
export const pairName = (k: Pair, lang: 'de' | 'en'): string => NAMES[k][lang === 'de' ? 0 : 1];

export function drawPair(v: View, W: number, H: number, s: { a: number; r1: number; r2: number; secret: boolean; sat?: HTMLImageElement }): void {
  const { th, say, lang, fmt } = v;
  const { scene, side, wide } = split(W, H, 0.62, 0.5);
  const box = { x: 8, y: 8, w: scene.w - 16, h: scene.h - 14 };
  const q = pair(s.a, s.r1, s.r2);
  pairPicture(v, { ...box, y: box.y + 14, h: box.h - 14 }, s.a, s.r1, s.r2, s.sat, { secret: s.secret });
  label(v, say('Querschnitt durch beide Mittelpunkte', 'Cross-section through both centres'), box.x + 4, box.y + 8, box.w, { size: 12.5, color: th.muted, weight: 600 });
  const n = (x: number) => num(x, lang);
  const sum = s.r1 + s.r2;
  const diff = Math.abs(s.r1 - s.r2);
  const sign = (x: number, y: number) => (Math.abs(x - y) < 1e-9 ? '=' : x < y ? '<' : '>');
  const list = [
    {
      title: say('Zwei Entfernungen gemessen', 'Two distances measured'),
      accent: th.series[0]!,
      rows: [{ text: say('Der Empfänger liegt auf beiden Kugeln zugleich.', 'The receiver lies on both spheres at once.'), muted: true, optional: !wide }, { text: `x₁² + x₂² + x₃² = ${n(s.r1 ** 2)}` }, { text: s.a === 0 ? `x₁² + x₂² + x₃² = ${n(s.r2 ** 2)}` : `(x₁ − ${n(s.a)})² + x₂² + x₃² = ${n(s.r2 ** 2)}` }],
    },
    {
      title: say('Lage', 'Position'),
      accent: th.series[2]!,
      rows: s.secret
        ? [{ text: say('Vergleiche a mit r₁ + r₂ und mit dem Unterschied der Radien.', 'Compare a with r₁ + r₂ and with the difference of the radii.') }]
        : [
            { text: `a = ${n(s.a)} ${sign(s.a, sum)} r₁ + r₂ = ${n(sum)}` },
            ...(s.a < sum ? [{ text: `a = ${n(s.a)} ${sign(s.a, diff)} |r₁ − r₂| = ${n(diff)}` }] : []),
            { text: pairName(q.kind, lang), bold: true },
          ],
    },
  ];
  if (q.kind === 'circle')
    list.push({
      title: say('Gleichungen subtrahieren', 'Subtract the equations'),
      accent: th.series[1]!,
      rows: s.secret ? [{ text: say('Ebene x₁ = ? und ρ = ?', 'Plane x₁ = ? and ρ = ?'), bold: true }] : [{ text: say(`Ebene: x₁ ${fmt.rel(q.x, 2)} ${num(q.x, lang, 2)}`, `Plane: x₁ ${fmt.rel(q.x, 2)} ${num(q.x, lang, 2)}`), bold: true }, { text: `ρ = √(r₁² − x₁²) ${fmt.rel(q.rho, 2)} ${num(q.rho, lang, 2)}`, bold: true }],
    });
  cards(v, side, list);
}
