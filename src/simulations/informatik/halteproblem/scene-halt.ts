/**
 * Ansicht „Hält es an?“: Programm mit hervorgehobener Zeile, Vorhersage,
 * Schrittzähler mit Grenze, Variablen, Verlauf und Begründung.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawCodePanel } from '../../../sim-core/info';
import { banner, box, buttonRow, heading, paragraph, text, type Button, type Tone, type View } from './common';
import { show, type ProgramDef, type Trace, type Truth } from './programs';
import { drawTile, tileIfRoom } from './tiles';

export type Prediction = 'offen' | 'halt' | 'ewig' | 'unbekannt';
export const PREDICTIONS: readonly Prediction[] = ['halt', 'ewig', 'unbekannt'];
const OF_TRUTH: Record<Truth, Prediction> = { halts: 'halt', forever: 'ewig', unknown: 'unbekannt' };

export interface HaltView {
  def: ProgramDef;
  trace: Trace;
  k: number;
  limit: number;
  guess: Prediction;
  /** Begründung aufgeklappt. */
  why: boolean;
  hidden: boolean;
  /** Weitergehen war gesperrt, weil die Lösung verdeckt ist. */
  blocked?: boolean;
}

/** Wo steht der Lauf: Start, unterwegs, angehalten, an der Grenze oder in einer bewiesenen Schleife. */
export type Status = 'start' | 'running' | 'halted' | 'limit' | 'repeat';

export function statusOf(t: Trace, k: number): Status {
  if (t.halted && k >= t.count) return 'halted';
  if (t.repeat && k >= t.repeat.at) return 'repeat';
  if (!t.halted && k >= t.count) return 'limit';
  return k <= 0 ? 'start' : 'running';
}

/** Ist die Antwort schon belegt? Die Schrittgrenze allein belegt nichts. */
export const proven = (s: HaltView): boolean => {
  const st = statusOf(s.trace, s.k);
  return !s.hidden && (s.why || st === 'halted' || st === 'repeat');
};

/** „Richtig“ oder „falsch“, sobald die Antwort belegt ist. */
export const predictionMark = (s: HaltView): 'ok' | 'no' | null => (s.guess === 'offen' || !proven(s) ? null : s.guess === OF_TRUTH[s.def.truth] ? 'ok' : 'no');

export function haltMessage(v: Pick<View, 'tr' | 'lang'>, s: HaltView): { text: string; tone: Tone } {
  if (s.hidden) return { text: v.tr(s.blocked ? 'locked' : 'hidHalt'), tone: 'plain' };
  const st = statusOf(s.trace, s.k);
  const out = s.trace.steps[s.k]?.state.output.join(', ') ?? '';
  if (st === 'halted') return { text: v.tr('stHalted', { n: s.trace.count, out }), tone: 'ok' };
  if (st === 'repeat') return { text: v.tr('stRepeat', { k: s.trace.repeat!.of }), tone: 'no' };
  if (st === 'limit') return { text: v.tr('stLimit', { n: s.limit }), tone: 'warn' };
  if (st === 'start') return { text: v.tr(s.guess === 'offen' ? 'stGuess' : 'stStart'), tone: 'plain' };
  return { text: s.trace.steps[s.k]!.text[v.lang], tone: 'plain' };
}

/** Verlauf der beobachteten Variablen bis zum gezeigten Schritt. */
function chart(v: View, r: Rect, s: HaltView): void {
  if (r.h < 70 || r.w < 100) return;
  box(v, r);
  const g = v.g;
  const values: (number | null)[] = s.trace.steps.slice(0, s.k + 1).map((st) => {
    const hit = st.state.vars.find((p) => p[0] === s.def.watch);
    return hit ? Number(hit[1]) : null;
  });
  const nums = values.filter((n): n is number => n !== null);
  text(v, v.tr('chartTitle', { x: s.def.watch }), r.x + 8, r.y + 16, { size: 12, color: v.th.muted });
  if (nums.length < 2) {
    paragraph(v, v.tr('chartEmpty'), r.x + 8, r.y + 24, r.w - 16, { size: 12, color: v.th.muted, maxLines: 3 });
    // Leerer Verlauf: Bild zum Programm statt freier Fläche
    if (r.h >= 200) drawTile(v, { x: r.x + 8, y: r.y + 70, w: r.w - 16, h: Math.min(r.h - 80, 260) }, 'lupe');
    return;
  }
  const max = Math.max(...nums);
  const min = Math.min(0, ...nums);
  const px = r.x + 8;
  const py = r.y + 38;
  const pw = r.w - 16;
  const ph = r.h - 56;
  const at = (i: number, n: number) => [px + (pw * i) / Math.max(1, values.length - 1), py + ph - (ph * (n - min)) / Math.max(1, max - min)] as const;
  text(v, `max ${max}`, r.x + r.w - 8, r.y + 16, { size: 12, color: v.th.muted, align: 'right' });
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(px, at(0, 0)[1]);
  g.lineTo(px + pw, at(0, 0)[1]);
  g.stroke();
  g.strokeStyle = v.th.series[0]!;
  g.lineWidth = 2;
  g.beginPath();
  let pen = false;
  // Lange Läufe: höchstens ein Punkt je Pixel
  const stride = Math.max(1, Math.floor(values.length / Math.max(1, pw * 2)));
  for (let i = 0; i < values.length; i += stride) {
    const n = values[i];
    if (n === null || n === undefined) continue;
    const [x, y] = at(i, n);
    if (pen) g.lineTo(x, y);
    else g.moveTo(x, y);
    pen = true;
  }
  g.stroke();
  g.restore();
  text(v, v.tr('chartAxis'), r.x + r.w - 8, r.y + r.h - 6, { size: 11.5, color: v.th.muted, align: 'right' });
}

const guessButtons = (v: View, s: HaltView): Button[] => {
  const mark = predictionMark(s);
  return PREDICTIONS.map((p) => ({ id: `gs${p}`, label: v.tr(`pred_${p}`), aria: v.tr('predAria', { p: v.tr(`pred_${p}`) }), active: s.guess === p, mark: s.guess === p ? mark : null }));
};

/** Schrittzähler mit Balken bis zur Grenze. */
function progress(v: View, x: number, y: number, w: number, s: HaltView): number {
  text(v, v.tr('stepOf', { k: s.k, n: s.limit }), x, y + 14, { size: 14, weight: 700, mono: true });
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.12);
  g.fillRect(x, y + 21, w, 7);
  g.fillStyle = v.th.series[statusOf(s.trace, s.k) === 'halted' ? 2 : 0]!;
  g.fillRect(x, y + 21, w * Math.min(1, s.k / s.limit), 7);
  g.restore();
  return 34;
}

function variables(v: View, x: number, y: number, w: number, s: HaltView): number {
  const vars = s.trace.steps[s.k]?.state.vars ?? [];
  const parts = vars.length ? vars.map(([n, val]) => `${n} = ${show(val)}`).join('    ') : v.tr('noVars');
  box(v, { x, y, w, h: 46 });
  heading(v, v.tr('vars'), x + 8, y + 4);
  text(v, parts, x + 8, y + 37, { size: vars.length > 3 ? 12 : 14, mono: true, weight: 700 });
  return 46;
}

export function drawHalt(v: View, r: Rect, s: HaltView): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const msg = haltMessage(v, s);
  const title = s.def.title[v.lang];
  const lines = s.def.lines.length;
  const why = !s.hidden && s.why ? v.tr('whyLead') + ' ' + s.def.proof[v.lang] : '';
  const code = (cx: number, cy: number, cw: number, ch: number) => drawCodePanel(v.g, v.th, { x: cx, y: cy, w: cw, h: ch, lines: s.def.lines, active: s.trace.steps[s.k]?.line ?? 0, size: 14, numbers: !v.compact });

  if (v.compact) {
    let y = r.y + 4;
    text(v, title, x, y + 16, { size: 15.5, weight: 700 });
    y += 23;
    heading(v, v.tr('yourGuess'), x, y);
    y += 17;
    y += buttonRow(v, x, y, w, guessButtons(v, s), 3) + 7;
    const ch = Math.min(lines * 19 + 18, 208);
    code(x, y, w, ch);
    y += ch + 6;
    y += progress(v, x, y, w, s);
    y += variables(v, x, y, w, s) + 6;
    y += banner(v, x, y, w, msg.text, msg.tone, 100) + 6;
    if (why) y += banner(v, x, y, w, why, 'plain', 120) + 6;
    const rest = r.y + r.h - 4 - y;
    if (rest >= 80) {
      const half = (w - 6) / 2;
      chart(v, { x, y, w: half + 40, h: Math.min(rest, 330) }, s);
      tileIfRoom(v, { x: x + half + 46, y, w: half - 40, h: rest }, s.def.image, '', 330);
    }
    return;
  }

  const lw = Math.round(w * 0.56);
  let y = r.y + pad;
  text(v, title, x, y + 16, { size: 17, weight: 700 });
  y += 26;
  const ch = Math.min(lines * 21 + 20, 232);
  code(x, y, lw, ch);
  y += ch + 8;
  let free = r.y + r.h - pad - y;
  if (why) {
    y += banner(v, x, y, lw, why, 'plain', Math.max(50, Math.min(free, 110))) + 8;
    free = r.y + r.h - pad - y;
  }
  chart(v, { x, y, w: lw, h: free }, s);

  const sx = x + lw + 12;
  const sw = w - lw - 12;
  let sy = r.y + pad;
  heading(v, v.tr('yourGuess'), sx, sy);
  sy += 18;
  sy += buttonRow(v, sx, sy, sw, guessButtons(v, s), 3) + 10;
  sy += progress(v, sx, sy, sw, s) + 2;
  sy += variables(v, sx, sy, sw, s) + 8;
  sy += banner(v, sx, sy, sw, msg.text, msg.tone, 110) + 8;
  const rest = r.y + r.h - pad - sy;
  if (rest >= 64) drawTile(v, { x: sx, y: sy, w: sw, h: Math.min(rest, 300) }, s.def.image);
}
