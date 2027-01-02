/** Versuche mit der Keimspitze: erst vorhersagen, dann laufen lassen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, chipRow, frame, L, label, loc, split, T, type PanelView } from '../../../sim-core/bio';
import { BENDS, result, type Bend } from './model';
import { arrow, colors, lines, pot, spine, tube, type Pt } from './draw';
import { BEND_NAME, EXPERIMENTS } from './names';

const SHORT = ['Heil', 'Ab', 'Kappe', 'Gelatine', 'Plättchen', 'Agar'];
const SHORT_EN = ['Intact', 'Cut', 'Cap', 'Gelatine', 'Plate', 'Agar'];

function scene(v: PanelView, r: Rect, ex: number, k: number): void {
  const g = v.g;
  const c = colors(v);
  const dark = ex === 6;
  card(v, r);
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 11);
  g.clip();
  if (dark) {
    g.fillStyle = withAlpha('#0a1024', v.th.dark ? 0.55 : 0.16);
    g.fillRect(r.x, r.y, r.w, r.h);
  } else {
    const gr = g.createLinearGradient(r.x + r.w, 0, r.x + r.w * 0.35, 0);
    gr.addColorStop(0, withAlpha(c.light, 0.45));
    gr.addColorStop(1, withAlpha(c.light, 0));
    g.fillStyle = gr;
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  g.restore();
  const yt = cardTitle(v, r, T(v, `Versuch ${ex}: ${EXPERIMENTS[ex - 1]!.name.de}`, `Experiment ${ex}: ${EXPERIMENTS[ex - 1]!.name.en}`));
  const ch = chipRow(
    v,
    r.x + 12,
    yt,
    r.w - 24,
    SHORT.map((s, i) => ({ id: `ex-${i + 1}`, name: L(`${i + 1} ${s}`, `${i + 1} ${SHORT_EN[i]}`), on: ex === i + 1, color: v.th.series[0]! })),
    r.w > 520 ? 6 : 3,
  );
  const potH = Math.min(52, r.h * 0.12);
  const base = r.y + r.h - potH - 26;
  const cx = r.x + r.w * 0.46;
  const len = Math.min((base - yt - ch - 30) * 0.86, r.w * 0.6);
  if (!dark) {
    for (const f of [0.38, 0.6, 0.82]) {
      const y = base - len * f;
      arrow(v, r.x + r.w - 14, y, r.x + r.w - Math.min(70, r.w * 0.2), y, c.orange, 2.5);
    }
    label(v, T(v, 'Licht', 'light'), r.x + r.w - 14, base - len * 0.22, { size: 12.5, align: 'right', color: v.th.muted });
  } else label(v, T(v, 'Dunkelheit', 'darkness'), r.x + r.w - 14, base - len * 0.22, { size: 12.5, align: 'right', color: v.th.muted });
  pot(v, cx, base, potH * 2, potH);

  const res = result(ex);
  const bend = (res === 'gerade' ? 0 : res === 'rechts' ? 42 : -42) * k;
  const w = 24;
  const stumpLen = len * 0.84;
  const tipH = len * 0.16;
  const noTip = ex === 2;
  const pts = spine(cx, base - 3, 0, noTip || ex === 6 ? stumpLen : len, bend, 0.35, 0.9);
  const at = (i: number): Pt => pts[Math.round(i)]!;
  const gel = ex === 4;
  if (gel) {
    const cut = Math.round((pts.length - 1) * 0.84);
    tube(v, pts.slice(0, cut + 1), w, w * 0.92, c.pale);
    const a = at(cut);
    g.save();
    g.translate(a.x, a.y);
    g.rotate((a.a * Math.PI) / 180);
    roundRect(g, -w * 0.62, -10, w * 1.24, 10, 3);
    g.fillStyle = withAlpha(c.water, 0.5);
    g.fill();
    g.strokeStyle = c.water;
    g.stroke();
    tipCone(v, 0, -10, w * 0.92, tipH);
    g.restore();
  } else if (noTip || ex === 6) {
    tube(v, pts, w, w * 0.92, c.pale);
    const e = at(pts.length - 1);
    g.save();
    g.translate(e.x, e.y);
    g.rotate((e.a * Math.PI) / 180);
    g.beginPath();
    g.ellipse(0, 0, w * 0.46, 4, 0, 0, Math.PI * 2);
    g.fillStyle = c.leaf;
    g.fill();
    if (ex === 6) {
      roundRect(g, 0, -18, w * 0.62, 17, 3);
      g.fillStyle = withAlpha(c.orange, 0.65);
      g.fill();
      g.strokeStyle = c.orange;
      g.stroke();
    }
    g.restore();
    if (noTip) {
      g.save();
      g.translate(cx - potH * 2.2, base + potH - 4);
      g.rotate(-1.35);
      tipCone(v, 0, 0, w * 0.92, tipH);
      g.restore();
      label(v, T(v, 'Spitze', 'tip'), cx - potH * 2.2 + tipH / 2, base + potH + 11, { size: 12, align: 'center', color: v.th.muted });
    }
  } else {
    const cut = Math.round((pts.length - 1) * 0.86);
    tube(v, pts.slice(0, cut + 1), w, w * 0.92, c.pale);
    const a = at(cut);
    g.save();
    g.translate(a.x, a.y);
    g.rotate((a.a * Math.PI) / 180);
    tipCone(v, 0, 1, w * 0.92, len * 0.14);
    if (ex === 3) {
      tipCone(v, 0, 0, w * 1.25, len * 0.15, v.th.dark ? '#7b8496' : '#3d4657');
    }
    g.restore();
    if (ex === 5) {
      const p = at(Math.round((pts.length - 1) * 0.72));
      g.save();
      g.strokeStyle = v.th.dark ? '#dfe8f5' : '#39485f';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(p.x - w * 1.1, p.y);
      g.lineTo(p.x + 1, p.y);
      g.stroke();
      g.restore();
    }
  }
}

/** Keimspitze als Kuppe, Fuß bei (x, y), nach oben */
function tipCone(v: PanelView, x: number, y: number, w: number, h: number, color?: string): void {
  const g = v.g;
  const c = colors(v);
  g.beginPath();
  g.moveTo(x - w / 2, y);
  g.bezierCurveTo(x - w / 2, y - h * 0.8, x - w * 0.22, y - h, x, y - h);
  g.bezierCurveTo(x + w * 0.22, y - h, x + w / 2, y - h * 0.8, x + w / 2, y);
  g.closePath();
  const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  const base = color ?? c.pale;
  gr.addColorStop(0, base);
  gr.addColorStop(0.35, base);
  gr.addColorStop(1, withAlpha(base, 0.7));
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = color ? '#000000' : c.leaf;
  g.lineWidth = 1.2;
  g.stroke();
}

export interface TipState {
  ex: number;
  guess: string;
  run: boolean;
  /** Fortschritt 0 bis 1 */
  k: number;
}

export function drawTip(v: PanelView, r: Rect, s: TipState): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.57, 0.55);
  const done = s.run && !v.hide;
  scene(v, a, s.ex, done ? s.k : 0);
  card(v, b, v.th.series[0]);
  let y = cardTitle(v, b, T(v, 'Erst vorhersagen', 'Predict first'), v.th.series[0]);
  const e = EXPERIMENTS[s.ex - 1]!;
  const x = b.x + 14;
  const w = b.w - 28;
  y = lines(v, [loc(v, e.setup)], x, y, w, y + b.h * 0.22);
  const bw = w;
  const rowH = f.narrow ? 36 : 38;
  if (f.narrow) {
    y = y + 2;
    const cw = (w - 12) / 3;
    BENDS.forEach((bend, i) => {
      const q = { x: x + i * (cw + 6), y, w: cw, h: 34 };
      const name = loc(v, BEND_NAME[bend]);
      chip(v, q, name, s.guess === bend, v.th.series[0]!, 13);
      v.hit(`g-${bend}`, q, name);
    });
    y += 42;
  } else
    BENDS.forEach((bend) => {
      const q = { x, y, w: bw, h: 32 };
      const name = loc(v, BEND_NAME[bend]);
      chip(v, q, name, s.guess === bend, v.th.series[0]!, 14);
      v.hit(`g-${bend}`, q, name);
      y += rowH;
    });
  const run = { x, y: y + 2, w, h: 36 };
  const text = s.run ? T(v, 'Noch einmal', 'Run again') : T(v, '▶ Laufen lassen', '▶ Run');
  chip(v, run, text, true, v.th.series[2]!, 14.5);
  v.hit('run', run, text);
  y = run.y + run.h + 10;
  const end = b.y + b.h - 10;
  if (!done) {
    lines(v, [v.hide ? T(v, 'Das Ergebnis ist verdeckt.', 'The result is hidden.') : s.guess ? T(v, 'Jetzt laufen lassen und vergleichen.', 'Now run it and compare.') : T(v, 'Was passiert? Tippe eine Vermutung an.', 'What happens? Tap a guess.')], x, y, w, end);
    return;
  }
  if (s.k < 1) return;
  const res: Bend = result(s.ex);
  const head = !s.guess
    ? T(v, `Ergebnis: ${res === 'gerade' ? 'bleibt gerade' : `Krümmung ${BEND_NAME[res].de}`}`, `Result: ${res === 'gerade' ? 'stays straight' : `bends ${BEND_NAME[res].en}`}`)
    : s.guess === res
      ? T(v, '✓ Deine Vorhersage stimmt.', '✓ Your prediction is right.')
      : T(v, `✗ Anders als gedacht: ${BEND_NAME[res].de}.`, `✗ Not as expected: ${BEND_NAME[res].en}.`);
  const extra = s.ex === 6 ? [T(v, 'Wents Messung (kleine Stichprobe): dunkle Seite 57, helle 27 Einheiten Wuchsstoff, also etwa 68 % dunkel.', 'Went’s measurement (small sample): shaded side 57, lit side 27 units of growth substance, so about 68 % on the shaded side.')] : [];
  lines(v, [{ s: head, strong: true }, loc(v, e.why), ...extra], x, y, w, end);
}
