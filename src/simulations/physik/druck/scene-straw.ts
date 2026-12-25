/** Ansicht „Strohhalm“: Der äußere Luftdruck drückt die Flüssigkeit hoch. */
import { offscreenCanvas, scaledSprite, withAlpha, type Rect } from '../../../sim-core';
import { LIQUIDS, P0, strawHeight, type Liquid } from './model';
import { arrow, banner, box, chips, layout, nf, say, segment, tag, values, type View } from './common';
import { axes, curve, point, ticks } from './graph';
import { photos } from './tiles';

export interface StrawState {
  hdp: number;
  hl: number;
  liquid: Liquid;
  /** Höhe der Flüssigkeit im Halm (cm), läuft dem Ziel nach. */
  level: number;
}

export const strawTarget = (hdp: number, hl: number, liquid: Liquid): number => Math.min(hl, strawHeight(hdp, LIQUIDS[liquid]) * 100);

const LIQUID_NAMES: Record<Liquid, readonly [string, string]> = {
  wasser: ['Wasser', 'water'],
  saft: ['Saft', 'juice'],
  quecksilber: ['Queck\u00adsilber', 'mer\u00adcury'],
};

// Kopf-Foto mit unten weich ausgeblendetem Pullover (das Foto endet dort mit einer geraden Kante)
let headSprite: { key: string; canvas: HTMLCanvasElement } | null = null;
function fadedHead(img: HTMLImageElement, size: number, dpr: number): HTMLCanvasElement {
  const key = `${size.toFixed(1)}|${dpr}`;
  if (headSprite?.key === key) return headSprite.canvas;
  const { canvas, g } = offscreenCanvas(size, size, dpr);
  g.drawImage(scaledSprite(img, size, size, dpr), 0, 0, size, size);
  g.globalCompositeOperation = 'destination-out';
  const fade = g.createLinearGradient(0, size * 0.76, 0, size * 0.98);
  fade.addColorStop(0, 'rgba(0,0,0,0)');
  fade.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = fade;
  g.fillRect(0, size * 0.76, size, size * 0.24);
  headSprite = { key, canvas };
  return canvas;
}

function scene(v: View, r: Rect, s: StrawState): void {
  const g = v.g;
  const th = v.th;
  const liq = s.liquid === 'quecksilber' ? th.muted : s.liquid === 'saft' ? th.series[3]! : th.series[0]!;
  const glass = v.image('glass');
  const head = v.image('head');
  const gh = Math.min(r.h * 0.34, 150);
  const gw = glass ? (gh * 228) / 450 : Math.min(r.w * 0.28, gh * 0.6);
  const gx = r.x + r.w * 0.52 - gw / 2;
  const gy = r.y + r.h - 8 - gh;
  const surface = gy + gh * 0.3;
  const hk = head ? Math.min(0.32, (gh * 1.1) / 489, (r.h * 0.4) / 489) : 0;
  const top = r.y + (head ? Math.max(30, 282 * hk + 4) : 40);
  const cmPx = (surface - top) / Math.max(s.hl, 1);
  if (glass) {
    const k = gw / 228;
    g.drawImage(scaledSprite(glass, gw, gh + 2 * k, v.dpr, { crop: { x: 77, y: 168, w: 228, h: 452 } }), gx, gy - 2 * k, gw, gh + 2 * k);
    g.fillStyle = withAlpha(liq, 0.5);
    g.fillRect(gx + 6 * k, surface, gw - 12 * k, gy + gh - 16 * k - surface);
  } else {
    g.fillStyle = withAlpha(liq, 0.4);
    g.fillRect(gx, surface, gw, gy + gh - surface);
    segment(v, gx, gy, gx + 4, gy + gh, th.text, 2);
    segment(v, gx + 4, gy + gh, gx + gw - 4, gy + gh, th.text, 2);
    segment(v, gx + gw - 4, gy + gh, gx + gw, gy, th.text, 2);
  }
  const sx = glass ? gx + (gw * 114.5) / 228 : gx + gw * 0.55;
  const sw = 10;
  const bottom = gy + gh - 8;
  const level = surface - s.level * cmPx;
  g.fillStyle = withAlpha(liq, 0.85);
  g.fillRect(sx - sw / 2 + 2, level, sw - 4, bottom - level);
  g.strokeStyle = th.muted;
  g.lineWidth = 1.5;
  g.strokeRect(sx - sw / 2, top, sw, bottom - top);
  if (head) {
    g.save();
    g.translate(sx, top);
    g.scale(-1, 1);
    g.drawImage(fadedHead(head, 512 * hk, v.dpr), -(512 - 371) * hk, -293 * hk, 512 * hk, 512 * hk);
    g.restore();
  } else {
    g.fillStyle = withAlpha(th.series[1]!, 0.3);
    g.beginPath();
    g.ellipse(sx + 30, top - 12, 34, 22, 0, 0, Math.PI * 2);
    g.fill();
  }
  tag(v, `${say(v, 'Mund', 'mouth')}: ${nf(v, P0 - s.hdp)}\u00a0hPa`, sx + 84, top, sx + 14, r.x + r.w - 2);
  for (const f of [0.12, 0.3, 0.85]) arrow(v, gx + gw * f, surface - 34, gx + gw * f, surface - 3, th.series[2]!, 2.5);
  tag(v, `${say(v, 'Luft', 'air')} ${nf(v, P0)}\u00a0hPa`, gx - 60, surface - 18, r.x + 2, gx - 6, th.series[2]!);
  segment(v, sx + 8, level, sx + 44, level, th.text, 1, [3, 3]);
  tag(v, `${v.hidden ? '?' : nf(v, s.level, s.level < 10 ? 1 : 0)}\u00a0cm`, sx + 76, Math.max(level, top + 26), sx + 30, r.x + r.w - 2);
}

/** Größte Saughöhe über dem Unterdruck für die drei Flüssigkeiten. */
function chart(v: View, r: Rect, s: StrawState): void {
  const th = v.th;
  box(v, r);
  const a = axes(v, { x: r.x + 6, y: r.y + 4, w: r.w - 12, h: r.h - 8 }, { xMax: 150, yMax: 160, xTicks: ticks(150, 3), yTicks: ticks(160, 4), xLabel: say(v, 'Unterdruck in hPa', 'underpressure in hPa'), yLabel: say(v, 'höchste Säule in cm', 'highest column in cm') });
  if (v.hidden) return;
  const colour: Record<Liquid, string> = { wasser: th.series[0]!, saft: th.series[3]!, quecksilber: th.muted };
  for (const k of Object.keys(LIQUIDS) as Liquid[]) curve(v, a, (dp) => strawHeight(dp, LIQUIDS[k]) * 100, 0, 150, colour[k], k === s.liquid ? 3.5 : 1.5, k === s.liquid ? [] : [5, 4]);
  if (s.hl <= 160) {
    segment(v, a.plot.x, a.Y(s.hl), a.plot.x + a.plot.w, a.Y(s.hl), th.series[2]!, 2, [8, 4]);
    tag(v, say(v, `Halm ${nf(v, s.hl)}\u00a0cm`, `straw ${nf(v, s.hl)}\u00a0cm`), a.plot.x + a.plot.w, a.Y(s.hl) - 13 < a.plot.y + 6 ? a.Y(s.hl) + 13 : a.Y(s.hl) - 13, a.plot.x + 4, a.plot.x + a.plot.w);
  }
  point(v, a, s.hdp, strawHeight(s.hdp, LIQUIDS[s.liquid]) * 100, th.series[1]!);
}

export function drawStraw(v: View, rect: Rect, s: StrawState): void {
  chips(v, rect.x + 8, rect.y + 6, rect.w - 16, (Object.keys(LIQUIDS) as Liquid[]).map((k) => ({ id: `hfl-${k}`, label: LIQUID_NAMES[k][v.lang === 'de' ? 0 : 1], active: s.liquid === k })));
  const l = layout(v, rect, 38, { a: 0.38, b: 0.23, t: 0.16 });
  scene(v, l.a, s);
  chart(v, l.b, s);
  const max = strawHeight(s.hdp, LIQUIDS[s.liquid]) * 100;
  const drinks = max >= s.hl;
  values(v, l.t, [
    { label: say(v, 'außen − Mund = Δp', 'outside − mouth = Δp'), value: `${nf(v, P0)} − ${nf(v, P0 - s.hdp)} = ${nf(v, s.hdp)}\u00a0hPa` },
    { label: say(v, 'höchste Säule Δp : (ρ · g)', 'highest column Δp / (ρ · g)'), value: `${v.hidden ? '?' : nf(v, max, max < 10 ? 1 : 0)}\u00a0cm`, strong: true },
    { label: say(v, 'Länge des Halms', 'length of the straw'), value: `${nf(v, s.hl)}\u00a0cm` },
  ]);
  const msg = banner(v, l.foot.x, l.foot.y, l.foot.w, {
    tone: v.hidden ? 'info' : drinks ? 'ok' : 'no',
    text: v.hidden
      ? say(v, 'Reicht der Unterdruck, um die Flüssigkeit bis zum Mund zu heben?', 'Is the underpressure enough to lift the liquid to your mouth?')
      : drinks
        ? say(v, 'Du trinkst. Du ziehst aber nicht: Du senkst den Druck im Mund, und die Luft außen drückt die Flüssigkeit hoch.', 'You are drinking. But you do not pull: you lower the pressure in your mouth and the outside air pushes the liquid up.')
        : say(v, `Zu lang: Die Flüssigkeit bleibt nach ${nf(v, max, max < 10 ? 1 : 0)}\u00a0cm stehen. Selbst bei luftleerem Mund hebt die Luft Wasser nur etwa 10\u00a0m.`, `Too long: the liquid stops after ${nf(v, max, max < 10 ? 1 : 0)}\u00a0cm. Even with a perfect vacuum air pressure lifts water only about 10\u00a0m.`),
  });
  photos(v, { x: l.foot.x, y: l.foot.y + msg + 5, w: l.foot.w, h: l.foot.h - msg - 5 }, ['handpump', 'syringes', 'suction']);
}
