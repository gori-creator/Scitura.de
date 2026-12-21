/**
 * Ansicht „Programm bauen“: Aufgabe, Welt (mit Reitern für die Testwelten),
 * Satz zum aktuellen Schritt bzw. Ergebnis, Bildkachel zum Level und rechts
 * (am Handy darunter) der Block-Editor oder das Textfeld.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { BlockEditor } from '../../../sim-core/info';
import { card, chip, heading, paragraph, text, wrap, type View } from './common';
import { drawTile, drawWorld, worldHeight } from './draw-world';
import type { Level } from './levels';
import type { World } from './world';

export type StatusKind = 'info' | 'step' | 'ok' | 'error' | 'fail';

export interface BuildState {
  level: Level;
  world: World;
  from: World | null;
  t: number;
  bump: boolean;
  trail: number[];
  worldCount: number;
  /** Gewählte Testwelt (0-basiert). */
  wv: number;
  /** Ergebnis je Testwelt nach dem Lauf, sonst `null`. */
  results: ('ok' | 'no')[] | null;
  status: { text: string; kind: StatusKind };
  output: string[];
  editor: BlockEditor | null;
  /** Text statt Blöcke (das Textfeld liegt als Eingabefeld über `editorRect`). */
  textMode: boolean;
  /** Blöcke lassen sich nicht zeigen, weil der Text einen Schreibfehler hat. */
  syntaxError: string | null;
  /** Fehlerzeile bzw. Hinweis unter dem Textfeld. */
  textNote: string | null;
}

export interface BuildLayout {
  /** Fläche des Editors (Blöcke) bzw. des Textfelds. */
  editorRect: Rect;
}

export function statusColor(v: View, kind: StatusKind): string {
  return kind === 'ok' ? v.th.series[2]! : kind === 'error' ? v.th.series[1]! : kind === 'fail' ? v.th.series[3]! : v.th.text;
}

export function drawStatus(v: View, r: Rect, status: BuildState['status'], maxLines = 3): void {
  const g = v.g;
  const col = statusColor(v, status.kind);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = status.kind === 'info' || status.kind === 'step' ? withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035) : withAlpha(col, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.strokeStyle = status.kind === 'info' || status.kind === 'step' ? withAlpha(v.th.text, 0.18) : col;
  g.lineWidth = status.kind === 'info' || status.kind === 'step' ? 1 : 1.5;
  g.stroke();
  g.restore();
  const mark = status.kind === 'ok' ? '✓ ' : status.kind === 'error' ? '⚠ ' : '';
  paragraph(v, mark + status.text, r.x + 10, r.y + 6, r.w - 20, {
    size: 13,
    weight: status.kind === 'step' || status.kind === 'info' ? 400 : 600,
    color: status.kind === 'step' || status.kind === 'info' ? v.th.text : col,
    maxLines,
  });
}

/** Reiter „Welt 1 · 2 · 3“ mit Haken bzw. Kreuz nach dem Lauf. */
function worldTabs(v: View, x: number, y: number, w: number, s: BuildState): number {
  if (s.worldCount <= 1) return 0;
  const h = v.compact ? 44 : 34;
  const gap = 6;
  const tw = Math.min(130, (w - gap * (s.worldCount - 1)) / s.worldCount);
  for (let i = 0; i < s.worldCount; i++) {
    const r: Rect = { x: x + i * (tw + gap), y, w: tw, h };
    const res = s.results?.[i] ?? null;
    chip(v, r, v.tr('tabWorld', { n: i + 1 }), {
      active: i === s.wv,
      mark: res,
      accent: v.th.series[0],
    });
    const st = res === 'ok' ? v.tr('tabOk') : res === 'no' ? v.tr('tabNo') : '';
    v.hit(`wv${i + 1}`, r, `${v.tr('tabWorld', { n: i + 1 })}${st ? `: ${st}` : ''}`);
  }
  return h + 8;
}

function header(v: View, x: number, y: number, w: number, level: Level): number {
  const accent = v.th.series[0]!;
  const title = `${v.tr('level', { n: level.no })}: ${level.title[v.lang]}`;
  text(v, title, x, y + 15, {
    size: v.compact ? 15 : 16.5,
    weight: 700,
    color: accent,
  });
  const h = paragraph(v, level.task[v.lang], x, y + 21, w, {
    size: v.compact ? 13 : 14,
    maxLines: 3,
  });
  return 24 + h + 6;
}

export function drawBuild(v: View, r: Rect, s: BuildState): BuildLayout {
  const pad = 10;
  const c: Rect = {
    x: r.x + pad,
    y: r.y + pad,
    w: r.w - 2 * pad,
    h: r.h - 2 * pad,
  };
  if (v.compact) return drawCompact(v, c, s);

  const leftW = Math.max(300, Math.min(520, c.w * 0.43));
  const left: Rect = { x: c.x, y: c.y, w: leftW, h: c.h };
  const right: Rect = {
    x: c.x + leftW + 14,
    y: c.y,
    w: c.w - leftW - 14,
    h: c.h,
  };

  let y = left.y + header(v, left.x, left.y, left.w, s.level);
  y += worldTabs(v, left.x, y, left.w, s);
  const statusH = 66;
  const tileW = Math.min(170, left.w * 0.4);
  const roomBelow = statusH + 10;
  const worldH0 = Math.max(120, Math.min(left.w * 0.78, left.y + left.h - y - roomBelow - 150));
  const worldH = worldHeight({ x: left.x, y, w: left.w, h: worldH0 }, s.world, false);
  const wr: Rect = { x: left.x, y, w: left.w, h: worldH };
  drawWorld(v, wr, s.world, {
    from: s.from,
    t: s.t,
    bump: s.bump,
    trail: s.trail,
  });
  y += worldH + 10;
  drawStatus(v, { x: left.x, y, w: left.w, h: statusH }, s.status);
  y += statusH + 10;

  // Ausgabe und Bildkachel mit Idee des Levels
  const restH = left.y + left.h - y;
  if (restH >= 70) {
    const tileH = Math.min(restH, tileW * 0.75 + 34);
    const tile: Rect = { x: left.x, y, w: tileW, h: tileH };
    drawTile(v, tile, s.level.image, '');
    const tx = left.x + tileW + 12;
    const tw = left.w - tileW - 12;
    heading(v, v.tr('ideaHead'), tx, y + 12);
    let ty = y + 18;
    ty += paragraph(v, s.level.idea[v.lang], tx, ty, tw, {
      size: 12.5,
      color: v.th.muted,
      maxLines: Math.max(2, Math.floor((tileH - 40) / 18)),
    });
    if (s.output.length) {
      ty += 6;
      heading(v, v.tr('outHead'), tx, ty + 12);
      text(v, s.output.slice(-3).join('  '), tx, ty + 30, {
        size: 14,
        mono: true,
        weight: 700,
      });
    }
  }

  const editorRect = drawEditorArea(v, right, s);
  return { editorRect };
}

function drawCompact(v: View, c: Rect, s: BuildState): BuildLayout {
  let y = c.y + header(v, c.x, c.y, c.w, s.level);
  y += worldTabs(v, c.x, y, c.w, s);
  const statusH = wrap(v, `✓ ${s.status.text}`, c.w - 20, 13, 600).length > 2 ? 66 : 48;
  // Der Editor bekommt mindestens 300 der Höhe; flache Welten brauchen weniger als vorgesehen
  const room = c.y + c.h - y - statusH - 16 - (s.output.length ? 22 : 0) - 300;
  const worldH = worldHeight({ x: c.x, y, w: c.w, h: Math.max(130, Math.min(c.w * 0.62, 230, room)) }, s.world, false);
  drawWorld(v, { x: c.x, y, w: c.w, h: worldH }, s.world, {
    from: s.from,
    t: s.t,
    bump: s.bump,
    trail: s.trail,
  });
  y += worldH + 8;
  drawStatus(v, { x: c.x, y, w: c.w, h: statusH }, s.status);
  y += statusH + 8;
  if (s.output.length) {
    text(v, `${v.tr('outHead')}: ${s.output.slice(-3).join('  ')}`, c.x, y + 13, { size: 13, mono: true, weight: 700 });
    y += 22;
  }
  const editorRect = drawEditorArea(v, { x: c.x, y, w: c.w, h: c.y + c.h - y }, s);
  return { editorRect };
}

function drawEditorArea(v: View, r: Rect, s: BuildState): Rect {
  if (s.textMode) {
    const noteH = s.textNote ? 50 : v.compact ? 36 : 22;
    const box: Rect = {
      x: r.x,
      y: r.y + 22,
      w: r.w,
      h: Math.max(80, r.h - 22 - noteH),
    };
    heading(v, v.tr('textHead'), r.x, r.y + 14);
    // Rahmen hinter dem Eingabefeld (das Feld selbst ist ein DOM-Element)
    card(v, box);
    if (s.textNote)
      paragraph(v, `⚠ ${s.textNote}`, r.x, box.y + box.h + 4, r.w, {
        size: 12.5,
        color: v.th.series[1]!,
        maxLines: 3,
      });
    else
      paragraph(v, v.tr('textTip'), r.x, box.y + box.h + 3, r.w, {
        size: 12,
        color: v.th.muted,
        maxLines: 2,
      });
    return box;
  }
  if (s.syntaxError) {
    card(v, r, v.th.series[1]);
    let y = r.y + 14;
    text(v, v.tr('noBlocksHead'), r.x + 14, y + 12, {
      size: 15,
      weight: 700,
      color: v.th.series[1],
    });
    y += 24;
    y +=
      paragraph(v, s.syntaxError, r.x + 14, y, r.w - 28, {
        size: 13.5,
        maxLines: 5,
      }) + 8;
    paragraph(v, v.tr('noBlocksTip'), r.x + 14, y, r.w - 28, {
      size: 13,
      color: v.th.muted,
      maxLines: 3,
    });
    return r;
  }
  s.editor?.draw(v.g, r, v.th);
  return r;
}
