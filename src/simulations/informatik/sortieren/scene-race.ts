/**
 * Ansicht „Wettlauf“: bis zu fünf Verfahren auf derselben Eingabe, bis
 * drei nebeneinander, sonst untereinander. Gemeinsamer Takt: ein Takt ist ein gezählter
 * Vergleich oder eine gezählte Bewegung (Vertauschung bzw. Verschiebung).
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { counterItems, drawCounters, StepPlayer, type ArrayStyle } from '../../../sim-core/info';
import { card, drawSortArray, legendRow, paragraph, text, type View } from './common';
import { drawPicture } from './tiles';
import { ANY_SHORT, anyCounterNames, moves, placements, stepAtTick, stepTicks, totalTicks, type AnyAlgo, type AnyRun, type SortState } from './model';

export interface Racer {
  algo: AnyAlgo;
  run: AnyRun;
  ticks: number[];
  player: StepPlayer<SortState>;
  total: number;
}

export function makeRacer(algo: AnyAlgo, run: AnyRun): Racer {
  return { algo, run, ticks: stepTicks(run), player: new StepPlayer(run.steps), total: totalTicks(run) };
}

export interface RaceState {
  racers: Racer[];
  /** Takte seit dem Start (kann Bruchteile haben). */
  t: number;
  style: ArrayStyle;
  tags: boolean;
  inputLabel: string;
}

/** Stellt alle Läufer auf den Stand nach `t` Takten. */
export function seekRace(racers: readonly Racer[], t: number): void {
  for (const r of racers) r.player.goto(stepAtTick(r.ticks, t));
}

/** Bewegungen aller Läufer bis jetzt (Vertauschungen, Verschiebungen, Ablagen), für die Anzeige. */
export function raceMoves(racers: readonly Racer[]): string {
  return racers.map((r) => String(moves(r.player.step.counters))).join(' / ');
}

/** Takte bis alle fertig sind. */
export function raceLength(racers: readonly Racer[]): number {
  return Math.max(0, ...racers.map((r) => r.total));
}

export function drawRace(v: View, r: Rect, s: RaceState): void {
  const pad = 10;
  const wide = r.w >= 600 && !v.compact;
  const all = s.racers.map((x) => x.total);
  const ranks = placements(all);
  const tShown = Math.floor(s.t + 1e-9);
  const maxT = raceLength(s.racers);
  const head = wide ? 46 : 58;
  // Stoppuhr: breit links vor der Kopfzeile, schmal rechts oben (dort ist Platz)
  const clock = wide ? 40 : 32;
  drawPicture(v, 'uhr', { x: wide ? r.x + pad : r.x + r.w - pad - clock, y: r.y + pad - 2, w: clock, h: clock }, false);
  const headX = r.x + pad + (wide ? clock + 8 : 0);
  text(v, v.tr('raceTitle', { t: tShown }), headX, r.y + pad + 14, { size: wide ? 16 : 14.5, weight: 700 });
  if (wide) text(v, `${s.inputLabel} · ${v.tr('raceUnit')}`, headX, r.y + pad + 33, { size: 12.5, color: v.th.muted });
  else {
    text(v, s.inputLabel, r.x + pad, r.y + pad + 32, { size: 12.5, color: v.th.muted });
    text(v, v.tr('raceUnit'), r.x + pad, r.y + pad + 48, { size: 12.5, color: v.th.muted });
  }
  if (wide) legendRow(v, ['current', 'compare', 'swap', 'done'], r.x + r.w - pad - 330, r.y + pad + 14);

  const area: Rect = { x: r.x + pad, y: r.y + pad + head, w: r.w - 2 * pad, h: r.h - 2 * pad - head };
  const count = s.racers.length;
  if (count === 0) {
    paragraph(v, v.tr('raceNone'), area.x + 8, area.y + 24, area.w - 16, { size: 14, weight: 600, maxLines: 3 });
    return;
  }
  if (count > 3) {
    (wide ? drawRaceRows : drawRaceStack)(v, area, s, ranks);
    return;
  }
  const gap = 8;
  s.racers.forEach((rc, k) => {
    const finished = rc.player.atEnd;
    const box: Rect = wide
      ? { x: area.x + k * ((area.w - gap * (count - 1)) / count + gap), y: area.y, w: (area.w - gap * (count - 1)) / count, h: area.h }
      : { x: area.x, y: area.y + k * ((area.h - gap * (count - 1)) / count + gap), w: area.w, h: (area.h - gap * (count - 1)) / count };
    const accent = finished ? v.th.series[2]! : v.th.series[0]!;
    card(v, box, accent);
    const name = ANY_SHORT[rc.algo][v.lang];
    // Am Handy stehen Name und Platz in einer Zeile, deshalb dort kürzer
    const status = finished ? v.tr(wide ? 'racePlace' : 'racePlaceShort', { k: ranks[k]!, t: rc.total }) : v.tr('raceRunning');
    const inner: Rect = { x: box.x + 10, y: box.y + 8, w: box.w - 20, h: box.h - 16 };
    text(v, name, inner.x, inner.y + 14, { size: 14.5, weight: 700 });
    if (wide) text(v, status, inner.x, inner.y + 33, { size: 12.5, color: finished ? v.th.series[2]! : v.th.muted, weight: finished ? 700 : 400 });
    else text(v, status, inner.x + inner.w, inner.y + 14, { size: 12.5, color: finished ? v.th.series[2]! : v.th.muted, weight: finished ? 700 : 400, align: 'right' });
    const headH = wide ? 42 : 22;
    const countersH = wide ? 50 : 38;
    const arr: Rect = { x: inner.x, y: inner.y + headH, w: inner.w, h: inner.h - headH - countersH - 4 };
    drawSortArray(v, arr, rc.player.step.state, { style: s.style, tags: s.tags, noPointers: true });
    const items = counterItems(rc.player.step.counters, anyCounterNames(rc.algo), v.lang);
    drawCounters(v.g, v.th, { x: inner.x, y: inner.y + inner.h - countersH, w: inner.w, items, size: wide ? 13 : 12 });
    if (finished && ranks[k] === 1 && all.some((a) => a > rc.total)) {
      // Pokal-Ersatz: Rahmen in Grün zusätzlich zum Text „Platz 1“
      v.g.save();
      v.g.strokeStyle = withAlpha(v.th.series[2]!, 0.9);
      v.g.lineWidth = 2.5;
      v.g.strokeRect(box.x + 3, box.y + 3, box.w - 6, box.h - 6);
      v.g.restore();
      // Zielflagge zusätzlich zum Text; breit rechts in der Namenszeile, schmal links über den (sortierten) kurzen Balken
      v.g.save();
      v.g.font = `700 14.5px ${v.th.font}`;
      const nameW = v.g.measureText(name).width;
      v.g.restore();
      const fw = wide ? 36 : 30;
      if (!wide) drawPicture(v, 'flagge', { x: inner.x, y: inner.y + 20, w: fw, h: fw / 1.5 }, false);
      else if (nameW + fw + 8 <= inner.w) drawPicture(v, 'flagge', { x: inner.x + inner.w - fw, y: inner.y - 1, w: fw, h: fw / 1.5 }, false);
    }
  });
  if (maxT === 0) text(v, v.tr('raceNothing'), r.x + r.w / 2, r.y + r.h / 2, { size: 14, align: 'center', color: v.th.muted });
}

/** Handy mit vier oder fünf Verfahren: Name, Platz und Zähler als Text, darunter flache Balken. */
function drawRaceStack(v: View, area: Rect, s: RaceState, ranks: readonly number[]): void {
  const gap = 6;
  const h = (area.h - gap * (s.racers.length - 1)) / s.racers.length;
  const good = v.th.series[2]!;
  s.racers.forEach((rc, k) => {
    const finished = rc.player.atEnd;
    const box: Rect = { x: area.x, y: area.y + k * (h + gap), w: area.w, h };
    card(v, box, finished ? good : v.th.series[0]!);
    const x = box.x + 10;
    text(v, ANY_SHORT[rc.algo][v.lang], x, box.y + 19, { size: 14, weight: 700 });
    text(v, finished ? v.tr('racePlaceShort', { k: ranks[k]!, t: rc.total }) : v.tr('raceRunning'), box.x + box.w - 10, box.y + 19, { size: 12.5, color: finished ? good : v.th.muted, weight: finished ? 700 : 400, align: 'right' });
    const line = counterItems(rc.player.step.counters, anyCounterNames(rc.algo), v.lang)
      .map((i) => `${i.label}: ${i.value}`)
      .join(' · ');
    text(v, line, x, box.y + 36, { size: 12, color: v.th.muted });
    const winner = finished && ranks[k] === 1 && s.racers.some((o) => o.total > rc.total);
    if (winner) drawPicture(v, 'flagge', { x: box.x + box.w - 34, y: box.y + 25, w: 24, h: 16 }, false);
    drawSortArray(v, { x, y: box.y + 40, w: box.w - 20, h: h - 44 }, rc.player.step.state, { style: 'bars', tags: false, noPointers: true, showValue: false, showIndex: false });
  });
}

/** Breite Bühne mit vier oder fünf Verfahren: je Verfahren eine Zeile mit Name, Balken und Zählern. */
function drawRaceRows(v: View, area: Rect, s: RaceState, ranks: readonly number[]): void {
  const gap = 6;
  const h = (area.h - gap * (s.racers.length - 1)) / s.racers.length;
  s.racers.forEach((rc, k) => {
    const finished = rc.player.atEnd;
    const box: Rect = { x: area.x, y: area.y + k * (h + gap), w: area.w, h };
    const good = v.th.series[2]!;
    card(v, box, finished ? good : v.th.series[0]!);
    const mid = box.y + h / 2;
    text(v, ANY_SHORT[rc.algo][v.lang], box.x + 12, mid - 6, { size: 14, weight: 700 });
    text(v, finished ? v.tr('racePlaceShort', { k: ranks[k]!, t: rc.total }) : v.tr('raceRunning'), box.x + 12, mid + 13, { size: 12.5, color: finished ? good : v.th.muted, weight: finished ? 700 : 400 });
    const winner = finished && ranks[k] === 1 && s.racers.some((x) => x.total > rc.total);
    if (winner) drawPicture(v, 'flagge', { x: box.x + 176, y: mid - 11, w: 33, h: 22 }, false);
    drawSortArray(v, { x: box.x + 214, y: box.y + 5, w: box.w - 214 - 212, h: h - 10 }, rc.player.step.state, { style: 'bars', tags: false, noPointers: true, showValue: false, showIndex: false });
    drawCounters(v.g, v.th, { x: box.x + box.w - 206, y: mid - 19, w: 200, items: counterItems(rc.player.step.counters, anyCounterNames(rc.algo), v.lang), size: 12.5 });
  });
}
