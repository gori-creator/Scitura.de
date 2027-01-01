/** Nullstellen berechnen: Rechnung in Schritten, daneben Mitte und Abstand an der Parabel. */
import { num } from '../../../sim-core/math';
import { cards, dot, head, line, paper, split, tag, type Card, type View } from '../../../sim-core/math-view';
import { EQUATIONS, exact, middleGap, ZERO_STEPS, zeroSteps, type Method } from './views';

export function drawZeros(v: View, W: number, H: number, s: { no: number; method: Method; step: number; secret: boolean }): void {
  const { th, say, lang } = v;
  const { scene, side, wide } = split(W, H, 0.54, 0.46);
  const [a, b, c] = EQUATIONS[s.no - 1] ?? EQUATIONS[0]!;
  const { mid, gap2 } = middleGap(a, b, c);
  const f = (x: number) => a * x * x + b * x + c;
  const n = (x: number) => num(x, lang, 2);
  const p = paper(v, { x: scene.x + 8, y: scene.y + 8, w: scene.w - 16, h: scene.h - 16 }, [-5.5, 5.5], [-6.3, 6.3], { grid: !s.secret, numbers: !s.secret });
  const axis = th.series[4]!;
  const green = th.series[2]!;
  const gap = Math.sqrt(Math.max(0, gap2));
  // Ab Schritt 3 stehen Mitte und Abstand in der Rechnung
  if (s.step >= 3) p.clip(() => line(v, p.X(mid), p.r.y, p.X(mid), p.r.y + p.r.h, axis, 2.5, [8, 6]));
  p.curve(f, th.series[0]!, 3.5);
  if (s.step >= 3) {
    tag(v, `${say('Mitte', 'middle')} ${n(mid)}`, p.X(mid) + 8, p.r.y + 14, p.r, { align: 'left', size: 14, color: axis });
    if (gap2 > 0) {
      const y = p.Y(0) - 26;
      for (const k of [-1, 1]) {
        line(v, p.X(mid), y, p.X(mid + k * gap) - k * 8, y, green, 3);
        head(v, p.X(mid + k * gap) - k * 6, y, k > 0 ? 0 : Math.PI, green, 11);
        line(v, p.X(mid + k * gap), y, p.X(mid + k * gap), p.Y(0), green, 1.5, [4, 4]);
        tag(v, exact(gap) ? n(gap) : `√${n(gap2)}`, p.X(mid + (k * gap) / 2), y - 15, p.r, { size: 13.5, color: green });
      }
    }
  }
  if (s.step >= ZERO_STEPS && !s.secret && gap2 >= 0) {
    for (const k of gap2 === 0 ? [0] : [-1, 1]) {
      dot(v, p.X(mid + k * gap), p.Y(0), 7, th.series[3]!);
      tag(v, n(mid + k * gap), p.X(mid + k * gap) + (k || 1) * 8, p.Y(0) + 30, p.r, { size: 15, color: th.series[3], align: (k || 1) > 0 ? 'left' : 'right' });
    }
  }
  const steps = zeroSteps(a, b, c, s.method, lang);
  const name = { pq: say('pq-Formel', 'pq formula'), abc: say('abc-Formel', 'Quadratic formula'), complete: say('Quadratische Ergänzung', 'Completing the square') }[s.method];
  const list: Card[] = [
    {
      title: `${name}: ${say(`Schritt ${s.step} von ${ZERO_STEPS}`, `step ${s.step} of ${ZERO_STEPS}`)}`,
      accent: th.series[0]!,
      rows: steps.slice(0, s.step).flatMap((t, i) => {
        const on = i === s.step - 1;
        return [
          { text: `${i + 1}. ${t.title[lang === 'en' ? 1 : 0]}`, muted: true, optional: !on },
          ...(s.secret && t.spoil ? [{ text: say('Rechne selbst: ?', 'Work it out: ?'), bold: true }] : t.lines.map((text) => ({ text, bold: on, big: on && wide, color: on ? th.series[0] : undefined }))),
        ];
      }),
    },
  ];
  const picture = [
    say('Gesucht sind die Stellen, an denen die Parabel die x-Achse trifft.', 'We want the places where the parabola meets the x-axis.'),
    say('Beim Teilen ändert sich die Parabel, aber nicht ihre Nullstellen.', 'Dividing changes the parabola but not its zeros.'),
    gap2 < 0 ? say('Die Parabel erreicht die x-Achse nicht. Unter der Wurzel steht eine negative Zahl.', 'The parabola does not reach the x-axis. The number under the root is negative.') : gap2 === 0 ? say('Der Abstand ist 0: Der Scheitel liegt auf der x-Achse.', 'The distance is 0: the vertex lies on the x-axis.') : say('Die Nullstellen liegen gleich weit links und rechts der Mitte.', 'The zeros are equally far to the left and right of the middle.'),
    gap2 < 0 ? say('Keine Nullstelle.', 'No zero.') : gap2 === 0 ? say('Eine doppelte Nullstelle.', 'One double zero.') : say('Mitte minus Abstand und Mitte plus Abstand.', 'Middle minus distance and middle plus distance.'),
  ][s.step - 1]!;
  if (!(s.secret && s.step >= ZERO_STEPS)) list.push({ title: say('Im Bild', 'In the picture'), accent: green, rows: [{ text: s.step === 2 && (s.method === 'abc' || a === 1) ? say('Die drei Zahlen legen die Parabel fest.', 'These numbers determine the parabola.') : picture }] });
  cards(v, side, list);
}
