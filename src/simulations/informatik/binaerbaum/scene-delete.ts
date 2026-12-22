/** Ansicht „Löschen“: Knoten wählen, Fall bestimmen, Ersatzwert antippen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, paragraph, text, wrap, type View } from './common';
import { drawTree, valueRow } from './draw-tree';
import { badColor, footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawTile } from './tiles';
import { at, caseOf, CASES, find, labels, substitutes, traverse, type DeleteCase, type Deletion, type Path, type Tree } from './tree';

export interface DeleteView {
  tree: Tree;
  list: readonly Deletion[];
  /** Gewählter Wert oder `null`. */
  pick: number | null;
  /** Fall schon richtig bestimmt (nur bei zwei Kindern folgt noch der Ersatzwert). */
  sure: boolean;
  /** Falscher Fall oder falscher Ersatzwert. */
  wrong: string | null;
  bad: boolean;
  hidden: boolean;
}
const named = (v: Tv, d: Deletion): string => (d.sub === null ? String(d.x) : v.tr('lBy', { x: d.x, y: d.sub }));

/** Warum der angetippte Wert kein Ersatz sein kann. */
function whyNotSub(v: Tv, s: DeleteView, y: number): string {
  const k = at(s.tree, find(s.tree, s.pick!)!)!;
  const [low, high] = substitutes(k) as [number, number];
  if (y === k.value) return v.tr('lNoSelf', { x: k.value });
  if (find(k.left, y) !== null) return v.tr('lNoLeft', { y, x: k.value, z: low });
  if (find(k.right, y) !== null) return v.tr('lNoRight', { y, x: k.value, z: high });
  return v.tr('lNoOut', { y, x: k.value });
}
export function deleteMessage(v: Tv, s: DeleteView): Message {
  if (s.bad) return { text: v.tr('ownBad'), tone: 'no' };
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  if (!s.tree) return { text: v.tr('lEmpty'), tone: 'ok' };
  if (s.pick === null) {
    const d = s.list.at(-1);
    return d ? { text: v.tr(d.sub === null ? 'lGone' : 'lGoneTwo', { x: d.x, y: d.sub ?? 0 }), tone: 'ok' } : { text: v.tr('lAsk'), tone: 'info' };
  }
  const k = at(s.tree, find(s.tree, s.pick)!)!;
  if (s.sure) return s.wrong ? { text: whyNotSub(v, s, Number(s.wrong)), tone: 'no' } : { text: v.tr('lAskSub', { x: s.pick }), tone: 'info' };
  if (s.wrong) return { text: v.tr('lNoCase', { x: s.pick, c: v.tr(`kids_${Number(!!k.left) + Number(!!k.right)}`) }), tone: 'no' };
  return { text: v.tr('lAskCase', { x: s.pick }), tone: 'info' };
}

export function drawDelete(v: View, r: Rect, s: DeleteView): void {
  const wide = !v.compact;
  titleRow(v, v.tr('lTitle'), r.w);
  const bottom = footer(v, r, deleteMessage(v, s));
  const lw = wide ? 470 : r.w - 16;
  const off = s.hidden || s.bad;
  const pickPath = s.pick === null || off ? null : find(s.tree, s.pick);
  const caseH = 52;
  const caseY = wide ? 0 : bottom - 3 * caseH + 2;
  const rowY = (wide ? bottom : caseY) - 34;
  const subs = pickPath !== null && s.sure ? pickPath : null;
  drawTree(v, { x: 8, y: 32, w: lw, h: rowY - 52 }, s.tree, {
    room: 7,
    look: (p) => {
      const value = at(s.tree, p)!.value;
      const tap = off ? undefined : { id: `l-${value}`, label: v.tr(subs !== null ? 'lTapSub' : 'lTap', { x: value }) };
      if (p === pickPath) return { color: warmColor(v), thick: true, tap };
      if (s.sure && s.wrong === String(value)) return { color: badColor(v), thick: true, tap };
      return { faded: subs !== null && !p.startsWith(subs), tap };
    },
  });
  if (s.tree) {
    text(v, v.tr('lSorted'), 8, rowY - 6, { size: 12, color: v.th.muted });
    valueRow(
      v,
      { x: 8, y: rowY, w: lw },
      labels(s.tree, 'in').map((label) => ({ label, color: s.pick !== null && !off && label === String(s.pick) ? warmColor(v) : undefined })),
      44,
    );
  }
  const x = wide ? lw + 24 : 8;
  const w = r.w - x - 8;
  let y = wide ? 34 : caseY;
  if (wide) {
    heading(v, v.tr('lCases'), x, y + 9);
    y += 16;
  }
  CASES.forEach((c) => {
    const h = wide ? 62 : caseH - 4;
    drawCase(v, { x, y, w, h }, c, s, pickPath);
    y += wide ? 68 : caseH;
  });
  if (!wide) return;
  heading(v, v.tr('lLog'), x, y + 12);
  y += 18;
  y += paragraph(v, s.list.length ? s.list.map((d) => named(v, d)).join(' · ') : v.tr('lNone'), x, y, w, { size: 13, maxLines: 2 }) + 8;
  if (bottom - y < 60) return;
  drawTile(v, { x, y, w: 118, h: bottom - y }, 'gartenschere');
  paragraph(v, v.tr('lStory'), x + 126, y, w - 126, { size: 12.5, maxLines: Math.floor((bottom - y) / 17) });
}
function drawCase(v: View, b: Rect, c: DeleteCase, s: DeleteView, pick: Path | null): void {
  const can = pick !== null && !s.sure;
  const right = pick !== null && s.sure && caseOf(at(s.tree, pick)!) === c;
  const wrong = !s.sure && s.wrong === c;
  const color = wrong ? badColor(v) : right ? okColor(v) : mainColor(v);
  chip(v, b, '', { active: wrong || right || can, accent: color, disabled: !can });
  const g = v.g;
  // Kleines Schaubild: Kreis mit 0, 1 oder 2 Kindern
  const kids = CASES.indexOf(c);
  const cx = b.x + 24;
  const cy = b.y + b.h / 2 - (kids ? 9 : 0);
  g.save();
  roundRect(g, b.x, b.y, b.w, b.h, 9);
  g.clip();
  g.strokeStyle = withAlpha(v.th.text, 0.6);
  g.fillStyle = withAlpha(color, 0.3);
  g.lineWidth = 1.5;
  const dot = (x: number, y: number, rad: number) => {
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  };
  for (let i = 0; i < kids; i++) {
    const kx = kids === 1 ? cx + 9 : cx + (i ? 10 : -10);
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(kx, cy + 18);
    g.stroke();
    dot(kx, cy + 18, 5);
  }
  dot(cx, cy, 7);
  g.restore();
  const label = v.tr(`case_${c}`);
  const lines = wrap(v, label, b.w - 56, 12.5, 600).slice(0, 3);
  lines.forEach((ln, i) => text(v, ln, b.x + 46, b.y + b.h / 2 + (i - (lines.length - 1) / 2) * 16, { size: 12.5, weight: 600, base: 'middle', color: can || right ? undefined : v.th.muted }));
  if (can) v.hit(`c-${c}`, b, label);
}
/** Alle Werte des Baums, sortiert (für Prüfungen). */
export const sortedValues = (t: Tree): number[] => traverse(t, 'in').map((p) => at(t, p)!.value);
