/** Ansicht „Heben“: Baukran, Höhe über der Zeit für drei Motorleistungen und Vergleichstabelle. */
import { offscreenCanvas, roundRect, scaledSprite, withAlpha, type Rect } from '../../../sim-core';
import { foot, footRect, joules, layout, legend, nf, q, table, tag, watts, type Chart, type Params, type View } from './common';
import { liftSpeed, liftTime, work } from './physics';
import type { Run } from './scene-stairs';
import type { ImageKey } from './tiles';

/** Ausschnitte der Fotos (Baukran ohne Haken; Laufkatze bei 600 | 262, Palettenring oben). */
const CROPS = {
  crane: { x: 40, y: 41, w: 946, h: 943 },
  pallet: { x: 53, y: 15, w: 406, h: 354 },
} as const;

const sprites = new Map<string, HTMLCanvasElement>();

/** Foto-Ausschnitt eingepasst in w × h, im Dunkelmodus mit Schleier; `null` ohne Foto. */
function cropped(v: View, key: keyof typeof CROPS, w: number, h: number): { canvas: HTMLCanvasElement; w: number; h: number } | null {
  const img = v.image(key satisfies ImageKey);
  const crop = CROPS[key];
  if (!img || w < 8 || h < 8) return null;
  const s = Math.min(w / crop.w, h / crop.h);
  const dw = crop.w * s;
  const dh = crop.h * s;
  const base = scaledSprite(img, dw, dh, v.dpr, { crop });
  if (!v.th.dark) return { canvas: base, w: dw, h: dh };
  const id = `${key}|${Math.round(dw)}|${Math.round(dh)}|${v.dpr}|${v.th.bg}`;
  let out = sprites.get(id);
  if (!out) {
    const { canvas, g } = offscreenCanvas(dw, dh, v.dpr);
    g.drawImage(base, 0, 0, dw, dh);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = withAlpha(v.th.bg, 0.45);
    g.fillRect(0, 0, dw, dh);
    if (sprites.size > 16) sprites.clear();
    sprites.set(id, canvas);
    out = canvas;
  }
  return { canvas: out, w: dw, h: dh };
}

function craneScene(v: View, scene: Rect, p: Params, run: Run): void {
  const g = v.g;
  const th = v.th;
  const T = liftTime(p.lm, p.lh, p.lp);
  const u = run.done ? 1 : Math.min(1, run.t / T);
  g.save();
  roundRect(g, scene.x, scene.y, scene.w, scene.h, 8);
  g.clip();
  const bg = v.image('construction');
  if (bg) {
    const k = Math.max(scene.w / bg.width, scene.h / bg.height);
    g.drawImage(scaledSprite(bg, bg.width * k, bg.height * k, v.dpr), scene.x + (scene.w - bg.width * k) / 2, scene.y + (scene.h - bg.height * k), bg.width * k, bg.height * k);
    if (th.dark) {
      g.fillStyle = withAlpha(th.bg, 0.45);
      g.fillRect(scene.x, scene.y, scene.w, scene.h);
    }
  }
  const ground = scene.y + scene.h - 20;
  g.fillStyle = withAlpha(th.muted, 0.25);
  g.fillRect(scene.x, ground, scene.w, 20);
  // Baukran als Foto: Fuß auf dem Boden; das Seil hängt an der Laufkatze. Ohne Foto ein Gitterkran.
  const kScale = Math.min((ground - scene.y - 8) / (983 - 41), (scene.w * 0.72) / 946);
  const crane = cropped(v, 'crane', 946 * kScale, 943 * kScale);
  let hookX = scene.x + scene.w * 0.52;
  let topY = scene.y + 40;
  if (crane) {
    const left = scene.x + Math.max(6, (scene.w - crane.w) * 0.25);
    const top = ground - crane.h;
    g.drawImage(crane.canvas, left, top, crane.w, crane.h);
    hookX = left + (600 - 40) * kScale;
    topY = top + (262 - 41) * kScale - 12;
  } else {
    const mastX = scene.x + scene.w * 0.22;
    g.strokeStyle = th.series[3]!;
    g.lineWidth = 2;
    g.strokeRect(mastX - 9, topY, 18, ground - topY);
    for (let y = topY; y < ground - 16; y += 18) {
      g.beginPath();
      g.moveTo(mastX - 9, y);
      g.lineTo(mastX + 9, y + 18);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(scene.x + 12, topY);
    g.lineTo(scene.x + scene.w * 0.78, topY);
    g.stroke();
  }
  // Last: Höhe in Pixeln (40 m füllen den Weg unter dem Ausleger)
  const span = ground - topY - 56;
  const yNow = ground - (u * p.lh * span) / 40;
  const yTarget = ground - (p.lh * span) / 40;
  g.setLineDash([5, 4]);
  g.strokeStyle = th.series[2]!;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(hookX - 30, yTarget);
  g.lineTo(scene.x + scene.w - 8, yTarget);
  g.stroke();
  g.setLineDash([]);
  const box = Math.max(22, Math.min(44, 14 + Math.sqrt(p.lm) * 0.7));
  const pal = cropped(v, 'pallet', box * 1.9 * (406 / 354), box * 1.9);
  g.strokeStyle = th.text;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(hookX, topY + 12);
  g.lineTo(hookX, pal ? yNow - pal.h + 2 : yNow - box);
  g.stroke();
  if (pal) g.drawImage(pal.canvas, hookX - pal.w / 2, yNow - pal.h, pal.w, pal.h);
  else {
    roundRect(g, hookX - box / 2, yNow - box, box, box, 4);
    g.fillStyle = withAlpha(th.series[0]!, 0.85);
    g.fill();
  }
  g.restore();
  const mass = p.lm >= 1000 ? `${nf(v, p.lm / 1000, 2)}\u00a0t` : `${p.lm}\u00a0kg`;
  tag(v, mass, hookX + (pal ? pal.w / 2 : box / 2) + 6, yNow - (pal ? pal.h : box) * 0.45, th.text, scene, 'left');
  tag(v, `h = ${nf(v, p.lh)}\u00a0m`, scene.x + scene.w - 6, yTarget - 14, th.series[2]!, scene, 'right');
  tag(v, `t = ${v.veiled ? '?' : nf(v, run.done ? T : Math.min(run.t, T), 1)}\u00a0s`, scene.x + 6, scene.y + 18, th.text, scene, 'left');
}

export function drawHeben(v: View, r: Rect, p: Params, run: Run, chart: Chart): void {
  const lay = layout(v, r);
  craneScene(v, lay.a, p, run);
  const powers = [p.lp / 2, p.lp, p.lp * 2];
  const times = powers.map((P) => liftTime(p.lm, p.lh, P));
  const colors = [v.th.series[3]!, v.th.series[0]!, v.th.series[4]!];
  const tMax = times[0]! * 1.08;
  chart(lay.b, { x: [0, tMax], y: [0, p.lh * 1.3], xLabel: v.tr('ax_t'), yLabel: v.tr('ax_h') }, (plot) => {
    if (v.veiled) return;
    times.forEach((T, i) => {
      plot.polyline(
        [
          [0, 0],
          [T, p.lh],
          [tMax, p.lh],
        ],
        { color: colors[i]!, width: i === 1 ? 3.5 : 2 },
      );
    });
    const now = run.done ? times[1]! : Math.min(run.t, times[1]!);
    plot.point(now, (p.lh * now) / times[1]!, { color: colors[1]!, radius: 5 });
  });
  const rows = powers.map((P, i) => ({
    cells: [watts({ fmt: v.fmt, veiled: false }, P), q(v, times[i]!, 's', 1), q(v, liftSpeed(p.lm, P), 'm/s', 2)],
    active: i === 1,
    color: colors[i],
  }));
  const th = table(v, lay.t, { head: [v.tr('col_motor'), v.tr('col_time'), v.tr('col_speed')], rows });
  const leg = lay.t.h - th >= 18;
  if (leg)
    legend(v, lay.t.x + 4, lay.t.y + th + 3, lay.t.w - 8, powers.map((P, i) => ({ label: watts({ fmt: v.fmt, veiled: false }, P), color: colors[i]! })));
  foot(v, footRect(v, lay, th + (leg ? 20 : 0)), v.tr('msg_lift', { W: joules(v, work(p.lm, p.lh)) }), ['lift', 'escalator', 'pallet']);
}
