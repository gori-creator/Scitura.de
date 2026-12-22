/** Ansicht „Klassen“: Bauplan links, daraus erzeugte Objekte rechts. */
import type { Rect } from '../../../sim-core';
import { argText, blueprintOf, callOf, classCode, construct, constructText, literal, MAX_OBJECTS, methodLine, readOps, runOps, signature, type Blueprint, type FactoryOp, type FactoryState } from './classes';
import { chip, heading, measure, paragraph, text, type View } from './common';
import { codeBox, footer, mainColor, titleRow, type Message, type Tv } from './parts';
import { drawTile, type ImageKey } from './tiles';
import { classH, drawClass, drawLine, drawObject, objectH } from './uml';
import { say } from './words';

export type Look = 'diagramm' | 'code';
export interface FactoryView {
  plan: Blueprint;
  ops: FactoryOp[];
  state: FactoryState;
  chosen: number;
  look: Look;
  hidden: boolean;
}
export function factoryView(key: string, raw: string, chosen: number, look: Look): Omit<FactoryView, 'hidden'> {
  const plan = blueprintOf(key);
  const ops = readOps(raw);
  const state = runOps(plan, ops);
  return { plan, ops, state, chosen: Math.max(0, Math.min(chosen, state.objects.length - 1)), look };
}
export const CLASS_TILE: Record<string, ImageKey> = { konto: 'sparschwein', lampe: 'lampe', hund: 'hund', fahrrad: 'fahrrad' };
export const nameOf = (b: Blueprint, i: number): string => `${b.cls.toLowerCase()}${i + 1}`;
/** Letzter Schritt als Programmzeile. */
export function lastCode(s: Pick<FactoryView, 'plan' | 'state'>, v: Pick<Tv, 'lang'>): string {
  const l = s.state.last;
  if (!l) return '';
  const name = nameOf(s.plan, l.who);
  return say(l.op.k === 'new' ? `${name} = ${constructText(s.plan, l.who)}` : `${name}.${callOf(s.plan.methods[l.op.m]!)}`, v.lang);
}
export function factoryMessage(v: Tv, s: FactoryView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const l = s.state.last;
  if (!l) return { text: v.tr('kStart', { k: say(s.plan.cls, v.lang) }), tone: 'info' };
  const c = lastCode(s, v);
  if (l.op.k === 'new') return { text: v.tr('kNew', { c, k: say(s.plan.cls, v.lang), n: s.state.objects.length }), tone: 'info' };
  if (l.back !== undefined) return { text: v.tr('kAsk', { c, x: literal(l.back) }), tone: 'info' };
  const before = l.before!;
  const [attr] = s.plan.attrs.map(([a]) => a).filter((a) => before[a] !== l.after[a]);
  if (!attr) return { text: v.tr('kNone', { c }), tone: 'info' };
  return { text: v.tr('kDone', { c, a: say(attr, v.lang), o: say(literal(before[attr]!), v.lang), x: say(literal(l.after[attr]!), v.lang) }), tone: 'info' };
}

function objectCard(v: View, r: Rect, s: FactoryView, i: number, line: number): void {
  const obj = s.state.objects[i];
  const { plan } = s;
  if (!obj) {
    // Freier Platz: Antippen erzeugt das nächste Objekt
    const next = i === s.state.objects.length;
    drawObject(v, r, { title: next ? v.tr('kAdd') : '', rows: [], dashed: true, dim: !next, plain: true });
    if (next) v.hit('new', r, say(`${nameOf(plan, i)} = ${constructText(plan, i)}`, v.lang));
    return;
  }
  const l = s.state.last;
  const mine = l && l.who === i && l.op.k === 'call' && !s.hidden;
  drawObject(v, r, {
    title: say(`${nameOf(plan, i)}: ${plan.cls}`, v.lang),
    rows: plan.attrs.map(([a]) => {
      const was = mine ? l.before![a] : undefined;
      const fresh = !!mine && was !== obj[a];
      return { name: say(a, v.lang), value: s.hidden ? '?' : say(literal(obj[a]!), v.lang), fresh, old: fresh ? say(literal(was!), v.lang) : undefined };
    }),
    active: i === s.chosen,
    line,
  });
  v.hit(`k-${i}`, r, say(`${nameOf(plan, i)}: ${plan.cls}`, v.lang));
}
function methodChips(v: View, r: Rect, s: FactoryView): void {
  const w = (r.w - 12) / 3;
  const l = s.state.last;
  s.plan.methods.forEach((m, i) => {
    const q: Rect = { x: r.x + i * (w + 6), y: r.y, w, h: r.h };
    const label = say(callOf(m), v.lang);
    let size = 13;
    while (size > 11 && measure(v, label, size, 600) > w - 6) size -= 0.5;
    const long = measure(v, label, size, 600) > w - 6;
    const [head, tail] = [say(m.name, v.lang), `(${say(argText(m), v.lang)})`];
    chip(v, q, long ? '' : label, { size, active: l?.op.k === 'call' && l.op.m === i, disabled: !s.state.objects.length });
    if (long) {
      text(v, head, q.x + w / 2, q.y + r.h / 2 - 8, { size: 12, weight: 600, align: 'center', base: 'middle' });
      text(v, tail, q.x + w / 2, q.y + r.h / 2 + 8, { size: 12, weight: 600, align: 'center', base: 'middle' });
    }
    if (s.state.objects.length) v.hit(`m-${i}`, q, `${say(nameOf(s.plan, s.chosen), v.lang)}.${label}`);
  });
}

export function drawFactory(v: View, r: Rect, s: FactoryView): void {
  const wide = !v.compact;
  const { plan } = s;
  titleRow(v, v.tr('kTitle', { k: say(plan.cls, v.lang) }), r.w, wide ? plan.about[v.lang] : '');
  const bottom = footer(v, r, factoryMessage(v, s));
  const l = s.state.last;
  const active = l ? (l.op.k === 'new' ? -1 : l.op.m) : -2;
  const attrs = plan.attrs.map(([a, t]) => say(`${a}: ${t}`, v.lang));
  const methods = plan.methods.map((m) => say(signature(m), v.lang));
  const code = () => say(classCode(plan).join('\n'), v.lang);
  const n = s.state.objects.length;
  const target = n ? v.tr('kCall', { o: say(nameOf(plan, s.chosen), v.lang) }) : v.tr('kCallNone');
  if (wide) {
    const lw = s.look === 'code' ? 366 : 318;
    let y = 36;
    heading(v, v.tr('kPlan'), 8, y + 10);
    y += 18;
    if (s.look === 'code') y += codeBox(v, { x: 8, y, w: lw, maxH: bottom - y }, code(), active === -2 ? 0 : methodLine(plan, active));
    else {
      const h = classH(attrs.length, methods.length, 22);
      drawClass(v, { x: 8, y, w: lw, h }, { name: say(plan.cls, v.lang), attrs, methods, method: active, line: 22 });
      y += h;
    }
    const free = bottom - y - 14;
    if (free > 90) drawTile(v, { x: 8, y: y + 14, w: lw, h: free }, CLASS_TILE[plan.key]!);
    const x = lw + (s.look === 'code' ? 36 : 50);
    const w = r.w - x - 8;
    heading(v, v.tr('kObjects', { n }), x, 46);
    const cw = (w - 10) / 2;
    const ch = objectH(plan.attrs.length, 21);
    for (let i = 0; i < MAX_OBJECTS; i++) {
      const q: Rect = { x: x + (i % 2) * (cw + 10), y: 54 + Math.floor(i / 2) * (ch + 12), w: cw, h: ch };
      objectCard(v, q, s, i, 21);
    }
    // Gestrichelter Pfeil: Das Objekt ist nach dem Bauplan entstanden
    if (n)
      drawLine(
        v,
        [
          [x - 2, 54 + ch / 2],
          [lw + 12, 54 + ch / 2],
        ],
        { dashed: true, end: 'arrow', color: mainColor(v) },
      );
    let by = 54 + 2 * (ch + 12) + 8;
    heading(v, target, x, by + 6);
    by += 14;
    methodChips(v, { x, y: by, w, h: 46 }, s);
    paragraph(v, v.tr('kHint'), x, by + 58, w, { size: 13, color: v.th.muted, maxLines: Math.max(1, Math.floor((bottom - by - 60) / 18)) });
    return;
  }
  const w = r.w - 16;
  const line = 17;
  let y = 30;
  if (s.look === 'code') y += codeBox(v, { x: 8, y, w, maxH: 206 }, code(), active === -2 ? 0 : methodLine(plan, active));
  else {
    const h = classH(attrs.length, methods.length, line);
    drawClass(v, { x: 8, y, w, h }, { name: say(plan.cls, v.lang), attrs, methods, method: active, line });
    y += h;
  }
  y += 10;
  const ch = Math.max(48, objectH(plan.attrs.length, line));
  const cw = (w - 8) / 2;
  for (let i = 0; i < MAX_OBJECTS; i++) objectCard(v, { x: 8 + (i % 2) * (cw + 8), y: y + Math.floor(i / 2) * (ch + 8), w: cw, h: ch }, s, i, line);
  y += 2 * (ch + 8);
  text(v, target, 8, y + 12, { size: 12, weight: 700, color: v.th.muted });
  y += 18;
  methodChips(v, { x: 8, y, w, h: 48 }, s);
  y += 58;
  if (bottom - y > 90) drawTile(v, { x: 8, y, w, h: Math.min(180, bottom - y) }, CLASS_TILE[plan.key]!);
}
/** Startwerte eines neuen Objekts (für die Ausgabe im Ergebnisfeld). */
export const valuesText = (b: Blueprint, i: number, lang: Tv['lang']): string => b.attrs.map(([a]) => say(`${a} = ${literal(construct(b, i)[a]!)}`, lang)).join(', ');
