/** Ansicht „Objekte“: Bild, Objektkarte und Methoden zum Antippen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, measure, paragraph, text, type View } from './common';
import { footer, okColor, titleRow, type Message, type Tv } from './parts';
import { drawObject, objectH } from './uml';
import { say } from './words';
import { areaOf, attrsOf, callText, COLORS, GOALS, met, readCalls, runCalls, WORLD, type Call, type Figure, type Goal, type Op, type WorldState } from './world';

export interface ObjectsView {
  calls: Call[];
  state: WorldState;
  chosen: number;
  goal: Goal;
  goalNo: number;
  hidden: boolean;
}
export function objectsView(raw: string, chosen: number, goalNo: number): Omit<ObjectsView, 'hidden'> {
  const calls = readCalls(raw);
  const n = Math.min(Math.max(0, goalNo), GOALS.length - 1);
  return { calls, state: runCalls(calls), chosen: Math.min(Math.max(0, chosen), 4), goal: GOALS[n]!, goalNo: n };
}
export const solved = (s: ObjectsView): boolean => s.goal.want.length > 0 && s.goal.want.every((w) => met(s.state, w));
/** Die acht Knöpfe; die Farbe wechselt zur nächsten nach der aktuellen. */
export const opsFor = (f: Figure): Op[] => ['l', 'r', 'u', 'd', String((f.color + 1) % COLORS.length) as Op, 'i', 'p', 'm'];
const changedAttrs = (a: Figure, b: Figure): string[] => {
  const before = Object.fromEntries(attrsOf(a));
  return attrsOf(b)
    .filter(([k, x]) => before[k] !== x)
    .map(([k]) => k);
};
/** Zeile wie im Programm: `sonne.verschiebe(10, 0)`. */
export const lastLine = (s: Pick<ObjectsView, 'state'>, v: Pick<Tv, 'lang'>): string => (s.state.last ? say(`${s.state.last.after.key}.${callText(s.state.last.call.op)}`, v.lang) : '');

export function objectsMessage(v: Tv, s: ObjectsView): Message {
  if (s.hidden) return { text: v.tr('hiddenMsg'), tone: 'info' };
  const { last } = s.state;
  const code = lastLine(s, v);
  if (solved(s)) return { text: v.tr('oSolved', { n: s.calls.length }), tone: 'ok' };
  if (!last) return { text: v.tr(s.goal.want.length ? 'oGoal' : 'oStart'), tone: 'info' };
  if (last.call.op === 'i') return { text: v.tr('oAsk', { c: code, x: v.fmt.num(areaOf(last.after), 1) }), tone: 'info' };
  const names = changedAttrs(last.before, last.after);
  if (!names.length) return { text: v.tr(last.call.op >= '0' && last.call.op <= '4' ? 'oSame' : 'oEdge', { c: code }), tone: 'no' };
  return { text: v.tr('oDone', { c: code, a: names.map((a) => say(a, v.lang)).join(v.lang === 'de' ? ' und ' : ' and ') }), tone: 'info' };
}

/* ---------------- Bild ---------------- */
function drawWorld(v: View, r: Rect, s: ObjectsView): void {
  const g = v.g;
  // Beim Laden kann die Zeichenfläche kurz winzig sein: nie negativ skalieren
  const k = Math.max(0.05, Math.min(r.w / WORLD.w, r.h / WORLD.h));
  const [ox, oy] = [r.x + (r.w - WORLD.w * k) / 2, r.y + (r.h - WORLD.h * k) / 2];
  const X = (x: number) => ox + x * k;
  const Y = (y: number) => oy + (WORLD.h - y) * k;
  g.save();
  roundRect(g, ox, oy, WORLD.w * k, WORLD.h * k, 8);
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.08 : 0.05);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.stroke();
  g.clip();
  g.fillStyle = withAlpha(v.th.series[2]!, 0.18);
  g.fillRect(ox, Y(10), WORLD.w * k, 10 * k);
  g.strokeStyle = withAlpha(v.th.text, 0.1);
  g.lineWidth = 1;
  for (let x = 20; x < WORLD.w; x += 20) {
    g.beginPath();
    g.moveTo(X(x), oy);
    g.lineTo(X(x), Y(0));
    g.stroke();
  }
  for (let y = 20; y < WORLD.h; y += 20) {
    g.beginPath();
    g.moveTo(ox, Y(y));
    g.lineTo(ox + WORLD.w * k, Y(y));
    g.stroke();
  }
  const outline = (f: Figure) => {
    g.beginPath();
    if (f.cls === 'Kreis') g.arc(X(f.x), Y(f.y), f.size * k, 0, Math.PI * 2);
    else if (f.cls === 'Rechteck') g.rect(X(f.x - f.size / 2), Y(f.y + f.high / 2), f.size * k, f.high * k);
    else {
      g.moveTo(X(f.x - f.size / 2), Y(f.y - f.high / 2));
      g.lineTo(X(f.x + f.size / 2), Y(f.y - f.high / 2));
      g.lineTo(X(f.x), Y(f.y + f.high / 2));
      g.closePath();
    }
  };
  s.state.figures.forEach((f, i) => {
    outline(f);
    g.fillStyle = withAlpha(v.th.series[f.color]!, 0.75);
    g.fill();
    const on = i === s.chosen;
    g.strokeStyle = on ? v.th.text : withAlpha(v.th.text, 0.45);
    g.lineWidth = on ? 3 : 1.2;
    g.stroke();
  });
  // Achsenbeschriftung: x nach rechts, y nach oben
  for (const x of [40, 80, 120, 160]) text(v, String(x), X(x), Y(0) - 4, { size: 11, align: 'center', color: v.th.muted });
  for (const y of [40, 80]) text(v, String(y), ox + 4, Y(y) - 3, { size: 11, color: v.th.muted });
  g.restore();
  // Name neben der gewählten Figur
  const f = s.state.figures[s.chosen]!;
  const name = say(f.key, v.lang);
  const tw = measure(v, name, 12.5, 700, true) + 12;
  const half = ((f.cls === 'Kreis' ? f.size * 2 : f.high) / 2) * k;
  const tx = Math.min(Math.max(X(f.x) - tw / 2, ox + 2), ox + WORLD.w * k - tw - 2);
  let ty = Y(f.y) - half - 24;
  if (ty < oy + 2) ty = Math.min(Y(f.y) + half + 6, oy + WORLD.h * k - 22);
  g.save();
  roundRect(g, tx, ty, tw, 19, 6);
  g.fillStyle = v.th.bg;
  g.fill();
  g.strokeStyle = v.th.text;
  g.stroke();
  g.restore();
  text(v, name, tx + tw / 2, ty + 10, { size: 12.5, weight: 700, mono: true, align: 'center', base: 'middle' });
  // Tippflächen mindestens 48 groß
  s.state.figures.forEach((q, i) => {
    const w = Math.max(48, (q.cls === 'Kreis' ? 2 * q.size : q.size) * k);
    const h = Math.max(48, (q.cls === 'Kreis' ? 2 * q.size : q.high) * k);
    v.hit(`f-${i}`, { x: X(q.x) - w / 2, y: Y(q.y) - h / 2, w, h }, say(`${q.key}: ${q.cls}`, v.lang));
  });
}
function drawGoal(v: View, x: number, y: number, w: number, s: ObjectsView): number {
  heading(v, v.tr('oTarget'), x, y + 12);
  s.goal.want.forEach((q, i) => {
    const ok = met(s.state, q) && !s.hidden;
    const label = `${ok ? '✓' : '○'} ${say(`${q[0]}.${q[1]} = ${q[2]}`, v.lang)}`;
    text(v, label, x, y + 30 + i * 18, { size: 13, mono: true, weight: ok ? 700 : 400, color: ok ? okColor(v) : v.th.text });
  });
  return 22 + s.goal.want.length * 18;
}

export function drawObjects(v: View, r: Rect, given: ObjectsView): void {
  // Verdeckt: Bild und Karte zeigen den Anfang, die Aufrufe stehen daneben
  const s = given.hidden ? { ...given, state: runCalls([]) } : given;
  const wide = !v.compact;
  titleRow(v, s.goalNo ? v.tr('oTask', { n: s.goalNo, t: s.goal.name[v.lang] }) : v.tr('oTitle'), r.w, wide ? v.tr('oAxes') : '');
  const bottom = footer(v, r, objectsMessage(v, s));
  const f = s.state.figures[s.chosen]!;
  const last = s.state.last;
  const fresh = last && last.call.who === s.chosen && !s.hidden ? changedAttrs(last.before, last.after) : [];
  const old = last ? Object.fromEntries(attrsOf(last.before)) : {};
  const rows = attrsOf(f).map(([a, x]) => ({ name: say(a, v.lang), value: say(x, v.lang), fresh: fresh.includes(a), old: old[a] === undefined ? undefined : say(old[a]!, v.lang) }));
  const title = say(`${f.key}: ${f.cls}`, v.lang);
  const ops = opsFor(f);
  const chips = (x: number, y: number, w: number, h: number) =>
    ops.forEach((op, i) => {
      const cw = (w - 6) / 2;
      const q: Rect = { x: x + (i % 2) * (cw + 6), y: y + Math.floor(i / 2) * (h + 6), w: cw, h };
      const label = say(callText(op), v.lang);
      let size = wide ? 13 : 12.5;
      while (size > 11 && measure(v, label, size, 600) > cw - 8) size -= 0.5;
      chip(v, q, label, { size, active: last?.call.op === op && last.call.who === s.chosen });
      v.hit(`o-${op}`, q, `${say(f.key, v.lang)}.${label}`);
    });
  if (wide) {
    const pw = 440;
    const ph = (pw * WORLD.h) / WORLD.w;
    drawWorld(v, { x: 8, y: 36, w: pw, h: ph }, s);
    const x = pw + 24;
    const w = r.w - x - 8;
    const h = objectH(rows.length);
    drawObject(v, { x, y: 36, w, h }, { title, rows, active: true });
    heading(v, v.tr(s.hidden ? 'oBefore' : 'oMethods'), x, 36 + h + 20);
    chips(x, 36 + h + 28, w, 46);
    let y = 36 + ph + 12;
    if (s.goal.want.length) {
      drawGoal(v, 8, y, 230, s);
      y += 4;
    } else y += paragraph(v, v.tr('oFree'), 8, y, 216, { size: 13, color: v.th.muted, maxLines: 6 });
    drawLog(v, { x: 240, y: 36 + ph + 12, w: 208, h: bottom - 36 - ph - 12 }, s);
    return;
  }
  const w = r.w - 16;
  const line = 17;
  const cardH = objectH(Math.ceil(rows.length / 2), line);
  const chipsH = 4 * 48 + 3 * 6;
  const top = 30;
  const goalH = s.goal.want.length ? 22 + Math.ceil(s.goal.want.length / 2) * 17 : 0;
  const free = bottom - top - cardH - chipsH - goalH - 16;
  const ph = Math.min(free, (w * WORLD.h) / WORLD.w);
  drawWorld(v, { x: 8, y: top, w, h: ph }, s);
  let y = top + ph + 6;
  if (goalH) {
    text(v, v.tr('oTarget'), 8, y + 11, { size: 12, weight: 700, color: v.th.muted });
    s.goal.want.forEach((q, i) => {
      const ok = met(s.state, q) && !s.hidden;
      const label = `${ok ? '✓' : '○'} ${say(`${q[0]}.${q[1]} = ${q[2]}`, v.lang)}`;
      text(v, label, 8 + (i % 2) * (w / 2), y + 28 + Math.floor(i / 2) * 17, { size: 11.5, mono: true, weight: ok ? 700 : 400, color: ok ? okColor(v) : v.th.text });
    });
    y += goalH;
  }
  drawObject(v, { x: 8, y, w, h: cardH }, { title, rows, active: true, line, cols: 2 });
  chips(8, y + cardH + 8, w, 48);
}
/** Die letzten Aufrufe als Programm. */
function drawLog(v: View, r: Rect, s: ObjectsView): void {
  heading(v, v.tr('oLog'), r.x, r.y + 12);
  const room = Math.floor((r.h - 20) / 17);
  const lines = s.calls.map((c, i) => `${i + 1}  ${say(`${s.state.figures[c.who]!.key}.${callText(c.op)}`, v.lang)}`);
  if (!lines.length) text(v, '–', r.x, r.y + 30, { size: 13, color: v.th.muted });
  lines.slice(-room).forEach((l, i, all) => {
    let size = 12.5;
    while (size > 11 && measure(v, l, size, 400, true) > r.w) size -= 0.5;
    text(v, l, r.x, r.y + 30 + i * 17, { size, mono: true, weight: i === all.length - 1 ? 700 : 400 });
  });
}
