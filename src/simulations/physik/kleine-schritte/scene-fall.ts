/**
 * Ansicht „Fall“: Geschwindigkeit beim Fall mit Luftwiderstand, die Kräfte am
 * Körper und die Grenzgeschwindigkeit; Vergleich mit dem Fall ohne Luft und mit
 * einem doppelt so schweren Körper gleicher Form.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { arrow, drawChart, type Series } from './chart';
import { areas, footer, legend, panel, text, titleRow, fitSize, type Message, type View } from './common';
import { BODIES, bodyK, fallExact, G, round, terminalVelocity, type BodyId } from './model';
import { niceMax } from './scale';
import { drawTable, tableHeight } from './table';
import { drawPicture, drawTiles, type ImageKey } from './tiles';

export interface FallState {
  body: BodyId;
  heavy: boolean;
  vacuum: boolean;
  /** Zeit in s */
  t: number;
}

const PIC: Record<BodyId, ImageKey> = { springer: 'fallschirmspringer', schirm: 'fallschirm', tropfen: 'regentropfen', ball: 'fussball', tt: 'tischtennisball' };
const TILES: Record<BodyId, [ImageKey, ImageKey]> = {
  springer: ['fallschirm', 'windkanal'],
  schirm: ['fallschirmspringer', 'heissluftballon'],
  tropfen: ['regenwolke', 'kaffeefilter'],
  ball: ['fallroehre', 'vogelfeder'],
  tt: ['fallroehre', 'stahlkugel'],
};
export const BODY_NAMES: Record<BodyId, [string, string]> = {
  springer: ['Fallschirmspringer (Bauchlage)', 'Skydiver (belly down)'],
  schirm: ['Mit offenem Fallschirm', 'Under an open parachute'],
  tropfen: ['Regentropfen (2 mm)', 'Raindrop (2 mm)'],
  ball: ['Fußball', 'Football'],
  tt: ['Tischtennisball', 'Table tennis ball'],
};

/** Krafteinheit passend zur Größe der Gewichtskraft. */
export function forceUnit(F: number): { f: number; unit: string } {
  if (F >= 1) return { f: 1, unit: 'N' };
  if (F >= 1e-3) return { f: 1e3, unit: 'mN' };
  return { f: 1e6, unit: 'µN' };
}

/** Alle Werte zum Zeitpunkt t, die Kräfte so gerundet, dass F_res = F_G − F_L aufgeht. */
export function fallValues(s: FallState, factor = 1) {
  const b = BODIES[s.body];
  const m = b.m * factor;
  const k = bodyK(b);
  const vG = terminalVelocity(m, k);
  const v = s.vacuum ? G * s.t : fallExact(m, k, s.t).v;
  const x = s.vacuum ? (G * s.t * s.t) / 2 : fallExact(m, k, s.t).s;
  const unit = forceUnit(b.m * G);
  const FG = round(m * G * unit.f, 1);
  const FL = s.vacuum ? 0 : round(k * v * v * unit.f, 1);
  return { m, k, vG, v, x, unit: unit.unit, FG, FL, Fres: round(FG - FL, 1) };
}

export function fallMessage(v: Pick<View, 'fmt' | 'say' | 'veiled'>, s: FallState): Message {
  const a = fallValues(s);
  if (v.veiled) return { tone: 'info', text: v.say('Schätze zuerst: Welche Endgeschwindigkeit erreicht der Körper?', 'Estimate first: what final speed does the body reach?') };
  if (s.vacuum) return { tone: 'info', text: v.say('Ohne Luft wirkt nur die Gewichtskraft: v = g·t wächst immer weiter, für leichte und schwere Körper gleich.', 'Without air only gravity acts: v = g·t keeps growing, the same for light and heavy bodies.') };
  if (s.heavy) {
    const h = fallValues(s, 2);
    return { tone: 'info', text: v.say(`Mit Luft ist der doppelt so schwere Körper schneller: v_G = ${v.fmt.num(h.vG, 1)} m/s statt ${v.fmt.num(a.vG, 1)} m/s (Faktor √2).`, `With air the body twice as heavy is faster: v_T = ${v.fmt.num(h.vG, 1)} m/s instead of ${v.fmt.num(a.vG, 1)} m/s (factor √2).`) };
  }
  if (a.Fres === 0) return { tone: 'ok', text: v.say('Grenzgeschwindigkeit: Beide Kräfte wirken noch, sie sind gleich groß. Deshalb F_res = 0 und v bleibt gleich.', 'Terminal velocity: both forces still act, they are equally large. So F_res = 0 and v stays the same.') };
  if (a.v > 0.95 * a.vG)
    return {
      tone: 'ok',
      text: v.say(
        `Fast Grenzgeschwindigkeit: Beide Kräfte wirken und sind fast gleich groß. F_res = ${v.fmt.num(a.Fres, 1)} ${a.unit} wird immer kleiner.`,
        `Almost terminal velocity: both forces act and are nearly equal. F_res = ${v.fmt.num(a.Fres, 1)} ${a.unit} keeps shrinking.`,
      ),
    };
  return { tone: 'info', text: v.say(`Die Gewichtskraft überwiegt noch: Der Körper wird schneller, F_res = ${v.fmt.num(a.Fres, 1)} ${a.unit}.`, `Gravity still wins: the body speeds up, F_res = ${v.fmt.num(a.Fres, 1)} ${a.unit}.`) };
}

export function drawFall(v: View, r: Rect, s: FallState): void {
  const b = BODIES[s.body];
  const a = fallValues(s);
  titleRow(v, v.say(...BODY_NAMES[s.body]), r.w, `m = ${b.m >= 1 ? v.fmt.num(b.m, 1) : v.fmt.sig(b.m, 3)} kg, k = ${v.fmt.sig(a.k, 3)} kg/m`);
  const bottom = footer(v, r, fallMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, TILES[s.body]);

  const sceneW = v.compact ? Math.min(150, main.w * 0.42) : Math.min(190, main.w * 0.34);
  const chartH = Math.round(main.h * (v.compact ? 0.52 : 0.68));
  const chartW = v.compact ? main.w : main.w - sceneW - 10;
  const T = b.T;
  const h = fallValues(s, 2);
  const sample = (factor: number, vac: boolean): [number, number][] =>
    Array.from({ length: 121 }, (_, i) => {
      const t = (T * i) / 120;
      return [t, vac ? G * t : fallExact(b.m * factor, a.k, t).v];
    });
  const top = s.vacuum ? niceMax(G * T) : niceMax(Math.max(a.vG, s.heavy ? h.vG : 0) * 1.25);
  const c1 = v.th.series[0]!;
  const c2 = v.th.series[4]!;
  const series: Series[] = [];
  if (!v.veiled) {
    series.push({ pts: sample(1, true), color: s.vacuum ? c1 : v.th.muted, dash: s.vacuum ? [] : [7, 5], width: s.vacuum ? 3 : 1.8 });
    series.push({ pts: sample(1, false), color: s.vacuum ? withAlpha(v.th.muted, 0.7) : c1, dash: s.vacuum ? [4, 4] : [], width: s.vacuum ? 1.8 : 3 });
    if (s.heavy && !s.vacuum) series.push({ pts: sample(2, false), color: c2, width: 2.5 });
    series.push({ pts: [[s.t, a.v]], color: c1, dots: 5, noLine: true });
  }
  const keys = s.vacuum
    ? [
        { label: v.say('ohne Luft', 'without air'), color: c1 },
        { label: v.say('zum Vergleich mit Luft', 'with air for comparison'), color: v.th.muted, dash: true },
      ]
    : [
        { label: v.say('mit Luft', 'with air'), color: c1 },
        { label: v.say('ohne Luft', 'without air'), color: v.th.muted, dash: true },
        ...(s.heavy ? [{ label: v.say('2 × Masse', '2 × mass'), color: c2 }] : []),
        { label: v.say('Grenze v_G', 'limit v_T'), color: v.th.series[2]!, dash: true },
      ];
  const lh = legend(v, main.x, main.y, chartW, keys);
  drawChart(v, { x: main.x, y: main.y + lh, w: chartW, h: chartH - lh }, {
    x: [0, T],
    y: [0, top],
    xLabel: 't / s',
    yLabel: 'v / (m/s)',
    series,
    hline: s.vacuum || v.veiled ? undefined : { y: a.vG, color: v.th.series[2]! },
    vline: { x: s.t, color: v.th.text },
  });

  // Körper mit Kraftpfeilen
  const scene: Rect = v.compact ? { x: main.x, y: main.y + chartH + 6, w: sceneW, h: main.h - chartH - 6 } : { x: main.x + chartW + 10, y: main.y, w: sceneW, h: chartH };
  panel(v, scene);
  const picH = Math.min(scene.h * 0.34, 74);
  const cx = scene.x + scene.w / 2;
  const cy = scene.y + scene.h / 2;
  drawPicture(v, { x: scene.x + 6, y: cy - picH / 2, w: scene.w - 12, h: picH }, PIC[s.body]);
  const max = Math.max(a.FG, 1e-9);
  const room = Math.max(10, scene.h / 2 - picH / 2 - 24);
  const down = room;
  const up = (room * a.FL) / max;
  if (!v.veiled) {
    arrow(v.g, cx, cy + picH / 2, cx, cy + picH / 2 + down, v.th.series[1]!, 4);
    arrow(v.g, cx, cy - picH / 2, cx, cy - picH / 2 - up, v.th.series[2]!, 4);
  }
  const lab = (str: string, x: number, y: number, col: string) => text(v, str, x, y, { size: fitSize(v, str, scene.w - 10, 12, 700), weight: 700, color: col, align: 'center' });
  const q = (x: number) => (v.veiled ? '?' : `${v.fmt.num(x, 1)} ${a.unit}`);
  lab(`F_L = ${q(a.FL)}`, cx, scene.y + 15, v.th.series[2]!);
  lab(`F_G = ${q(a.FG)}`, cx, scene.y + scene.h - 7, v.th.series[1]!);

  // Werte
  const area: Rect = v.compact ? { x: main.x + sceneW + 8, y: main.y + chartH + 6, w: main.w - sceneW - 8, h: main.h - chartH - 6 } : { x: main.x, y: main.y + chartH + 8, w: main.w, h: main.h - chartH - 8 };
  const rows: [string, string][] = [
    ['t', `${v.fmt.num(s.t, 2)} s`],
    ['v', v.veiled ? '?' : `${v.fmt.num(a.v, 2)} m/s`],
    ['F_G − F_L', v.veiled ? '?' : `${v.fmt.num(a.Fres, 1)} ${a.unit}`],
    [v.say('v_G', 'v_T'), v.veiled ? '?' : s.vacuum ? v.say('keine', 'none') : `${v.fmt.num(a.vG, 1)} m/s`],
    [v.say('Fallweg', 'distance'), v.veiled ? '?' : `${v.fmt.num(a.x, 1)} m`],
  ];
  if (s.heavy) rows.push([v.say('v (2 × Masse)', 'v (2 × mass)'), v.veiled ? '?' : `${v.fmt.num(h.v, 2)} m/s`]);
  drawTable(v, { x: area.x, y: area.y, w: area.w, h: Math.min(area.h, tableHeight(rows.length)) }, { head: [v.say('Größe', 'quantity'), v.say('Wert', 'value')], rows, widths: [1, 1.2] });
}
