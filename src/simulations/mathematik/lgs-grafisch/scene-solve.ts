/** Rechnerisch lösen: links die Geraden, rechts die Rechnung Schritt für Schritt. */
import { fracText, value, solve, normalOf, pointText, generalText } from './model';
import { steps, SYSTEMS, type Method } from './steps';
import { cards, dot, line, paper, split, tag, type Card, type View } from '../../../sim-core/math-view';

export const SOLVE_STEPS = 4;

export function drawSolve(v: View, W: number, H: number, s: { system: number; method: Method; step: number; secret: boolean }): void {
  const { th, say, lang } = v;
  const { scene, side, wide } = split(W, H, 0.54, 0.46);
  const sys = SYSTEMS[s.system - 1] ?? SYSTEMS[0]!;
  const both = [sys.a, sys.b];
  const sol = solve(sys.a, sys.b);
  const p = paper(v, { x: scene.x + 8, y: scene.y + 8, w: scene.w - 16, h: scene.h - 16 }, [-4, 5], [-3, 5], { equal: true });
  const colors = [th.series[0]!, th.series[1]!];
  both.forEach((l, i) => {
    const n = normalOf(l);
    if (n.kind !== 'normal') return;
    p.ray(0, value(n.t), value(n.m), colors[i]!, sol.kind === 'identical' ? 5 : 3, sol.kind === 'identical' && i === 1 ? [13, 13] : []);
  });
  // Namen am Rand, dort wo die Geraden weit auseinanderliegen
  both.forEach((l, i) => {
    const n = normalOf(l);
    if (n.kind !== 'normal') return;
    for (const x of i === 0 ? [p.x[0], p.x[1]] : [p.x[1], p.x[0]]) {
      const inner = x < 0 ? x + 24 / p.sx : x - 24 / p.sx;
      const y = Math.max(p.y[0] + 20 / p.sy, Math.min(p.y[1] - 20 / p.sy, value(n.m) * inner + value(n.t)));
      const at = value(n.m) === 0 ? inner : (y - value(n.t)) / value(n.m);
      if (at < p.x[0] || at > p.x[1] || (Math.abs(p.X(at) - p.X(0)) < 20 && x !== (i === 0 ? p.x[1] : p.x[0]))) continue;
      tag(v, i === 0 ? 'I' : 'II', p.X(at), p.Y(y), p.r, { color: colors[i], size: 16, weight: 800 });
      break;
    }
  });
  const list = steps(sys.a, sys.b, s.method, lang);
  const green = th.series[2]!;
  const upright = s.step >= (s.method === 'add' ? 2 : 3);
  if (sol.kind === 'unique' && !s.secret && upright) {
    const sx = value(sol.x);
    const sy = value(sol.y);
    p.clip(() => line(v, p.X(sx), p.r.y, p.X(sx), p.r.y + p.r.h, green, 3, [8, 6]));
    dot(v, p.X(sx), p.Y(sy), 7, green);
    tag(v, `x = ${fracText(sol.x, lang)}`, p.X(sx) + 8, p.r.y + p.r.h - 16, p.r, { align: 'left', color: green, size: 14 });
    if (s.step >= SOLVE_STEPS) tag(v, `S${pointText(sol.x, sol.y, lang)}`, p.X(sx) + 12, p.Y(sy) - 20, p.r, { align: 'left', color: green, size: 15 });
  }
  const now = list[Math.min(list.length, s.step) - 1]!;
  const name = { equate: say('Gleichsetzen', 'Equating'), insert: say('Einsetzen', 'Substitution'), add: say('Addieren', 'Elimination') }[s.method];
  const show: Card[] = [
    { title: say('Gleichungssystem', 'System of equations'), accent: th.series[0]!, rows: [{ text: `I: ${generalText(sys.a, lang)}`, bold: true, color: colors[0] }, { text: `II: ${generalText(sys.b, lang)}`, bold: true, color: colors[1] }] },
    {
      title: `${name}: ${say(`Schritt ${s.step} von ${SOLVE_STEPS}`, `step ${s.step} of ${SOLVE_STEPS}`)}`,
      accent: green,
      rows: list.slice(0, s.step).flatMap((st, i) => {
        const on = i === s.step - 1;
        const hide = s.secret && st.lines.some((l) => l.spoil);
        return [
          { text: `${i + 1}. ${st.title[lang === 'en' ? 1 : 0]}`, muted: true, optional: !on },
          ...(hide ? [{ text: say('Rechne selbst: ?', 'Work it out: ?'), bold: on, color: on ? green : undefined }] : st.lines.map((l) => ({ text: l.text, bold: on, big: on && wide, color: on ? green : undefined }))),
        ];
      }),
    },
  ];
  const spoil = s.secret && now.lines.some((l) => l.spoil);
  if (!spoil) show.push({ title: say('Im Bild', 'In the picture'), accent: th.series[4]!, rows: [{ text: now.picture[lang === 'en' ? 1 : 0] }] });
  cards(v, side, show);
}
