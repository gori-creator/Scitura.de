/**
 * Ansicht „Schritt für Schritt“: Welt, Code mit der Zeile, die gerade läuft,
 * Variablen (alter → neuer Wert), Aufrufstapel, Ausgabe und ein Satz zu
 * jedem Schritt. Alles kommt aus den aufgezeichneten Schritten des Modells.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawCodePanel, roleColor } from '../../../sim-core/info';
import { card, heading, measure, text, type View } from './common';
import { drawTile, drawWorld, worldHeight } from './draw-world';
import { drawStatus, type BuildState } from './scene-build';
import type { VarRow } from './model';
import type { World } from './world';

export interface TraceState {
  world: World;
  from: World | null;
  t: number;
  bump: boolean;
  trail: number[];
  lines: string[];
  active: number;
  errorLine: number;
  vars: VarRow[];
  stack: { de: string; en: string }[];
  output: string[];
  status: BuildState['status'];
  /** Schritt k von n. */
  k: number;
  n: number;
  worldLabel: string;
}

function drawVarTable(v: View, r: Rect, vars: readonly VarRow[]): number {
  const g = v.g;
  heading(v, v.tr('varsHead'), r.x, r.y + 12);
  let y = r.y + 20;
  if (!vars.length) {
    text(v, v.tr('varsNone'), r.x, y + 14, { size: 12.5, color: v.th.muted });
    return 40;
  }
  const rowH = 24;
  const nameW = Math.min(r.w * 0.42, Math.max(60, ...vars.map((x) => measure(v, x.name, 13, 700, true) + 18)));
  const maxRows = Math.max(1, Math.floor((r.h - 22) / (rowH + 3)));
  for (const row of vars.slice(0, maxRows)) {
    const rr: Rect = { x: r.x, y, w: r.w, h: rowH };
    g.save();
    roundRect(g, rr.x, rr.y, rr.w, rr.h, 5);
    g.fillStyle = row.changed ? withAlpha(roleColor(v.th, 'current'), v.th.dark ? 0.3 : 0.15) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
    g.fill();
    g.restore();
    const label = row.scope ? `${row.name} (${row.scope})` : row.name;
    text(v, label, rr.x + 8, rr.y + rowH / 2, {
      size: 13,
      mono: true,
      weight: 700,
      base: 'middle',
    });
    const value = row.changed && row.old !== null ? `${row.old} → ${row.value}` : row.value;
    text(v, value, rr.x + Math.max(nameW, measure(v, label, 13, 700, true) + 18), rr.y + rowH / 2, {
      size: 13,
      mono: true,
      base: 'middle',
      color: row.changed ? roleColor(v.th, 'current') : v.th.text,
      weight: row.changed ? 700 : 400,
    });
    y += rowH + 3;
  }
  return y - r.y;
}

function drawStack(v: View, r: Rect, stack: readonly { de: string; en: string }[]): number {
  const g = v.g;
  heading(v, v.tr('stackHead'), r.x, r.y + 12);
  let y = r.y + 20;
  const h = 26;
  // innerster Aufruf oben
  [...stack].reverse().forEach((f, i) => {
    const rr: Rect = { x: r.x, y, w: r.w, h };
    g.save();
    roundRect(g, rr.x, rr.y, rr.w, rr.h, 6);
    g.fillStyle = i === 0 ? withAlpha(v.th.series[4]!, v.th.dark ? 0.3 : 0.14) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
    g.fill();
    g.strokeStyle = i === 0 ? v.th.series[4]! : withAlpha(v.th.text, 0.18);
    g.lineWidth = i === 0 ? 1.5 : 1;
    g.stroke();
    g.restore();
    // schmale Spalte: Kurzform „step (Zeile 9)“
    const weight = i === 0 ? 700 : 400;
    const full = f[v.lang];
    const label = measure(v, full, 12.5, weight) <= r.w - 16 ? full : full.replace(/aufgerufen in |called in /, '');
    text(v, label, rr.x + 8, rr.y + h / 2, {
      size: 12.5,
      base: 'middle',
      weight: i === 0 ? 700 : 400,
    });
    y += h + 4;
  });
  return y - r.y;
}

export function drawTrace(v: View, r: Rect, s: TraceState): void {
  const pad = 10;
  const c: Rect = {
    x: r.x + pad,
    y: r.y + pad,
    w: r.w - 2 * pad,
    h: r.h - 2 * pad,
  };
  const title = `${v.tr('stepOf', { k: s.k, n: s.n })}${s.worldLabel ? ` · ${s.worldLabel}` : ''}`;
  if (v.compact) {
    let y = c.y;
    text(v, title, c.x, y + 14, {
      size: 14,
      weight: 700,
      color: v.th.series[0],
    });
    y += 22;
    const worldH = worldHeight({ x: c.x, y, w: c.w, h: Math.min(c.w * 0.62, 240) }, s.world, false);
    drawWorld(v, { x: c.x, y, w: c.w, h: worldH }, s.world, {
      from: s.from,
      t: s.t,
      bump: s.bump,
      trail: s.trail,
    });
    y += worldH + 8;
    drawStatus(v, { x: c.x, y, w: c.w, h: 66 }, s.status, 3);
    y += 74;
    const codeH = Math.min(320, Math.max(120, s.lines.length * 22 + 44));
    drawCode(v, { x: c.x, y, w: c.w, h: codeH }, s);
    y += codeH + 8;
    const half = (c.w - 10) / 2;
    const rest = c.y + c.h - y;
    const vh = drawVarTable(v, { x: c.x, y, w: half, h: Math.min(rest, 200) }, s.vars);
    const sh = drawStack(v, { x: c.x + half + 10, y, w: half, h: rest }, s.stack);
    y += Math.max(vh, sh) + 8;
    drawOutput(v, { x: c.x, y, w: c.w, h: Math.min(110, c.y + c.h - y) }, s.output);
    y += 110;
    const room = c.y + c.h - y;
    if (room >= 140) {
      const tw = Math.min(c.w * 0.8, (room - 40) / 0.75);
      drawTile(
        v,
        {
          x: c.x + (c.w - tw) / 2,
          y,
          w: tw,
          h: Math.min(room, tw * 0.75 + 36),
        },
        'matte',
        v.tr('matteCap'),
      );
    }
    return;
  }
  const leftW = Math.max(300, Math.min(480, c.w * 0.4));
  const left: Rect = { x: c.x, y: c.y, w: leftW, h: c.h };
  const right: Rect = {
    x: c.x + leftW + 14,
    y: c.y,
    w: c.w - leftW - 14,
    h: c.h,
  };
  text(v, title, left.x, left.y + 15, {
    size: 15.5,
    weight: 700,
    color: v.th.series[0],
  });
  let y = left.y + 26;
  const statusH = 72;
  const worldH0 = Math.max(140, Math.min(left.w * 0.8, left.h - 26 - statusH - 90));
  const worldH = worldHeight({ x: left.x, y, w: left.w, h: worldH0 }, s.world, true);
  drawWorld(v, { x: left.x, y, w: left.w, h: worldH }, s.world, {
    from: s.from,
    t: s.t,
    bump: s.bump,
    trail: s.trail,
    labels: true,
  });
  y += worldH + 10;
  drawStatus(v, { x: left.x, y, w: left.w, h: statusH }, s.status, 3);
  y += statusH + 10;
  drawOutput(v, { x: left.x, y, w: left.w, h: left.y + left.h - y }, s.output);

  // rechts: Code oben, darunter Variablen | Aufrufstapel (+ Bildkachel)
  const codeH = Math.min(right.h * 0.58, Math.max(160, s.lines.length * 24 + 50));
  drawCode(v, { x: right.x, y: right.y, w: right.w, h: codeH }, s);
  const by = right.y + codeH + 12;
  const bh = right.y + right.h - by;
  const colW = (right.w - 14) / 2;
  drawVarTable(v, { x: right.x, y: by, w: colW, h: bh }, s.vars);
  const sx = right.x + colW + 14;
  const sh = drawStack(v, { x: sx, y: by, w: colW, h: bh }, s.stack);
  const tileRoom = bh - sh - 8;
  if (tileRoom >= 90) {
    const tw = Math.min(colW, (tileRoom - 20) / 0.75);
    drawTile(v, { x: sx, y: by + sh + 8, w: tw, h: Math.min(tileRoom, tw * 0.75 + 20) }, 'matte', v.tr('matteCap'));
  }
}

function drawCode(v: View, r: Rect, s: TraceState): void {
  drawCodePanel(v.g, v.th, {
    x: r.x,
    y: r.y,
    w: r.w,
    h: r.h,
    lines: s.lines,
    active: s.active,
    title: v.tr('codeTitle'),
    size: 15,
  });
  if (s.errorLine > 0 && s.errorLine !== s.active) {
    // Fehlerzeile zusätzlich markieren (Zeilenhöhe wie im Code-Panel geschätzt)
    text(v, '⚠', r.x + r.w - 18, r.y + 14, {
      size: 14,
      color: roleColor(v.th, 'error'),
      align: 'center',
      base: 'middle',
    });
  }
}

function drawOutput(v: View, r: Rect, output: readonly string[]): void {
  if (r.h < 40) return;
  heading(v, v.tr('outHead'), r.x, r.y + 12);
  const box: Rect = {
    x: r.x,
    y: r.y + 18,
    w: r.w,
    h: Math.min(r.h - 18, 26 + 18 * Math.max(1, Math.min(4, output.length))),
  };
  card(v, box);
  if (!output.length)
    text(v, v.tr('outNone'), box.x + 10, box.y + 18, {
      size: 12.5,
      color: v.th.muted,
    });
  const shown = output.slice(-Math.max(1, Math.floor((box.h - 8) / 18)));
  shown.forEach((ln, i) => text(v, ln, box.x + 10, box.y + 18 + i * 18, { size: 14, mono: true }));
}
