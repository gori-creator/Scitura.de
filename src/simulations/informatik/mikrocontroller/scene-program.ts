/** Ansicht „Programmieren“: Auftrag, Board, Zeitleiste, Ergebnis und Block-Editor oder Textfeld. */
import type { Rect } from '../../../sim-core';
import { errorMessage, type BlockEditor, type LangError, type Program } from '../../../sim-core/info';
import { TICKS, runBoard, readProgram, type Run } from './board';
import { drawBoard, drawTimeline, timelineH } from './board-view';
import { card, chip, heading, measure, paragraph, text, type View } from './common';
import { levelById, type Level, type Miss } from './levels';
import { badColor, banner, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';

export interface ProgramView {
  level: Level;
  program: Program | null;
  syntax: LangError | null;
  runs: Run[];
  /** Erste Abweichung je Tag; `null` = alles richtig. */
  misses: (Miss | null)[];
  /** Tage, an denen das Programm den Auftrag erfüllt. */
  solved: number;
  day: number;
  t: number;
}
export interface ProgramState extends ProgramView {
  hidden: boolean;
}
export function programView(level: string, source: string, day: number, t: number): ProgramView {
  const l = levelById(level);
  const { program, error } = readProgram(source);
  const runs = program ? l.envs.map((e) => runBoard(program, e)) : [];
  const misses = runs.map((r, i) => (l.check ? l.check(r, l.envs[i]!) : null));
  return {
    level: l,
    program,
    syntax: error,
    runs,
    misses,
    solved: l.check ? runs.filter((r, i) => !r.error && !misses[i]).length : 0,
    day: Math.min(l.envs.length, Math.max(1, Math.round(day) || 1)) - 1,
    t: Math.min(TICKS - 1, Math.max(0, Math.round(t) || 0)),
  };
}
export function programMessage(v: Tv, s: ProgramState): Message {
  if (s.syntax) return { text: errorMessage(s.syntax, v.lang), tone: 'no' };
  if (s.hidden) return { text: v.tr('pAsk', { t: s.t }), tone: 'info' };
  const run = s.runs[s.day]!;
  if (run.stuck) return { text: v.tr('pStuck'), tone: 'no' };
  if (run.error) return { text: errorMessage(run.error, v.lang), tone: 'no' };
  if (!s.level.check) return { text: v.tr(run.ended === null ? 'pFree' : 'pFreeEnd', { t: run.ended ?? s.t }), tone: 'info' };
  const miss = s.misses[s.day];
  if (miss) {
    const end = run.ended !== null && run.ended <= miss.t ? ` ${v.tr('pEnded')}` : '';
    return { text: v.tr('pMiss', { t: miss.t, a: miss.want[v.lang], b: miss.got[v.lang] }) + end, tone: 'no' };
  }
  if (s.solved < s.runs.length) return { text: v.tr('pOther', { n: s.misses.findIndex((m) => m) + 1 }), tone: 'info' };
  return { text: v.tr(s.runs.length > 1 ? 'pDone' : 'pDoneOne'), tone: 'ok' };
}
/** Was gerade läuft: Zeile, in der das Programm wartet. */
export const activeLine = (s: ProgramState): number => (s.hidden ? 0 : (s.runs[s.day]?.frames[s.t]?.line ?? 0));

/** Reiter „Tag 1 / Tag 2“ rechts neben dem Titel. */
function dayChips(v: View, right: number, y: number, s: ProgramState): void {
  const n = s.level.envs.length;
  if (n < 2) return;
  const w = 66;
  const h = v.compact ? 36 : 30;
  for (let i = 0; i < n; i++) {
    const r: Rect = { x: right - (n - i) * (w + 6) + 6, y, w, h };
    const ok = s.hidden || !s.runs[i] ? null : !s.misses[i] && !s.runs[i]!.error ? 'ok' : 'no';
    chip(v, r, v.tr('pDay', { n: i + 1 }), { active: i === s.day, mark: ok, size: 12.5 });
    v.hit(`d${i + 1}`, { x: r.x - 3, y: r.y - 4, w: w + 6, h: h + 8 }, v.tr('pDay', { n: i + 1 }));
  }
}
/** Linke Spalte (Handy: oberer Teil); gibt die Unterkante zurück. */
function drawTop(v: View, x: number, y0: number, w: number, s: ProgramState): number {
  let y = y0;
  const title = `${s.level.no}. ${s.level.title[v.lang]}`;
  const room = w - (s.level.envs.length > 1 ? 144 : 0);
  let size = v.compact ? 14 : 15;
  while (size > 11 && measure(v, title, size, 700) > room) size -= 0.5;
  text(v, title, x, y + 20, { size, weight: 700 });
  dayChips(v, x + w, y + 1, s);
  y += v.compact ? 40 : 36;
  y += paragraph(v, s.level.task[v.lang], x, y, w, { size: 13, maxLines: 4 }) + 6;
  const env = s.level.envs[s.day]!;
  const run = s.runs[s.day];
  const boardH = v.compact ? 116 : 124;
  drawBoard(v, { x, y, w, h: boardH }, run?.frames[s.t] ?? null, env, s.t, s.hidden || !run);
  y += boardH + 8;
  drawTimeline(v, { x, y, w, h: timelineH(s.level) }, { level: s.level, env, frames: run?.frames ?? null, t: s.t, miss: run?.stuck ? null : (s.misses[s.day]?.t ?? null), printed: run?.printed ?? [], hidden: s.hidden || !run });
  y += timelineH(s.level) + 4;
  const out = run?.frames[s.t]?.output ?? [];
  if (s.level.palette.includes('print') && s.level.id !== 'frei') {
    text(v, `${v.tr('pPrint')}: ${s.hidden ? '?' : out.slice(-8).join('  ') || '–'}`, x, y + 11, { size: 12.5, mono: true });
    y += 18;
  }
  return y;
}
export function drawProgram(v: View, r: Rect, s: ProgramState, editor: BlockEditor, textMode: boolean): Rect | null {
  const msg = programMessage(v, s);
  if (v.compact) {
    let y = drawTop(v, 8, 4, r.w - 16, s);
    y += banner(v, 8, y, r.w - 16, msg, 44) + 8;
    return editorArea(v, { x: 6, y, w: r.w - 12, h: Math.max(120, r.h - y - 4) }, s, editor, textMode);
  }
  const lw = 322;
  let y = drawTop(v, 10, 6, lw, s);
  y += banner(v, 10, y, lw, msg, 50) + 10;
  const free = r.h - y - 8;
  if (free > 60) {
    const h = Math.min(110, free);
    drawTile(v, { x: 10, y, w: h * 1.25, h }, s.level.image as ImageKey);
    const tx = 20 + h * 1.25;
    heading(v, v.tr('pIdea'), tx, y + 12);
    // Die Idee würde bei verdeckten Aufgaben die Antwort andeuten
    paragraph(v, s.hidden ? v.tr('pThink') : s.level.idea[v.lang], tx, y + 18, lw + 10 - tx, { size: 12.5, color: v.th.muted, maxLines: Math.max(2, Math.floor((h - 18) / 17)) });
  }
  return editorArea(v, { x: lw + 24, y: 8, w: r.w - lw - 32, h: r.h - 16 }, s, editor, textMode);
}
/** Editor oder Rahmen für das Textfeld; gibt den Platz des Textfelds zurück. */
function editorArea(v: View, r: Rect, s: ProgramState, editor: BlockEditor, textMode: boolean): Rect | null {
  if (textMode) {
    const tipH = v.compact ? 36 : 22;
    const box: Rect = { x: r.x, y: r.y + 20, w: r.w, h: Math.max(70, r.h - 20 - tipH) };
    heading(v, v.tr('pText'), r.x, r.y + 13);
    card(v, box, s.syntax ? badColor(v) : undefined);
    paragraph(v, v.tr('pTextTip'), r.x, box.y + box.h + 3, r.w, { size: 12, color: v.th.muted, maxLines: 2 });
    return box;
  }
  if (s.syntax) {
    card(v, r, badColor(v));
    const w = r.w - 28;
    let y = r.y + 12;
    y += paragraph(v, v.tr('pNoBlocks'), r.x + 14, y, w, { size: 14, weight: 700, color: badColor(v) }) + 6;
    y += paragraph(v, errorMessage(s.syntax, v.lang), r.x + 14, y, w, { size: 13, maxLines: 5 }) + 6;
    paragraph(v, v.tr('pNoBlocksTip'), r.x + 14, y, w, { size: 13, color: v.th.muted });
    return null;
  }
  const err = s.hidden ? null : (s.runs[s.day]?.error ?? null);
  editor.activeLine = err ? 0 : activeLine(s);
  editor.errorLine = err ? err.line : 0;
  editor.draw(v.g, r, v.th);
  return null;
}
