/** Ansicht „Ins Dunkle gehen“: Leuchtpunkte im dunklen Raum und die Schwellenkurve mit Knick. */
import { roundRect, withAlpha, mixColor, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, chip, curve, fit, handle, label, legend, lineIcon, paragraph, split, frame, T, veil, type PanelView } from '../../../sim-core/bio';
import { ball, TAU } from './draw';
import { coneThreshold, KINK, KINK_TOL, rodThreshold, SPOTS, T_ADAPT, threshold } from './model';

const HUES = [1, 3, 2, 4, 0, 5] as const;

function drawRoom(v: PanelView, r: Rect, t: number): void {
  const g = v.g;
  card(v, r, v.th.series[4]!);
  const y0 = cardTitle(v, r, T(v, 'Im dunklen Raum', 'In the dark room'), v.th.series[4]!);
  const footer = 46;
  const q: Rect = { x: r.x + 10, y: y0, w: r.w - 20, h: r.y + r.h - y0 - footer };
  g.save();
  roundRect(g, q.x, q.y, q.w, q.h, 10);
  g.clip();
  const sky = g.createLinearGradient(0, q.y, 0, q.y + q.h);
  sky.addColorStop(0, '#0a1222');
  sky.addColorStop(1, '#141d30');
  g.fillStyle = sky;
  g.fillRect(q.x, q.y, q.w, q.h);
  // Boden
  g.fillStyle = '#0c1220';
  g.beginPath();
  g.moveTo(q.x, q.y + q.h * 0.86);
  g.bezierCurveTo(q.x + q.w * 0.3, q.y + q.h * 0.76, q.x + q.w * 0.65, q.y + q.h * 0.95, q.x + q.w, q.y + q.h * 0.82);
  g.lineTo(q.x + q.w, q.y + q.h);
  g.lineTo(q.x, q.y + q.h);
  g.fill();
  const cols = 3;
  const rows = 2;
  const thr = threshold(t);
  const rad = Math.max(9, Math.min(q.w / cols / 4, q.h / rows / 4.4, 22));
  SPOTS.forEach((lv, i) => {
    const x = q.x + (q.w * ((i % cols) + 0.5)) / cols;
    const y = q.y + (q.h * 0.82 * (Math.floor(i / cols) + 0.45)) / rows;
    const seen = !v.hide && lv >= thr;
    const colored = lv >= coneThreshold(t);
    const base = colored ? v.th.series[HUES[i]!]! : '#b9c2d4';
    if (seen) {
      const a = Math.min(1, 0.4 + (lv - thr) * 0.5);
      const glow = g.createRadialGradient(x, y, rad * 0.4, x, y, rad * 2.3);
      glow.addColorStop(0, withAlpha(base, 0.6 * a));
      glow.addColorStop(1, withAlpha(base, 0));
      g.fillStyle = glow;
      g.beginPath();
      g.arc(x, y, rad * 2.3, 0, TAU);
      g.fill();
      ball(v, x, y, rad, mixColor(base, '#0a1222', 1 - a), 1);
    } else {
      g.strokeStyle = withAlpha('#8794ad', 0.38);
      g.setLineDash([3, 4]);
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(x, y, rad, 0, TAU);
      g.stroke();
      g.setLineDash([]);
    }
    label(v, String(i + 1), x, y + rad + 13, { size: 12, align: 'center', color: '#aeb8cc' });
  });
  g.restore();
  const seen = SPOTS.filter((s) => s >= thr).length;
  const colored = SPOTS.filter((s) => s >= coneThreshold(t)).length;
  const line = v.hide ? T(v, 'Wie viele Punkte siehst du?', 'How many spots can be seen?') : T(v, `${seen} von ${SPOTS.length} Punkten sichtbar`, `${seen} of ${SPOTS.length} spots visible`);
  label(v, line, r.x + r.w / 2, r.y + r.h - 30, { size: fit(v, line, 14.5, r.w - 20, 700), weight: 700, align: 'center' });
  if (!v.hide) {
    const sub = T(v, `davon ${colored} farbig (Zapfen), ${seen - colored} grau (nur Stäbchen)`, `${colored} in colour (cones), ${seen - colored} grey (rods only)`);
    label(v, sub, r.x + r.w / 2, r.y + r.h - 12, { size: fit(v, sub, 12, r.w - 16), align: 'center', color: v.th.muted });
  }
}

export function drawAdaptation(v: PanelView, r: Rect, t: number, mark: number, set: (t: number) => void): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.4, 0.46);
  drawRoom(v, a, t);
  const rod = v.th.series[4]!;
  const cone = v.th.series[3]!;
  const footer = 66;
  const c = chart(v, { ...b, h: b.h - footer }, {
    title: T(v, 'Schwelle: kleinster sichtbarer Reiz', 'Threshold: weakest visible stimulus'),
    short: T(v, 'Schwelle', 'Threshold'),
    accent: rod,
    x1: T_ADAPT,
    y0: 0,
    y1: 7,
    xTicks: [0, 10, 20, 30, 40],
    yTicks: [0, 1, 2, 3, 4, 5, 6, 7],
    xLabel: T(v, 'Zeit im Dunkeln in min', 'time in the dark in min'),
    yLabel: T(v, 'Zehnerpotenzen (Modell)', 'powers of ten (model)'),
    extraTop: 20,
  });
  legend(
    v,
    [
      { text: T(v, 'Zapfen', 'cones'), icon: lineIcon(v, cone, [5, 4]) },
      { text: T(v, 'Stäbchen', 'rods'), icon: lineIcon(v, rod, [5, 4]) },
      { text: T(v, 'Auge', 'eye'), icon: lineIcon(v, v.th.series[0]!) },
    ],
    b.x + 14,
    b.y + 34,
    b.w - 28,
  );
  if (v.hide) veil(v, { x: c.left + 2, y: c.top + 2, w: c.right - c.left - 4, h: c.bottom - c.top - 4 }, T(v, 'erst vermuten', 'predict first'));
  else {
    curve(v, c, T_ADAPT, coneThreshold, cone, { dash: [5, 4] });
    curve(v, c, T_ADAPT, rodThreshold, rod, { dash: [5, 4] });
    curve(v, c, T_ADAPT, threshold, v.th.series[0]!, { width: 3.4 });
  }
  if (mark >= 0) {
    const x = c.X(mark);
    const g = v.g;
    g.save();
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 2;
    g.setLineDash([2, 3]);
    g.beginPath();
    g.moveTo(x, c.top);
    g.lineTo(x, c.bottom);
    g.stroke();
    g.restore();
    label(v, T(v, 'dein Knick', 'your kink'), Math.max(c.left + 30, Math.min(c.right - 40, x + 4)), c.top + 8, { size: 11.5, color: v.th.series[1], halo: true });
  }
  handle(v, c, t, v.hide ? null : threshold(t), v.th.series[0]!);
  v.grab('zeit', { x: c.left - 10, y: c.top - 8, w: c.right - c.left + 20, h: c.bottom - c.top + 18 }, (x) => set(Math.round(Math.max(0, Math.min(T_ADAPT, c.invX(x))) * 2) / 2));

  const y = b.y + b.h - footer + f.gap;
  const box: Rect = { x: b.x, y, w: b.w, h: footer - f.gap };
  card(v, box);
  const btn: Rect = { x: box.x + 8, y: box.y + 10, w: Math.min(170, box.w * 0.44), h: 34 };
  const bt = T(v, 'Knick hier merken', 'Mark the kink here');
  chip(v, btn, bt, false, v.th.series[1]!, fit(v, bt, 13.5, btn.w - 10));
  v.hit('knick', btn, bt);
  const msg = v.hide
    ? T(v, 'Suche die Stelle, an der die Kurve abknickt.', 'Find where the curve bends sharply.')
    : mark < 0
      ? T(v, 'Suche den Knick und merke dir die Zeit.', 'Find the kink and mark the time.')
      : Math.abs(mark - KINK) <= KINK_TOL
        ? T(v, `Getroffen! Im Modell bei etwa ${v.fmt.num(KINK, 0)} min (Kohlrausch-Knick).`, `Found it! In the model at about ${v.fmt.num(KINK, 0)} min (Kohlrausch kink).`)
        : T(v, 'Noch nicht: Wo wechselt die Kurve von Zapfen zu Stäbchen?', 'Not yet: where does the curve change from cones to rods?');
  paragraph(v, msg, btn.x + btn.w + 10, box.y + 7, box.w - btn.w - 24, { size: 12.5, maxH: box.h - 10 });
}
