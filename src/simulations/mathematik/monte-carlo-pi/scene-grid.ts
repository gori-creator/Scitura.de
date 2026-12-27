/** „Raster oder Zufall?“: gleich viele Punkte, drei Arten der Verteilung. */
import { seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { BIAS, estimatePi, gridPoints, quarterHits, randomPoints, type Point } from './model';
import { card, label, marker, para, type View } from './ui';

export function gridData(m: number, seed: number): Point[][] {
  const n = m * m;
  return [gridPoints(m), randomPoints(n, seededRandom(seed * 331 + 7)), randomPoints(n, seededRandom(seed * 331 + 2), BIAS)];
}

export function drawGrid(v: View, r: Rect, data: Point[][], veiled: boolean): void {
  const g = v.g;
  const th = v.th;
  const n = data[0]!.length;
  const titles = [v.say('Gitter', 'Grid'), v.say('Zufall', 'Chance'), v.say('Schiefer Zufall', 'Biased chance')];
  const notes = [v.say('regelmäßig', 'regular'), v.say('gleichmäßig verteilt', 'evenly spread'), v.say('liebt die Ecke unten links', 'favours the lower left corner')];
  const accents = [th.series[2]!, th.series[0]!, th.series[1]!];
  const wide = r.w >= 560;
  const foot = 40;
  const cell = wide ? (r.w - 16) / 3 : (r.h - foot - 16) / 3;
  data.forEach((pts, i) => {
    // Karte nur so hoch wie ihr Inhalt, mittig auf der Bühne
    const tall = Math.min(r.h - foot, cell + 116);
    const top = r.y + (r.h - foot - tall) / 2;
    const box: Rect = wide ? { x: r.x + i * (cell + 8), y: top, w: cell, h: tall } : { x: r.x, y: r.y + i * (cell + 8), w: r.w, h: cell };
    const inner = card(v, box, titles[i], accents[i]);
    const side = Math.max(0, wide ? Math.min(inner.w, inner.h - 86) : Math.min(inner.h, inner.w * 0.54));
    const q: Rect = { x: wide ? inner.x + (inner.w - side) / 2 : inner.x, y: inner.y + (wide ? 2 : 0), w: side, h: side };
    const k = quarterHits(pts);
    if (side > 20) {
      g.save();
      g.beginPath();
      g.rect(q.x, q.y, q.w, q.h);
      g.clip();
      g.fillStyle = th.bg;
      g.fillRect(q.x, q.y, q.w, q.h);
      g.beginPath();
      g.moveTo(q.x, q.y + q.h);
      g.arc(q.x, q.y + q.h, q.w, -Math.PI / 2, 0);
      g.fillStyle = withAlpha(th.series[0]!, 0.09);
      g.fill();
      const rad = Math.max(0.6, Math.min(3, (side / Math.sqrt(n)) * 0.28));
      for (const hit of [true, false]) {
        g.fillStyle = hit ? th.series[0]! : th.series[1]!;
        g.beginPath();
        for (const [x, y] of pts) if (x * x + y * y <= 1 === hit) marker(g, q.x + x * q.w, q.y + (1 - y) * q.h, rad, hit);
        g.fill();
      }
      g.beginPath();
      g.arc(q.x, q.y + q.h, q.w, -Math.PI / 2, 0);
      g.strokeStyle = th.series[0]!;
      g.lineWidth = 2;
      g.stroke();
      g.restore();
      g.strokeStyle = th.axis;
      g.lineWidth = 1.5;
      g.strokeRect(q.x, q.y, q.w, q.h);
    }
    const tx = wide ? inner.x + inner.w / 2 : q.x + q.w + (inner.x + inner.w - q.x - q.w) / 2;
    const tw = wide ? inner.w : inner.x + inner.w - q.x - q.w - 8;
    const ty = wide ? q.y + q.h + 20 : q.y + side / 2 - 28;
    const est = veiled ? '?' : v.fmt.fixed(estimatePi(k, n), 3);
    label(v, v.say(`${v.fmt.num(k, 0)} von ${v.fmt.num(n, 0)} im Kreis`, `${v.fmt.num(k, 0)} of ${v.fmt.num(n, 0)} inside`), tx, ty, tw, { size: 13, color: th.muted, align: 'center' });
    label(v, `π ≈ ${est}`, tx, ty + 32, tw, { size: 25, weight: 800, color: accents[i], align: 'center' });
    para(v, notes[i]!, tx - tw / 2, ty + 38, tw, { size: 12, color: th.muted, align: 'center', maxLines: 2 });
  });
  para(v, v.say('Nur gleichmäßig verteilte Punkte liefern π. Sonst ist der Wert falsch, auch mit sehr vielen Punkten.', 'Only evenly spread points give π. Otherwise the value is wrong, even with very many points.'), r.x + 4, wide ? r.y + (r.h - foot + Math.min(r.h - foot, cell + 116)) / 2 + 8 : r.y + r.h - foot + 4, r.w - 8, { size: 13, weight: 700, align: 'center', maxLines: 2 });
}
