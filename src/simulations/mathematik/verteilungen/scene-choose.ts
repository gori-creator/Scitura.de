/**
 * Ansicht „Welche passt?“: eine Situation, fünf Antworten zum Antippen und der
 * Entscheidungsweg als Baum.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { box, fitSize, footer, paragraph, panel, text, titleRow, wrap, type Base, type Message, type View } from './common';
import { DIST_NAMES } from './tasks';
import { SITUATION_LIST, type DistNo } from './situations';
import { drawTile } from './tiles';

export interface ChooseState {
  /** Nummer der Situation (ab 1) */
  nr: number;
  /** getippte Antwort, 0 = keine */
  guess: number;
  /** Entscheidungsweg zeigen */
  show: boolean;
}

const situation = (s: ChooseState) => SITUATION_LIST[Math.min(SITUATION_LIST.length, Math.max(1, s.nr)) - 1]!;

/** Kurzname ohne „-verteilung“ (für Knöpfe und Blätter). */
export const SHORT: Record<DistNo, [string, string]> = {
  1: ['Binomial', 'Binomial'],
  2: ['Poisson', 'Poisson'],
  3: ['Hypergeometrisch', 'Hypergeometric'],
  4: ['Geometrisch', 'Geometric'],
  5: ['Exponential', 'Exponential'],
};

/** Entscheidungsbaum: Frage, Blatt bei „ja“; „nein“ führt zur nächsten Zeile. */
export const TREE: readonly { q: [string, string]; short: [string, string]; yes: DistNo }[] = [
  { q: ['Wird eine Zeit gemessen (stetig)?', 'Is a time measured (continuous)?'], short: ['Zeit gemessen (stetig)?', 'A time (continuous)?'], yes: 5 },
  { q: ['Wartet man auf den ersten Treffer?', 'Do we wait for the first hit?'], short: ['Warten auf 1. Treffer?', 'Waiting for 1st hit?'], yes: 4 },
  { q: ['Kein festes n: zählt man im Zeitraum oder auf der Fläche?', 'No fixed n: counting in a time span or area?'], short: ['Zählen ohne festes n?', 'Counting, no fixed n?'], yes: 2 },
  { q: ['Wird ohne Zurücklegen aus kleiner Menge gezogen?', 'Drawn without replacement from a small set?'], short: ['Ohne Zurücklegen?', 'Without replacement?'], yes: 3 },
  { q: ['Sonst: feste Zahl n unabhängiger Versuche mit gleichem p', 'Otherwise: n fixed, independent trials with the same p'], short: ['Sonst: n feste Versuche', 'Else: n fixed trials'], yes: 1 },
];

/** Zeile des Baums, in der die Verteilung steht. */
export const treeRow = (d: DistNo): number => TREE.findIndex((t) => t.yes === d);

export const solved = (s: ChooseState): boolean => s.show || s.guess === situation(s).dist;

export function chooseMessage(b: Base, s: ChooseState): Message {
  const sit = situation(s);
  if (solved(s)) {
    const name = DIST_NAMES[sit.dist - 1]![b.lang];
    return { tone: s.guess === sit.dist ? 'ok' : 'info', text: `${name}: ${sit.why[b.lang]}` };
  }
  if (s.guess > 0) return { tone: 'no', text: b.say('Noch nicht. Gehe die Fragen der Reihe nach durch.', 'Not yet. Go through the questions one by one.') };
  return { tone: 'info', text: b.say('Tippe die passende Verteilung an. Prüfe dabei die Voraussetzungen.', 'Tap the fitting distribution and check its assumptions.') };
}

export function chooseResult(b: Base, s: ChooseState): string {
  const sit = situation(s);
  return b.say(`${DIST_NAMES[sit.dist - 1]!.de}. Voraussetzung: ${sit.needs.de}`, `${DIST_NAMES[sit.dist - 1]!.en}. Assumption: ${sit.needs.en}`);
}

export function drawChoose(v: View, r: Rect, s: ChooseState): void {
  const sit = situation(s);
  titleRow(v, v.say(`Welche Verteilung passt? ${s.nr} von ${SITUATION_LIST.length}: ${sit.name.de}`, `Which distribution fits? ${s.nr} of ${SITUATION_LIST.length}: ${sit.name.en}`), r.w);
  const bottom = footer(v, r, chooseMessage(v, s));
  const top = v.top ?? 30;
  const wide = !v.compact;
  const picH = wide ? 112 : 76;
  const picW = wide ? 180 : (r.w - 24) / 2;
  drawTile(v, { x: 8, y: top, w: picW, h: picH }, sit.photo);
  drawTile(v, { x: 16 + picW, y: top, w: picW, h: picH }, sit.second);
  const txt: Rect = wide ? { x: 2 * picW + 26, y: top, w: r.w - 2 * picW - 34, h: picH } : { x: 8, y: top + picH + 6, w: r.w - 16, h: 52 };
  panel(v, txt, 0.045);
  paragraph(v, sit.text[v.lang], txt.x + 10, txt.y + 6, txt.w - 20, { size: wide ? 15 : 13.5, weight: 600, maxLines: wide ? 5 : 2 });
  let y = txt.y + txt.h + (wide ? 10 : 6);

  // fünf Antwortknöpfe
  const cols = wide ? 5 : 3;
  const gap = 6;
  const bw = (r.w - 16 - (cols - 1) * gap) / cols;
  const bh = wide ? 32 : 30;
  ([1, 2, 3, 4, 5] as DistNo[]).forEach((d, i) => {
    const bx: Rect = { x: 8 + (i % cols) * (bw + gap), y: y + Math.floor(i / cols) * (bh + gap), w: bw, h: bh };
    const chosen = s.guess === d;
    const right = solved(s) && d === sit.dist;
    const color = right ? v.th.series[2]! : chosen ? v.th.series[1]! : v.th.series[0]!;
    box(v, bx, color, { active: chosen || right });
    const label = (right ? '✓ ' : chosen ? '✗ ' : '') + v.say(SHORT[d][0], SHORT[d][1]);
    text(v, label, bx.x + bx.w / 2, bx.y + bh / 2 + 1, { size: fitSize(v, label, bw - 8, 13, 700), weight: 700, align: 'center', base: 'middle' });
    v.hit(`wg:${d}`, bx, v.say(`Antwort: ${DIST_NAMES[d - 1]!.de}`, `Answer: ${DIST_NAMES[d - 1]!.en}`));
  });
  y += Math.ceil(5 / cols) * (bh + gap) + (wide ? 6 : 0);

  // Entscheidungsbaum
  const open = solved(s);
  const hitRow = treeRow(sit.dist);
  const leafW = Math.min(150, r.w * 0.32);
  const qw = r.w - 16 - leafW - 34;
  const need = v.say(`Voraussetzungen: ${sit.needs.de}${wide ? ` ${sit.fails.de}` : ''}`, `Assumptions: ${sit.needs.en}${wide ? ` ${sit.fails.en}` : ''}`);
  const needLines = wrap(v, need, r.w - 32, 12.5).length;
  const needH = open ? needLines * 18 + 12 : 0;
  const avail = bottom - y - needH - 6;
  const rowH = Math.min(56, avail / TREE.length);
  TREE.forEach((node, i) => {
    const ry = y + i * rowH;
    const onPath = open && i <= hitRow;
    const last = i === TREE.length - 1;
    const qb: Rect = { x: 8, y: ry, w: qw, h: rowH - (wide ? 14 : 8) };
    box(v, qb, v.th.series[onPath ? 2 : 0]!, { active: onPath && i === hitRow, fill: onPath ? 0.16 : 0.04 });
    const q = wide ? v.say(node.q[0], node.q[1]) : v.say(node.short[0], node.short[1]);
    let size = 13;
    let lines = wrap(v, q, qw - 12, size);
    while (size > 11 && lines.length * (size + 3) > qb.h - 2) {
      size -= 0.5;
      lines = wrap(v, q, qw - 12, size);
    }
    lines.forEach((ln, k) => text(v, ln, qb.x + 6, qb.y + qb.h / 2 - ((lines.length - 1) * (size + 3)) / 2 + k * (size + 3) + size * 0.35, { size }));
    const lb: Rect = { x: r.w - 8 - leafW, y: ry, w: leafW, h: qb.h };
    text(v, last ? '→' : v.say('ja →', 'yes →'), qb.x + qb.w + 17, qb.y + qb.h / 2 + 1, { size: 12, align: 'center', base: 'middle', color: v.th.muted });
    const leafOn = open && node.yes === sit.dist;
    box(v, lb, v.th.series[leafOn ? 2 : 0]!, { active: leafOn, fill: leafOn ? 0.3 : 0.04, dash: !leafOn });
    const name = v.say(SHORT[node.yes][0], SHORT[node.yes][1]);
    text(v, name, lb.x + lb.w / 2, lb.y + lb.h / 2 + 1, { size: fitSize(v, name, leafW - 8, 13, leafOn ? 700 : 400), weight: leafOn ? 700 : 400, align: 'center', base: 'middle' });
    if (!last) {
      v.g.save();
      v.g.strokeStyle = withAlpha(v.th.text, onPath && i < hitRow ? 0.9 : 0.35);
      v.g.lineWidth = onPath && i < hitRow ? 2.4 : 1.2;
      v.g.beginPath();
      v.g.moveTo(qb.x + 22, qb.y + qb.h);
      v.g.lineTo(qb.x + 22, ry + rowH);
      v.g.stroke();
      v.g.restore();
      if (wide) text(v, v.say('nein', 'no'), qb.x + 28, qb.y + qb.h + 10, { size: 11, color: v.th.muted });
    }
  });
  y += TREE.length * rowH + 2;
  if (open) {
    panel(v, { x: 8, y, w: r.w - 16, h: needH }, 0.05);
    paragraph(v, need, 18, y + 4, r.w - 32, { size: 12.5 });
  }
}
