/** „Tangens“: Tangente x = 1 mit Tangenskurve, dazu die Steigung einer Straße (tan α = Steigung). */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { slopeToDeg, tanDefined } from './model';
import { angleMark, arc, badge, cards, chart, disk, dot, head, line, split, tag, trigValue, type Grip, type Row, type View } from './ui';

export interface TanState {
  deg: number;
  secret: boolean;
  setDeg: (deg: number) => void;
}

const LIMIT = 1.75;

export function drawTanCurve(v: View, W: number, H: number, s: TanState): Grip {
  const th = v.th;
  const wide = W >= 600;
  const topH = Math.round(H * (wide ? 0.68 : 0.7));
  const cw = wide ? Math.round(W * 0.38) : W;
  const circle: Rect = { x: 0, y: 0, w: cw, h: wide ? topH : Math.round(H * 0.42) };
  const curve: Rect = wide ? { x: cw + 6, y: 6, w: W - cw - 16, h: topH - 6 } : { x: 2, y: circle.h + 2, w: W - 8, h: Math.round(H * 0.31) };
  const bottom = wide ? topH + 6 : curve.y + curve.h + 4;
  const rad = (s.deg * Math.PI) / 180;
  const c = Math.cos(rad);
  const sn = Math.sin(rad);
  const def = tanDefined(s.deg);
  const t = def ? sn / c : NaN;
  const green = th.series[2]!;

  // Kreis mit Tangente x = 1
  const k = Math.max(1, Math.min((circle.w - 24) / 2.95, (circle.h - 14) / (2 * LIMIT)));
  const cx = circle.x + circle.w / 2 - 0.3 * k;
  const cy = circle.y + circle.h / 2;
  disk(v, cx, cy, k, { labels: false, axes: 1.2 });
  line(v, cx + k, cy - LIMIT * k, cx + k, cy + LIMIT * k, withAlpha(green, 0.8), 2);
  tag(v, 'x = 1', cx + k - 6, cy + LIMIT * k - 8, circle, { align: 'right', size: 12, color: green });
  const px = cx + c * k;
  const py = cy - sn * k;
  if (def) {
    const clip = Math.max(-LIMIT, Math.min(LIMIT, t));
    const out = Math.abs(t) > LIMIT;
    // Gerade durch O und P bis zur Tangente (bei cos α < 0 nach hinten verlängert)
    const ex = Math.abs(t) > LIMIT ? LIMIT / Math.abs(t) : 1;
    line(v, cx, cy, cx + ex * k, cy - clip * k, th.muted, 1.5, [6, 5]);
    if (c < 0) line(v, cx, cy, px, py, th.text, 2);
    line(v, cx + k, cy, cx + k, cy - clip * k, green, 5);
    if (out) head(v, cx + k, cy - clip * k, t > 0 ? -Math.PI / 2 : Math.PI / 2, green, 13);
    else dot(v, cx + k, cy - t * k, 5.5, green);
    tag(v, 'tan α', cx + k + 9, cy - (clip * k) / 2 + (Math.abs(t) < 0.25 ? (t >= 0 ? -16 : 16) : 0), circle, { align: 'left', color: green });
  } else {
    line(v, cx, cy - LIMIT * k, cx, cy + LIMIT * k, th.muted, 1.5, [6, 5]);
    tag(v, v.say('parallel: kein Schnittpunkt', 'parallel: no intersection'), cx - 8, cy - (sn > 0 ? 1 : -1) * 1.5 * k, circle, { align: 'right', size: 12, color: green });
  }
  line(v, cx, cy, px, py, th.text, 2);
  angleMark(v, cx, cy, Math.min(30, k * 0.34), rad, th.series[3]!, 'α', circle);
  dot(v, px, py, 7, th.text);
  tag(v, 'P', px - (c >= 0 ? 4 : 14), py - (sn >= 0 ? 16 : -18), circle, { size: 15 });

  // Kurve mit Polstellen
  const ch = chart(v, curve, {
    x: [0, 360],
    y: [-4, 4],
    xTicks: [0, 90, 180, 270, 360].map((x) => [x, `${x}°`] as const),
    yTicks: [-3, -2, -1, 0, 1, 2, 3].map((y) => [y, v.fmt.num(y)] as const),
    yName: 'tan α',
  });
  const f = (d: number) => Math.tan((d * Math.PI) / 180);
  for (const pole of [90, 270]) {
    line(v, ch.X(pole), ch.r.y, ch.X(pole), ch.r.y + ch.r.h, th.series[1]!, 1.5, [6, 5]);
    tag(v, v.say('Polstelle', 'pole'), ch.X(pole) + 5, ch.r.y + 10, ch.r, { align: 'left', size: 11.5, color: th.series[1]! });
  }
  for (const [a, b] of [
    [0, 89],
    [91, 269],
    [271, 360],
  ] as const)
    ch.curve(f, green, 2.6, a, b);
  line(v, ch.X(s.deg), ch.r.y, ch.X(s.deg), ch.r.y + ch.r.h, th.text, 1, [3, 3]);
  if (def && Math.abs(t) <= 4) {
    dot(v, ch.X(s.deg), ch.Y(t), 6.5, green);
    if (!s.secret) badge(v, `${v.fmt.rel(t, 2)} ${v.fmt.num(t, 2)}`, ch.X(s.deg) - 36, ch.Y(t) - 16, green, { lo: ch.r.x + 2, hi: ch.r.x + ch.r.w, size: 12 });
  }

  const val = s.secret ? '= ?' : trigValue(v, s.deg, 'tan');
  const rows: Row[] = [{ text: `tan α ${val}`, color: green, bold: true, big: true }];
  if (!def) rows.push({ text: v.say('cos α = 0: Durch null darf man nicht teilen.', 'cos α = 0: you must not divide by zero.'), muted: true });
  else if (!s.secret) rows.push({ text: `sin α : cos α ${v.fmt.isExact(sn, 3) && v.fmt.isExact(c, 3) ? '=' : '≈'} ${v.fmt.num(sn, 3)} : ${c < 0 ? `(${v.fmt.num(c, 3)})` : v.fmt.num(c, 3)}`, muted: true });
  const why: Row[] = [
    { text: 'tan α = sin α : cos α', bold: true },
    { text: v.say('Abschnitt auf der Tangente x = 1 (nach unten negativ).', 'Segment on the tangent line x = 1 (negative downwards).'), muted: true },
    { text: v.say('Periode 180°: tan(α + 180°) = tan α', 'Period 180°: tan(α + 180°) = tan α'), optional: true },
  ];
  const list = [
    { title: `α = ${v.fmt.num(s.deg, 1)}°`, accent: green, rows },
    { title: v.say('Tangens', 'Tangent'), accent: th.muted, rows: why },
  ];
  if (wide) {
    const w = (W - 30) / 2;
    list.forEach((card, i) => cards(v, { x: 10 + i * (w + 10), y: bottom, w, h: H - bottom - 6 }, [card]));
  } else cards(v, { x: 6, y: bottom, w: W - 12, h: H - bottom - 4 }, [{ ...list[0]!, rows: [...rows, why[2]!] }]);
  return { x: px, y: py, drag: (x, y) => s.setDeg((Math.atan2(cy - y, x - cx) * 180) / Math.PI) };
}

/* ───────────── Steigung einer Straße ───────────── */

export interface RampState {
  /** Steigung in Prozent (0 … 200). */
  percent: number;
  /** Position des Autos auf der Straße (0 … 1). */
  car: number;
  secret: boolean;
  setPercent: (p: number) => void;
}

/** Straße mit Gefälle-Dreieck: maßstäblich, 100 m waagerecht und `percent` m hoch. Gibt den oberen Punkt zurück. */
export function drawHill(v: View, r: Rect, percent: number, o: { car?: number | null; rise?: string; angle?: string; run?: string; sign?: string | null }): { x: number; y: number; base: number; k: number } {
  const th = v.th;
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  const sky = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  sky.addColorStop(0, th.dark ? '#14264a' : '#c6e3fc');
  sky.addColorStop(1, th.dark ? '#22314d' : '#f2f8ff');
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, r.h);
  const small = r.h < 190;
  const slim = r.w < 300;
  const padL = slim ? 12 : small ? 14 : 30;
  const padR = slim ? 44 : small ? 50 : 62;
  const padB = small ? 30 : 46;
  const padT = small ? 26 : 70;
  const k = Math.max(0.01, Math.min((r.w - padL - padR) / 100, (r.h - padB - padT) / Math.max(percent, 1)));
  const x0 = r.x + padL + Math.max(0, (r.w - padL - padR - 100 * k) / 2);
  // flache Straßen: Dreieck in der unteren Mitte statt ganz am Boden
  const base = r.y + r.h - padB - Math.max(0, (r.h - padB - padT - percent * k) * 0.35);
  const x1 = x0 + 100 * k;
  const y1 = base - percent * k;
  // ferne Berge
  g.fillStyle = withAlpha(th.dark ? '#0d1a30' : '#7ba0c4', th.dark ? 0.7 : 0.28);
  g.beginPath();
  g.moveTo(r.x, base);
  for (const [fx, fy] of [
    [0.1, 0.3],
    [0.24, 0.12],
    [0.42, 0.26],
    [0.63, 0.06],
    [0.8, 0.2],
    [1, 0.1],
  ] as const)
    g.lineTo(r.x + r.w * fx, base - (base - r.y) * fy);
  g.lineTo(r.x + r.w, base);
  g.fill();
  // Wiese und Hang
  g.fillStyle = th.dark ? '#224534' : '#9ecf8d';
  g.fillRect(r.x, base, r.w, r.y + r.h - base);
  g.fillStyle = th.dark ? '#2e5a43' : '#85bd74';
  g.beginPath();
  g.moveTo(x0, base);
  g.lineTo(x1, y1);
  g.lineTo(x1, base);
  g.closePath();
  g.fill();
  g.restore();

  const slope = Math.atan(percent / 100);
  // Straße: Asphaltband unter der Linie (0|0) – (100|p)
  const len = Math.hypot(100, percent) * k;
  g.save();
  g.translate(x0, base);
  g.rotate(-slope);
  g.fillStyle = th.dark ? '#59616e' : '#4a5260';
  g.fillRect(0, 0, len, small ? 7 : 11);
  g.strokeStyle = '#ffffff';
  g.globalAlpha = 0.85;
  g.lineWidth = 1.5;
  g.setLineDash([9, 8]);
  g.beginPath();
  g.moveTo(4, small ? 3.5 : 5.5);
  g.lineTo(len - 4, small ? 3.5 : 5.5);
  g.stroke();
  g.restore();
  // Auto
  if (o.car !== null && o.car !== undefined) {
    const w = Math.max(30, Math.min(78, len * 0.17));
    const h = w * 0.42;
    const pos = w / 2 + (len - w) * o.car;
    g.save();
    g.translate(x0, base);
    g.rotate(-slope);
    g.translate(pos, 0);
    const paint = g.createLinearGradient(0, -h * 1.2, 0, -h * 0.2);
    paint.addColorStop(0, th.series[1]!);
    paint.addColorStop(1, th.series[4]!);
    g.fillStyle = paint;
    roundRect(g, -w * 0.3, -h * 1.22, w * 0.52, h * 0.6, h * 0.25);
    g.fill();
    roundRect(g, -w / 2, -h * 0.8, w, h * 0.58, h * 0.2);
    g.fill();
    g.fillStyle = th.dark ? '#bcd8f5' : '#e3f1ff';
    roundRect(g, -w * 0.24, -h * 1.12, w * 0.19, h * 0.3, 2);
    g.fill();
    roundRect(g, 0, -h * 1.12, w * 0.17, h * 0.3, 2);
    g.fill();
    for (const x of [-w * 0.28, w * 0.28]) {
      dot(v, x, -h * 0.22, h * 0.25, th.dark ? '#0c0f14' : '#1d232c');
      dot(v, x, -h * 0.22, h * 0.09, '#c9d2de');
    }
    g.restore();
  }
  // Steigungsdreieck
  line(v, x0, base, x1, base, th.text, 2, [7, 5]);
  line(v, x1, base, x1, y1, th.series[1]!, 3.5);
  dot(v, x0, base, 4, th.text);
  const ar = Math.min(60, len * 0.3);
  arc(v, x0, base, ar, 0, slope, th.series[3]!, 2.5);
  if (o.angle) {
    // bei flachen Winkeln über der Straße
    const flat = slope < 0.42;
    const ax = flat ? x0 + ar * 0.5 : x0 + Math.cos(slope / 2) * (ar + 34);
    const ay = flat ? base - Math.tan(slope) * ar * 0.5 - (small ? 26 : 46) : base - Math.sin(slope / 2) * (ar + 34);
    badge(v, o.angle, ax, ay, th.series[3]!, { lo: r.x + 4, hi: r.x + r.w - 4, size: 12.5 });
  }
  if (o.run) tag(v, o.run, (x0 + x1) / 2, base + (small ? 18 : 26), r, { size: 12.5 });
  if (o.rise) tag(v, o.rise, x1 + 7, Math.min(base - 9, (base + y1) / 2), r, { align: 'left', size: 12.5, color: th.series[1]! });
  if (o.sign) {
    // Warnschild „Steigung“
    const s = small ? 17 : 27;
    const sx = r.x + s + 10;
    const sy = r.y + s + 8;
    line(v, sx, sy + s * 0.5, sx, sy + s * 1.4, th.muted, 3);
    g.save();
    g.beginPath();
    g.moveTo(sx, sy - s);
    g.lineTo(sx + s * 1.12, sy + s * 0.75);
    g.lineTo(sx - s * 1.12, sy + s * 0.75);
    g.closePath();
    g.fillStyle = '#ffffff';
    g.fill();
    g.lineJoin = 'round';
    g.lineWidth = s * 0.16;
    g.strokeStyle = '#c8102e';
    g.stroke();
    g.fillStyle = '#111111';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `800 ${Math.max(11, s * 0.46)}px ${th.font}`;
    g.fillText(o.sign, sx, sy + s * 0.36);
    g.restore();
  }
  return { x: x1, y: y1, base, k };
}

export function drawRamp(v: View, W: number, H: number, s: RampState): Grip {
  const th = v.th;
  const { scene, side } = split(W, H, 0.64, 0.56);
  const r: Rect = { x: scene.x + 6, y: 6, w: scene.w - 12, h: scene.h - 12 };
  const p = s.percent;
  const a = slopeToDeg(p);
  const angle = s.secret ? 'α = ?' : `α ${v.fmt.rel(a, 1)} ${v.fmt.num(a, 1)}°`;
  const hill = drawHill(v, r, p, { car: s.car, rise: `${v.fmt.num(p, 0)} m`, run: '100 m', angle, sign: `${v.fmt.num(p, 0)} %` });
  dot(v, hill.x, hill.y, 7, th.series[1]!);
  const frac = v.fmt.num(p / 100, 2);
  const rows: Row[] = [
    { text: v.say('Steigung = Höhe : waagerechte Strecke', 'gradient = rise : horizontal distance'), muted: true, optional: true },
    { text: `tan α = ${v.fmt.num(p, 0)} m : 100 m = ${frac}`, bold: true },
    { text: s.secret ? 'α = tan⁻¹(…) = ?' : `α = tan⁻¹(${frac}) ${v.fmt.rel(a, 1)} ${v.fmt.num(a, 1)}°`, bold: true, big: true, color: th.series[3]! },
  ];
  cards(v, side, [
    { title: v.say(`Steigung ${v.fmt.num(p, 0)} %`, `Gradient ${v.fmt.num(p, 0)} %`), accent: th.series[1]!, rows },
    {
      title: v.say('Zum Vergleich', 'For comparison'),
      accent: th.muted,
      rows: [
        { text: v.say('Rollstuhlrampe: höchstens 6 %', 'Wheelchair ramp: at most 6 %') },
        { text: v.say('Steilste Straßen: etwa 35 %', 'Steepest roads: about 35 %') },
        { text: s.secret ? v.say('100 % ≙ ?', '100 % ≙ ?') : v.say('100 % ≙ 45°, nicht 90°', '100 % ≙ 45°, not 90°'), bold: true },
      ],
    },
  ]);
  // Verhältnis aus der Zeigerposition: unabhängig davon, dass sich der Maßstab beim Ziehen ändert
  const x0 = hill.x - 100 * hill.k;
  return { x: hill.x, y: hill.y, drag: (x, y) => s.setPercent((100 * (hill.base - y)) / Math.max(20, x - x0)) };
}
