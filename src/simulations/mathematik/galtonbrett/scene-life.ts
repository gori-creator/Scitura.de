/** „Im Alltag“: dieselbe Rechnung ohne Brett. Ein Versuch ist ein Nagel, ein Treffer heißt „rechts“. */
import { textOn, withAlpha, type Rect } from '../../../sim-core';
import type { Card, Row } from './cards';
import { holdFormulas as keep } from './notation';
import { binomialCoefficient, binomialPmf, rangeProbability, rights, type ScenarioId } from './model';
import { allPegs, ball, binNumbers, binWalls, box, disc, label, pathPoints, pegBoard, percent, polyline, powers, times, woodBoard, type View } from './ui';

export interface LifeState {
  sc: ScenarioId;
  n: number;
  p: number;
  k: number;
  trial: number[];
  /** Schon aufgedeckte Versuche. */
  shown: number;
  veiled: boolean;
}

/** „6-mal Kopf“, „5 Treffer“, „4 Fragen richtig“. */
export const hitsText = (sc: ScenarioId, k: number, lang: 'de' | 'en'): string =>
  lang === 'de'
    ? sc === 'coin' ? `${k}-mal Kopf` : sc === 'test' ? `${k} richtig` : `${k} Treffer`
    : sc === 'coin' ? `${k} ${k === 1 ? 'head' : 'heads'}` : sc === 'test' ? `${k} right` : `${k} ${k === 1 ? 'hit' : 'hits'}`;

export const LIFE = {
  coin: { de: ['10 Münzwürfe', 'Wurf', 'Kopf', 'Zahl'], en: ['10 coin tosses', 'toss', 'heads', 'tails'] },
  test: { de: ['8 Fragen raten', 'Frage', 'richtig', 'falsch'], en: ['Guessing 8 questions', 'question', 'correct', 'wrong'] },
  throw: { de: ['6 Freiwürfe', 'Wurf', 'Treffer', 'daneben'], en: ['6 free throws', 'shot', 'hit', 'miss'] },
} as const;

/** Ein Versuch als Gegenstand: Münze, Antwortzettel oder Basketball. */
export function drawItem(v: View, sc: ScenarioId, cx: number, cy: number, size: number, nr: number, hit: boolean | null): void {
  if (size < 6) return;
  const g = v.g;
  const th = v.th;
  const r = size / 2;
  if (sc === 'test') {
    const rect = { x: cx - r * 0.86, y: cy - r, w: r * 1.72, h: size };
    box(v, rect, 4, '#fbfaf5', '#9a958a', 1);
    label(v, String(nr), cx, rect.y + size * 0.19, rect.w - 2, { size: Math.max(8.5, size * 0.22), weight: 700, color: '#333a45' });
    const q = size * 0.2;
    for (let i = 0; i < 4; i++) box(v, { x: cx - q * 1.15 + (i % 2) * q * 1.35, y: cy - q * 0.35 + Math.floor(i / 2) * q * 1.3, w: q, h: q }, 2, i === nr % 4 && hit !== null ? '#2b4c8c' : '#ffffff', '#6d7480', 1);
  } else if (sc === 'coin') {
    disc(g, cx + 1, cy + 2, r, 'rgba(0,0,0,0.25)');
    const grad = g.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
    const silver = hit === false;
    grad.addColorStop(0, silver ? '#ffffff' : '#fff3c4');
    grad.addColorStop(0.55, silver ? '#c3cad3' : '#e3b341');
    grad.addColorStop(1, silver ? '#6d7580' : '#8a651a');
    disc(g, cx, cy, r, grad);
    g.strokeStyle = 'rgba(0,0,0,0.3)';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(cx, cy, r * 0.76, 0, Math.PI * 2);
    g.stroke();
    label(v, hit === null ? '?' : hit ? v.say('K', 'H') : v.say('Z', 'T'), cx, cy + 0.5, size, { size: Math.max(9, size * 0.46), weight: 800, color: '#2b2111' });
  } else {
    disc(g, cx + 1, cy + 2, r, 'rgba(0,0,0,0.25)');
    const grad = g.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
    grad.addColorStop(0, '#ffc285');
    grad.addColorStop(0.55, '#e8731f');
    grad.addColorStop(1, '#8f3f08');
    disc(g, cx, cy, r, grad);
    g.strokeStyle = 'rgba(45,20,5,0.75)';
    g.lineWidth = Math.max(1, r * 0.08);
    g.beginPath();
    g.moveTo(cx - r, cy);
    g.lineTo(cx + r, cy);
    g.moveTo(cx, cy - r);
    g.lineTo(cx, cy + r);
    g.stroke();
    for (const s of [-1, 1]) {
      g.beginPath();
      g.arc(cx + s * r * 1.25, cy, r * 0.85, s > 0 ? Math.PI * 0.72 : -Math.PI * 0.28, s > 0 ? Math.PI * 1.28 : Math.PI * 0.28);
      g.stroke();
    }
    if (hit === null) label(v, '?', cx, cy + 0.5, size, { size: size * 0.5, weight: 800, color: '#ffffff' });
  }
  if (hit === null) return;
  // Marke: Haken für Treffer, Kreuz sonst (bei der Münze steht schon der Buchstabe)
  if (sc !== 'coin') {
    const m = Math.max(5, size * 0.22);
    const color = hit ? th.series[2]! : th.series[1]!;
    disc(g, cx + r * 0.66, cy + r * 0.66, m, color);
    label(v, hit ? '✓' : '✗', cx + r * 0.66, cy + r * 0.66 + 0.5, m * 2.4, { size: m * 1.5, weight: 800, color: textOn(color, th) });
  }
}

export function drawLife(v: View, r: Rect, s: LifeState): void {
  if (r.w < 100 || r.h < 160) return;
  const th = v.th;
  woodBoard(v, r);
  const { n, p } = s;
  const names = LIFE[s.sc][v.lang];
  const cw = Math.min((r.w - 16) / n, 66);
  const size = Math.max(8, Math.min(cw * 0.86, r.h * 0.12));
  const x0 = r.x + r.w / 2 - (cw * n) / 2;
  const iy = r.y + 30 + size / 2;
  box(v, { x: r.x + 10, y: r.y + 5, w: r.w - 20, h: 20 }, 8, withAlpha(th.bg, 0.88));
  label(v, v.say(`${names[0]}: ${names[2]} heißt „rechts“`, `${names[0]}: ${names[2]} means “right”`), r.x + r.w / 2, r.y + 15.5, r.w - 28, { size: 13, weight: 800 });
  const blue = th.series[0]!;
  const chipY = iy + size / 2 + 6;
  for (let i = 0; i < n; i++) {
    const cx = x0 + (i + 0.5) * cw;
    const open = i >= s.shown;
    drawItem(v, s.sc, cx, iy, size, i + 1, open ? null : !!s.trial[i]);
    const color = s.trial[i] ? blue : th.series[3]!;
    box(v, { x: cx - Math.min(cw - 2, 30) / 2, y: chipY, w: Math.min(cw - 2, 30), h: 18 }, 6, open ? withAlpha(th.bg, 0.75) : color);
    label(v, open ? '?' : s.trial[i] ? 'R' : 'L', cx, chipY + 9.5, cw - 3, { size: 12.5, weight: 800, color: open ? th.muted : textOn(color, th) });
  }
  // Dasselbe als Brett: n Nagelreihen, unten die Wahrscheinlichkeit je Fach
  const y = chipY + 24;
  const rest = r.y + r.h - y - 6;
  const binsH = Math.max(34, rest * 0.4);
  const b = pegBoard({ x: r.x + 6, y, w: r.w - 12, h: rest }, n, binsH, 16);
  const pmf = Array.from({ length: n + 1 }, (_, k) => binomialPmf(n, k, p));
  const max = Math.max(...pmf);
  for (let k = 0; k <= n; k++) {
    const h = (pmf[k]! / max) * (binsH - 24);
    box(v, { x: b.binX(k) - b.dx * 0.38, y: b.bins.y + binsH - h, w: b.dx * 0.76, h }, 3, k === s.k ? th.series[4]! : withAlpha(th.dark ? '#aab4c2' : '#6f675c', 0.6));
  }
  binWalls(v, b);
  allPegs(v, b);
  const pts = pathPoints(b, s.trial);
  const done = Math.min(n, s.shown);
  if (done > 0) {
    polyline(v, pts.slice(0, done + 2).map((q, i): [number, number] => (i === n + 1 ? [q[0], b.bins.y + 4] : q)), withAlpha(blue, 0.9), 3);
    const end = pts[done + 1]!;
    ball(v, end[0], done >= n ? b.bins.y + 4 : end[1], b.ballR);
  }
  binNumbers(v, b, b.bins.y + 14, { mark: (k) => (k === s.k ? th.series[4]! : null) });
}

export function lifeCards(v: View, s: LifeState, wide: boolean): Card[] {
  const th = v.th;
  const { n, p, k } = s;
  const names = LIFE[s.sc][v.lang];
  const count = binomialCoefficient(n, k);
  const got = rights(s.trial.slice(0, s.shown));
  const exact = s.veiled ? '= ?' : percent(v.fmt, binomialPmf(n, k, p));
  const atLeast = s.veiled ? '?' : percent(v.fmt, rangeProbability(n, p, k, n));
  const atMost = s.veiled ? '?' : percent(v.fmt, rangeProbability(n, p, 0, k));
  const trial: Row[] = [
    { text: v.say(`${n} Nagelreihen: eine je ${names[1]}.`, `${n} rows of pegs: one per ${names[1]}.`), muted: true },
    { text: keep(v.say(`rechts = ${names[2]}: p = ${v.fmt.num(p, 2)}`, `right = ${names[2]}: p = ${v.fmt.num(p, 2)}`)), muted: true },
    { text: s.shown < n ? v.say(`bisher ${hitsText(s.sc, got, 'de')}`, `so far ${hitsText(s.sc, got, 'en')}`) : v.say(`Dieser Versuch: ${hitsText(s.sc, got, 'de')} → Fach ${got}`, `This trial: ${hitsText(s.sc, got, 'en')} → bin ${got}`), bold: true, color: th.series[0]! },
  ];
  const calc: Row[] = [
    { text: keep(`P(X = ${k}) ${exact}`), big: true },
    { text: keep(`= ${s.veiled ? '?' : v.fmt.num(count, 0)} ${times(v.lang)} ${powers(v.fmt, p, k, n - k)}`), muted: true },
    { text: keep(v.say(`mindestens ${k}: ${atLeast}`, `at least ${k}: ${atLeast}`)), bold: true },
    { text: keep(v.say(`höchstens ${k}: ${atMost}`, `at most ${k}: ${atMost}`)), bold: true },
  ];
  if (!wide) return [{ title: v.say(`Genau ${hitsText(s.sc, k, 'de')}`, `Exactly ${hitsText(s.sc, k, 'en')}`), color: th.series[4]!, rows: [trial[2]!, ...calc] }];
  return [
    { title: names[0]!, color: th.series[0]!, rows: trial },
    { title: v.say(`Genau ${hitsText(s.sc, k, 'de')}`, `Exactly ${hitsText(s.sc, k, 'en')}`), color: th.series[4]!, rows: calc },
    { title: v.say('Modell', 'Model'), color: th.series[2]!, rows: [{ text: s.sc === 'test' ? v.say('Jede Frage hat 4 Antworten, eine ist richtig. Wer rät, trifft mit p = 0,25.', 'Each question has 4 answers, one is right. Guessing hits with p = 0.25.') : s.sc === 'coin' ? v.say('Eine faire Münze: Kopf und Zahl sind gleich wahrscheinlich.', 'A fair coin: heads and tails are equally likely.') : v.say('Modell: Jeder Wurf trifft mit 0,7, unabhängig von den anderen.', 'Model: each shot hits with 0.7, independently of the others.'), muted: true }], optional: true },
  ];
}
