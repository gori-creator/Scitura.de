/** Ansicht „Fehler finden“: ein Programm mit typischem Fehler, erst vorhersagen, dann ausführen. */
import type { Rect } from '../../../sim-core';
import { hasDuplicates } from '../../../sim-core/info';
import { cardRects, drawCard1 } from './cards';
import { chip, heading, paragraph, text, type View } from './common';
import { BUGS, bugLine, bugPair, bugView, cardLabel, goodLines, inMerge, missing, type Bug, type BugRun } from './model';
import { badColor, codeBox, footer, mainColor, okColor, titleRow, type Message, type Tv } from './parts';
import { codeWindow } from './scene-steps';
import { drawTile, type ImageKey } from './tiles';

/** Antwort, die stimmt (Nummer ab 1), je Fehler. */
export const BUG_ANSWER: Record<Bug, number> = { mischen: 2, haelfte: 3, endlos: 1, rest: 2, ablage: 1, gleich: 3 };

/** Eigenes Bild je Fehler, aber erst nach der Vorhersage (es verrät die Antwort), sonst die Lupe. */
const BUG_TILE: Partial<Record<Bug, ImageKey>> = { endlos: 'spiegel' };

export interface BugState {
  bug: Bug;
  /** Gewählte Vorhersage 1 … 3, 0 = noch keine. */
  guess: number;
}

export function bugMessage(v: Tv, s: BugState): Message {
  if (!s.guess) return { text: v.tr('bAsk'), tone: 'info' };
  const ok = s.guess === BUG_ANSWER[s.bug];
  return { text: `${v.tr(ok ? 'bRight' : 'bWrong')} ${v.tr(`b_${s.bug}_why`)}`, tone: ok ? 'ok' : 'no' };
}

/** Ergebniszeile (nach einem Abbruch der letzte Stand): Karten, bei falschem Platz mit Kreuz. */
function drawResult(v: View, r: Rect, run: BugRun, goal: readonly number[], input: readonly number[], twins: boolean): void {
  const cells = cardRects(r, run.out.length, 48, 5, true);
  run.out.forEach((x, i) => {
    const ok = x === goal[i];
    const label = twins ? cardLabel(input, run.ids[i]!) : String(x);
    drawCard1(v, cells[i]!, label, { color: ok ? okColor(v) : badColor(v), dashed: !ok });
    if (!ok) text(v, '✗', cells[i]!.x + cells[i]!.w - 7, cells[i]!.y + 11, { size: 11, weight: 700, align: 'center', color: badColor(v) });
  });
}

export function drawBugs(v: View, r: Rect, s: BugState): void {
  const wide = !v.compact;
  const pair = bugPair(s.bug);
  const tile = (s.guess && BUG_TILE[s.bug]) || 'lupe';
  const run = s.guess > 0;
  const twins = hasDuplicates(pair.input);
  const no = BUGS.indexOf(s.bug) + 1;
  titleRow(v, v.tr('bTitle'), r.w, v.tr('bNo', { k: no, n: BUGS.length }));
  const bottom = footer(v, r, bugMessage(v, s));
  const cw = wide ? 396 : r.w - 16;
  let y = 34;
  // Handy: nach dem Tipp nur noch die Stelle mit dem Fehler, damit das Ergebnis Platz hat
  const shown = codeWindow(bugView(s.bug), run ? bugLine(s.bug) : 0, run && !wide ? 8 : 99);
  const ch = codeBox(v, { x: 8, y, w: cw, maxH: wide ? 340 : 226 }, shown.lines.join('\n'), shown.active, v.tr(inMerge(s.bug) ? 'bPartMerge' : 'bPartSort'), false);
  y += ch + 8;
  if (run) {
    // Die richtige Zeile erscheint erst nach der Vorhersage
    heading(v, v.tr(missing(s.bug) ? 'bGoodMissing' : 'bGood'), 8, y + 10, okColor(v));
    // Einrückung nur innerhalb der fehlenden Zeilen zeigen
    const good = goodLines(s.bug);
    const base = good[0]!.length - good[0]!.trimStart().length;
    good.forEach((ln, k) => text(v, ln.trim(), 8 + (ln.length - ln.trimStart().length - base) * 4, y + 28 + k * 16, { size: wide ? 13 : 12, mono: true, weight: 700 }));
    y += 24 + good.length * 16;
  }
  const x = wide ? cw + 24 : 8;
  const w = wide ? r.w - x - 8 : r.w - 16;
  if (wide) {
    if (bottom - y > 70) drawTile(v, { x: 8, y, w: cw, h: bottom - y }, tile, v.tr(tile === 'lupe' ? 'tBugLens' : `t_${s.bug}`));
    y = 34;
  }
  heading(v, v.tr('bInput'), x, y + 12);
  const h = wide ? 38 : 32;
  const cells = cardRects({ x, y: y + 20, w, h }, pair.input.length, 48, 5, true);
  pair.input.forEach((_, i) => drawCard1(v, cells[i]!, cardLabel(pair.input, i)));
  y += h + 28;
  if (run) {
    heading(v, v.tr(pair.bad.end === 'ok' ? 'bOut' : 'bOutEndless'), x, y + 12);
    drawResult(v, { x, y: y + 20, w: w * 0.8, h }, pair.bad, pair.good.out, pair.input, twins);
    text(v, v.tr(pair.bad.end === 'ok' ? 'bCount' : 'bCountStop', { k: pair.bad.cmp, a: pair.good.cmp }), x, y + h + 37, { size: 12.5, color: v.th.muted });
    y += h + 48;
  } else {
    y += paragraph(v, v.tr('bQuestion'), x, y, w, { size: 14, weight: 600, maxLines: 3 }) + 6;
  }
  const rowH = 46;
  for (let k = 1; k <= 3; k++) {
    const box: Rect = { x, y, w, h: rowH };
    const right = run && k === BUG_ANSWER[s.bug];
    const wrong = run && k === s.guess && !right;
    if (run && !right && !wrong) continue;
    chip(v, box, `${right ? '✓ ' : wrong ? '✗ ' : ''}${v.tr(`b_${s.bug}_${k}`)}`, { size: 13, active: right || wrong, accent: right ? okColor(v) : wrong ? badColor(v) : mainColor(v) });
    if (!run) v.hit(`g-${k}`, box, v.tr(`b_${s.bug}_${k}`));
    y += rowH + 6;
  }
  if (!wide && bottom - y > 80) drawTile(v, { x: 8, y, w: r.w - 16, h: bottom - y }, tile);
}
