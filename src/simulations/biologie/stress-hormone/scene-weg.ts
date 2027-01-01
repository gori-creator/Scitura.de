/** Ansichten: zwei Wege, Verlauf im Blut, Regelkreis. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chip, fit, frame, handle, label, loc, paragraph, photo, split, veil, wrap, type Axes, type PanelView } from '../../../sim-core/bio';
import { calm, clip, drawAdrenal, drawBody, drawPituitary, drift, hormoneColor, particle, smooth, tag, vessel, type Pt } from './draw';
import { CAUSES, course, LASTS, REF, T_END, valueAt, WAYS, type Cause, type Way } from './model';
import { CAUSE, CAUSE_PIC, STEPS, WAY } from './names';

const TAU = Math.PI * 2;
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
interface Axis {
  crh: number;
  acth: number;
  cortisol: number;
  adrenalin: number;
  nerve: boolean;
  brake: number;
  lit: 'hypothalamus' | 'hypophyse' | 'rinde' | 'mark' | null;
  herz?: number;
  leber?: number;
  kopf?: number;
}
/** Körper mit zwei Lupen: oben Hypothalamus und Hypophyse, unten Nebenniere; Ströme mit Stärke 0 bis 1 */
function drawAxis(v: PanelView, m: Rect, s: Axis): void {
  const g = v.g;
  calm(v, m);
  const R = Math.min(m.h * 0.235, m.w * 0.19, (m.h - 64) / 4);
  const bodyW = m.w - 2 * R - 14;
  const b = drawBody(v, { x: m.x + 2, y: m.y + 6, w: bodyW, h: m.h - 6 }, { kopf: s.kopf, herz: s.herz, leber: s.leber, neben: s.lit === 'mark' || s.lit === 'rinde' ? 0.9 : 0 });
  const cx = m.x + m.w - R - 10;
  const c1: Pt = [cx, m.y + R + 24];
  const c2: Pt = [cx, m.y + m.h - R - 26];
  const lens = (c: Pt, from: Pt, draw: () => void): void => {
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.lineWidth = 1.4;
    for (const d of [-1, 1]) {
      g.beginPath();
      g.moveTo(from[0], from[1]);
      g.lineTo(c[0] - R * 0.35, c[1] + d * R * 0.93);
      g.stroke();
    }
    g.save();
    g.beginPath();
    g.arc(c[0], c[1], R, 0, TAU);
    g.clip();
    draw();
    g.restore();
    g.beginPath();
    g.arc(c[0], c[1], R, 0, TAU);
    g.strokeStyle = withAlpha(v.th.text, 0.6);
    g.lineWidth = 2.2;
    g.stroke();
  };
  let top: { hypo: Pt; out: Pt } = { hypo: c1, out: c1 };
  let low: { rinde: Pt; mark: Pt } = { rinde: c2, mark: c2 };
  lens(c1, b.P([222, 66]), () => (top = drawPituitary(v, c1[0], c1[1], R, s.lit === 'hypothalamus' || s.lit === 'hypophyse' ? s.lit : null)));
  lens(c2, b.P([258, 396]), () => (low = drawAdrenal(v, c2[0], c2[1], R, s.lit === 'rinde' || s.lit === 'mark' ? s.lit : null)));
  const t = v.still ? 0.35 : v.time;
  const stream = (p: readonly Pt[], k: 'crh' | 'acth' | 'cortisol' | 'adrenalin', share: number, size: number): void => {
    const n = Math.min(16, Math.ceil(share * 7));
    for (let i = 0; i < n; i++) {
      const [x, y] = along(p, (i / n + t * 0.28) % 1);
      particle(v, k, x + Math.sin(i * 2.1) * 4, y + Math.cos(i * 3.3) * 3, size);
    }
  };
  if (s.crh > 0.02) stream([top.hypo, [top.hypo[0], top.out[1]]], 'crh', s.crh, 3.6);
  const side = cx + R * 0.45;
  if (s.acth > 0.02) stream([top.out, [side, c1[1] + R * 0.95], [side, c2[1] - R * 0.9], low.rinde], 'acth', s.acth, 5);
  const heart = b.P([226, 274]);
  const liver = b.P([190, 362]);
  const neben = b.P([256, 394]);
  if (s.adrenalin > 0.02) {
    stream([neben, [heart[0] + 12, (neben[1] + heart[1]) / 2], heart], 'adrenalin', s.adrenalin, 4.5);
    stream([neben, liver], 'adrenalin', s.adrenalin * 0.6, 4.5);
    stream([low.mark, [c2[0] - R * 0.9, c2[1]]], 'adrenalin', s.adrenalin * 0.7, 4.5);
  }
  if (s.cortisol > 0.02) {
    stream([neben, liver], 'cortisol', s.cortisol * 0.7, 4.2);
    stream([low.rinde, [c2[0] - R * 0.2, c2[1] - R * 0.95]], 'cortisol', s.cortisol * 0.6, 4.2);
  }
  if (s.brake > 0.02) {
    const p: Pt[] = [[c2[0] - R * 0.72, c2[1] - R * 0.72], [c2[0] - R * 1.02, (c1[1] + c2[1]) / 2], m.w < 480 ? [c1[0] - R * 1.12, c1[1] - R * 0.05] : [c1[0] - R * 0.86, c1[1] + R * 0.62]];
    g.strokeStyle = withAlpha(hormoneColor(v, 'cortisol'), 0.9);
    g.lineWidth = 2 + 4 * Math.min(1, s.brake);
    g.setLineDash([7, 5]);
    smooth(g, p);
    g.stroke();
    g.setLineDash([]);
    const q = p[2]!;
    g.beginPath();
    g.arc(q[0], q[1] + 2, 10, 0, TAU);
    g.fillStyle = hormoneColor(v, 'cortisol');
    g.fill();
    label(v, '−', q[0], q[1] + 2.5, { size: 17, weight: 800, align: 'center', color: v.th.dark ? '#10161f' : '#ffffff' });
  }
  if (s.nerve) {
    const p: Pt[] = [b.P([215, 74]), b.P([215, 150]), b.P([214, 320]), b.P([236, 378]), neben];
    for (const [w, c] of [[7, withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.75)], [3.6, '#e0a400']] as const) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = 'round';
      smooth(g, p);
      g.stroke();
    }
    const [x, y] = along(p, (t * 0.8) % 1);
    g.save();
    g.shadowColor = '#ffd34d';
    g.shadowBlur = 14;
    g.fillStyle = '#ffe27a';
    g.beginPath();
    g.arc(x, y, 7, 0, TAU);
    g.fill();
    g.restore();
  }
  tag(v, T(v, 'Hypothalamus', 'hypothalamus'), c1[0], m.y + 13, m);
  tag(v, T(v, 'Hypophyse', 'pituitary'), c1[0] + R * 0.3, c1[1] + R * 0.94, m);
  tag(v, s.lit === 'mark' || s.nerve ? T(v, 'Mark', 'medulla') : T(v, 'Rinde', 'cortex'), c2[0] + R * 0.42, c2[1] - R * 0.72, m);
  tag(v, T(v, 'Nebenniere', 'adrenal gland'), c2[0], m.y + m.h - 13, m);
}

export function drawWays(v: PanelView, r: Rect, way: Way, st: number): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.56, 0.56);
  const nerve = way === 'nerv';
  const acc = nerve ? hormoneColor(v, 'adrenalin') : hormoneColor(v, 'cortisol');
  const steps = STEPS[way];
  const n = Math.min(steps.length, st);
  card(v, p, acc);
  const y0 = cardTitle(v, p, loc(v, WAY[way]), acc);
  const by = p.y + p.h - 46;
  const bw = (p.w - 32) / 2;
  WAYS.forEach((w, i) => {
    const z: Rect = { x: p.x + 12 + i * (bw + 8), y: by, w: bw, h: 34 };
    const t = w === 'nerv' ? T(v, 'schnell', 'fast') : T(v, 'langsam', 'slow');
    chip(v, z, t, w === way, hormoneColor(v, w === 'nerv' ? 'adrenalin' : 'cortisol'), 14);
    v.hit(`weg-${w}`, z, t);
  });
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: by - y0 - 10 };
  clip(v, m, () =>
    drawAxis(
      v,
      m,
      nerve
        ? { crh: 0, acth: 0, cortisol: 0, adrenalin: n >= 3 ? 1 : 0, nerve: n >= 2, brake: 0, lit: n === 3 ? 'mark' : n === 2 ? 'mark' : null, kopf: n === 1 ? 1 : 0, herz: n >= 4 ? 0.9 : 0, leber: n >= 4 ? 0.8 : 0 }
        : { crh: n === 1 || n === 2 ? 1 : n < 5 ? 0.5 : 0.25, acth: n >= 2 ? (n < 5 ? 1 : 0.4) : 0, cortisol: n >= 3 ? 1 : 0, adrenalin: 0, nerve: false, brake: n >= 5 ? 0.8 : 0, lit: n === 1 ? 'hypothalamus' : n === 2 ? 'hypophyse' : n === 3 ? 'rinde' : null, kopf: n === 1 ? 0.8 : 0, leber: n >= 4 ? 0.8 : 0 },
    ),
  );

  card(v, q);
  const y1 = cardTitle(v, q, v.hide ? T(v, 'Was geschieht wann?', 'What happens when?') : nerve ? T(v, 'Wirkt nach Sekunden', 'Acts within seconds') : T(v, 'Wirkt nach Minuten', 'Acts within minutes'));
  const gap = 7;
  const foot = f.narrow ? 0 : 58;
  const h = Math.min(74, (q.y + q.h - 12 - foot - y1 - gap * (steps.length - 1)) / steps.length);
  steps.forEach((s, i) => {
    const z: Rect = { x: q.x + 12, y: y1 + 2 + i * (h + gap), w: q.w - 24, h };
    const on = i + 1 === n;
    const done = i + 1 < n;
    roundRect(g, z.x, z.y, z.w, z.h, 9);
    g.fillStyle = on ? withAlpha(acc, v.th.dark ? 0.3 : 0.14) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = on ? acc : withAlpha(v.th.text, 0.16);
    g.lineWidth = on ? 2.2 : 1.1;
    g.stroke();
    g.beginPath();
    g.arc(z.x + 20, z.y + h / 2, 12, 0, TAU);
    g.fillStyle = on || done ? acc : withAlpha(v.th.text, 0.14);
    g.fill();
    label(v, String(i + 1), z.x + 20, z.y + h / 2 + 0.5, { size: 14, weight: 700, align: 'center', color: on || done ? (v.th.dark ? '#10161f' : '#ffffff') : v.th.text });
    const text = v.hide ? '?' : loc(v, s);
    // so viele Zeilen wie nötig, mittig in der Kachel
    let size = f.narrow ? 13.5 : 14.5;
    let lines = wrap(v, text, z.w - 48, size, on ? 650 : 450);
    while (lines.length * size * 1.28 > h - 4 && size > 12) lines = wrap(v, text, z.w - 48, (size -= 0.5), on ? 650 : 450);
    lines.forEach((x, j) => label(v, x, z.x + 40, z.y + h / 2 + (j - (lines.length - 1) / 2) * size * 1.28 + 0.5, { size, weight: on ? 650 : 450 }));
    v.hit(`st-${i + 1}`, z, `${i + 1}. ${v.hide ? T(v, 'Schritt', 'step') : loc(v, s)}`);
  });
  if (foot) paragraph(v, nerve ? T(v, 'Das Signal läuft über Nerven. Erst das Adrenalin reist mit dem Blut.', 'The signal travels along nerves. Only the adrenaline travels with the blood.') : T(v, 'Drei Hormone lösen einander aus. Jedes reist mit dem Blut zur nächsten Drüse.', 'Three hormones trigger one another. Each travels with the blood to the next gland.'), q.x + 14, q.y + q.h - foot + 6, q.w - 28, { size: 13.5, color: v.th.muted, maxH: foot - 10 });
}

/** Linie durch gerechnete Werte */
function trace(v: PanelView, ax: Axes, x: Float64Array, k: number, color: string, width = 2.8, dash: number[] = []): void {
  const g = v.g;
  g.beginPath();
  for (let i = 0; i < x.length; i++) {
    const t = (i / (x.length - 1)) * T_END;
    if (i) g.lineTo(ax.X(t), ax.Y(x[i]! * k));
    else g.moveTo(ax.X(t), ax.Y(x[i]! * k));
  }
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineJoin = 'round';
  g.setLineDash(dash);
  g.stroke();
  g.setLineDash([]);
}
const span = (v: PanelView, ax: Axes, d: number): void => {
  v.g.fillStyle = withAlpha(v.th.text, 0.07);
  v.g.fillRect(ax.X(0), ax.top, ax.X(d) - ax.X(0), ax.bottom - ax.top);
};

export function drawCourse(v: PanelView, r: Rect, cause: Cause, t: number, set: (t: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.46, 0.5);
  const d = LASTS[cause];
  const c = course(d);
  const a = valueAt(c.a, t);
  const k = valueAt(c.c, t) / REF;
  const red = hormoneColor(v, 'adrenalin');
  const org = hormoneColor(v, 'cortisol');
  const n = (x: number, e = 0) => v.fmt.num(x, e);
  card(v, p, red);
  const y0 = cardTitle(v, p, t < 0.5 ? T(v, 'Der Stress beginnt', 'The stress begins') : T(v, `Nach ${n(t)} ${t === 1 ? 'Minute' : 'Minuten'}`, `After ${n(t)} ${t === 1 ? 'minute' : 'minutes'}`), red);
  const ch = f.narrow ? 40 : 46;
  const cy = p.y + p.h - ch - 10;
  const cw = (p.w - 24 - 16) / 3;
  CAUSES.forEach((x, i) => {
    const z: Rect = { x: p.x + 12 + i * (cw + 8), y: cy, w: cw, h: ch };
    const on = x === cause;
    roundRect(g, z.x, z.y, z.w, z.h, 10);
    g.fillStyle = on ? withAlpha(v.th.series[0]!, v.th.dark ? 0.32 : 0.14) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = on ? v.th.series[0]! : withAlpha(v.th.text, 0.18);
    g.lineWidth = on ? 2.2 : 1.1;
    g.stroke();
    const s = ch - 10;
    if (!f.narrow || cw > 104) photo(v, CAUSE_PIC[x], { x: z.x + 5, y: z.y + 5, w: s, h: s });
    const tx = f.narrow && cw <= 104 ? z.x + 6 : z.x + s + 10;
    const txt = `${LASTS[x]} min`;
    label(v, txt, tx, z.y + ch / 2 + 0.5, { size: fit(v, txt, 14, z.x + z.w - tx - 4, 650), weight: 650 });
    v.hit(`aus-${x}`, z, `${loc(v, CAUSE[x])}, ${txt}`);
  });
  const vh = f.narrow ? 74 : 104;
  const ves: Rect = { x: p.x + 12, y: cy - vh - 10, w: p.w - 24, h: vh };
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: ves.y - y0 - 10 };
  clip(v, m, () => {
    const live = t <= d;
    const sky = g.createLinearGradient(0, m.y, 0, m.y + m.h);
    const base = v.th.dark ? '#1a2431' : '#e6eef6';
    sky.addColorStop(0, live ? mixColor(base, red, 0.22) : base);
    sky.addColorStop(1, base);
    g.fillStyle = sky;
    g.fillRect(m.x, m.y, m.w, m.h);
    g.globalAlpha = live ? 1 : 0.35;
    photo(v, CAUSE_PIC[cause], { x: m.x + m.w * 0.18, y: m.y + 34, w: m.w * 0.64, h: m.h - 42 });
    g.globalAlpha = 1;
    label(v, loc(v, CAUSE[cause]), m.x + 12, m.y + 18, { size: 15, weight: 650 });
    label(v, live ? T(v, 'läuft', 'ongoing') : T(v, 'vorbei', 'over'), m.x + m.w - 12, m.y + 18, { size: 14, weight: 650, align: 'right', color: live ? red : v.th.muted });
  });
  clip(v, ves, () => {
    vessel(v, ves);
    if (!v.hide) {
      drift(v, ves, 'adrenalin', a, 1, f.narrow ? 4.5 : 5.5);
      drift(v, ves, 'cortisol', k, 2, f.narrow ? 4.5 : 5.5);
    }
  });
  tag(v, v.hide ? T(v, 'Welche Hormone sind im Blut?', 'Which hormones are in the blood?') : T(v, 'Blut', 'blood'), ves.x + (v.hide ? ves.w / 2 : 28), ves.y + 14, ves);

  const ax = chart(v, q, {
    title: v.hide ? T(v, 'Zwei Hormone im Blut', 'Two hormones in the blood') : T(v, `Adrenalin ${n(a * 100)} %, Cortisol ${n(k * 100)} %`, `Adrenaline ${n(a * 100)} %, cortisol ${n(k * 100)} %`),
    short: v.hide ? undefined : T(v, `A ${n(a * 100)} %, C ${n(k * 100)} %`, `A ${n(a * 100)} %, C ${n(k * 100)} %`),
    accent: org,
    x1: T_END,
    y1: 160,
    xTicks: [0, 20, 40, 60, 80, 100, 120],
    yTicks: [0, 50, 100, 150],
    xLabel: T(v, 'Minuten seit Beginn', 'minutes since the start'),
    yLabel: T(v, 'Anstieg über den Ruhewert in %', 'rise above the resting value in %'),
  });
  span(v, ax, d);
  if (v.hide) {
    veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Skizziere beide Kurven', 'Sketch both curves'));
    handle(v, ax, t, null, org);
  } else {
    trace(v, ax, c.a, 100, red);
    trace(v, ax, c.c, 100 / REF, org);
    label(v, T(v, 'Adrenalin', 'adrenaline'), ax.right - 4, ax.top + 12, { size: 13.5, weight: 650, color: red, align: 'right' });
    label(v, 'Cortisol', ax.right - 4, ax.top + 30, { size: 13.5, weight: 650, color: org, align: 'right' });
    g.beginPath();
    g.arc(ax.X(t), ax.Y(a * 100), 6, 0, TAU);
    g.fillStyle = red;
    g.fill();
    handle(v, ax, t, k * 100, org);
  }
  v.grab('t', { x: ax.left - 8, y: ax.top, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 8 }, (x) => set(Math.round(Math.max(0, Math.min(T_END, ax.invX(x))))));
}

export function drawLoop(v: PanelView, r: Rect, d: number, brake: boolean, t: number, set: (t: number) => void): void {
  const f = frame(r);
  const [p, q] = split(r, f, 0.52, 0.54);
  const c = course(d, brake);
  const org = hormoneColor(v, 'cortisol');
  const [crh, acth, cor] = [valueAt(c.r, t), valueAt(c.h, t), valueAt(c.c, t) / REF];
  const n = (x: number) => v.fmt.num(x, 0);
  card(v, p, org);
  const y0 = cardTitle(v, p, brake ? T(v, 'Cortisol bremst seine eigene Bildung', 'Cortisol slows its own production') : T(v, 'Gedankenversuch: ohne Bremse', 'Thought experiment: no brake'), org, brake ? T(v, 'Cortisol bremst', 'Cortisol brakes') : T(v, 'Ohne Bremse', 'No brake'));
  const th = f.narrow ? 46 : 52;
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: p.y + p.h - th - y0 - 8 };
  clip(v, m, () => drawAxis(v, m, { crh, acth, cortisol: Math.min(2, cor), adrenalin: 0, nerve: false, brake: brake ? Math.min(1, cor / 1.5) : 0, lit: null, kopf: t <= d ? 0.5 : 0 }));
  paragraph(v, v.hide ? T(v, 'Was geschieht mit CRH und ACTH, wenn viel Cortisol im Blut ist?', 'What happens to CRH and ACTH when there is a lot of cortisol in the blood?') : brake ? T(v, 'Je mehr Cortisol im Blut ist, desto weniger CRH und ACTH werden abgegeben.', 'The more cortisol in the blood, the less CRH and ACTH are released.') : T(v, 'Nichts bremst die Drüsen. Cortisol steigt viel höher.', 'Nothing slows the glands. Cortisol rises much higher.'), p.x + 14, m.y + m.h + 8, p.w - 28, { size: f.narrow ? 13.5 : 14.5, maxH: th - 4 });

  const ax = chart(v, q, {
    title: v.hide ? T(v, 'Cortisol im Blut', 'Cortisol in the blood') : T(v, `Cortisol nach ${n(t)} min: ${n(cor * 100)} %`, `Cortisol after ${n(t)} min: ${n(cor * 100)} %`),
    short: v.hide ? undefined : `Cortisol: ${n(cor * 100)} %`,
    accent: org,
    x1: T_END,
    y1: 800,
    xTicks: [0, 20, 40, 60, 80, 100, 120],
    yTicks: [0, 200, 400, 600, 800],
    xLabel: T(v, 'Minuten seit Beginn', 'minutes since the start'),
    yLabel: T(v, 'Anstieg über den Ruhewert in %', 'rise above the resting value in %'),
  });
  span(v, ax, d);
  if (v.hide) {
    veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Skizziere beide Kurven', 'Sketch both curves'));
    handle(v, ax, t, null, org);
  } else {
    const other = course(d, !brake);
    trace(v, ax, other.c, 100 / REF, withAlpha(v.th.text, 0.4), 2, [6, 5]);
    trace(v, ax, c.c, 100 / REF, org, 3);
    const e = (x: Float64Array) => ax.Y((valueAt(x, T_END) / REF) * 100);
    const free = brake ? other.c : c.c;
    const held = brake ? c.c : other.c;
    const [yf, yh] = [e(free), e(held)];
    label(v, T(v, 'ohne Bremse', 'without brake'), ax.right - 4, yh - yf > 44 ? yf + 18 : ax.Y((Math.max(...free) / REF) * 100) - 16, { size: 13, weight: 600, align: 'right', color: brake ? v.th.muted : org });
    label(v, T(v, 'mit Bremse', 'with brake'), ax.right - 4, Math.min(yh + 18, ax.bottom - 10), { size: 13, weight: 600, align: 'right', color: brake ? org : v.th.muted });
    handle(v, ax, t, cor * 100, org);
  }
  v.grab('t', { x: ax.left - 8, y: ax.top, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 8 }, (x) => set(Math.round(Math.max(0, Math.min(T_END, ax.invX(x))))));
}
