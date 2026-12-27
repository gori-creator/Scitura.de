/** „Kugel“: Zufallspunkte im Würfel, Anteil in der Einkugel; drehbar. */
import { mesh3d, seededRandom, withAlpha, type Rect, type Vec3, type View3D } from '../../../sim-core';
import { ballEstimate, insideBall } from './model';
import { card, label, marker, para, type View } from './ui';

export function ballData(count: number, seed: number): { pts: Vec3[]; inside: boolean[] } {
  const rnd = seededRandom(seed * 613 + 5);
  const pts = Array.from({ length: count }, (): Vec3 => [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1]);
  return { pts, inside: pts.map(([x, y, z]) => insideBall(x, y, z)) };
}

export function ballLayout(w: number, h: number): { scene: Rect; panel: Rect } {
  if (w >= 560) {
    const pw = Math.max(220, w * 0.34);
    return { scene: { x: 6, y: 6, w: Math.max(1, w - pw - 18), h: Math.max(1, h - 12) }, panel: { x: w - pw - 6, y: 6, w: pw, h: h - 12 } };
  }
  const ph = Math.max(200, h * 0.38);
  return { scene: { x: 4, y: 4, w: w - 8, h: Math.max(1, h - ph - 12) }, panel: { x: 6, y: h - ph - 4, w: w - 12, h: ph } };
}

export function drawBall(v: View, view: View3D, data: ReturnType<typeof ballData>, o: { shown: number; panel: Rect; veiled: boolean }): void {
  const th = v.th;
  const shown = Math.min(o.shown, data.pts.length);
  view.setScene({ target: [0, 0, 0], radius: 1.75 });
  view.begin();
  const box = mesh3d.box([-1, -1, -1], [1, 1, 1]);
  const corners = box.vertices;
  for (const a of corners)
    for (const b of corners) {
      const diff = [0, 1, 2].filter((i) => a[i] !== b[i]).length;
      if (diff === 1 && a < b) view.segment(a, b, { color: th.axis, width: 1.5 });
    }
  // Kugel: drei Großkreise und ein durchscheinender Umriss
  view.custom([0, 0, 0], (g) => {
    const [cx, cy] = view.toPx([0, 0, 0]);
    const rr = Math.max(0, view.pixelsPerUnit([0, 0, 0]) * 1.01);
    const grad = g.createRadialGradient(cx - rr * 0.35, cy - rr * 0.4, rr * 0.05, cx, cy, Math.max(0.1, rr));
    grad.addColorStop(0, withAlpha(th.series[0]!, 0.08));
    grad.addColorStop(1, withAlpha(th.series[0]!, 0.28));
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, rr, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = th.series[0]!;
    g.lineWidth = 2;
    g.stroke();
  });
  for (const normal of [[0, 0, 1], [1, 0, 0], [0, 1, 0]] as const) {
    view.polyline(mesh3d.circle([0, 0, 0], normal, 1, 64), { closed: true, color: withAlpha(th.series[0]!, 0.6), width: 1.3 });
  }
  const size = Math.max(1.4, Math.min(3.6, Math.sqrt(o.panel.w * 40) / Math.sqrt(Math.max(1, shown)) ));
  for (let i = 0; i < shown; i++) {
    const p = data.pts[i]!;
    const inside = data.inside[i]!;
    const q = view.project(p);
    const rad = Math.max(0, size * q.k);
    view.custom(p, (g) => {
      g.fillStyle = inside ? th.series[0]! : th.series[1]!;
      g.beginPath();
      marker(g, q.x, q.y, rad, inside);
      g.fill();
    });
  }
  view.end();
  let k = 0;
  for (let i = 0; i < shown; i++) if (data.inside[i]) k++;
  const inner = card(v, o.panel, v.say('Kugel im Würfel', 'Ball inside a cube'));
  const cx = inner.x + inner.w / 2;
  const step = Math.min(34, Math.max(19, (inner.h - 40) / 5.2));
  let y = inner.y + step * 0.7 + Math.max(0, (inner.h - step * 6.6) / 2);
  const row = (t: string, size2: number, weight = 400, color = th.text) => {
    label(v, t, cx, y, inner.w, { size: size2, weight, color, align: 'center' });
    y += step;
  };
  const nn = v.fmt.num(shown, 0);
  const kk = v.fmt.num(k, 0);
  row(v.say(`${kk} von ${nn} Punkten in der Kugel`, `${kk} of ${nn} points in the ball`), 15, 700);
  row(v.say('Kugel : Würfel = π : 6', 'ball : cube = π : 6'), 13.5, 600, th.muted);
  row(v.say(`π ≈ 6 · ${kk} : ${nn}`, `π ≈ 6 × ${kk} ÷ ${nn}`), 18, 650);
  label(v, o.veiled || !shown ? 'π ≈ ?' : `π ≈ ${v.fmt.fixed(ballEstimate(k, shown), 3)}`, cx, y + 8, inner.w, { size: Math.min(34, step * 1.3), weight: 800, color: th.series[0]!, align: 'center' });
  y += step * 1.2 + 4;
  if (y + 30 < inner.y + inner.h) para(v, v.say('Die Kugel füllt nur etwa die Hälfte des Würfels.', 'The ball fills only about half of the cube.'), inner.x, y, inner.w, { size: 12, color: th.muted, align: 'center', maxLines: 2 });
}
