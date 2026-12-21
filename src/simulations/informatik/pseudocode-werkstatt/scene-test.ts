/**
 * Ansicht „Testen“: Übung mit Aufgabe und Bildkachel, Programm (Textfeld
 * oder Blöcke) und Tabelle der Testfälle (Aufruf, erwartet, erhalten,
 * bestanden ✓ / falsch ✗ / Fehler ⚠). Ein Fall lässt sich antippen und
 * im Ablauf ansehen.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, type View } from './common';
import type { CaseResult } from './model';
import type { Exercise } from './programs';
import { drawEditorArea, drawStatus, fitMono, statusHeight, type EditorAreaState, type Status } from './scene-write';
import { drawTile } from './tiles';

export interface TestState {
  exercise: Exercise;
  area: EditorAreaState;
  results: CaseResult[];
  /** Gewählter Fall (für „im Ablauf ansehen“). */
  selected: number;
  status: Status;
  /** Hinweis zeigen (nach einem Fehlversuch). */
  showHint: boolean;
}

function caseMark(r: CaseResult): { mark: string; color: (v: View) => string; label: string } {
  if (r.status === 'pass') return { mark: '✓', color: (v) => v.th.series[2]!, label: 'casePass' };
  if (r.status === 'fail') return { mark: '✗', color: (v) => v.th.series[1]!, label: 'caseFail' };
  return { mark: '⚠', color: (v) => v.th.series[3]!, label: 'caseError' };
}

/** Tabelle der Testfälle; jede Zeile ist antippbar. Gibt die belegte Höhe zurück. */
export function drawCases(v: View, r: Rect, results: readonly CaseResult[], selected: number): number {
  const g = v.g;
  heading(v, v.tr('casesHead'), r.x, r.y + 12);
  let y = r.y + 20;
  const rowH = v.compact ? 48 : 44;
  const markW = 30;
  const callW = (r.w - markW) * 0.42;
  const expW = (r.w - markW) * 0.24;
  const gotW = r.w - markW - callW - expW;
  // Kopf
  text(v, v.tr('colCall'), r.x + markW, y + 12, { size: 12, color: v.th.muted, weight: 600 });
  text(v, v.tr('colExpect'), r.x + markW + callW, y + 12, { size: 12, color: v.th.muted, weight: 600 });
  text(v, v.tr('colGot'), r.x + markW + callW + expW, y + 12, { size: 12, color: v.th.muted, weight: 600 });
  y += 18;
  results.forEach((res, i) => {
    const rr: Rect = { x: r.x, y, w: r.w, h: rowH };
    const m = caseMark(res);
    const col = m.color(v);
    const sel = i === selected;
    g.save();
    roundRect(g, rr.x, rr.y, rr.w, rr.h, 7);
    g.fillStyle = withAlpha(col, v.th.dark ? 0.16 : 0.08);
    g.fill();
    g.strokeStyle = sel ? v.th.series[0]! : withAlpha(col, 0.6);
    g.lineWidth = sel ? 2.5 : 1;
    g.stroke();
    g.restore();
    text(v, m.mark, rr.x + markW / 2 + 2, rr.y + rowH / 2 + 1, { size: 17, weight: 700, color: col, align: 'center', base: 'middle' });
    const cy = rr.y + rowH / 2 + 1;
    text(v, fitMono(v, res.test.call, callW - 8, 13), rr.x + markW, cy, { size: 13, mono: true, base: 'middle' });
    text(v, fitMono(v, res.test.expect, expW - 8, 13), rr.x + markW + callW, cy, { size: 13, mono: true, base: 'middle' });
    const got = res.status === 'error' ? v.tr('gotError') : (res.got ?? '');
    text(v, fitMono(v, got, gotW - 8, 13), rr.x + markW + callW + expW, cy, { size: 13, mono: true, base: 'middle', weight: res.status === 'pass' ? 400 : 700, color: res.status === 'pass' ? v.th.text : col });
    const label = `${v.tr(m.label)}: ${res.test.call}, ${v.tr('colExpect')} ${res.test.expect}, ${v.tr('colGot')} ${got}`;
    v.hit(`case${i}`, rr, label);
    y += rowH + 5;
  });
  return y - r.y;
}

export function drawTest(v: View, r: Rect, s: TestState): Rect {
  const pad = 10;
  const c: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  const ex = s.exercise;
  const accent = ex.level === 'basic' ? v.th.series[0]! : v.th.series[4]!;
  const levelLabel = v.tr(ex.level === 'basic' ? 'qBasic' : 'qAdvanced');
  if (v.compact) {
    let y = c.y;
    text(v, `${ex.title[v.lang]} · ${levelLabel}`, c.x, y + 14, { size: 15, weight: 700, color: accent });
    y += 20;
    y += paragraph(v, ex.task[v.lang], c.x, y, c.w, { size: 13, maxLines: 4 }) + 6;
    const sel = s.results[s.selected];
    const detail = sel && sel.message ? 1 : 0;
    const casesH = 38 + s.results.length * 53 + detail * 0;
    const sh = Math.max(40, statusHeight(v, c.w, s.status, 4));
    const hintH = s.showHint ? 54 : 0;
    const boxH = Math.max(150, c.y + c.h - y - casesH - sh - hintH - 24);
    const editorRect = drawEditorArea(v, { x: c.x, y, w: c.w, h: boxH }, s.area);
    y += boxH + 8;
    drawStatus(v, { x: c.x, y, w: c.w, h: sh }, s.status, 4);
    y += sh + 8;
    if (s.showHint) {
      y += paragraph(v, `${v.tr('hintHead')}: ${ex.hint[v.lang]}`, c.x, y, c.w, { size: 12.5, color: v.th.muted, maxLines: 3 }) + 6;
    }
    drawCases(v, { x: c.x, y, w: c.w, h: casesH }, s.results, s.selected);
    return editorRect;
  }
  const leftW = Math.max(320, Math.min(600, c.w * 0.52));
  const left: Rect = { x: c.x, y: c.y, w: leftW, h: c.h };
  const right: Rect = { x: c.x + leftW + 14, y: c.y, w: c.w - leftW - 14, h: c.h };
  text(v, ex.title[v.lang], left.x, left.y + 15, { size: 16.5, weight: 700, color: accent });
  chip(v, { x: left.x + left.w - 130, y: left.y, w: 130, h: 24 }, levelLabel, { accent, active: true, size: 12 });
  let y = left.y + 30;
  y += paragraph(v, ex.task[v.lang], left.x, y, left.w, { size: 13.5, maxLines: 3 }) + 6;
  const editorRect = drawEditorArea(v, { x: left.x, y, w: left.w, h: left.y + left.h - y }, s.area);

  // rechts: Kachel, Testfälle, Ergebnis, Hinweis
  let ry = right.y;
  const tileW = Math.min(120, right.w * 0.3);
  drawTile(v, { x: right.x + right.w - tileW, y: ry, w: tileW, h: tileW * 0.75 }, 'tests', '');
  heading(v, v.tr('testIdeaHead'), right.x, ry + 12);
  const ideaH = paragraph(v, v.tr('testIdea'), right.x, ry + 18, right.w - tileW - 12, { size: 12.5, color: v.th.muted, maxLines: 5 });
  ry += Math.max(tileW * 0.75, ideaH + 18) + 8;
  ry += drawCases(v, { x: right.x, y: ry, w: right.w, h: 400 }, s.results, s.selected) + 6;
  const sh = Math.max(40, statusHeight(v, right.w, s.status, 4));
  drawStatus(v, { x: right.x, y: ry, w: right.w, h: sh }, s.status, 4);
  ry += sh + 8;
  const sel = s.results[s.selected];
  if (sel?.message) {
    ry += paragraph(v, `⚠ ${sel.message[v.lang]}`, right.x, ry, right.w, { size: 12.5, color: v.th.series[3], maxLines: 3 }) + 6;
  } else if (sel && sel.output.length) {
    ry += paragraph(v, `${v.tr('caseOutput')}: ${sel.output.slice(0, 3).join(' / ')}`, right.x, ry, right.w, { size: 12.5, color: v.th.muted, maxLines: 2, mono: true }) + 6;
  }
  if (s.showHint && ry < right.y + right.h - 30) {
    paragraph(v, `${v.tr('hintHead')}: ${ex.hint[v.lang]}`, right.x, ry, right.w, { size: 13, maxLines: Math.max(2, Math.floor((right.y + right.h - ry) / 19)) });
  }
  return editorRect;
}
