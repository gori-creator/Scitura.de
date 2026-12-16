/**
 * Ansicht „Versuch“: einen von acht Alltagsvorgängen wählen, vermuten
 * (neuer Stoff oder gleicher Stoff), im Zeitraffer ablaufen lassen und die
 * Eigenschaften vorher und nachher vergleichen. Vertieft: Energie und
 * Rückweg, Wortschema mit Pfeil.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, measure, paragraph, statusLine, T, timer, type View } from './common';
import { drawProcScene, drawProcTiles } from './devices';
import { PROC, PROCS, progressAt, RUN_T, stageAt, type ProcId } from './model';
import { drawSide, testLayout, type GuessOption } from './scene-side';

export interface ExpState {
  id: ProcId;
  t: number;
  running: boolean;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export function expDone(t: number): boolean {
  return t >= RUN_T - 1e-6;
}

export function kindOptions(v: View): GuessOption[] {
  return [
    { id: 'neu', text: T(v, 'Ja, ein neuer Stoff entsteht', 'Yes, a new substance forms') },
    { id: 'gleich', text: T(v, 'Nein, es bleibt derselbe Stoff', 'No, it stays the same substance') },
  ];
}

/** Überschrift des Ergebnisses */
export function kindHead(v: View, id: ProcId): string {
  return PROC[id].kind === 'neu' ? T(v, 'Neuer Stoff: chemische Reaktion', 'New substance: chemical reaction') : T(v, 'Kein neuer Stoff', 'No new substance');
}

/** Energie in Worten */
export function energyText(v: View, id: ProcId): string {
  const e = PROC[id].energy;
  return e === 'frei'
    ? T(v, 'Energie: Wärme wird frei.', 'Energy: heat is given off.')
    : e === 'noetig'
      ? T(v, 'Energie: Wärme muss zugeführt werden.', 'Energy: heat has to be supplied.')
      : T(v, 'Energie: kaum Wärme zu spüren.', 'Energy: hardly any heat noticeable.');
}

/** Erklärung im Ergebnis; vertieft mit Energie und Rückweg */
export function expExplain(v: View, id: ProcId, simple: boolean): string {
  const pr = PROC[id];
  const parts = [loc(v, pr.explain)];
  if (!simple) {
    parts.push(energyText(v, id));
    parts.push(T(v, `Rückweg: ${loc(v, pr.back)}`, `Way back: ${loc(v, pr.back)}`));
    if (pr.kind === 'gleich' && pr.energy === 'noetig') parts.push(T(v, 'Auch beim Schmelzen braucht es Wärme. Energie allein zeigt also noch keine Reaktion.', 'Melting also needs heat. So energy alone does not show a reaction.'));
  }
  parts.push(loc(v, pr.real));
  return parts.join(' ');
}

export function drawExpView(v: View, r: Rect, s: ExpState): void {
  const done = expDone(s.t);
  const lay = testLayout(r, 1, true, done);
  const rows = lay.narrow ? 2 : 1;
  drawProcTiles(v, lay.tiles, PROCS, s.id, { rows });
  drawExp(v, lay.exp, s);
  const pr = PROC[s.id];
  drawSide(v, lay.side, {
    accent: v.th.series[0]!,
    question: T(v, `${loc(v, pr.name)}: Entsteht ein neuer Stoff?`, `${loc(v, pr.name)}: does a new substance form?`),
    options: kindOptions(v),
    guess: s.guess,
    ask: s.ask,
    done,
    started: s.running || s.t > 0,
    hintIdle: T(v, 'Dann „Starten“: Der Versuch läuft im Zeitraffer.', 'Then “Start”: the experiment runs in fast motion.'),
    hintRun: T(v, 'Beobachte: Was ändert sich?', 'Watch: what changes?'),
    warn: s.warn,
    result: { head: kindHead(v, s.id), right: pr.kind, text: expExplain(v, s.id, s.simple) },
    table: {
      head: [T(v, 'Eigenschaft', 'Property'), T(v, 'vorher', 'before'), T(v, 'nachher', 'after')],
      rows: pr.props.map((q) => [loc(v, q.name), loc(v, q.before), loc(v, q.after), q.changed]),
    },
  });
}

function drawExp(v: View, r: Rect, s: ExpState): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const pr = PROC[s.id];
  const y0 = cardTitle(v, r, loc(v, pr.name), accent);
  const p = progressAt(s.id, s.t);
  const done = expDone(s.t);
  const started = s.running || s.t > 0;
  const st = done ? T(v, `Nachher: ${loc(v, stageAt(s.id, 1))}`, `After: ${loc(v, stageAt(s.id, 1))}`) : started ? loc(v, stageAt(s.id, p)) : T(v, `Vorher: ${loc(v, stageAt(s.id, 0))}`, `Before: ${loc(v, stageAt(s.id, 0))}`);
  const stLines = statusLine(v, r, st, undefined, false);
  // Wortschema unten (nach dem Versuch)
  const schemeH = done ? schemeHeight(v, r.w - 28, s.id) : 0;
  const bottom = r.y + r.h - 22 - stLines * 17 - schemeH;
  const scene: Rect = { x: r.x + 14, y: y0 + 4, w: r.w - 28, h: Math.max(60, bottom - y0 - 4) };
  // am Handy nach dem Versuch: ist für das Bild kein Platz mehr, entfällt es (Wortschema und Status nennen das Ergebnis)
  if (!(done && bottom - y0 - 4 < 50)) drawProcScene(v, s.id, scene, { p, running: s.running });
  if (started && r.w >= 360) timer(v, r.x + 34, y0 + 26, 16, Math.min(1, s.t / RUN_T), `${v.fmt.num(s.t, s.t % 1 && s.t < 10 ? 1 : 0)} s`);
  if (done) drawScheme(v, { x: r.x + 14, y: bottom + 6, w: r.w - 28, h: schemeH - 6 }, s.id, s.simple);
  statusLine(v, r, st, done ? (pr.kind === 'neu' ? v.th.series[4] : v.th.series[2]) : v.th.muted);
}

function schemeHeight(v: View, w: number, id: ProcId): number {
  const pr = PROC[id];
  const a = measure(v, loc(v, pr.from), 13, 600);
  const b = measure(v, loc(v, pr.to), 13, 600);
  return a + b + 60 > w ? 62 : 40;
}

/** Wortschema: Stoffe vorher → Stoffe nachher (Pfeil), vertieft mit Energie */
function drawScheme(v: View, r: Rect, id: ProcId, simple: boolean): void {
  const g = v.g;
  const pr = PROC[id];
  const neu = pr.kind === 'neu';
  const col = neu ? v.th.series[4]! : v.th.series[2]!;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(col, v.th.dark ? 0.14 : 0.07);
  g.fill();
  g.strokeStyle = withAlpha(col, 0.5);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  const from = loc(v, pr.from);
  const to = loc(v, pr.to);
  const arrow = neu ? '→' : '→';
  const energy = simple ? '' : pr.energy === 'frei' ? T(v, ' + Wärme', ' + heat') : '';
  const pre = !simple && pr.energy === 'noetig' ? T(v, 'Wärme + ', 'heat + ') : '';
  const line = `${pre}${from}  ${arrow}  ${to}${energy}`;
  if (measure(v, line, 13, 600) <= r.w - 16) {
    label(v, line, r.x + r.w / 2, r.y + r.h / 2, { size: 13, weight: 600, align: 'center' });
  } else {
    label(v, `${pre}${from}  ${arrow}`, r.x + r.w / 2, r.y + r.h * 0.3, { size: 12.5, weight: 600, align: 'center' });
    label(v, `${to}${energy}`, r.x + r.w / 2, r.y + r.h * 0.72, { size: 12.5, weight: 600, align: 'center' });
  }
  if (!neu) {
    const note = T(v, 'gleicher Stoff', 'same substance');
    if (r.w > 420) label(v, note, r.x + r.w - 8, r.y + 10, { size: 10.5, align: 'right', color: v.th.muted });
  }
}

/** kurzer Satz unter der Karte (für Screenreader-Ausgabe) */
export function expSummary(v: View, s: ExpState): string {
  const pr = PROC[s.id];
  const p = progressAt(s.id, s.t);
  return `${loc(v, pr.name)}: ${loc(v, stageAt(s.id, p))}`;
}

/** Absatz für schmale Breiten, wenn die Tabelle nicht passt */
export function propsParagraph(v: View, x: number, y: number, w: number, id: ProcId, maxH: number): number {
  const pr = PROC[id];
  const text = pr.props.map((q) => `${loc(v, q.name)}: ${loc(v, q.before)} → ${loc(v, q.after)}`).join('. ');
  return paragraph(v, text, x, y, w, { size: 12.5, color: v.th.muted, maxH });
}
