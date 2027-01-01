/** Puzzle: x², p Streifen und q Plättchen – wird daraus ein Quadrat? */
import { withAlpha } from '../../../sim-core';
import { num, sumText } from '../../../sim-core/math';
import { cards, label, roundBox, split, type Card, type View } from '../../../sim-core/math-view';
import { puzzle } from './views';

/** Länge von x im Bild (in Plättchen); absichtlich keine ganze Zahl. */
const X = 5.4;

export function drawTiles(v: View, W: number, H: number, s: { p: number; q: number; join: number; secret: boolean }): void {
  const { g, th, say, lang } = v;
  const { scene, side } = split(W, H, 0.58, 0.58);
  const z = puzzle(s.p, s.q);
  const box = { x: scene.x + 10, y: scene.y + 10, w: scene.w - 20, h: scene.h - 20 };
  const cx = th.series[0]!;
  const cs = th.series[3]!;
  const cu = th.series[1]!;
  // Ausgelegt: x², daneben alle Streifen, darunter die Plättchen. Gelegt: das Quadrat (x + h)².
  const looseW = X + 0.6 + s.p * 1.12;
  const perRow = 12;
  const looseH = X + 0.8 + Math.ceil(s.q / perRow) * 1.12;
  const extra = Math.max(0, -z.missing);
  const extraCols = extra || z.odd ? 0.7 + (z.odd ? 1.3 : 0) + Math.ceil(extra / 8) * 1.12 : 0;
  const joinedW = X + z.h + extraCols;
  const joinedH = X + z.h;
  const u = Math.min(box.w / Math.max(looseW, joinedW, perRow * 1.12), box.h / Math.max(looseH, joinedH), 58);
  const mix = (a: number, b: number) => a + (b - a) * s.join;
  const ox = box.x + (box.w - mix(looseW, joinedW) * u) / 2;
  const oy = box.y + (box.h - mix(looseH, joinedH) * u) / 2;
  const piece = (x: number, y: number, w: number, h: number, color: string, t: string, alpha = 1) => {
    g.save();
    g.globalAlpha = alpha;
    roundBox(v, { x: ox + x * u + 0.8, y: oy + y * u + 0.8, w: w * u - 1.6, h: h * u - 1.6 }, withAlpha(color, th.dark ? 0.42 : 0.3), color, 3);
    g.restore();
    if (t && Math.min(w, h) * u > 13) label(v, t, ox + (x + w / 2) * u, oy + (y + h / 2) * u, w * u, { size: Math.min(24, Math.max(11.5, Math.min(w, h) * u * 0.5)), weight: 700, align: 'center', color: th.text });
  };
  // Quadrat x² liegt beim fertigen Puzzle unter den waagrechten Streifen
  piece(0, mix(0, 0), X, X, cx, 'x²');
  for (let i = 0; i < s.p; i++) {
    const from = { x: X + 0.6 + i * 1.12, y: 0 };
    if (i >= 2 * z.h) {
      // überzähliger Streifen
      piece(mix(from.x, X + z.h + 0.7), 0, 1, X, cs, 'x');
      continue;
    }
    const right = i < z.h;
    const k = right ? i : i - z.h;
    // zweite Hälfte dreht sich unter das Quadrat
    const w = right ? 1 : mix(1, X);
    const h = right ? X : mix(X, 1);
    piece(mix(from.x, right ? X + k : 0), mix(0, right ? 0 : X + k), w, h, cs, 'x');
  }
  for (let i = 0; i < s.q; i++) {
    const fx = (i % perRow) * 1.12;
    const fy = X + 0.8 + Math.floor(i / perRow) * 1.12;
    const over = i - z.need;
    const tx = over < 0 ? X + (i % z.h) : X + z.h + 0.7 + (z.odd ? 1.3 : 0) + Math.floor(over / 8) * 1.12;
    const ty = over < 0 ? X + Math.floor(i / z.h) : (over % 8) * 1.12;
    piece(mix(fx, tx), mix(fy, ty), 1, 1, cu, '1');
  }
  if (s.join > 0.98 && z.missing > 0) {
    g.save();
    g.setLineDash([5, 4]);
    g.lineWidth = 1.8;
    g.strokeStyle = cu;
    for (let i = s.q; i < z.need; i++) g.strokeRect(ox + (X + (i % z.h)) * u + 2, oy + (X + Math.floor(i / z.h)) * u + 2, u - 4, u - 4);
    g.restore();
  }
  const term = sumText([[1, 'x²'], [s.p, 'x'], [s.q, '']], lang);
  const list: Card[] = [
    {
      title: say('Die Teile', 'The pieces'),
      accent: cx,
      rows: [{ text: term, big: true }, { text: say(`ein Quadrat x², ${s.p} Streifen, ${s.q} Plättchen`, `one square x², ${s.p} strips, ${s.q} small tiles`), muted: true }],
    },
  ];
  if (s.join > 0.98) {
    const sq = `(${sumText([[1, 'x'], [z.h, '']], lang)})²`;
    const rows = s.secret
      ? [{ text: say('Passt es? Entscheide selbst.', 'Does it fit? Decide yourself.'), bold: true }]
      : z.perfect
        ? [{ text: `${term} = ${sq}`, big: true }, { text: say(`Je ${z.h} Streifen an zwei Seiten, ${z.need} Plättchen in der Ecke.`, `${z.h} strips on each of two sides, ${z.need} tiles in the corner.`) }]
        : z.odd
          ? [{ text: say('Ein Streifen bleibt übrig.', 'One strip is left over.'), bold: true }, { text: say(`${s.p} ist ungerade. Man müsste einen Streifen halbieren: (x + ${num(s.p / 2, lang)})².`, `${s.p} is odd. You would have to halve a strip: (x + ${num(s.p / 2, lang)})².`) }]
          : z.missing > 0
            ? [{ text: say(`Es fehlen ${z.missing} Plättchen.`, `${z.missing} tiles are missing.`), bold: true }, { text: `${term} = ${sq} − ${z.missing}`, big: true }]
            : [{ text: say(`${-z.missing} Plättchen bleiben übrig.`, `${-z.missing} tiles are left over.`), bold: true }, { text: `${term} = ${sq} + ${-z.missing}`, big: true }];
    list.push({ title: z.perfect && !s.secret ? say('Ja, ein Quadrat!', 'Yes, a square!') : s.secret ? say('Ein Quadrat?', 'A square?') : say('Kein ganzes Quadrat', 'Not a complete square'), accent: z.perfect && !s.secret ? th.series[2]! : cs, rows });
  } else list.push({ title: say('Ein Quadrat?', 'A square?'), accent: cs, rows: [{ text: say('Verteile die Streifen auf zwei Seiten. Reichen die Plättchen für die Ecke?', 'Share the strips between two sides. Are there enough tiles for the corner?') }] });
  cards(v, side, list);
}
