/** Ansicht „Feld durchlaufen“: Programm, Feld mit Index, Belegungstabelle. */
import type { Rect } from '../../../sim-core';
import { heading, paragraph, text, type View } from './common';
import { sourceOf, type FieldRun, type FieldStep, type ProgramId, type ProgramInput } from './field';
import { badColor, codeBox, footer, mainColor, okColor, panel, titleRow, type Message, type Tv } from './parts';
import { cellRow, marker, type CellLook } from './shapes';
import { drawTile, type ImageKey } from './tiles';

export interface FieldState {
  input: ProgramInput;
  run: FieldRun;
  /** Gezeigter Schritt. */
  step: number;
  hidden: boolean;
  /** Eigene Zahlen eingegeben, aber nicht lesbar. */
  badOwn?: boolean;
}
const TILE: Record<ProgramId, ImageKey> = { lesen: 'schliessfaecher', schreiben: 'briefkaesten', summe: 'tablettenbox', minimum: 'kinoreihe', suche: 'parkplaetze' };

/** Satz zum Schritt. */
/** Hinweis zum Schritt; unbrauchbare eigene Zahlen werden zuerst gemeldet. */
export function fieldMessage(v: Tv, s: FieldState): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  if (s.badOwn) return { text: v.tr('ownBad'), tone: 'no' };
  const { id, i: want, w } = s.input;
  const st = s.run.steps[s.step]!;
  const vars = Object.fromEntries(st.vars);
  const at = st.at ?? 0;
  const base = { n: st.f.length, last: st.f.length - 1, i: at, x: st.f[at] ?? '', name: st.name, value: st.value, old: st.old, m: vars.m ?? '', w, want };
  const say = (key: string, tone: Message['tone'] = 'info'): Message => ({ text: v.tr(key, base), tone });
  switch (st.kind) {
    case 'start':
      return say('fStart');
    case 'loop':
      return say('fLoop');
    case 'read':
      return say(id === 'summe' ? 'fAdd' : id === 'minimum' && st.old !== '' ? 'fNewMin' : 'fRead');
    case 'write':
      return say('fWrite');
    case 'yes':
    case 'no':
      return say(`f${id === 'minimum' ? 'Less' : 'Equal'}_${st.kind}`);
    case 'stop':
      return say('fStop');
    case 'done':
      return say('fDone');
    case 'print':
      return say(`fPrint_${id}${id === 'suche' && st.value === '-1' ? '_no' : ''}`, 'ok');
    case 'error':
      return say('fError', 'no');
    default:
      return say('fSet');
  }
}

function looks(v: View, s: FieldState, st: FieldStep): CellLook[] {
  const { id } = s.input;
  return st.f.map((x, k) => {
    const here = st.at === k;
    const color = here ? (st.kind === 'write' || st.kind === 'yes' || st.name === 'm' ? okColor(v) : mainColor(v)) : undefined;
    const tap = id === 'lesen' || id === 'schreiben' ? 'fTapI' : id === 'suche' ? 'fTapX' : null;
    return { value: String(x), color, thick: here, tap: tap ? { id: `f-${k}`, label: v.tr(tap, { i: k, x }) } : undefined };
  });
}

/** Belegungstabelle: Name und aktueller Wert; die zuletzt geänderte Variable ist betont. */
function table(v: View, r: Rect, st: FieldStep): void {
  panel(v, r);
  heading(v, v.tr('fVars'), r.x + 10, r.y + 17);
  if (!st.vars.length) text(v, v.tr('fNoVars'), r.x + 10, r.y + 42, { size: 13, color: v.th.muted });
  const cw = Math.min(92, (r.w - 16) / 3);
  st.vars.forEach(([name, value], k) => {
    const x = r.x + 10 + k * cw;
    const fresh = name === st.name;
    text(v, `${name} = ${value}${fresh ? ' ◂' : ''}`, x, r.y + 42, { size: v.compact ? 14 : 16, weight: fresh ? 700 : 400, mono: true, color: fresh ? mainColor(v) : undefined });
  });
}

export function drawField(v: View, r: Rect, s: FieldState): void {
  const st = s.run.steps[s.hidden ? 0 : s.step]!;
  const wide = !v.compact;
  titleRow(v, v.tr('fTitle'), r.w, s.hidden ? '' : v.tr('fStep', { k: s.step + 1, n: s.run.steps.length }));
  const bottom = footer(v, r, fieldMessage(v, s));
  const cells = looks(v, s, st);
  const h = wide ? 78 : 70;
  const beyond = st.at !== null && st.at >= cells.length;
  // Rechts Platz lassen, wenn der Index hinter das Ende zeigt
  const boxes = cellRow(v, { x: 8, y: 66, w: r.w - 16 - (beyond && !wide ? 40 : 0), h }, cells, { max: 72 });
  const label = st.vars.some(([k]) => k === 'i') ? 'i' : 'f[0]';
  if (st.at !== null) {
    const box = boxes[st.at];
    if (box) marker(v, box.x + box.w / 2, box.y, label);
    else {
      // Index hinter dem Ende
      const end = boxes[boxes.length - 1]!;
      marker(v, end.x + end.w + 22, end.y, 'i', badColor(v));
      text(v, '✗', end.x + end.w + 22, end.y + 30, { size: 22, weight: 700, align: 'center', color: badColor(v) });
    }
  }
  const y = 66 + h + 14;
  const src = sourceOf(s.input);
  if (wide) {
    const ch = codeBox(v, { x: 8, y, w: 380, maxH: bottom - y - 66 }, src, st.line);
    table(v, { x: 8, y: y + ch + 10, w: 380, h: 56 }, st);
    const x = 402;
    const w = r.w - x - 8;
    paragraph(v, v.tr(`fStory_${s.input.id}`), x, y, w, { size: 13.5, maxLines: 5 });
    drawTile(v, { x, y: y + 96, w, h: bottom - y - 96 }, TILE[s.input.id]);
    return;
  }
  const ch = codeBox(v, { x: 8, y, w: r.w - 16, maxH: 172 }, src, st.line);
  table(v, { x: 8, y: y + ch + 8, w: r.w - 16, h: 54 }, st);
  const ty = y + ch + 70;
  if (bottom - ty > 70) drawTile(v, { x: 8, y: ty, w: r.w - 16, h: bottom - ty }, TILE[s.input.id]);
}
