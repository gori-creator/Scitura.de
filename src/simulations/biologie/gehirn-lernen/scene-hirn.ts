/** Ansichten: Bereiche des Gehirns, Reflex und bewusste Reaktion, Fall-Lineal. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chip, curve, fit, frame, handle, label, loc, measure, paragraph, photo, split, veil, type PanelView } from '../../../sim-core/bio';
import { areaRects, BRAIN_H, BRAIN_W, drawBrain, drawCord, drawLeg, smooth, SPOT } from './draw';
import { ACTS, AREA_OF, AREAS, at, reaction, RULER, STEPS, T_END, total, WAYS, type Act, type Area, type Way } from './model';
import { ACT, ACT_PIC, AREA, AREA_TEXT, STEP, WAY } from './names';

const TAU = Math.PI * 2;
type Pt = readonly [number, number];
export const clip = (v: PanelView, r: Rect, draw: () => void): void => {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 11);
  g.clip();
  draw();
  g.restore();
};
export const calm = (v: PanelView, r: Rect): void => {
  const c = v.g.createLinearGradient(0, r.y, 0, r.y + r.h);
  c.addColorStop(0, v.th.dark ? '#1d2836' : '#eef4fa');
  c.addColorStop(1, v.th.dark ? '#151d28' : '#dfe8f1');
  v.g.fillStyle = c;
  v.g.fillRect(r.x, r.y, r.w, r.h);
};
/** Name im Bild auf einer Fläche, damit er über der Zeichnung lesbar bleibt */
const tag = (v: PanelView, t: string, x: number, y: number): void => {
  const w = measure(v, t, 13, 600) + 12;
  roundRect(v.g, x - w / 2, y - 10, w, 20, 7);
  v.g.fillStyle = withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.84);
  v.g.fill();
  label(v, t, x, y + 0.5, { size: 13, weight: 600, align: 'center' });
};
const colors = (v: PanelView): Record<Area, string> => ({ stirn: v.th.series[0]!, scheitel: v.th.series[2]!, schlaefen: v.th.series[3]!, hinterhaupt: v.th.series[1]!, kleinhirn: v.th.series[4]!, stamm: v.th.series[5] ?? v.th.series[0]! });

/** wahl: angetippter Bereich (bei verdeckter Lösung die eigene Vermutung) */
export function drawAreas(v: PanelView, r: Rect, act: Act, guess: string): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.56, 0.54);
  const col = colors(v);
  const right = AREA_OF[act];
  const lit = v.hide ? (AREAS.find((a) => a === guess) ?? null) : right;
  const acc = lit ? col[lit] : v.th.series[0]!;
  card(v, p, acc);
  const y0 = cardTitle(v, p, v.hide ? T(v, 'Welcher Bereich ist besonders aktiv?', 'Which area is especially active?') : loc(v, AREA[right]), acc, v.hide ? T(v, 'Welcher Bereich?', 'Which area?') : undefined);
  const th = f.narrow ? 48 : 56;
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: p.y + p.h - th - y0 - 6 };
  clip(v, m, () => {
    calm(v, m);
    const k = Math.min((m.h - 20) / BRAIN_H, (m.w - 24) / BRAIN_W);
    const x = m.x + (m.w - k * BRAIN_W) / 2;
    const y = m.y + (m.h - k * BRAIN_H) / 2;
    drawBrain(v, x, y, k, col, lit, v.still ? 1 : 0.75 + 0.25 * Math.sin(v.time * 3));
    for (const { a, r: z } of areaRects(x, y, k)) v.hit(`bereich-${a}`, z, loc(v, AREA[a]));
    // Namen direkt am Bereich
    for (const a of AREAS) {
      if (k < 130) break;
      const t = a === 'hinterhaupt' ? T(v, 'Hinterhaupt', 'Occipital') : loc(v, AREA[a]).replace(' lobe', '').replace('lappen', '');
      const on = a === lit;
      const size = k > 230 ? 13.5 : 12;
      const [px, py] = [x + SPOT[a][0] * k, y + SPOT[a][1] * k];
      const w = t.length * size * 0.56 + 14;
      const bx = Math.min(m.x + m.w - w - 5, px - w / 2);
      roundRect(g, bx, py - 10, w, 20, 7);
      g.fillStyle = on ? col[a] : withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.8);
      g.fill();
      label(v, t, bx + w / 2, py + 0.5, { size, weight: 650, align: 'center', color: on ? (v.th.dark ? '#0c1118' : '#ffffff') : v.th.text });
    }
    label(v, T(v, 'vorn', 'front'), m.x + 10, m.y + m.h - 13, { size: 12, color: v.th.muted });
    label(v, T(v, 'hinten', 'back'), m.x + m.w - 10, m.y + m.h - 13, { size: 12, color: v.th.muted, align: 'right' });
  });
  const text = v.hide
    ? lit
      ? T(v, `Deine Vermutung: ${loc(v, AREA[lit])}. Begründe sie.`, `Your guess: ${loc(v, AREA[lit])}. Give reasons.`)
      : T(v, 'Tippe den Bereich an, den du vermutest.', 'Tap the area you suspect.')
    : `${loc(v, AREA_TEXT[right])[0]!.toUpperCase()}${loc(v, AREA_TEXT[right]).slice(1)}.`;
  paragraph(v, text, p.x + 14, m.y + m.h + 9, p.w - 28, { size: f.narrow ? 14 : 15, maxH: th - 6 });

  card(v, q);
  const y1 = cardTitle(v, q, T(v, 'Was tust du gerade?', 'What are you doing?'));
  const rows = f.narrow ? 4 : 7;
  const cols = f.narrow ? 2 : 1;
  const note = f.narrow ? 20 : 38;
  const gap = 6;
  const h = (q.y + q.h - 10 - note - y1 - gap * (rows - 1)) / rows;
  const w = (q.w - 24 - gap * (cols - 1)) / cols;
  ACTS.forEach((a, i) => {
    const last = f.narrow && i === 6;
    const z: Rect = { x: q.x + 12 + (i % cols) * (w + gap), y: y1 + Math.floor(i / cols) * (h + gap), w: last ? w * 2 + gap : w, h };
    const on = a === act;
    const c = v.hide ? v.th.series[0]! : col[AREA_OF[a]];
    roundRect(g, z.x, z.y, z.w, z.h, 9);
    g.fillStyle = on ? withAlpha(c, v.th.dark ? 0.3 : 0.15) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = on ? c : withAlpha(v.th.text, 0.16);
    g.lineWidth = on ? 2.2 : 1.1;
    g.stroke();
    const s = Math.min(h - 8, f.narrow ? 40 : 52);
    const im = v.image(ACT_PIC[a]);
    const ph = im ? Math.min(s * 0.8, (s * im.height) / im.width) : s * 0.8;
    const has = photo(v, ACT_PIC[a], { x: z.x + 7, y: z.y + (h - ph) / 2, w: s, h: ph });
    const tx = has ? z.x + s + 14 : z.x + 12;
    paragraph(v, loc(v, ACT[a]), tx, z.y + h / 2 - (f.narrow && !last ? 15 : 9), z.x + z.w - tx - 4, { size: f.narrow ? 13 : 14.5, weight: 600, maxH: 36 });
    v.hit(`akt-${a}`, z, loc(v, ACT[a]));
  });
  paragraph(v, f.narrow ? T(v, 'Immer arbeiten mehrere Bereiche zusammen.', 'Several areas always work together.') : T(v, 'Gezeigt ist der besonders beteiligte Bereich. Immer arbeiten mehrere zusammen.', 'The area especially involved is shown. Several always work together.'), q.x + 14, q.y + q.h - note - 2, q.w - 28, { size: 12.5, color: v.th.muted, maxH: note });
}

const STEP_COLOR = (v: PanelView, k: string): string => v.th.series[{ sinn: 3, hin: 0, mark: 4, hirn: 4, zurueck: 2, muskel: 1 }[k]!]!;
/** Punkt auf einer weichen Linie aus Stücken, u von 0 bis 1 */
function along(p: readonly Pt[], u: number): Pt {
  const len = p.slice(1).map((b, i) => Math.hypot(b[0] - p[i]![0], b[1] - p[i]![1]));
  let s = u * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length; i++) {
    if (s <= len[i]! || i === len.length - 1) {
      const t = Math.min(1, s / (len[i]! || 1));
      return [p[i]![0] + (p[i + 1]![0] - p[i]![0]) * t, p[i]![1] + (p[i + 1]![1] - p[i]![1]) * t];
    }
    s -= len[i]!;
  }
  return p[0]!;
}
export function drawReflex(v: PanelView, r: Rect, way: Way, ms: number, set: (ms: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.54, 0.56);
  const now = at(way, ms);
  const step = now ? STEPS[way][now.i]! : null;
  const acc = step ? STEP_COLOR(v, step.k) : v.th.series[1]!;
  const reflex = way === 'reflex';
  card(v, p, acc);
  const y0 = cardTitle(v, p, loc(v, WAY[way]), acc);
  const by = p.y + p.h - 46;
  const bw = (p.w - 24 - 8) / 2;
  WAYS.forEach((w, i) => {
    const z: Rect = { x: p.x + 12 + i * (bw + 8), y: by, w: bw, h: 34 };
    const t = w === 'reflex' ? 'Reflex' : T(v, 'bewusst', 'conscious');
    chip(v, z, t, w === way, v.th.series[w === 'reflex' ? 4 : 0]!, 14);
    v.hit(`weg-${w}`, z, t);
  });
  const th = f.narrow ? 26 : 32;
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: by - th - y0 - 8 };
  const done = !now ? 1 : 0;
  const mu = step?.k === 'muskel' ? now!.u : 0;
  const tense = done || mu;
  const kick = done ? Math.max(0, Math.min(1, (ms - total(way)) / 20 + 0.45)) : mu * 0.45;
  clip(v, m, () => {
    calm(v, m);
    const k = Math.min(m.h * 0.42, m.w * 0.3);
    const kx = m.x + m.w * 0.66;
    const ky = m.y + m.h * 0.56;
    const leg = drawLeg(v, kx, ky, k, kick, tense);
    const cx = m.x + m.w * 0.2;
    const cr = Math.min(m.h * 0.17, m.w * 0.125);
    const cy = m.y + Math.max(m.h * 0.26, cr + 27);
    let inn: Pt[];
    let out: Pt[];
    let centre: Pt;
    if (reflex) {
      const c = drawCord(v, cx, cy, cr);
      inn = [leg.muscle, [leg.muscle[0] + k * 0.15, leg.muscle[1] - k * 0.3], [cx + cr * 2.6, cy - cr * 0.75], c.in];
      out = [c.out, [cx + cr * 1.7, cy + cr * 0.75], [leg.muscle[0] - k * 0.22, leg.muscle[1] - k * 0.22], [leg.muscle[0] - k * 0.12, leg.muscle[1]]];
      centre = c.mid;
      g.fillStyle = withAlpha(v.th.series[4]!, 0.9);
      g.beginPath();
      g.arc(centre[0], centre[1], step?.k === 'mark' ? 8 : 4.5, 0, TAU);
      g.fill();
      g.strokeStyle = withAlpha(v.th.series[4]!, 0.9);
      g.lineWidth = 2;
      smooth(g, [c.in, centre, c.out]);
      g.stroke();
      tag(v, T(v, 'Rückenmark', 'spinal cord'), cx, cy - cr - 12);
      // Reflexhammer
      const u = Math.min(1, ms / 4);
      const hx = leg.tendon[0] + 10 + (1 - u) * 26;
      const hy = leg.tendon[1];
      g.save();
      g.translate(hx, hy);
      g.rotate(-0.1 - (1 - u) * 0.4);
      if (!photo(v, 'reflexhammer', { x: 0, y: -k * 0.17, w: k * 0.86, h: k * 0.344 })) {
        g.fillStyle = '#9aa5b1';
        g.fillRect(8, -2.5, k * 0.75, 5);
        g.fillStyle = '#d1493b';
        roundRect(g, 0, -k * 0.13, k * 0.11, k * 0.26, 4);
        g.fill();
      }
      g.restore();
    } else {
      const bk = Math.min(m.h * 0.4, m.w * 0.27);
      const bx = m.x + m.w * 0.05;
      const byy = m.y + m.h * 0.05;
      drawBrain(v, bx, byy, bk, colors(v), step?.k === 'hirn' ? (now!.u < 0.45 ? 'hinterhaupt' : 'stirn') : null);
      // Ball kommt von rechts auf den Fuß zu
      const s = Math.min(m.h * 0.13, 42);
      const ease = Math.min(1, ms / total(way));
      const ballX = m.x + m.w * 0.97 - ease * m.w * 0.07 - s / 2 + (done ? (ms - total(way)) * 1.5 : 0);
      photo(v, 'fussball', { x: ballX - s / 2, y: ky + k * 1.06 - s, w: s, h: s });
      const eye: Pt = [bx - 2 + bk * 0.02, byy + bk * 0.75];
      g.beginPath();
      g.arc(eye[0] + 4, eye[1], bk * 0.085, 0, TAU);
      g.fillStyle = '#ffffff';
      g.fill();
      g.strokeStyle = '#8796a5';
      g.lineWidth = 1.2;
      g.stroke();
      g.beginPath();
      g.arc(eye[0] - bk * 0.03 + 4, eye[1], bk * 0.04, 0, TAU);
      g.fillStyle = '#2b5f8a';
      g.fill();
      inn = [[eye[0] + bk * 0.09, eye[1]], [bx + bk * 0.55, byy + bk * 0.92], [bx + bk * 1.0, byy + bk * 0.66], [bx + bk * 1.14, byy + bk * 0.5]];
      out = [[bx + bk * 0.54, byy + bk * 0.16], [bx + bk * 0.78, byy + bk * 0.86], [bx + bk * 0.8, byy + bk * 1.2], [bx + bk * 0.86, byy + bk * 1.5], [leg.muscle[0] - k * 0.12, leg.muscle[1]]];
      centre = [bx + bk * 0.8, byy + bk * 0.3];
      tag(v, T(v, 'Gehirn', 'brain'), bx + bk * 1.42, byy + bk * 0.14);
      tag(v, T(v, 'Auge', 'eye'), eye[0] + 16, eye[1] + bk * 0.12 + 11);
      tag(v, T(v, 'Rückenmark', 'spinal cord'), bx + bk * 1.25 + 46, byy + bk * 0.84);
    }
    // Nerven mit wanderndem Signal
    const nerve = (pts: readonly Pt[], col: string, on: boolean): void => {
      for (const [c, w] of [[withAlpha(v.th.dark ? '#0c1118' : '#ffffff', 0.7), on ? 7 : 5.5], [withAlpha(col, on ? 1 : 0.55), on ? 4 : 2.6]] as const) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.lineCap = 'round';
        smooth(g, pts);
        g.stroke();
      }
    };
    nerve(inn, v.th.series[0]!, step?.k === 'hin');
    nerve(out, v.th.series[2]!, step?.k === 'zurueck');
    if (!reflex && step?.k === 'hirn') {
      g.strokeStyle = v.th.series[4]!;
      g.lineWidth = 3;
      g.setLineDash([6, 5]);
      smooth(g, [inn.at(-1)!, centre, out[0]!]);
      g.stroke();
      g.setLineDash([]);
    }
    const spark = step?.k === 'hin' ? along(inn, now!.u) : step?.k === 'zurueck' ? along(out, now!.u) : step?.k === 'hirn' ? along([inn.at(-1)!, centre, out[0]!], now!.u) : step?.k === 'mark' ? centre : null;
    if (spark) {
      g.save();
      g.shadowColor = '#ffd34d';
      g.shadowBlur = 14;
      g.fillStyle = '#ffd34d';
      g.beginPath();
      g.arc(spark[0], spark[1], 7, 0, TAU);
      g.fill();
      g.restore();
    }
    tag(v, T(v, 'Streckmuskel', 'extensor muscle'), leg.muscle[0] + k * 0.05, leg.muscle[1] + k * 0.2 + 2);
  });
  const text = v.hide ? T(v, 'Beschreibe den Weg des Signals.', 'Describe the path of the signal.') : step ? `${now!.i + 1}. ${loc(v, STEP[way][step.k]!)}` : T(v, 'Das Bein schnellt vor.', 'The leg kicks out.');
  label(v, text, p.x + 14, m.y + m.h + th / 2 + 5, { size: fit(v, text, 15, p.w - 28, 650), weight: 650, color: v.hide ? v.th.text : acc });

  card(v, q);
  const y1 = cardTitle(v, q, v.hide ? T(v, 'Wie lange dauert es?', 'How long does it take?') : T(v, `Nach ${v.fmt.num(ms, 0)} ms`, `After ${v.fmt.num(ms, 0)} ms`));
  const X0 = q.x + 16;
  const X1 = q.x + q.w - 16;
  const X = (t: number) => X0 + (t / T_END) * (X1 - X0);
  const axis = q.y + q.h - 44;
  const rowH = Math.min(f.narrow ? 46 : 74, (axis - y1 - 40) / 2 - 24);
  const list = f.narrow ? [] : STEPS[way];
  const top = y1 + 4;
  WAYS.forEach((w, i) => {
    const y = top + i * (rowH + 30) + 20;
    label(v, `${loc(v, WAY[w])}${v.hide ? '' : `: ${total(w)} ms`}`, X0, y - 11, { size: 14, weight: w === way ? 700 : 550, color: w === way ? v.th.text : v.th.muted });
    if (v.hide) {
      roundRect(g, X0, y, X1 - X0, rowH * 0.6, 7);
      g.strokeStyle = withAlpha(v.th.text, 0.3);
      g.setLineDash([5, 4]);
      g.stroke();
      g.setLineDash([]);
      label(v, '?', (X0 + X1) / 2, y + rowH * 0.3, { size: 20, weight: 700, align: 'center', color: v.th.series[4]! });
      return;
    }
    let s = 0;
    for (const x of STEPS[w]) {
      const a = X(s);
      const b = X(s + x.ms);
      g.fillStyle = withAlpha(STEP_COLOR(v, x.k), w === way ? 1 : 0.4);
      g.fillRect(a, y, Math.max(1.5, b - a - 1), rowH * 0.6);
      s += x.ms;
    }
  });
  const ly = top + 2 * (rowH + 30) + 6;
  const lh = Math.min(20, (axis - ly - 8) / Math.max(1, list.length));
  if (!v.hide && lh > 13)
    list.forEach((x, i) => {
      const y = ly + i * lh + lh / 2;
      g.fillStyle = STEP_COLOR(v, x.k);
      roundRect(g, X0, y - 5, 10, 10, 3);
      g.fill();
      const t = loc(v, STEP[way][x.k]!);
      label(v, t, X0 + 17, y, { size: fit(v, t, 13, X1 - X0 - 70) });
      label(v, `${x.ms} ms`, X1, y, { size: 13, weight: 650, align: 'right' });
    });
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(X0, axis);
  g.lineTo(X1, axis);
  for (const t of [0, 50, 100, 150, 200]) {
    g.moveTo(X(t), axis);
    g.lineTo(X(t), axis + 5);
    label(v, v.fmt.num(t, 0), X(t), axis + 15, { size: 12, align: 'center', color: v.th.muted });
  }
  g.stroke();
  label(v, T(v, 'Zeit in Millisekunden', 'time in milliseconds'), X1, axis + 32, { size: 12, align: 'right', color: v.th.muted });
  g.strokeStyle = withAlpha(acc, 0.8);
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(X(ms), top + 20);
  g.lineTo(X(ms), !v.hide && lh > 13 ? ly - 14 : axis);
  g.moveTo(X(ms), axis - 12);
  g.lineTo(X(ms), axis);
  g.stroke();
  g.setLineDash([]);
  g.beginPath();
  g.arc(X(ms), axis, 8, 0, TAU);
  g.fillStyle = acc;
  g.fill();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 2.5;
  g.stroke();
  v.grab('z', { x: X0 - 10, y: top + 18, w: X1 - X0 + 20, h: axis - top + 4 }, (x) => set(Math.round(Math.max(0, Math.min(T_END, ((x - X0) / (X1 - X0)) * T_END)))));
}

export type Phase = 'bereit' | 'warten' | 'faellt' | 'gefangen' | 'frueh' | 'vorbei';
export function drawRuler(v: PanelView, r: Rect, phase: Phase, s: number, results: readonly number[], set: (s: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.5, 0.56);
  const acc = phase === 'faellt' ? v.th.series[1]! : phase === 'warten' ? v.th.series[3]! : v.th.series[0]!;
  const ms = reaction(s);
  const n = (x: number, d = 0) => v.fmt.num(x, d);
  const title = { bereit: T(v, `Fallstrecke ${n(s, 1)} cm`, `Distance fallen ${n(s, 1)} cm`), warten: T(v, 'Achtung, gleich fällt es …', 'Ready, it will fall soon …'), faellt: T(v, 'Jetzt greifen!', 'Grab it now!'), gefangen: T(v, `Gefangen nach ${n(s, 1)} cm`, `Caught after ${n(s, 1)} cm`), frueh: T(v, 'Zu früh getippt', 'Tapped too early'), vorbei: T(v, 'Durchgefallen', 'It fell through') }[phase];
  card(v, p, acc);
  const y0 = cardTitle(v, p, title, acc);
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: p.y + p.h - y0 - 14 };
  clip(v, m, () => {
    calm(v, m);
    const hw = Math.min(m.w * 0.86, m.h * 0.72);
    const hh = hw * 0.6;
    const caught = phase === 'gefangen' || phase === 'bereit' || phase === 'vorbei';
    const gripX = m.x + m.w * 0.42;
    const gripY = m.y + m.h * 0.62;
    const k = ((m.h * 0.56) / RULER) * 1.0;
    const rw = Math.max(20, hw * 0.085);
    const down = phase === 'warten' || phase === 'frueh' ? 0 : s;
    // Nullpunkt liegt anfangs zwischen den Fingern
    const zero = gripY + down * k;
    const topY = zero - RULER * k;
    const wood = g.createLinearGradient(gripX - rw / 2, 0, gripX + rw / 2, 0);
    wood.addColorStop(0, '#f0c987');
    wood.addColorStop(1, '#d29f55');
    g.fillStyle = wood;
    g.fillRect(gripX - rw / 2, topY, rw, zero - topY + 4);
    g.strokeStyle = '#8a6228';
    g.lineWidth = 1;
    g.strokeRect(gripX - rw / 2, topY, rw, zero - topY + 4);
    for (let c = 0; c <= RULER; c++) {
      const y = zero - c * k;
      const five = c % 5 === 0;
      g.beginPath();
      g.moveTo(gripX - rw / 2, y);
      g.lineTo(gripX - rw / 2 + (five ? rw * 0.45 : rw * 0.25), y);
      g.strokeStyle = '#4a3212';
      g.lineWidth = five ? 1.4 : 0.8;
      g.stroke();
      if (c % 10 === 0 && y < gripY - 12) label(v, String(c), gripX + rw * 0.52 + 12, y, { size: 12.5, weight: 650, align: 'center' });
    }
    // Hand vor dem Lineal; die Lücke zwischen den Fingern liegt am Lineal
    const key = caught ? 'hand-haelt' : 'hand-offen';
    const gx = caught ? 0.3 : 0.382;
    photo(v, key, { x: gripX - hw * gx, y: gripY - hh * 0.17, w: hw, h: hh });
    g.strokeStyle = withAlpha(acc, 0.9);
    g.lineWidth = 2;
    g.setLineDash([5, 4]);
    g.beginPath();
    g.moveTo(m.x + 8, gripY);
    g.lineTo(gripX - rw / 2 - 2, gripY);
    g.stroke();
    g.setLineDash([]);
    if (phase === 'warten' || phase === 'faellt') {
      const t = phase === 'warten' ? T(v, 'warten', 'wait') : T(v, 'GREIFEN', 'GRAB');
      const w = 104;
      roundRect(g, m.x + m.w - w - 10, m.y + 12, w, 34, 10);
      g.fillStyle = acc;
      g.fill();
      label(v, t, m.x + m.w - w / 2 - 10, m.y + 29.5, { size: 16, weight: 750, align: 'center', color: v.th.dark ? '#0c1118' : '#ffffff' });
    }
  });
  v.hit('greifen', m, phase === 'warten' || phase === 'faellt' ? T(v, 'Greifen', 'Grab') : T(v, 'Lineal fallen lassen', 'Drop the ruler'));

  const ex = f.narrow ? 40 : 62;
  const ax = chart(v, q, {
    title: v.hide || phase === 'warten' || phase === 'faellt' ? T(v, 'Reaktionszeit', 'Reaction time') : T(v, `Reaktionszeit: ${n(ms)} ms`, `Reaction time: ${n(ms)} ms`),
    accent: v.th.series[1]!,
    x1: RULER,
    y1: 300,
    xTicks: [0, 10, 20, 30, 40],
    yTicks: [0, 100, 200, 300],
    xLabel: '',
    yLabel: T(v, 'Zeit in ms', 'time in ms'),
    extraBottom: ex,
  });
  label(v, T(v, 'Fallstrecke in cm', 'distance fallen in cm'), ax.right, ax.bottom + 30, { size: 12, align: 'right', color: v.th.muted });
  if (v.hide) {
    veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Berechne die Zeit aus der Fallstrecke', 'Calculate the time from the distance'));
  } else {
    curve(v, ax, RULER, reaction, v.th.series[1]!, { width: 2.8 });
    for (const x of results) {
      g.beginPath();
      g.arc(ax.X(x), ax.Y(reaction(x)), 5, 0, TAU);
      g.fillStyle = withAlpha(v.th.series[0]!, 0.7);
      g.fill();
    }
    handle(v, ax, s, ms, v.th.series[1]!);
  }
  const mean = results.length ? results.reduce((a, b) => a + reaction(b), 0) / results.length : 0;
  paragraph(
    v,
    results.length && !v.hide
      ? T(v, `Mittelwert aus ${results.length} ${results.length === 1 ? 'Versuch' : 'Versuchen'}: ${n(mean)} ms. Bildschirm und Maus machen etwas langsamer.`, `Mean of ${results.length} ${results.length === 1 ? 'attempt' : 'attempts'}: ${n(mean)} ms. Screen and mouse slow you down a little.`)
      : v.still
        ? T(v, 'Animationen sind ausgeschaltet. Stelle die Fallstrecke selbst ein.', 'Animations are switched off. Set the distance yourself.')
        : T(v, 'Starte den Test und tippe auf das Bild, sobald das Lineal fällt.', 'Start the test and tap the picture as soon as the ruler falls.'),
    q.x + 14, ax.bottom + 42, q.w - 28, { size: 13.5, maxH: ex + 2 },
  );
  v.grab('s', { x: ax.left - 8, y: ax.top, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 8 }, (x) => set(Math.round(Math.max(0.5, Math.min(RULER, ax.invX(x))) * 2) / 2));
}
