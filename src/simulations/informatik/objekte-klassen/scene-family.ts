/** Ansicht „Vererbung“: Klassenbaum, Suche nach der Methode, Ergebnis je Klasse. */
import { type Rect } from '../../../sim-core';
import { chip, heading, measure, text, type View } from './common';
import { literal } from './classes';
import { answer, attrsWithOrigin, callText, FAMILIES, familyOf, lineage, lookup, objectName, owns, type Family, type Lookup } from './family';
import { badColor, footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { classH, drawClass, drawLine, drawObject, fit, objectH } from './uml';
import { drawTile, type ImageKey } from './tiles';
import { say } from './words';

export interface FamilyView {
  fam: Family;
  /** Klasse des Objekts, Nummer des Aufrufs. */
  who: number;
  call: number;
  look: Lookup;
  step: number;
  hidden: boolean;
  /** Verdeckt weiterzugehen versucht. */
  blocked?: boolean;
}
export function familyView(key: string, who: number, call: number, step: number): Omit<FamilyView, 'hidden'> {
  const fam = familyOf(key);
  const w = Math.max(0, Math.min(who, 3));
  const c = Math.max(0, Math.min(call, fam.calls.length - 1));
  const look = lookup(fam, w, fam.calls[c]![0]);
  return { fam, who: w, call: c, look, step: Math.max(0, Math.min(step, look.path.length)) };
}
export const FAMILY_TILE: Record<string, readonly ImageKey[]> = { figuren: ['legeformen', 'legeformen', 'legeformen', 'legeformen'], tiere: ['hund', 'hund', 'katze', 'welpe'], fahrzeuge: ['auto', 'auto', 'fahrrad', 'elektroauto'] };
export const done = (s: Pick<FamilyView, 'look' | 'step'>): boolean => s.step >= s.look.path.length;
/** Ergebnis eines Aufrufs in einer Zeile. */
export function resultText(v: Tv, fam: Family, who: number, call: number): string {
  const a = answer(fam, who, call);
  if (!a) return v.tr('fError');
  if (a.back === undefined) return say(`farbe = "${String(a.after.farbe)}"`, v.lang);
  return typeof a.back === 'number' ? v.fmt.num(a.back, 1) : say(literal(a.back), v.lang);
}
const code = (v: Pick<Tv, 'lang'>, s: Pick<FamilyView, 'fam' | 'who' | 'call'>): string => say(`${objectName(s.fam, s.who)}.${callText(s.fam, s.call)}`, v.lang);

export function familyMessage(v: Tv, s: FamilyView): Message {
  if (s.hidden && s.blocked) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const c = code(v, s);
  if (!s.step) return { text: v.tr('fStart', { c, k: say(s.fam.members[s.who]!.cls, v.lang) }), tone: 'info' };
  const at = s.look.path[s.step - 1]!;
  const k = say(s.fam.members[at]!.cls, v.lang);
  const m = say(s.fam.calls[s.call]![0], v.lang);
  if (at === s.look.found) return { text: v.tr(at === s.who ? 'fOwn' : 'fFound', { k, m, x: resultText(v, s.fam, s.who, s.call), o: say(s.fam.members[s.who]!.cls, v.lang) }), tone: 'ok' };
  if (done(s)) return { text: v.tr('fMissing', { k, m, o: say(s.fam.members[s.who]!.cls, v.lang) }), tone: 'no' };
  return { text: v.tr('fUp', { k, m, p: say(s.fam.members[s.fam.members[at]!.parent]!.cls, v.lang) }), tone: 'info' };
}

/** Baum aus vier Klassen; die Familie hat immer dieselbe Form. */
export function treeRects(r: Rect, fam: Family, line: number): Rect[] {
  const h = fam.members.map((m) => classH(m.attrs.length, m.methods.length, line));
  const w = (r.w - 16) / 2;
  const gap = Math.max(20, Math.min(44, (r.h - h[0]! - Math.max(h[1]!, h[2]!) - h[3]!) / 2));
  const y1 = r.y + h[0]! + gap;
  return [
    { x: r.x + (r.w - w) / 2, y: r.y, w, h: h[0]! },
    { x: r.x, y: y1, w, h: h[1]! },
    { x: r.x + r.w - w, y: y1, w, h: h[2]! },
    { x: r.x, y: y1 + h[1]! + gap, w, h: h[3]! },
  ];
}
export function drawTree(v: View, rects: readonly Rect[], fam: Family, o: { who: number; path: readonly number[]; found: number; method: string; tap: boolean; line: number }): void {
  const line = fam.members.map((m) => m.parent);
  const up = (i: number, hot: boolean) => {
    const [c, p] = [rects[i]!, rects[line[i]!]!];
    const [x, px] = [c.x + c.w / 2, p.x + p.w / 2];
    const py = p.y + p.h;
    const mid = Math.max(py + 14, (c.y + py) / 2 + 4);
    const end = i === 3 ? x : px;
    drawLine(
      v,
      i === 3
        ? [
            [x, c.y],
            [x, py],
          ]
        : [
            [x, c.y],
            [x, mid],
            [end, mid],
            [end, py],
          ],
      { end: 'triangle', color: hot ? mainColor(v) : undefined, width: hot ? 2.8 : 1.6 },
    );
  };
  const hot = (i: number) => o.path.includes(i) && o.path.includes(line[i]!);
  [1, 2, 3].filter((i) => !hot(i)).forEach((i) => up(i, false));
  [1, 2, 3].filter(hot).forEach((i) => up(i, true));
  fam.members.forEach((m, i) => {
    const seen = o.path.includes(i);
    drawClass(v, rects[i]!, {
      name: say(m.cls, v.lang),
      attrs: m.attrs.map(([a, t]) => say(`${a}: ${t}`, v.lang)),
      methods: m.methods.map((q) => say(`${q.name}(${q.params ?? ''})`, v.lang)),
      method: seen && i === o.found ? m.methods.findIndex((q) => q.name === o.method) : -1,
      active: seen || (o.tap && i === o.who),
      line: o.line,
    });
    if (seen) {
      const q = rects[i]!;
      const ok = i === o.found;
      text(v, ok ? '✓' : '✗', q.x + q.w - 13, q.y + 13, { size: 15, weight: 700, align: 'center', base: 'middle', color: ok ? okColor(v) : badColor(v) });
    }
    if (o.tap) v.hit(`c-${i}`, rects[i]!, say(m.cls, v.lang));
  });
}

export function drawFamily(v: View, r: Rect, s: FamilyView): void {
  const wide = !v.compact;
  const { fam } = s;
  titleRow(v, code(v, s), r.w, wide ? fam.name[v.lang] : '');
  const bottom = footer(v, r, familyMessage(v, s));
  const path = s.hidden ? [] : s.look.path.slice(0, s.step);
  const line = wide ? 19 : 16;
  const top = wide ? 38 : 32;
  const area: Rect = { x: 8, y: top, w: wide ? 448 : r.w - 16, h: wide ? bottom - top : 300 };
  const rects = treeRects(area, fam, line);
  const found = path.includes(s.look.found) ? s.look.found : -1;
  drawTree(v, rects, fam, { who: s.who, path, found, method: fam.calls[s.call]![0], tap: true, line });
  const x = wide ? 476 : 8;
  const w = wide ? r.w - x - 8 : r.w - 16;
  let y = wide ? top : Math.max(...rects.map((q) => q.y + q.h)) + 8;
  const chips = (py: number, h: number): number => {
    const cols = wide ? 1 : 3;
    const cw = (w - 6 * (cols - 1)) / cols;
    fam.calls.forEach((_, i) => {
      const q: Rect = { x: x + (i % cols) * (cw + 6), y: py + Math.floor(i / cols) * (h + 6), w: cw, h };
      const label = say(callText(fam, i), v.lang);
      const size = fit(v, label, cw - 6, 13, 600, false);
      const long = measure(v, label, size, 600) > cw - 4;
      chip(v, q, long ? '' : label, { size, active: i === s.call });
      if (long) {
        const cut = label.indexOf(label.includes('_') ? '_' : '(') + (label.includes('_') ? 1 : 0);
        [label.slice(0, cut), label.slice(cut)].forEach((part, k) => text(v, part, q.x + cw / 2, q.y + h / 2 - 8 + 16 * k, { size: fit(v, part, cw - 4, 12, 600, false), weight: 600, align: 'center', base: 'middle' }));
      }
      v.hit(`v-${i}`, q, label);
    });
    return Math.ceil(fam.calls.length / cols) * (h + 6);
  };
  const rows = attrsWithOrigin(fam, s.who);
  const values = fam.members[s.who]!.sample;
  const result = !s.hidden && done(s) && s.step > 0 ? answer(fam, s.who, s.call) : null;
  const card = (py: number): number => {
    const h = objectH(rows.length, line);
    drawObject(
      v,
      { x, y: py, w, h },
      {
        title: say(`${objectName(fam, s.who)}: ${fam.members[s.who]!.cls}`, v.lang),
        rows: rows.map(({ name, from }) => {
          const now = result ? result.after[name]! : values[name]!;
          const fresh = now !== values[name];
          return {
            name: say(name, v.lang),
            value: say(literal(now), v.lang),
            fresh,
            old: fresh ? say(literal(values[name]!), v.lang) : undefined,
            note: from === s.who || fresh ? undefined : v.tr('fFrom', { k: say(fam.members[from]!.cls, v.lang) }),
          };
        }),
        line,
      },
    );
    return h;
  };
  /** Derselbe Aufruf bei allen vier Klassen. */
  const table = (py: number): number => {
    heading(v, v.tr('fAll'), x, py + 11);
    fam.members.forEach((_, i) => {
      const yy = py + 28 + i * 18;
      const label = say(`${objectName(fam, i)}.${fam.calls[s.call]![0]}()`, v.lang);
      const value = s.hidden || !done(s) || !s.step ? '?' : resultText(v, fam, i, s.call);
      const size = fit(v, label + value, w - 16, 12.5, i === s.who ? 700 : 400);
      text(v, label.replace('()', fam.calls[s.call]![1] ? '(…)' : '()'), x, yy, { size, mono: true, weight: i === s.who ? 700 : 400, base: 'middle' });
      text(v, value, x + w, yy, { size, mono: true, weight: 700, align: 'right', base: 'middle', color: value === '?' ? v.th.muted : answer(fam, i, s.call) ? warmColor(v) : badColor(v) });
    });
    return 28 + fam.members.length * 18;
  };
  if (wide) {
    y += card(y) + 10;
    heading(v, v.tr('fCalls'), x, y + 11);
    y += 18;
    y += chips(y, 44) + 4;
    y += table(y) + 4;
    const right = rects[2]!;
    const free = bottom - right.y - right.h - 16;
    if (free > 80) drawTile(v, { x: right.x, y: right.y + right.h + 16, w: right.w, h: free }, FAMILY_TILE[fam.key]![s.who]!);
    return;
  }
  y += chips(y, 48) + 4;
  if (done(s) && s.step && !s.hidden) table(y);
  else card(y);
}
/** Alle Klassen, bei denen der Aufruf in derselben Klasse endet (für das Ergebnisfeld). */
export const sharedBy = (fam: Family, call: number, owner: number): number[] => fam.members.map((_, i) => i).filter((i) => lookup(fam, i, fam.calls[call]![0]).found === owner && lineage(fam, i).includes(owner));
export const overrides = (fam: Family, method: string): number => fam.members.filter((_, i) => owns(fam, i, method)).length;
export { FAMILIES };
