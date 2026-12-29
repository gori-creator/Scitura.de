/** Ansicht „Du regelst“: selbst Insulin oder Glucagon freisetzen und den Wert im Bereich halten. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chart, chip, clipTo, curve, fit, frame, label, lineIcon, legend, paragraph, type PanelView } from '../../../sim-core/bio';
import { GAME_HIGH, GAME_LOW, GAME_MEALS, GAME_MINUTES, GAME_SPORT, shareInRange, type Game, type Series } from './model';
import { drawParticle, particleColor, particleLegend } from './parts';
import { band, mealIcon } from './scene-tag';

export interface HandState {
  game: Game;
  auto: Series;
}

/** Stück Blutbahn mit Teilchen nach den aktuellen Mengen */
function tube(v: PanelView, r: Rect, G: number, ins: number, glu: number, time: number): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, r.h / 2);
  const gr = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  const c = v.th.series[1]!;
  gr.addColorStop(0, withAlpha(c, 0.45));
  gr.addColorStop(0.5, withAlpha(c, 0.16));
  gr.addColorStop(1, withAlpha(c, 0.45));
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = withAlpha(c, 0.8);
  g.lineWidth = 1.5;
  g.stroke();
  g.clip();
  const put = (id: 'glucose' | 'insulin' | 'glukagon', n: number, row: number, speed: number) => {
    for (let i = 0; i < n; i++) {
      const u = (i * 0.618 + time * speed) % 1;
      const yy = r.y + r.h * (row + 0.24 * Math.sin(i * 2.4));
      drawParticle(v, id, r.x + u * r.w, yy, Math.min(5.5, r.h * 0.12));
    }
  };
  put('glucose', Math.round(G / 8), 0.5, 0.07);
  put('insulin', Math.round(ins * 3), 0.33, 0.09);
  put('glukagon', Math.round(glu * 3), 0.7, 0.085);
  g.restore();
}

export function drawHand(v: PanelView, r: Rect, s: HandState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const cw = f.narrow ? full : Math.round((full - gap) * 0.62);
  const ch = f.narrow ? Math.round((H - gap) * 0.47) : H;
  const game = s.game;
  const done = game.t >= GAME_MINUTES;
  const c = particleColor(v, 'glucose');
  const max = Math.max(200, Math.ceil(Math.max(...game.G) / 50) * 50);
  const cr: Rect = { x: pad, y: pad, w: cw, h: ch };
  const a = chart(v, cr, { title: v.tr('handTitle'), short: v.tr('handShort'), accent: c, x1: GAME_MINUTES / 60, y1: max, xTicks: [0, 1, 2, 3, 4, 5, 6], yTicks: [0, 50, 100, 150, 200, 250, 300, 350].filter((q) => q <= max), xLabel: v.tr('axH'), yLabel: v.tr('axG'), extraTop: done ? 18 : 0 });
  band(v, a);
  const g = v.g;
  // Mahlzeiten und Bewegung
  g.save();
  g.fillStyle = withAlpha(v.th.series[3]!, 0.14);
  g.fillRect(a.X(GAME_SPORT[0] / 60), a.top, a.X(GAME_SPORT[1] / 60) - a.X(0), a.bottom - a.top);
  g.restore();
  const icon = Math.min(30, (a.bottom - a.top) * 0.2);
  for (const [t] of GAME_MEALS) mealIcon(v, 'essen', a.X(t / 60), a.bottom - icon / 2 - 3, icon);
  mealIcon(v, 'sport', a.X((GAME_SPORT[0] + GAME_SPORT[1] / 2) / 60), a.bottom - icon / 2 - 3, icon);
  if (done) {
    curve(v, a, GAME_MINUTES / 60, (x) => s.auto.G[Math.round(x * 60)]!, v.th.series[0]!, { width: 2.2, dash: [7, 5] });
    legend(v, [
      { text: v.tr('you'), icon: lineIcon(v, c) },
      { text: v.tr('auto'), icon: lineIcon(v, v.th.series[0]!, [5, 3]) },
    ], Math.max(a.left + 100, a.right - 170), a.top - 30, 170);
  }
  g.save();
  g.beginPath();
  g.rect(a.left, a.top - 6, a.right - a.left, a.bottom - a.top + 6);
  g.clip();
  g.beginPath();
  game.G.forEach((val, i) => g.lineTo(a.X(i / 60), a.Y(val)));
  g.strokeStyle = c;
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.stroke();
  g.restore();
  const now = game.G[game.G.length - 1]!;
  g.beginPath();
  g.arc(a.X(game.t / 60), a.Y(now), 6, 0, Math.PI * 2);
  g.fillStyle = c;
  g.fill();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 2;
  g.stroke();
  for (const m of game.marks) drawParticle(v, m.kind === 'insulin' ? 'insulin' : 'glukagon', a.X(m.t / 60), a.top + (m.kind === 'insulin' ? 2 : 14), 5);

  const info: Rect = f.narrow ? { x: pad, y: pad + ch + gap, w: full, h: H - ch - gap } : { x: pad + cw + gap, y: pad, w: full - cw - gap, h: H };
  card(v, info, c);
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    const tall = info.h > 340;
    let y = info.y + (tall ? 26 : 20);
    const level = now > GAME_HIGH ? 'high' : now < GAME_LOW ? 'low' : 'ok';
    const big = `${v.fmt.num(now, 0)} mg/dL`;
    label(v, big, x, y, { size: tall ? 28 : 22, weight: 750 });
    const state = v.tr(`lv_${level}`);
    label(v, state, x + w, y, { size: fit(v, state, 14, w * 0.42, 700), weight: 700, align: 'right', color: level === 'ok' ? v.th.series[2] : v.th.series[1] });
    y += tall ? 30 : 22;
    const th = tall ? 46 : 34;
    tube(v, { x, y, w, h: th }, now, game.insulin, game.glucagon, v.still ? 1.3 : v.time);
    y += th + 8;
    y += particleLegend(v, ['glucose', 'insulin', 'glukagon'], x, y - 4, w) + 2;
    const half = (w - 8) / 2;
    const bh = 34;
    const bi = { x, y, w: half, h: bh };
    const bg = { x: x + half + 8, y, w: half, h: bh };
    chip(v, bi, v.tr('btnIns'), !done, particleColor(v, 'insulin'), 13);
    chip(v, bg, v.tr('btnGlu'), !done, particleColor(v, 'glukagon'), 13);
    v.hit('p_insulin', bi, v.tr('btnIns'));
    v.hit('p_glucagon', bg, v.tr('btnGlu'));
    y += bh + 16;
    const share = Math.round(shareInRange(game.G) * 100);
    const score = done ? v.tr('handDone', { p: share, a: Math.round(shareInRange(s.auto.G) * 100) }) : game.t === 0 ? v.tr('handStart') : v.tr('handScore', { p: share });
    y += paragraph(v, score, x, y - 8, w, { size: 13.5, weight: 650, maxH: info.y + info.h - y - 20 }) + 4;
    const warn = v.tr('gameOnly');
    const warnH = paragraph(v, warn, x, 0, w, { size: 12, draw: false });
    const room = info.y + info.h - 8 - warnH - y;
    if (room > 34) paragraph(v, v.tr('handHow'), x, y - 6, w, { size: 13, maxH: room });
    paragraph(v, warn, x, info.y + info.h - 6 - warnH, w, { size: 12, color: v.th.muted, weight: 650 });
  });
}
