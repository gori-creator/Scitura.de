/** Warum „x − d“ nach rechts verschiebt: Wertetabelle und Graph Schritt für Schritt. */
import { withAlpha } from '../../../sim-core';
import { num, sumText } from '../../../sim-core/math';
import { cards, dot, head, label, line, paper, roundBox, split, tag, type Card, type View } from '../../../sim-core/math-view';

export const SHIFT_STEPS = 4;

export function drawShift(v: View, W: number, H: number, s: { a: number; d: number; e: number; step: number; secret: boolean }): void {
  const { th, say, lang } = v;
  const { scene, side, wide } = split(W, H, 0.5, 0.46);
  const n = (x: number) => num(x, lang, 2);
  const inner = s.d === 0 ? 'x²' : `(${sumText([[1, 'x'], [-s.d, '']], lang)})²`;
  const scaled = s.a === 1 ? inner : s.a === -1 ? `−${inner}` : `${n(s.a)}${lang === 'en' ? '' : ' · '}${inner}`;
  const full = s.e === 0 ? scaled : `${scaled} ${s.e < 0 ? '−' : '+'} ${n(Math.abs(s.e))}`;
  const rows = [
    { name: 'x²', f: (x: number) => x * x, color: th.muted, v: [0, 0] },
    { name: inner, f: (x: number) => (x - s.d) ** 2, color: th.series[2]!, v: [s.d, 0] },
    { name: scaled, f: (x: number) => s.a * (x - s.d) ** 2, color: th.series[3]!, v: [s.d, 0] },
    { name: full, f: (x: number) => s.a * (x - s.d) ** 2 + s.e, color: th.series[0]!, v: [s.d, s.e] },
  ];
  const now = rows[s.step - 1]!;
  const mid = s.d / 2;
  const reach = Math.max(4.6, Math.abs(s.d) / 2 + 3);
  const p = paper(v, { x: scene.x + 8, y: scene.y + 8, w: scene.w - 16, h: scene.h - 16 }, [mid - reach, mid + reach], [Math.min(-2, s.e - 1.5, s.a < 0 ? s.e - 4 : 0), Math.max(5, s.e + 3)], { tick: 1 });
  rows.slice(0, s.step).forEach((r, i) => {
    const on = i === s.step - 1;
    p.curve(r.f, on ? r.color : withAlpha(r.color, 0.5), on ? 3.5 : 2, undefined, undefined, on ? [] : [7, 6]);
  });
  // Pfeil vom vorigen zum jetzigen Scheitel
  const before = rows[Math.max(0, s.step - 2)]!;
  const [fx, fy] = [p.X(before.v[0]!), p.Y(before.v[1]!)];
  const [tx, ty] = [p.X(now.v[0]!), p.Y(now.v[1]!)];
  const len = Math.hypot(tx - fx, ty - fy);
  if (len > 14) {
    const a = Math.atan2(ty - fy, tx - fx);
    const k = (len - 9) / len;
    line(v, fx, fy, fx + (tx - fx) * k, fy + (ty - fy) * k, now.color, 3.5);
    head(v, fx + (tx - fx) * k, fy + (ty - fy) * k, a, now.color, 12);
    const text = s.step === 2 ? n(Math.abs(s.d)) : n(Math.abs(s.e));
    tag(v, text, (fx + tx) / 2 + (s.step === 4 ? 16 : 0), (fy + ty) / 2 + (s.step === 4 ? 0 : 16), p.r, { size: 14, color: now.color });
  }
  dot(v, tx, ty, 6, now.color);

  // Tabelle mit sieben Stellen: Ursprung und Scheitel sind möglichst beide dabei
  const c = Math.round(s.d);
  const from = s.d > 0 ? c - 4 : s.d < 0 ? c - 2 : -3;
  const tRows = s.step + 1;
  const rh = wide ? 34 : 29;
  const top = side.y + (wide ? 8 : 0);
  const first = wide ? Math.min(150, side.w * 0.32) : 92;
  const cw = (side.w - first - 4) / 7;
  roundBox(v, { x: side.x, y: top, w: side.w - 2, h: rh * tRows + 6 }, withAlpha(th.text, 0.03), withAlpha(th.text, 0.14), 10);
  const cell = (k: number, r: number) => ({ x: side.x + first + k * cw, y: top + 3 + r * rh });
  label(v, 'x', side.x + 10, top + 3 + rh / 2, first - 14, { size: 14, weight: 750 });
  for (let k = 0; k < 7; k++) label(v, n(from + k), cell(k, 0).x + cw / 2, top + 3 + rh / 2, cw - 4, { size: 14, weight: 750, align: 'center' });
  rows.slice(0, s.step).forEach((r, i) => {
    const y = cell(0, i + 1).y;
    line(v, side.x + 6, y, side.x + side.w - 8, y, withAlpha(th.text, 0.1));
    label(v, r.name, side.x + 10, y + rh / 2, first - 14, { size: 14, weight: 700, color: r.color });
    for (let k = 0; k < 7; k++) {
      const x = from + k;
      const val = r.f(x);
      const low = Math.abs(x - r.v[0]!) < 1e-9;
      if (low) roundBox(v, { x: cell(k, 0).x + 2, y: y + 3, w: cw - 4, h: rh - 6 }, withAlpha(r.color, 0.22), r.color, 6);
      const hide = s.secret && i === s.step - 1 && i > 0;
      label(v, hide ? '?' : n(val), cell(k, 0).x + cw / 2, y + rh / 2, cw - 3, { size: 13.5, weight: low ? 750 : 500, align: 'center' });
    }
  });
  const right = s.d > 0;
  const text = [
    [say('Die Normalparabel', 'The standard parabola'), say('Der kleinste Wert ist 0. Er steht bei x = 0.', 'The smallest value is 0. It is at x = 0.')],
    s.d === 0
      ? [say('Nicht verschoben', 'Not shifted'), say('d = 0: Die Tabelle bleibt gleich.', 'd = 0: the table stays the same.')]
      : [
          s.secret ? say('Nach links oder rechts?', 'Left or right?') : right ? say(`${n(s.d)} nach rechts`, `${n(s.d)} to the right`) : say(`${n(-s.d)} nach links`, `${n(-s.d)} to the left`),
          s.secret ? say('Für welches x wird die Klammer null?', 'For which x is the bracket zero?') : say(`Die Klammer wird null bei x = ${n(s.d)}. Dorthin wandert der Scheitel.`, `The bracket is zero at x = ${n(s.d)}. The vertex moves there.`),
        ],
    [
      s.a === 0 ? say('Flach', 'Flat') : Math.abs(s.a) === 1 ? (s.a > 0 ? say('Gleich weit geöffnet', 'Same width') : say('Gespiegelt', 'Reflected')) : `${Math.abs(s.a) > 1 ? say('Enger', 'Narrower') : say('Weiter', 'Wider')}${s.a < 0 ? say(' und gespiegelt', ' and reflected') : ''}`,
      s.a === 0 ? say('a = 0: Alle Werte werden 0. Das ist keine Parabel.', 'a = 0: all values become 0. This is no parabola.') : say(`Jeder Wert wird mit ${n(s.a)} malgenommen. Der Scheitel bleibt liegen.`, `Every value is multiplied by ${n(s.a)}. The vertex stays where it is.`),
    ],
    s.e === 0
      ? [say('Nicht verschoben', 'Not shifted'), say('e = 0: Der Scheitel bleibt auf der x-Achse.', 'e = 0: the vertex stays on the x-axis.')]
      : [s.e > 0 ? say(`${n(s.e)} nach oben`, `${n(s.e)} up`) : say(`${n(-s.e)} nach unten`, `${n(-s.e)} down`), say(`Zu jedem Wert kommt ${n(s.e)} dazu. Hier passt das Vorzeichen direkt.`, `${n(s.e)} is added to every value. Here the sign works directly.`)],
  ][s.step - 1]!;
  const list: Card[] = [{ title: `${say(`Schritt ${s.step} von ${SHIFT_STEPS}`, `Step ${s.step} of ${SHIFT_STEPS}`)}: ${text[0]}`, accent: now.color, rows: [{ text: text[1]! }] }];
  if (s.step === SHIFT_STEPS) list.push({ title: say('Scheitelpunktform', 'Vertex form'), accent: th.series[0]!, rows: [{ text: `y = ${full}`, big: true }, { text: `S ${s.secret ? '(? | ?)' : lang === 'de' ? `(${n(s.d)} | ${n(s.e)})` : `(${n(s.d)}, ${n(s.e)})`}`, bold: true }] });
  const used = rh * tRows + 14 + (wide ? 8 : 0);
  cards(v, { x: side.x, y: side.y + used, w: side.w, h: side.h - used }, list);
}
