/** Ansicht „Aufgaben der Nährstoffe“: Stellen im Körper, an denen ein Nährstoff gebraucht wird. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chip, fit, frame, label, loc, measure, paragraph, split, veil, type PanelView } from '../../../sim-core/bio';
import { TAU, thumbFood } from './draw';
import { FOOD, NUTRIENT, NUTRIENTS, SPOTS, type Nutrient } from './model';

const BODY = { w: 432, h: 630 };

function body(v: PanelView, r: Rect): { P: (x: number, y: number) => [number, number] } {
  const g = v.g;
  const k = Math.min(r.w / BODY.w, r.h / BODY.h);
  const ox = r.x + (r.w - BODY.w * k) / 2;
  const oy = r.y + r.h - BODY.h * k;
  const P = (x: number, y: number): [number, number] => [ox + x * k, oy + y * k];
  const im = v.image('koerper');
  if (im) g.drawImage(im, ox, oy, BODY.w * k, BODY.h * k);
  else {
    g.fillStyle = withAlpha(v.th.series[0]!, 0.2);
    for (const [x, y, rx, ry] of [
      [215, 62, 42, 54],
      [215, 270, 92, 160],
      [215, 430, 70, 60],
      [92, 300, 26, 150],
      [338, 300, 26, 150],
      [180, 540, 32, 100],
      [250, 540, 32, 100],
    ] as const) {
      g.beginPath();
      const [ex, ey] = P(x, y);
      g.ellipse(ex, ey, rx * k, ry * k, 0, 0, TAU);
      g.fill();
    }
  }
  return { P };
}

/** Tasten so breit wie ihr Wort, damit auch „Kohlenhydrate“ Platz hat */
function chips(v: PanelView, x: number, y: number, w: number, on: Nutrient, rows: readonly number[], color: string): number {
  let i = 0;
  rows.forEach((count, row) => {
    const items = NUTRIENTS.slice(i, i + count);
    i += count;
    const need = items.map((id) => measure(v, loc(v, NUTRIENT[id].short), 13, 650) + 18);
    const spare = (w - 7 * (count - 1) - need.reduce((a, b) => a + b, 0)) / count;
    let cx = x;
    items.forEach((id, j) => {
      const r: Rect = { x: cx, y: y + row * 40, w: need[j]! + spare, h: 33 };
      const name = loc(v, NUTRIENT[id].short);
      chip(v, r, name, id === on, color, 13);
      v.hit(`stoff-${id}`, r, name);
      cx += r.w + 7;
    });
  });
  return rows.length * 40 - 7;
}

export function drawDuties(v: PanelView, r: Rect, n: Nutrient): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.42, 0.4);
  const info = NUTRIENT[n];
  const accent = v.th.series[4]!;
  card(v, p, accent);
  const y0 = cardTitle(v, p, T(v, 'Wo wird es gebraucht?', 'Where is it needed?'), accent);
  const m: Rect = { x: p.x + 10, y: y0, w: p.w - 20, h: p.y + p.h - y0 - 8 };
  roundRect(g, m.x, m.y, m.w, m.h, 11);
  const sky = g.createLinearGradient(0, m.y, 0, m.y + m.h);
  sky.addColorStop(0, v.th.dark ? '#1d2836' : '#eef4fa');
  sky.addColorStop(1, v.th.dark ? '#151d28' : '#dfe8f1');
  g.fillStyle = sky;
  g.fill();
  const b = body(v, { x: m.x, y: m.y + 6, w: m.w, h: m.h - 6 });
  if (!v.hide)
    info.duties.forEach((d, i) => {
      const [sx, sy] = SPOTS[d.at];
      const [x, y] = b.P(sx, sy);
      const glow = g.createRadialGradient(x, y, 2, x, y, 26);
      glow.addColorStop(0, withAlpha('#ffb000', 0.75));
      glow.addColorStop(1, withAlpha('#ffb000', 0));
      g.fillStyle = glow;
      g.beginPath();
      g.arc(x, y, 26, 0, TAU);
      g.fill();
      g.beginPath();
      g.arc(x, y, 10, 0, TAU);
      g.fillStyle = accent;
      g.fill();
      g.strokeStyle = '#ffffff';
      g.lineWidth = 2;
      g.stroke();
      label(v, String(i + 1), x, y + 0.5, { size: 12.5, weight: 750, align: 'center', color: '#ffffff' });
    });
  else veil(v, { x: m.x + m.w * 0.2, y: m.y + m.h * 0.36, w: m.w * 0.6, h: Math.min(90, m.h * 0.3) }, T(v, 'Wo?', 'Where?'));

  card(v, q);
  let y = cardTitle(v, q, loc(v, info.name));
  y += chips(v, q.x + 10, y, q.w - 20, n, f.narrow ? [4, 3] : [3, 3, 1], accent) + 10;
  const energy = info.energy ? T(v, `Liefert Energie: etwa ${info.energy} kJ je Gramm`, `Supplies energy: about ${info.energy} kJ per gram`) : T(v, 'Liefert keine Energie', 'Supplies no energy');
  label(v, v.hide ? T(v, 'Liefert es Energie?', 'Does it supply energy?') : energy, q.x + 14, y + 8, { size: fit(v, energy, 13.5, q.w - 28, 700), weight: 700, color: accent });
  y += 24;
  const pics = f.narrow ? 46 : 78;
  const end = q.y + q.h - pics - 10;
  if (v.hide) {
    veil(v, { x: q.x + 12, y, w: q.w - 24, h: end - y - 4 }, T(v, 'Nenne Aufgaben im Körper.', 'Name jobs in the body.'));
  } else {
    const slot = (end - y) / info.duties.length;
    info.duties.forEach((d, i) => {
      const yy = y + i * slot;
      g.beginPath();
      g.arc(q.x + 24, yy + 11, 10, 0, TAU);
      g.fillStyle = accent;
      g.fill();
      label(v, String(i + 1), q.x + 24, yy + 11.5, { size: 12.5, weight: 750, align: 'center', color: '#ffffff' });
      label(v, loc(v, d.title), q.x + 42, yy + 11, { size: fit(v, loc(v, d.title), 14, q.w - 56, 650), weight: 650 });
      paragraph(v, loc(v, d.text), q.x + 42, yy + 21, q.w - 56, { size: f.narrow ? 12.5 : 13.5, maxH: slot - 22 });
    });
  }
  // Beispiele
  const note = T(v, 'Steckt zum Beispiel in:', 'Found for example in:');
  label(v, note, q.x + 14, end + 10, { size: 12.5, color: v.th.muted });
  const side = pics - 14;
  info.foods.forEach((id, i) => {
    const x = q.x + 14 + i * ((q.w - 28) / 3);
    thumbFood(v, id, x + side / 2, end + 18 + side / 2, side);
    const s = loc(v, FOOD[id].short);
    const room = (q.w - 28) / 3 - side - 6;
    label(v, s, x + side + 4, end + 18 + side / 2, { size: fit(v, s, 12.5, room) });
  });
}
