/** Ansicht „Warum Automaten fesseln“: unregelmäßige Gewinne, auf lange Sicht Verlust. Keine Animation, kein Ton. */
import { groupThousands, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, curve, fit, frame, handle, label, paragraph, split, veil, type PanelView } from '../../../sim-core/bio';
import { account, losers, meanLoss, PLAYERS, ROUNDS } from './model';
import { machine, photoAt } from './draw';

export const points = (x: number): string => `${x < 0 ? '−' : x > 0 ? '+' : '±'}${groupThousands(String(Math.abs(Math.round(x))))}`;

export function drawChance(v: PanelView, r: Rect, n: number, q: number, seed: number, set: (n: number) => void): void {
  const f = frame(r);
  const [left, right] = split(r, f, 0.34, 0.42);
  const red = v.th.series[1]!;
  const col = v.th.series[0]!;

  card(v, left, red);
  const top = cardTitle(v, left, T(v, 'Glücksspiel (Modell)', 'Gambling (model)'), red);
  const w = left.w - 2 * f.inner;
  const x = left.x + f.inner;
  const stake = [
    T(v, 'Einsatz je Runde: 1 Spielpunkt', 'Stake per round: 1 point'),
    T(v, `Im Mittel kommen ${q} % zurück`, `On average ${q} % comes back`),
  ];
  const story = T(
    v,
    `Gewinne kommen unregelmäßig. Jeder kann überraschen, darum bleibt man leicht dabei. ${q < 100 ? 'Auf lange Sicht wird verloren.' : 'So viel zahlt kein Anbieter aus.'} Auch Glücksspiel kann süchtig machen.`,
    `Wins come irregularly. Each one can surprise, so it is easy to carry on. ${q < 100 ? 'In the long run points are lost.' : 'No provider pays out this much.'} Gambling can be addictive too.`,
  );
  const slot = (cx: number, cy: number, sw: number, sh: number) => photoAt(v, 'slot', cx, cy, sw, sh, () => machine(v, cx, cy, Math.min(sh, sw * 1.25)));
  let y: number;
  if (f.narrow) {
    // Handy: Automat links, Angaben rechts, Text darunter
    const sh = Math.max(70, left.y + left.h - top - 84);
    const sw = Math.min(w * 0.34, sh * 0.75);
    slot(x + sw / 2, top + sh / 2, sw, sh);
    const tx = x + sw + 10;
    const half = w - sw - 10;
    let ty = top + sh / 2 - 40;
    for (const line of [T(v, 'Einsatz je Runde:', 'Stake per round:'), T(v, '1 Spielpunkt', '1 point'), T(v, 'Im Mittel zurück:', 'On average back:'), `${q} %`]) {
      label(v, line, tx, ty + 10, { size: fit(v, line, 13.5, half, 650), weight: 650 });
      ty += 20;
    }
    y = top + sh + 2;
  } else {
    const textH = 190;
    const ph = left.y + left.h - top - textH;
    slot(left.x + left.w / 2, top + ph / 2, w, Math.min(ph - 8, w * 1.25));
    y = left.y + left.h - textH + 4;
    for (const line of stake) {
      label(v, line, x, y + 7, { size: fit(v, line, 13, w, 650), weight: 650 });
      y += 20;
    }
    y += 6;
  }
  paragraph(v, story, x, y, w, { size: 13, maxH: left.y + left.h - y - 6 });

  const statH = f.narrow ? 76 : 84;
  const cr: Rect = { x: right.x, y: right.y, w: right.w, h: right.h - statH - f.gap };
  const run = account(seed, q);
  const y0 = -Math.max(300, Math.ceil((meanLoss(ROUNDS, q) + 150) / 100) * 100);
  const y1 = 150;
  const step = y0 < -400 ? 200 : 100;
  const yTicks: number[] = [];
  for (let t = Math.ceil(y0 / step) * step; t <= y1; t += step) yTicks.push(t);
  const a = chart(v, cr, {
    title: T(v, 'Gewonnen oder verloren', 'Won or lost'),
    accent: col,
    x1: ROUNDS,
    y0,
    y1,
    xTicks: [0, 250, 500, 750, 1000],
    yTicks,
    xLabel: T(v, 'Runden', 'rounds'),
    yLabel: T(v, 'Punkte', 'points'),
  });
  if (v.hide) veil(v, { x: a.left + 4, y: a.top, w: a.right - a.left - 4, h: a.bottom - a.top - 2 }, T(v, 'verdeckt', 'hidden'));
  else {
    curve(v, a, ROUNDS, (x) => -meanLoss(x, q), v.th.muted, { dash: [6, 5], width: 1.8 });
    if (n > 0) curve(v, a, n, (x) => run[Math.round(x)]!, col, { width: 2 });
    label(v, T(v, 'gestrichelt: Mittelwert', 'dashed: average'), a.right, a.top - 2, { size: 11.5, align: 'right', color: v.th.muted, halo: true });
  }
  handle(v, a, n, v.hide ? null : run[n]!, col);
  v.grab('rounds', { x: a.left - 12, y: a.top - 10, w: a.right - a.left + 24, h: a.bottom - a.top + 24 }, (px) => set(Math.round(Math.max(0, Math.min(ROUNDS, a.invX(px))) / 10) * 10));

  const sr: Rect = { x: right.x, y: right.y + right.h - statH, w: right.w, h: statH };
  card(v, sr);
  const rows: [string, string][] = [
    [T(v, `Nach ${groupThousands(String(n))} Runden`, `After ${groupThousands(String(n))} rounds`), points(run[n]!)],
    [T(v, 'Im Mittel wären es', 'On average it would be'), points(-meanLoss(n, q))],
    [T(v, `Von ${PLAYERS} Durchläufen im Minus`, `Of ${PLAYERS} runs in the red`), n === 0 ? '0' : String(losers(q, n))],
  ];
  const lh = (statH - 14) / 3;
  rows.forEach(([name, value], i) => {
    const yy = sr.y + 7 + lh * (i + 0.5);
    label(v, name, sr.x + f.inner, yy, { size: fit(v, name, 13.5, sr.w - 100) });
    label(v, v.hide ? '?' : value, sr.x + sr.w - f.inner, yy, { size: 14, weight: 700, align: 'right' });
  });
}
