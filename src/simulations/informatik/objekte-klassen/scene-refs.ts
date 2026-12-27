/** Ansicht „Referenzen“: Programm, Variablen und Objekte mit Pfeilen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawCodePanel } from '../../../sim-core/info';
import { heading, measure, paragraph, text, type View } from './common';
import { badColor, footer, mainColor, panel, titleRow, warmColor, type Message, type Tv } from './parts';
import { namesOf, reachable, runScript, scriptOf, show, type Cell, type Script, type Snapshot } from './refs';
import { drawTile, type ImageKey } from './tiles';
import { drawLine, drawObject, objectH } from './uml';
import { say } from './words';

export interface RefsView {
  script: Script;
  steps: Snapshot[];
  step: number;
  hidden: boolean;
  /** Verdeckt weiterzugehen versucht. */
  blocked?: boolean;
}
export function refsView(key: string, step: number): Omit<RefsView, 'hidden'> {
  const script = scriptOf(key);
  const steps = runScript(script.lines);
  return { script, steps, step: Math.max(0, Math.min(step, steps.length)) };
}
export const REF_TILE: Record<string, ImageKey> = {
  kopie: 'vorhaengeschloss',
  wert: 'notizblock',
  zwei: 'ausstechform',
  verloren: 'vorhaengeschloss',
  tausch: 'vorhaengeschloss',
  freund: 'karteikarten',
  none: 'karteikarten',
  kette: 'karteikarten',
};
const join = (names: readonly string[], v: Pick<Tv, 'tr'>): string => (names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} ${v.tr('and')} ${names[names.length - 1]}`);

export function refsMessage(v: Tv, s: RefsView): Message {
  if (s.hidden && s.blocked) return { text: v.tr('locked'), tone: 'info' };
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const t = s.steps[s.step - 1];
  if (!t) return { text: v.tr('rStart'), tone: 'info' };
  const code = say(s.script.lines[t.line - 1]!, v.lang);
  const target = say(t.target, v.lang);
  const o = t.obj >= 0 ? t.objs[t.obj]! : null;
  switch (t.kind) {
    case 'new':
      return { text: v.tr('rNew', { k: say(o!.cls, v.lang), v: target }), tone: 'info' };
    case 'copy': {
      const lost = lostNow(s);
      if (lost.length) return { text: v.tr('rLost', { c: code }), tone: 'no' };
      return { text: v.tr('rCopy', { c: code, n: join(namesOf(t, t.obj), v), k: namesOf(t, t.obj).length }), tone: 'info' };
    }
    case 'num':
      return { text: v.tr('rNum', { v: target, x: show(t.vars[t.target]!) }), tone: 'info' };
    case 'none':
      return { text: v.tr('rNone', { v: target }), tone: 'info' };
    case 'attr':
      return { text: v.tr('rAttr', { v: target, k: say(o!.cls, v.lang) }), tone: 'info' };
    case 'call': {
      const names = namesOf(t, t.obj);
      return { text: v.tr(names.length > 1 ? 'rCallBoth' : 'rCall', { c: code, n: join(names, v) }), tone: 'info' };
    }
    case 'print':
      return { text: v.tr('rPrint', { x: say(t.output[t.output.length - 1]!, v.lang) }), tone: 'ok' };
    default:
      return { text: v.tr('rFault', { c: say(t.target || s.script.lines[t.line - 1]!, v.lang) }), tone: 'no' };
  }
}
/** Objekte, zu denen gerade eben der letzte Weg verschwunden ist. */
export function lostNow(s: Pick<RefsView, 'steps' | 'step'>): number[] {
  const t = s.steps[s.step - 1];
  if (!t) return [];
  const before = s.step > 1 ? reachable(s.steps[s.step - 2]!) : new Set<number>();
  const now = reachable(t);
  return [...before].filter((i) => !now.has(i));
}
const isRef = (c: Cell): c is { ref: number } => typeof c === 'object' && c !== null;

/** Gibt die Unterkante des höchstens gebrauchten Platzes zurück (über alle Schritte gleich, damit nichts springt). */
function drawMemory(v: View, r: Rect, s: RefsView): number {
  const wide = !v.compact;
  const t = s.hidden ? undefined : s.steps[s.step - 1];
  const top = r.y + 20;
  const line = wide ? 20 : 18;
  const final = s.steps[s.steps.length - 1]!;
  const bound =
    top +
    Math.max(
      Object.keys(final.vars).length * 44,
      final.objs.reduce((h, o) => h + objectH(Object.keys(o.attrs).length, line) + (wide ? 16 : 12), 0),
    );
  const vw = wide ? 92 : 78;
  const ox = r.x + vw + (wide ? 74 : 56);
  const ow = r.x + r.w - 26 - ox;
  heading(v, v.tr('rVars'), r.x, r.y + 11);
  heading(v, v.tr('rObjs'), ox, r.y + 11);
  if (!t) {
    // Vor dem ersten Schritt: je ein leerer Platz zeigt, wo Variable und Objekt gleich stehen
    const ghost = (q: Rect) => {
      v.g.save();
      v.g.strokeStyle = withAlpha(v.th.text, 0.35);
      v.g.lineWidth = 1.4;
      v.g.setLineDash([5, 4]);
      v.g.strokeRect(q.x, q.y, q.w, q.h);
      v.g.restore();
      text(v, '?', q.x + q.w / 2, q.y + q.h / 2, { size: 16, weight: 700, align: 'center', base: 'middle', color: v.th.muted });
    };
    const oh = objectH(1, line);
    ghost({ x: r.x, y: top + oh / 2 - 17, w: vw, h: 34 });
    ghost({ x: ox, y: top, w: ow, h: oh });
    return bound;
  }
  const alive = reachable(t);
  const prev = s.steps[s.step - 2];
  let y = top;
  const cards = t.objs.map((o) => {
    const h = objectH(Object.keys(o.attrs).length, line);
    const q: Rect = { x: ox, y, w: ow, h };
    y += h + (wide ? 16 : 12);
    return q;
  });
  t.objs.forEach((o, i) => {
    const old = prev?.objs[i];
    const dead = !alive.has(i);
    drawObject(v, cards[i]!, {
      title: `: ${say(o.cls, v.lang)}`,
      rows: Object.entries(o.attrs).map(([a, c]) => {
        const was = old?.attrs[a];
        const fresh = old !== undefined && (isRef(c) ? !was || !isRef(was) || was.ref !== c.ref : was !== c);
        return { name: say(a, v.lang), value: isRef(c) ? v.tr('rRef') : say(show(c), v.lang), fresh, old: fresh && was !== undefined && !isRef(was) && !isRef(c) ? say(show(was), v.lang) : undefined };
      }),
      active: i === t.obj && !dead,
      dim: dead,
      dashed: dead,
      line,
    });
    if (dead) text(v, v.tr('rDead'), ox + ow - 8, cards[i]!.y + cards[i]!.h + (wide ? 12 : 10), { size: 11.5, weight: 600, align: 'right', color: badColor(v) });
  });
  // Verweise zwischen Objekten laufen rechts außen
  let lane = 0;
  t.objs.forEach((o, i) =>
    Object.values(o.attrs).forEach((c, k) => {
      if (!isRef(c)) return;
      const x = ox + ow;
      const y1 = cards[i]!.y + 27 + (k + 0.5) * line;
      const y2 = cards[c.ref]!.y + 13;
      const out = x + 12 + 8 * (lane++ % 2);
      drawLine(
        v,
        [
          [x, y1],
          [out, y1],
          [out, y2],
          [x + 1, y2],
        ],
        { end: 'arrow', color: mainColor(v), width: 2, dashed: !alive.has(i) },
      );
    }),
  );
  // Variablen als Kästen; Verweise als Pfeil nach rechts
  const names = Object.keys(t.vars);
  const vh = 34;
  const span = Math.max(names.length * (vh + 10), Math.min(y - top, names.length * 78));
  names.forEach((n, i) => {
    const c = t.vars[n]!;
    const q: Rect = { x: r.x, y: top + (span / names.length) * (i + 0.5) - vh / 2, w: vw, h: vh };
    const g = v.g;
    const now = n === t.target.split('.')[0] && t.kind !== 'print' && t.kind !== 'fault';
    g.save();
    g.fillStyle = withAlpha(warmColor(v), v.th.dark ? 0.2 : 0.1);
    g.fillRect(q.x, q.y, q.w, q.h);
    g.strokeStyle = now ? warmColor(v) : withAlpha(v.th.text, 0.5);
    g.lineWidth = now ? 2.4 : 1.2;
    g.strokeRect(q.x, q.y, q.w, q.h);
    g.restore();
    text(v, n, q.x + 14, q.y + vh / 2, { size: 15, weight: 700, mono: true, align: 'center', base: 'middle' });
    const mid = q.y + vh / 2;
    if (isRef(c)) {
      const g2 = v.g;
      g2.save();
      g2.fillStyle = mainColor(v);
      g2.beginPath();
      g2.arc(q.x + vw - 14, mid, 4.5, 0, Math.PI * 2);
      g2.fill();
      g2.restore();
      const target = cards[c.ref]!;
      // Mehrere Pfeile auf dasselbe Objekt enden untereinander
      const group = names.filter((m) => isRef(t.vars[m]!) && (t.vars[m] as { ref: number }).ref === c.ref);
      const ty = target.y + (target.h * (group.indexOf(n) + 1)) / (group.length + 1);
      drawLine(
        v,
        [
          [q.x + vw - 14, mid],
          [ox - 1, ty],
        ],
        { end: 'arrow', color: mainColor(v), width: 2.2 },
      );
    } else text(v, show(c), q.x + vw - 8, mid, { size: 14, mono: true, align: 'right', base: 'middle', weight: now ? 700 : 400 });
  });
  return bound;
}

export function drawRefs(v: View, r: Rect, s: RefsView): void {
  const wide = !v.compact;
  titleRow(v, s.script.name[v.lang], r.w);
  const bottom = footer(v, r, refsMessage(v, s));
  const t = s.steps[s.step - 1];
  const lines = s.script.lines.map((l) => say(l, v.lang));
  const active = s.hidden ? 0 : (t?.line ?? 0);
  const size = wide ? 15 : 13.5;
  const codeH = lines.length * size * 1.45 + 20;
  const cw = wide ? 304 : r.w - 16;
  const top = wide ? 38 : 30;
  drawCodePanel(v.g, v.th, { x: 8, y: top, w: cw, h: codeH, lines, active, size });
  const out = s.hidden ? '?' : (t?.output.map((o) => say(o, v.lang)).join(', ') ?? '') || '–';
  const output = (q: Rect) => {
    panel(v, q);
    text(v, v.tr('rOut'), q.x + 10, q.y + q.h / 2, { size: 12.5, weight: 700, base: 'middle', color: v.th.muted });
    let z = 16;
    while (z > 11 && measure(v, out, z, 700, true) > q.w - 90) z--;
    text(v, out, q.x + q.w - 10, q.y + q.h / 2, { size: z, weight: 700, mono: true, base: 'middle', align: 'right' });
  };
  if (wide) {
    let y = top + codeH + 10;
    output({ x: 8, y, w: cw, h: 34 });
    y += 46;
    if (s.step === s.steps.length && !s.hidden) y += paragraph(v, s.script.idea[v.lang], 8, y, cw, { size: 13.5, weight: 600, maxLines: 4 }) + 10;
    if (bottom - y > 80) drawTile(v, { x: 8, y, w: cw, h: bottom - y }, REF_TILE[s.script.key]!);
    drawMemory(v, { x: 340, y: top, w: r.w - 348, h: bottom - top }, s);
    return;
  }
  const oy = top + codeH + 8;
  output({ x: 8, y: oy, w: cw, h: 32 });
  const end = drawMemory(v, { x: 8, y: oy + 42, w: cw, h: bottom - oy - 42 }, s) + 12;
  if (bottom - end > 110) drawTile(v, { x: 8, y: bottom - Math.min(180, bottom - end), w: cw, h: Math.min(180, bottom - end) }, REF_TILE[s.script.key]!);
}
