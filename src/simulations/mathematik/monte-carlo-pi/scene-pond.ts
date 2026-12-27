/** „Teich ausmessen“: gezeichnetes Luftbild mit Wiese, Teich und Zufallspunkten. */
import { pointInPolygon, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { MEADOW_AREA, MEADOW_H, MEADOW_W, meadowPoints, pondOutline, polygonArea, pondEstimate, type Point } from './model';
import { card, label, marker, para, tone, type View } from './ui';

export interface PondState {
  shape: number;
  points: number;
  seed: number;
  /** Zahl der schon gefallenen Punkte (Abspielen). */
  shown: number;
  truth: boolean;
  /** Ergebnisse verdeckt (Aufgabenlink). */
  veiled: boolean;
}

export function pondData(shape: number, points: number, seed: number): { outline: Point[]; pts: Point[]; inside: boolean[]; area: number } {
  const outline = pondOutline(shape);
  const pts = meadowPoints(points, seededRandom(seed * 7919 + shape));
  const inside = pts.map(([x, y]) => pointInPolygon(x, y, outline));
  return { outline, pts, inside, area: polygonArea(outline) };
}

function meadow(v: View, r: Rect, outline: readonly Point[]): void {
  const g = v.g;
  const th = v.th;
  const s = r.w / MEADOW_W;
  const X = (x: number) => r.x + x * s;
  const Y = (y: number) => r.y + r.h - y * s;
  const grass = tone(th.series[2]!, th.dark ? -0.35 : 0.42);
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  g.fillStyle = grass;
  g.fillRect(r.x, r.y, r.w, r.h);
  // Mähstreifen
  for (let i = 0; i < 10; i += 2) {
    g.fillStyle = withAlpha(th.series[2]!, 0.09);
    g.fillRect(X(i * 10), r.y, 10 * s, r.h);
  }
  // Grasbüschel und Blumen
  const rnd = seededRandom(41);
  g.lineWidth = 1;
  for (let i = 0; i < 260; i++) {
    const x = rnd() * r.w + r.x;
    const y = rnd() * r.h + r.y;
    g.strokeStyle = withAlpha(tone(th.series[2]!, rnd() > 0.5 ? -0.35 : 0.2), 0.55);
    g.beginPath();
    g.moveTo(x - 3, y - 3);
    g.lineTo(x, y);
    g.lineTo(x + 2, y - 4);
    g.stroke();
  }
  for (let i = 0; i < 30; i++) {
    g.fillStyle = tone(th.series[rnd() > 0.5 ? 3 : 4]!, 0.55);
    g.beginPath();
    g.arc(rnd() * r.w + r.x, rnd() * r.h + r.y, Math.max(1, 0.45 * s), 0, Math.PI * 2);
    g.fill();
  }
  const trace = () => {
    g.beginPath();
    outline.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
    g.closePath();
  };
  // Sandufer, Wasser mit dunkler Mitte
  g.lineJoin = 'round';
  trace();
  g.strokeStyle = tone(th.series[3]!, th.dark ? -0.3 : 0.55);
  g.lineWidth = Math.max(2, 2.6 * s);
  g.stroke();
  const water = g.createRadialGradient(X(49), Y(41), 0, X(49), Y(41), Math.max(1, 34 * s));
  water.addColorStop(0, tone(th.series[0]!, -0.2));
  water.addColorStop(1, tone(th.series[5]!, th.dark ? -0.05 : 0.2));
  trace();
  g.fillStyle = water;
  g.fill();
  g.strokeStyle = tone(th.series[0]!, -0.35);
  g.lineWidth = 1.5;
  g.stroke();
  // Wellen und Seerosen innerhalb des Teichs
  g.save();
  trace();
  g.clip();
  const deco = seededRandom(5);
  g.strokeStyle = 'rgba(255,255,255,0.28)';
  g.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const x = X(deco() * 100);
    const y = Y(deco() * 80);
    g.beginPath();
    g.arc(x, y, 3.5 * s, Math.PI * 1.15, Math.PI * 1.85);
    g.stroke();
  }
  for (let i = 0; i < 14; i++) {
    const x = X(30 + deco() * 40);
    const y = Y(28 + deco() * 26);
    const rr = Math.max(0, (1 + deco()) * s);
    g.fillStyle = tone(th.series[2]!, -0.05);
    g.beginPath();
    g.moveTo(x, y);
    g.arc(x, y, rr, 0.5, Math.PI * 2 - 0.1);
    g.fill();
  }
  g.restore();
  // Bäume in den Ecken
  for (const [tx, ty, tr] of [[6, 73, 5], [13, 76, 3.5], [93, 8, 5.5], [95, 71, 3.8], [7, 7, 3.6]] as const) {
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.beginPath();
    g.arc(X(tx) + tr * s * 0.35, Y(ty) + tr * s * 0.45, tr * s, 0, Math.PI * 2);
    g.fill();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g.fillStyle = tone(th.series[2]!, -0.3 + (i % 3) * 0.07);
      g.beginPath();
      g.arc(X(tx) + Math.cos(a) * tr * s * 0.5, Y(ty) + Math.sin(a) * tr * s * 0.5, tr * s * 0.65, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = tone(th.series[2]!, -0.05);
    g.beginPath();
    g.arc(X(tx) - tr * s * 0.2, Y(ty) - tr * s * 0.25, tr * s * 0.55, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

export function drawPond(v: View, r: Rect, s: PondState, data: ReturnType<typeof pondData>): void {
  const g = v.g;
  const th = v.th;
  const wide = r.w >= 560 || r.w > r.h * 1.25;
  const panelW = wide ? Math.max(210, r.w * 0.32) : r.w;
  const panelH = wide ? r.h : Math.max(190, r.h - ((r.w - 4) * MEADOW_H) / MEADOW_W - 30);
  const area = wide ? { x: r.x + 16, y: r.y + 20, w: r.w - panelW - 28, h: r.h - 46 } : { x: r.x + 2, y: r.y + 20, w: r.w - 4, h: r.h - panelH - 28 };
  const w = Math.max(0, Math.min(area.w, (area.h * MEADOW_W) / MEADOW_H));
  const h = (w * MEADOW_H) / MEADOW_W;
  const field: Rect = { x: area.x + (area.w - w) / 2, y: area.y + (area.h - h) / 2, w, h };
  if (w > 40) {
    meadow(v, field, data.outline);
    g.strokeStyle = th.axis;
    g.lineWidth = 2;
    g.strokeRect(field.x, field.y, field.w, field.h);
    const radius = Math.max(2, Math.min(4.5, w / (s.points > 800 ? 210 : 130)));
    const shown = Math.min(s.shown, data.pts.length);
    for (let i = 0; i < shown; i++) {
      const [x, y] = data.pts[i]!;
      const inside = data.inside[i]!;
      g.beginPath();
      marker(g, field.x + (x / MEADOW_W) * w, field.y + h - (y / MEADOW_H) * h, radius, inside);
      g.fillStyle = inside ? th.bg : th.series[1]!;
      g.fill();
      g.strokeStyle = inside ? th.series[0]! : th.bg;
      g.lineWidth = inside ? 1.6 : 0.8;
      g.stroke();
    }
    const caption = wide ? `${v.fmt.num(MEADOW_W, 0)} m` : `${v.fmt.num(MEADOW_W, 0)} m × ${v.fmt.num(MEADOW_H, 0)} m`;
    label(v, caption, field.x + field.w / 2, field.y - 6, field.w, { size: 13, weight: 700, color: th.muted, align: 'center' });
    if (wide) {
      g.save();
      g.translate(field.x - 7, field.y + field.h / 2);
      g.rotate(-Math.PI / 2);
      label(v, `${v.fmt.num(MEADOW_H, 0)} m`, 0, 0, field.h, { size: 13, weight: 700, color: th.muted, align: 'center' });
      g.restore();
    }
  }
  const shown = Math.min(s.shown, data.pts.length);
  let k = 0;
  for (let i = 0; i < shown; i++) if (data.inside[i]) k++;
  const panel: Rect = wide ? { x: r.x + r.w - panelW, y: r.y, w: panelW, h: r.h } : { x: r.x, y: r.y + r.h - panelH, w: r.w, h: panelH };
  const inner = card(v, panel, v.say('Teichfläche schätzen', 'Estimating the pond'));
  const cx = inner.x + inner.w / 2;
  const hidden = s.veiled;
  const nn = v.fmt.num(shown, 0);
  const kk = v.fmt.num(k, 0);
  const rows: { t: string; size: number; weight?: number; color?: string }[] = [
    { t: v.say(`${kk} von ${nn} Punkten im Wasser`, `${kk} of ${nn} points in water`), size: 15, weight: 700 },
    { t: v.say(`Wiese: 100 m · 80 m = ${v.fmt.num(MEADOW_AREA, 0)} m²`, `Meadow: 100 m × 80 m = ${v.fmt.num(MEADOW_AREA, 0)} m²`), size: 13, color: th.muted },
    { t: v.say('Teich ≈ Anteil im Wasser · Wiese', 'Pond ≈ share in water × meadow'), size: 13, color: th.muted },
    { t: v.say(`${kk} : ${nn} · ${v.fmt.num(MEADOW_AREA, 0)} m²`, `${kk} ÷ ${nn} × ${v.fmt.num(MEADOW_AREA, 0)} m²`), size: 18, weight: 650 },
  ];
  const step = Math.min(34, Math.max(18, (inner.h - 60) / 5.4));
  let y = inner.y + step * 0.7 + Math.max(0, (inner.h - step * 7.4) / 2);
  for (const row of rows) {
    label(v, row.t, cx, y, inner.w, { size: row.size, weight: row.weight, color: row.color, align: 'center' });
    y += step;
  }
  const est = pondEstimate(k, shown);
  label(v, hidden || !shown ? '≈ ? m²' : `≈ ${v.fmt.num(est, 0)} m²`, cx, y + 8, inner.w, { size: Math.min(34, step * 1.3), weight: 800, color: th.series[0]!, align: 'center' });
  y += step * 1.25 + 8;
  if (s.truth && !hidden && y + 36 < inner.y + inner.h + 8) {
    roundRect(g, inner.x, y - 8, inner.w, Math.min(44, inner.y + inner.h - y + 10), 8);
    g.fillStyle = withAlpha(th.series[2]!, 0.14);
    g.fill();
    label(v, v.say(`Wahre Fläche: ${v.fmt.num(data.area, 0)} m²`, `True area: ${v.fmt.num(data.area, 0)} m²`), cx, y + 10, inner.w - 12, { size: 15, weight: 700, color: th.series[2]!, align: 'center' });
    if (shown) label(v, v.say(`Abweichung: ${v.fmt.num(Math.abs(est - data.area), 0)} m²`, `Deviation: ${v.fmt.num(Math.abs(est - data.area), 0)} m²`), cx, y + 29, inner.w - 12, { size: 12.5, color: th.muted, align: 'center' });
  } else if (!s.truth && y + 20 < inner.y + inner.h) para(v, v.say('Wahre Fläche: erst schätzen, dann aufdecken.', 'True area: estimate first, then reveal.'), inner.x, y - 6, inner.w, { size: 12, color: th.muted, align: 'center', maxLines: 2 });
}
