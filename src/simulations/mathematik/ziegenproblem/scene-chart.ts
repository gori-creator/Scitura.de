/** „Viele Spiele simulieren“: Säulen der Gewinnanteile und Verlauf. */
import { roundRect, withAlpha, type Plot, type Rect } from '../../../sim-core';
import { label, type View } from './ui';

export const isWide = (w: number, h: number): boolean => w >= 480 && w / h > 1.2;
export const chartRegion = (w: number, h: number): Rect =>
  isWide(w, h) ? { x: w * 0.4 + 8, y: 12, w: w * 0.6 - 20, h: h - 24 } : { x: 8, y: h * 0.45, w: w - 16, h: h * 0.55 - 12 };

export interface SimState {
  doors: number;
  games: number;
  stayWins: number;
  switchWins: number;
  stayHistory: readonly number[];
  switchHistory: readonly number[];
  theory: { stay: number; switch: number };
  /** Moderation rät */
  guess: boolean;
}

export function drawSimulation(v: View, plot: Plot, w: number, h: number, s: SimState): void {
  const g = v.g;
  const th = v.th;
  const wide = isWide(w, h);
  const bars: Rect = wide ? { x: 16, y: 16, w: w * 0.4 - 24, h: h - 32 } : { x: 16, y: 10, w: w - 32, h: h * 0.42 };
  const values = [s.games ? s.stayWins / s.games : 0, s.games ? s.switchWins / s.games : 0];
  const names = [v.say('Bleiben', 'Stay'), v.say('Wechseln', 'Switch')];
  const colors = [th.series[1]!, th.series[0]!];
  const top = bars.y + 40;
  const bottom = bars.y + bars.h - 30;
  label(v, `${v.say('Gewinnanteil', 'Share of wins')} · ${v.fmt.num(s.games, 0)} ${v.say('Spiele', 'games')}`, bars.x + bars.w / 2, bars.y + 14, bars.w, { size: 14, weight: 700, align: 'center' });
  const slot = bars.w / 2;
  values.forEach((value, i) => {
    const bw = Math.min(110, slot * 0.6);
    const x = bars.x + slot * i + (slot - bw) / 2;
    const bh = (bottom - top) * value;
    // Säule als plastischer Balken
    g.fillStyle = withAlpha(colors[i]!, 0.1);
    roundRect(g, x, top, bw, bottom - top, 8);
    g.fill();
    const grad = g.createLinearGradient(x, 0, x + bw, 0);
    grad.addColorStop(0, withAlpha(colors[i]!, 0.75));
    grad.addColorStop(0.35, colors[i]!);
    grad.addColorStop(1, withAlpha(colors[i]!, 0.6));
    g.fillStyle = grad;
    roundRect(g, x, bottom - Math.max(1, bh), bw, Math.max(1, bh), 6);
    g.fill();
    let ty = bottom;
    if (!v.veiled) {
      ty = bottom - (bottom - top) * (i === 0 ? s.theory.stay : s.theory.switch);
      g.strokeStyle = th.text;
      g.setLineDash([5, 4]);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x - 6, ty);
      g.lineTo(x + bw + 6, ty);
      g.stroke();
      g.setLineDash([]);
    }
    // Wert über Säule und gestrichelter Linie, damit sie ihn nicht durchstreicht
    label(v, s.games ? `${v.fmt.fixed(value * 100, 1)} %` : '–', x + bw / 2, Math.min(bottom - bh, ty) - 7, slot, { size: 16, weight: 800, align: 'center' });
    label(v, names[i]!, x + bw / 2, bottom + 18, slot, { size: 14, weight: 700, color: colors[i]!, align: 'center' });
  });
  g.strokeStyle = th.axis;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(bars.x, bottom + 0.5);
  g.lineTo(bars.x + bars.w, bottom + 0.5);
  g.stroke();

  plot.begin();
  plot.grid({ minor: false });
  plot.axes();
  if (!v.veiled) {
    plot.hline(s.theory.stay, { color: th.series[1], width: 1.5, dash: [6, 5] });
    plot.hline(s.theory.switch, { color: th.series[0], width: 1.5, dash: [6, 5] });
  }
  const n = s.stayHistory.length;
  if (n > 0) {
    const step = Math.max(1, Math.floor(n / Math.max(50, plot.rect.w)));
    const stay: [number, number][] = [];
    const sw: [number, number][] = [];
    for (let i = 0; i < n; i += step) {
      stay.push([i + 1, s.stayHistory[i]!]);
      sw.push([i + 1, s.switchHistory[i]!]);
    }
    stay.push([n, s.stayHistory[n - 1]!]);
    sw.push([n, s.switchHistory[n - 1]!]);
    plot.polyline(stay, { color: th.series[1], width: 2.5 });
    plot.polyline(sw, { color: th.series[0], width: 2.5 });
  }
  if (!v.veiled) {
    const rx = plot.rect.x + plot.rect.w - 6;
    const m = s.doors - 1;
    plot.textPx(rx, plot.py(s.theory.switch), s.guess ? `${names[0]} = ${names[1]}: 1/2` : `${names[1]}: ${m}/${s.doors}`, { color: th.series[0], weight: 'bold', size: 13, align: 'right', offset: [0, -8] });
    const below = s.theory.stay > 0.2;
    if (!s.guess)
      plot.textPx(rx, plot.py(s.theory.stay), `${names[0]}: 1/${s.doors}`, { color: th.series[1], weight: 'bold', size: 13, align: 'right', baseline: below ? 'top' : 'alphabetic', offset: [0, below ? 8 : -8] });
  }
  if (!n) {
    const cx = plot.rect.x + plot.rect.w / 2;
    label(v, v.say('Starte Spiele mit den Knöpfen.', 'Start games with the buttons.'), cx, plot.rect.y + plot.rect.h / 2 - (v.veiled ? 0 : 6), plot.rect.w - 10, { size: 13, color: th.muted, align: 'center' });
  }
  plot.end();
  if (!wide) {
    g.strokeStyle = withAlpha(th.muted, 0.3);
    g.beginPath();
    g.moveTo(0, h * 0.45 - 4);
    g.lineTo(w, h * 0.45 - 4);
    g.stroke();
  }
}
