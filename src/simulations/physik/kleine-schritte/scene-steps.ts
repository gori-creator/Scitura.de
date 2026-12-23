/**
 * Ansicht „Idee“: ein Schritt nach dem anderen. Oben das Diagramm (Punkte aus
 * der Tabelle gegen die genaue Kurve), darunter die Rechnung des letzten
 * Schritts und die wachsende Tabelle.
 */
import type { Rect } from '../../../sim-core';
import { drawChart, type Series } from './chart';
import { areas, box, footer, legend, paragraph, text, titleRow, fitSize, measure, type Message, type View } from './common';
import { handTable, motionExact, MOTIONS, round, stepCount, type MotionId, type Row } from './model';
import { niceMax } from './scale';
import { drawTable, tableHeight } from './table';
import { drawTiles, type ImageKey } from './tiles';

export interface StepsState {
  motion: MotionId;
  dt: number;
  n: number;
  max: number;
  rows: Row[];
}

const cache = new Map<string, Row[]>();
export function stepsState(motion: MotionId, dt: number, k: number): StepsState {
  const max = stepCount(MOTIONS[motion].T, dt);
  const key = `${motion}/${dt}`;
  let rows = cache.get(key);
  if (!rows) cache.set(key, (rows = handTable(motion, dt, max)));
  return { motion, dt, n: Math.max(0, Math.min(max, Math.round(k))), max, rows };
}

/** Größe im Diagramm: Geschwindigkeit, bei der Feder der Ort. */
const usesX = (m: MotionId) => m === 'feder';

/** Die vier Rechenzeilen des zuletzt ausgeführten Schritts (bei n = 0 des ersten). */
export function calcLines(v: Pick<View, 'fmt' | 'say' | 'veiled'>, s: StepsState): string[] {
  const p = MOTIONS[s.motion];
  const i = Math.max(0, s.n - 1);
  const row = s.rows[i]!;
  const next = s.rows[i + 1] ?? row;
  const f = (x: number) => v.fmt.num(x, 2);
  const q = (x: string) => (v.veiled ? '?' : x);
  const signed = (x: number) => (x < 0 ? `(${f(x)})` : f(x));
  const dt = v.fmt.num(s.dt, 2);
  // Verdeckt dürfen auch die Werte der Vorzeile nicht in der Kraftzeile stehen
  const old = (x: number) => (v.veiled && i > 0 ? '?' : signed(x));
  const force =
    s.motion === 'fall'
      ? `F = m·g − k·v² = ${f(p.m)}·9,81 − ${f(p.k)}·${old(row.v)}²`
      : s.motion === 'feder'
        ? `F = −D·x = −${f(p.D)}·${old(row.x)}`
        : row.v > 0
          ? `F = −(R + k·v²) = −(${f(p.R)} + ${f(p.k)}·${old(row.v)}²)`
          : `F = 0 ${v.say('(das Auto steht)', '(the car has stopped)')}`;
  const num = (s2: string) => (v.fmt.lang === 'en' ? s2.replace('9,81', '9.81') : s2);
  return [
    `${num(force)} = ${q(f(row.F))} N`,
    `a = F : m = ${q(f(row.F))} : ${f(p.m)} = ${q(f(row.a))} m/s²`,
    `v_neu = v + a·Δt = ${q(f(row.v))} + ${q(signed(row.a))}·${dt} = ${q(f(next.v))} m/s`,
    `x_neu = x + v·Δt = ${q(f(row.x))} + ${q(signed(row.v))}·${dt} = ${q(f(next.x))} m`,
  ].map((t) => (v.fmt.lang === 'en' ? t.replace(/_neu/g, '_new') : t));
}

export function stepsMessage(v: Pick<View, 'fmt' | 'say' | 'veiled'>, s: StepsState): Message {
  if (s.n === 0) return { tone: 'info', text: v.say('Start: Aus x und v folgt die Kraft, daraus a. Dann geht es einen Schritt Δt weiter.', 'Start: x and v give the force, the force gives a. Then move one step Δt on.') };
  const last = s.rows[s.n]!;
  if (v.veiled) return { tone: 'info', text: v.say('Rechne die Werte selbst aus und vergleiche dann.', 'Work out the values yourself, then compare.') };
  const e = motionExact(s.motion, last.t);
  const x = usesX(s.motion);
  const got = round(x ? last.x : last.v, 2);
  const real = round(x ? e.x : e.v, 2);
  const u = x ? 'm' : 'm/s';
  const sym = x ? 'x' : 'v';
  const d = round(Math.abs(got - real), 2);
  return {
    tone: s.n >= s.max ? 'ok' : 'info',
    text: v.say(
      `t = ${v.fmt.num(last.t, 2)} s: gerechnet ${sym} = ${v.fmt.num(got, 2)} ${u}, genau ${v.fmt.num(real, 2)} ${u}. Unterschied ${v.fmt.num(d, 2)} ${u}.`,
      `t = ${v.fmt.num(last.t, 2)} s: computed ${sym} = ${v.fmt.num(got, 2)} ${u}, exact ${v.fmt.num(real, 2)} ${u}. Difference ${v.fmt.num(d, 2)} ${u}.`,
    ),
  };
}

const TITLE: Record<MotionId, [string, string]> = {
  fall: ['Fall mit Luftwiderstand (80 kg, k = 0,3 kg/m)', 'Fall with air drag (80 kg, k = 0.3 kg/m)'],
  feder: ['Federschwingung (1 kg, D = 4 N/m)', 'Spring oscillation (1 kg, D = 4 N/m)'],
  bremsen: ['Vollbremsung (1200 kg, R = 7000 N)', 'Emergency braking (1200 kg, R = 7000 N)'],
};
const TILES: Record<MotionId, [ImageKey, ImageKey]> = {
  fall: ['fallschirmspringer', 'stoppuhr'],
  feder: ['gewicht', 'stativ'],
  bremsen: ['auto', 'bremsscheibe'],
};

export function drawSteps(v: View, r: Rect, s: StepsState): void {
  titleRow(v, v.say(...TITLE[s.motion]), r.w, `Δt = ${v.fmt.num(s.dt, 2)} s`);
  const bottom = footer(v, r, stepsMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, TILES[s.motion]);
  const x = usesX(s.motion);
  const T = MOTIONS[s.motion].T;
  const exact: [number, number][] = [];
  for (let i = 0; i <= 120; i++) {
    const t = (T * i) / 120;
    const e = motionExact(s.motion, t);
    exact.push([t, x ? e.x : e.v]);
  }
  const shown = s.rows.slice(0, s.n + 1);
  const pts = shown.map((w) => [w.t, x ? w.x : w.v] as const);
  const vals = [...exact.map((p) => p[1]), ...(v.veiled ? [] : pts.map((p) => p[1]))];
  const hi = niceMax(Math.max(...vals.map(Math.abs), 1) * 1.05);
  const lo = vals.some((y) => y < -0.01) ? -hi : 0;
  const last = shown[shown.length - 1]!;
  // Nächster Schritt als gestrichelte Vorschau (Steigung aus der aktuellen Zeile)
  const next: Series[] =
    s.n < s.max && !v.veiled
      ? [
          {
            pts: [
              [last.t, x ? last.x : last.v],
              [last.t + s.dt, x ? last.x + last.v * s.dt : last.v + last.a * s.dt],
            ],
            color: v.th.series[3]!,
            dash: [5, 4],
          },
        ]
      : [];
  // Zu lange Rechenzeilen am letzten „=“ umbrechen
  const raw = calcLines(v, s).map((ln, i) => (s.n === 0 && i > 1 ? ln.replace(/= [^=]*$/, '= …') : ln));
  const lines = raw.flatMap((ln) => {
    const cut = ln.lastIndexOf(' = ');
    return measure(v, ln, 11.5, 400, true) > main.w - 16 && cut > 0 ? [ln.slice(0, cut), `   ${ln.slice(cut + 1)}`] : [ln];
  });
  const lineH = v.compact ? 17 : 19;
  const boxH = lines.length * lineH + 22;
  // Fester Platz für die Tabelle, damit das Diagramm beim Rechnen nicht springt
  const reserve = tableHeight(Math.min(s.max + 1, v.compact ? 6 : 7)) + (v.compact ? 16 : 20);
  const chartH = Math.max(120, Math.min(Math.round(main.h * 0.62), main.h - boxH - reserve));
  const lh = legend(v, main.x, main.y, main.w, [
    { label: v.say('genau', 'exact'), color: v.th.muted, dash: true },
    { label: v.say('kleine Schritte', 'small steps'), color: v.th.series[0]!, dot: true },
    { label: v.say('nächster Schritt', 'next step'), color: v.th.series[3]!, dash: true },
  ]);
  drawChart(v, { x: main.x, y: main.y + lh, w: main.w, h: chartH - lh }, {
    x: [0, T],
    y: [lo, hi],
    xLabel: 't / s',
    yLabel: x ? 'x / m' : 'v / (m/s)',
    series: [
      { pts: v.veiled ? [] : exact, color: v.th.muted, dash: [7, 5] },
      { pts: v.veiled ? [] : pts, color: v.th.series[0]!, width: 2.5, dots: shown.length > 40 ? 2.5 : 4 },
      ...next,
    ],
  });

  // Rechnung des letzten Schritts
  let y = main.y + chartH + 6;
  box(v, { x: main.x, y, w: main.w, h: boxH }, v.th.series[0]!, { fill: 0.06 });
  text(v, s.n === 0 ? v.say('Schritt 1 (noch nicht ausgeführt)', 'Step 1 (not done yet)') : v.say(`Schritt ${s.n}`, `Step ${s.n}`), main.x + 8, y + 15, { size: 12, weight: 700, color: v.th.muted });
  lines.forEach((ln, i) => text(v, ln, main.x + 8, y + 22 + lineH * i + 11, { size: fitSize(v, ln, main.w - 16, 12.5, 400, true), mono: true }));
  y += boxH + 6;
  const rows = shown.map((w) => [v.fmt.num(w.t, 2), v.veiled && w.i ? '?' : v.fmt.num(w.x, 2), v.veiled && w.i ? '?' : v.fmt.num(w.v, 2), v.veiled ? '?' : v.fmt.num(w.a, 2)]);
  const room = main.y + main.h - y;
  if (room > 40) drawTable(v, { x: main.x, y, w: main.w, h: Math.min(room, tableHeight(rows.length)) }, { head: ['t / s', 'x / m', 'v / (m/s)', 'a / (m/s²)'], rows, active: s.n });
  if (y + tableHeight(rows.length) + 40 < main.y + main.h)
    paragraph(v, v.say('Jede Zeile wird mit den gerundeten Werten der Zeile davor weitergerechnet – so kannst du alles nachrechnen.', 'Each row uses the rounded values of the row before – so you can check every number.'), main.x, y + tableHeight(rows.length) + 4, main.w, { size: 12, color: v.th.muted, maxLines: 3 });
}
