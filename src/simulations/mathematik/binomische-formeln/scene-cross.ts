/** Malkreuz: Jeder Summand der ersten Klammer wird mit jedem der zweiten malgenommen. */
import { withAlpha } from '../../../sim-core';
import { num, sumText } from '../../../sim-core/math';
import { cards, label, line, roundBox, split, type Card, type View } from '../../../sim-core/math-view';
import { cross, kindOf, linear, polyOf } from './views';

export const CROSS_STEPS = 3;

export function drawCross(v: View, W: number, H: number, s: { c1: number; d1: number; c2: number; d2: number; step: number; secret: boolean }): void {
  const { th, say, lang, compact } = v;
  const { scene, side } = split(W, H, 0.56, 0.58);
  const k = cross(s.c1, s.d1, s.c2, s.d2);
  const colors = [th.series[0]!, th.series[3]!, th.series[3]!, th.series[1]!];
  const pad = 12;
  const title = compact ? 46 : 58;
  const size = Math.min((scene.w - 2 * pad) / 3, (scene.h - title - 2 * pad) / 3);
  const cw = Math.min((scene.w - 2 * pad) / 3, size * 1.35);
  const x0 = scene.x + (scene.w - 3 * cw) / 2;
  const y0 = scene.y + title + Math.max(0, (scene.h - title - 3 * size) / 2);
  const big = compact ? 22 : 28;
  const bracket = (c: number, d: number) => `(${linear(c, d, lang)})`;
  const same = s.c1 === s.c2 && s.d1 === s.d2;
  label(v, same ? `${bracket(s.c1, s.d1)}²` : `${bracket(s.c1, s.d1)} · ${bracket(s.c2, s.d2)}`.replace('·', lang === 'en' ? '×' : '·'), scene.x + scene.w / 2, scene.y + title / 2 + 6, scene.w - 20, { size: big, weight: 750, align: 'center' });
  const cell = (c: number, r: number) => ({ x: x0 + c * cw + 3, y: y0 + r * size + 3, w: cw - 6, h: size - 6 });
  const put = (c: number, r: number, t: string, color: string, fill: number, weight = 750) => {
    const b = cell(c, r);
    if (fill) roundBox(v, b, withAlpha(color, fill), withAlpha(color, 0.55), 10);
    label(v, t, b.x + b.w / 2, b.y + b.h / 2, b.w - 8, { size: big, weight, align: 'center', color });
  };
  const signed = (x: number, name = '') => (x < 0 ? sumText([[x, name]], lang) : `+${sumText([[x, name]], lang)}`);
  put(0, 0, lang === 'en' ? '×' : '·', th.muted, 0);
  put(1, 0, sumText([[s.c2, 'x']], lang), th.text, 0.05);
  put(2, 0, signed(s.d2), th.text, 0.05);
  put(0, 1, sumText([[s.c1, 'x']], lang), th.text, 0.05);
  put(0, 2, signed(s.d1), th.text, 0.05);
  const q = (t: string) => (s.step < 2 ? '?' : t);
  const fill = s.step < 2 ? 0.08 : 0.2;
  put(1, 1, q(sumText([[k.xx, 'x²']], lang)), colors[0]!, fill);
  put(2, 1, q(sumText([[k.m1, 'x']], lang)), colors[1]!, fill);
  put(1, 2, q(sumText([[k.m2, 'x']], lang)), colors[2]!, fill);
  put(2, 2, q(num(k.c, lang)), colors[3]!, fill);
  if (s.step >= 3) {
    // Die beiden gemischten Felder gehören zusammen
    const a = cell(2, 1);
    const b = cell(1, 2);
    line(v, a.x + 4, a.y + a.h - 4, b.x + b.w - 4, b.y + 4, colors[1]!, 4);
  }
  const kind = kindOf(s.c1, s.d1, s.c2, s.d2);
  const sum = k.m1 + k.m2;
  const list: Card[] = [
    {
      title: say(`Schritt ${s.step} von ${CROSS_STEPS}`, `Step ${s.step} of ${CROSS_STEPS}`),
      accent: th.series[0]!,
      rows: [
        {
          text: [
            say('Schreib die Summanden der Klammern an den Rand, das Vorzeichen gehört dazu.', 'Write the terms of the brackets along the edges; the sign belongs to them.'),
            say('In jedes Feld kommt Zeile mal Spalte. Es sind vier Produkte.', 'Each cell is row times column. There are four products.'),
            say('Die beiden Felder mit x zusammenfassen.', 'Combine the two cells with x.'),
          ][s.step - 1]!,
        },
      ],
    },
  ];
  if (s.step >= 2) {
    const four = sumText([[k.xx, 'x²'], [k.m1, 'x'], [k.m2, 'x'], [k.c, '']], lang);
    list.push({
      title: say('Ausmultipliziert', 'Expanded'),
      accent: th.series[3]!,
      rows: [
        { text: `= ${four}` },
        ...(s.step >= 3 ? [{ text: sum === 0 ? `${sumText([[k.m1, 'x'], [k.m2, 'x']], lang)} = 0` : `${sumText([[k.m1, 'x'], [k.m2, 'x']], lang)} = ${s.secret ? '?' : sumText([[sum, 'x']], lang)}`, color: colors[1] }, { text: `= ${s.secret ? '?' : polyOf(k, lang)}`, big: true }] : []),
      ],
    });
  }
  if (s.step >= 3 && !s.secret)
    list.push({
      title: { plus: say('1. binomische Formel', '1st binomial formula'), minus: say('2. binomische Formel', '2nd binomial formula'), third: say('3. binomische Formel', '3rd binomial formula'), none: say('Keine binomische Formel', 'Not a binomial formula') }[kind],
      accent: th.series[2]!,
      rows: [
        {
          text: {
            plus: say('Beide gemischten Felder sind gleich. Deshalb steht in der Formel 2ab.', 'Both mixed cells are equal. That is why the formula contains 2ab.'),
            minus: say('Beide gemischten Felder sind gleich und negativ. Minus mal minus gibt + b².', 'Both mixed cells are equal and negative. Minus times minus gives + b².'),
            third: say('Die gemischten Felder heben sich auf. Es bleibt a² − b².', 'The mixed cells cancel out. What is left is a² − b².'),
            none: say('Die Klammern sind verschieden. Das Malkreuz hilft trotzdem.', 'The brackets are different. The grid still helps.'),
          }[kind],
        },
      ],
    });
  cards(v, side, list);
}
