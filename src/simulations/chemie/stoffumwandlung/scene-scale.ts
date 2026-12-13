/**
 * Ansicht „Waage“: Vorgang auf der Digitalwaage, offen oder unter einer
 * dicht schließenden Glasglocke. Offen wird die Kerze leichter (Gase
 * entweichen) und die Eisenwolle schwerer (Sauerstoff kommt dazu);
 * geschlossen bleibt die Masse gleich. Vertieft mit Verlauf der Masse.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawDigitalBalance } from '../../../sim-core/chem';
import { card, cardTitle, label, loc, statusLine, T, timer, type View } from './common';
import { drawProcScene, drawProcTiles } from './devices';
import { massAt, massTrend, PROC, PROCS, progressAt, RUN_T, type ProcId } from './model';
import { drawSide, testLayout, type GuessOption } from './scene-side';

export interface ScaleState {
  id: ProcId;
  /** Startmenge (g) */
  m: number;
  closed: boolean;
  t: number;
  running: boolean;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export function trendOptions(v: View): GuessOption[] {
  return [
    { id: 'mehr', text: T(v, 'wird schwerer', 'gets heavier') },
    { id: 'weniger', text: T(v, 'wird leichter', 'gets lighter') },
    { id: 'gleich', text: T(v, 'bleibt gleich', 'stays the same') },
  ];
}

const grams = (v: View, m: number) => `${v.fmt.num(m, 2)} g`;

export function scaleExplain(v: View, s: ScaleState): string {
  const pr = PROC[s.id];
  const end = massAt(s.id, s.m, 1, s.closed);
  const parts: string[] = [];
  if (s.closed) {
    parts.push(T(v, 'Unter der Glasglocke kann nichts entweichen und nichts dazukommen: Die Masse bleibt gleich – auch bei einer Reaktion.', 'Under the glass bell nothing can escape and nothing can get in: the mass stays the same – even in a reaction.'));
    if (pr.kind === 'neu') parts.push(T(v, 'Die Stoffe werden umgebaut, aber es geht keine Masse verloren.', 'The substances are rebuilt, but no mass is lost.'));
  } else {
    parts.push(loc(v, pr.massWhy));
    if (end.what === 'gas-weg') parts.push(T(v, `Das Entweichende wiegt ${grams(v, -end.diff)}.`, `What escapes weighs ${grams(v, -end.diff)}.`));
    if (end.what === 'sauerstoff-dazu') parts.push(T(v, `Dazu kommen ${grams(v, end.diff)} Sauerstoff.`, `${grams(v, end.diff)} of oxygen is added.`));
  }
  if (!s.simple && s.id === 'kerze' && !s.closed) parts.push(T(v, 'Die Abgase wiegen sogar mehr als das Wachs, weil Sauerstoff aus der Luft in ihnen steckt.', 'The exhaust gases even weigh more than the wax, because they contain oxygen from the air.'));
  if (s.id === 'salz') parts.push(T(v, 'Die Waage zeigt Wasser und Salz zusammen.', 'The balance shows water and salt together.'));
  return parts.join(' ');
}

export function drawScaleView(v: View, r: Rect, s: ScaleState): void {
  const lay = testLayout(r, 1, true);
  drawProcTiles(v, lay.tiles, PROCS, s.id, { rows: lay.narrow ? 2 : 1 });
  const done = s.t >= RUN_T - 1e-6;
  drawBench(v, lay.exp, s, done);
  const start = massAt(s.id, s.m, 0, s.closed);
  const end = massAt(s.id, s.m, 1, s.closed);
  drawSide(v, lay.side, {
    accent: v.th.series[5] ?? v.th.series[0]!,
    question: T(v, `${loc(v, PROC[s.id].name)} ${s.closed ? 'unter der Glasglocke' : 'offen'}: Was zeigt die Waage nachher?`, `${loc(v, PROC[s.id].name)} ${s.closed ? 'under a glass bell' : 'open'}: what does the balance show afterwards?`),
    options: trendOptions(v),
    guess: s.guess,
    ask: s.ask,
    done,
    started: s.running || s.t > 0,
    hintIdle: T(v, 'Dann „Starten“. Mit „Glasglocke“ das Gefäß schließen.', 'Then “Start”. Use “Glass bell” to close the vessel.'),
    hintRun: T(v, 'Beobachte die Anzeige.', 'Watch the display.'),
    warn: s.warn,
    result: {
      head: `${grams(v, start.shown)} → ${grams(v, end.shown)}`,
      right: massTrend(s.id, s.closed),
      text: scaleExplain(v, s),
    },
  });
}

function drawBench(v: View, r: Rect, s: ScaleState, done: boolean): void {
  const accent = v.th.series[5] ?? v.th.series[0]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, `Waage: ${loc(v, PROC[s.id].short)} ${s.closed ? '(geschlossen)' : '(offen)'}`, `Balance: ${loc(v, PROC[s.id].short)} ${s.closed ? '(closed)' : '(open)'}`), accent, T(v, 'Waage', 'Balance'));
  const p = progressAt(s.id, s.t);
  const ms = massAt(s.id, s.m, p, s.closed);
  const started = s.running || s.t > 0;
  const st = done
    ? ms.diff > 0.005
      ? T(v, `schwerer um ${grams(v, ms.diff)}`, `heavier by ${grams(v, ms.diff)}`)
      : ms.diff < -0.005
        ? T(v, `leichter um ${grams(v, -ms.diff)}`, `lighter by ${grams(v, -ms.diff)}`)
        : T(v, 'Masse gleich geblieben', 'mass unchanged')
    : started
      ? T(v, 'Der Versuch läuft …', 'The experiment is running …')
      : T(v, 'Waage mit Gefäß auf 0 gestellt', 'balance zeroed with the vessel');
  const stLines = statusLine(v, r, st, undefined, false);
  const graphH = !s.simple && r.h >= 360 ? Math.min(90, r.h * 0.2) : 0;
  const bottom = r.y + r.h - 20 - stLines * 17 - graphH;
  const area: Rect = { x: r.x + 14, y: y0 + 4, w: r.w - 28, h: bottom - y0 - 4 };
  // Waage unten, Versuch auf der Schale
  const bw = Math.min(area.w * 0.9, area.h * 0.95, 340);
  const bh = bw * 0.48;
  const bx = area.x + (area.w - bw) / 2;
  const by = area.y + area.h - bh;
  const bal = drawDigitalBalance(v.g, { x: bx, y: by, w: bw, h: bh, theme: v.th, image: (v.image('balance') as HTMLImageElement | null) ?? undefined, value: grams(v, ms.shown) });
  const sceneH = Math.max(50, bal.pan.y - area.y - 4);
  const sceneW = Math.min(bal.panWidth * 1.5, area.w);
  const scene: Rect = { x: bal.pan.x - sceneW / 2, y: bal.pan.y - sceneH, w: sceneW, h: sceneH };
  drawProcScene(v, s.id, scene, { p, running: s.running, closed: s.closed });
  if (s.closed) bell(v, { x: scene.x + 4, y: scene.y + 4, w: scene.w - 8, h: scene.h - 6 });
  if (started && r.w >= 360) timer(v, r.x + 34, y0 + 26, 16, Math.min(1, s.t / RUN_T), `${v.fmt.num(s.t, s.t % 1 && s.t < 10 ? 1 : 0)} s`);
  if (graphH) drawMassGraph(v, { x: r.x + 14, y: bottom + 6, w: r.w - 28, h: graphH - 8 }, s, p);
  statusLine(v, r, st, done ? (ms.diff > 0.005 ? v.th.series[4] : ms.diff < -0.005 ? v.th.series[1] : v.th.series[2]) : v.th.muted);
}

/** Glasglocke über dem Versuch */
function bell(v: View, r: Rect): void {
  const g = v.g;
  g.save();
  g.beginPath();
  g.moveTo(r.x, r.y + r.h);
  g.lineTo(r.x, r.y + r.w * 0.3);
  g.quadraticCurveTo(r.x, r.y, r.x + r.w / 2, r.y);
  g.quadraticCurveTo(r.x + r.w, r.y, r.x + r.w, r.y + r.w * 0.3);
  g.lineTo(r.x + r.w, r.y + r.h);
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.06 : 0.05);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 2;
  g.stroke();
  // Knauf
  roundRect(g, r.x + r.w / 2 - 6, r.y - 8, 12, 9, 3);
  g.fillStyle = withAlpha(v.th.text, 0.3);
  g.fill();
  // Glanz
  g.strokeStyle = 'rgba(255,255,255,0.5)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(r.x + r.w * 0.12, r.y + r.h * 0.25);
  g.lineTo(r.x + r.w * 0.12, r.y + r.h * 0.7);
  g.stroke();
  g.restore();
}

/** Verlauf der Masse über die Zeit (vertieft) */
function drawMassGraph(v: View, r: Rect, s: ScaleState, pNow: number): void {
  const g = v.g;
  const start = massAt(s.id, s.m, 0, s.closed).shown;
  const end = massAt(s.id, s.m, 1, s.closed).shown;
  const lo = Math.min(start, end);
  const hi = Math.max(start, end);
  const span = Math.max(hi - lo, start * 0.1, 0.5);
  const yMin = lo - span * 0.3;
  const yMax = hi + span * 0.3;
  const px = (t: number) => r.x + 46 + (t / RUN_T) * (r.w - 56);
  const py = (m: number) => r.y + r.h - 14 - ((m - yMin) / (yMax - yMin)) * (r.h - 22);
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.35);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(px(0), r.y + 4);
  g.lineTo(px(0), r.y + r.h - 14);
  g.lineTo(px(RUN_T), r.y + r.h - 14);
  g.stroke();
  g.restore();
  label(v, grams(v, start), px(0) - 4, py(start), { size: 10.5, align: 'right', color: v.th.muted });
  if (Math.abs(end - start) > span * 0.25) label(v, grams(v, end), px(0) - 4, py(end), { size: 10.5, align: 'right', color: v.th.muted });
  label(v, T(v, 'Zeit', 'time'), px(RUN_T), r.y + r.h - 4, { size: 10.5, align: 'right', color: v.th.muted });
  const tNow = Math.min(RUN_T, s.t);
  g.save();
  g.strokeStyle = v.th.series[0]!;
  g.lineWidth = 2.4;
  g.beginPath();
  const n = 40;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * tNow;
    const m = massAt(s.id, s.m, progressAt(s.id, t), s.closed).shown;
    if (i === 0) g.moveTo(px(t), py(m));
    else g.lineTo(px(t), py(m));
  }
  g.stroke();
  // gestrichelt: Anfangsmasse
  g.setLineDash([4, 4]);
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(px(0), py(start));
  g.lineTo(px(RUN_T), py(start));
  g.stroke();
  g.restore();
  if (pNow > 0) {
    const m = massAt(s.id, s.m, pNow, s.closed).shown;
    g.save();
    g.fillStyle = v.th.series[0]!;
    g.beginPath();
    g.arc(px(tNow), py(m), 4, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
}
