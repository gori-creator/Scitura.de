/** Ansicht „Drei Schüsseln“: Hände in kaltem, warmem und lauwarmem Wasser; Verlauf der Empfindung. */
import { roundRect, withAlpha, mixColor, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, curve, fit, frame, handle, label, legend, lineIcon, loc, paragraph, split, T, veil, type PanelView } from '../../../sim-core/bio';
import { bathAt, feeling, felt, MID, SWITCH, T_MAX, type Feeling } from './model';
import { hand } from './shapes';

export const FEELING: Record<Feeling, { de: string; en: string }> = {
  kalt: { de: 'kalt', en: 'cold' },
  kuehl: { de: 'etwas kalt', en: 'a bit cold' },
  neutral: { de: 'kaum etwas', en: 'hardly anything' },
  lau: { de: 'etwas warm', en: 'a bit warm' },
  warm: { de: 'warm', en: 'warm' },
};

/** Wasserfarbe: kalt blau, warm orangerot */
function water(v: PanelView, temp: number): string {
  const blue = v.th.series[0]!;
  const red = v.th.series[3]!;
  return mixColor(blue, red, Math.max(0, Math.min(1, (temp - 10) / 30)));
}

const SHIFT = 5;

function bowl(v: PanelView, b: Rect, temp: number): void {
  const g = v.g;
  const c = water(v, temp);
  const top = b.y + b.h * 0.2;
  const path = () => {
    g.beginPath();
    g.moveTo(b.x, top);
    g.bezierCurveTo(b.x + b.w * 0.02, b.y + b.h * 0.9, b.x + b.w * 0.2, b.y + b.h, b.x + b.w / 2, b.y + b.h);
    g.bezierCurveTo(b.x + b.w * 0.8, b.y + b.h, b.x + b.w * 0.98, b.y + b.h * 0.9, b.x + b.w, top);
    g.closePath();
  };
  path();
  const gr = g.createLinearGradient(b.x, top, b.x + b.w, b.y + b.h);
  gr.addColorStop(0, withAlpha(c, v.th.dark ? 0.34 : 0.28));
  gr.addColorStop(1, withAlpha(c, v.th.dark ? 0.62 : 0.52));
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 1.8;
  g.stroke();
  g.strokeStyle = withAlpha('#ffffff', v.th.dark ? 0.2 : 0.75);
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(b.x + b.w * 0.08, top + 10);
  g.quadraticCurveTo(b.x + b.w * 0.1, b.y + b.h * 0.72, b.x + b.w * 0.24, b.y + b.h * 0.87);
  g.stroke();
}

/** Wasseroberfläche vor der Hand: Wellen und Schleier über allem, was eintaucht */
function surface(v: PanelView, b: Rect, temp: number): void {
  const g = v.g;
  const c = water(v, temp);
  const top = b.y + b.h * 0.2;
  const ripple = v.still ? 0 : v.time * 3;
  g.save();
  g.beginPath();
  g.moveTo(b.x + 2, top);
  for (let i = 0; i <= 16; i++) g.lineTo(b.x + 2 + ((b.w - 4) * i) / 16, top + Math.sin(i * 1.3 + ripple) * 1.5);
  g.bezierCurveTo(b.x + b.w * 0.97, b.y + b.h * 0.9, b.x + b.w * 0.8, b.y + b.h - 2, b.x + b.w / 2, b.y + b.h - 2);
  g.bezierCurveTo(b.x + b.w * 0.2, b.y + b.h - 2, b.x + b.w * 0.03, b.y + b.h * 0.9, b.x + 2, top);
  g.closePath();
  g.fillStyle = withAlpha(c, 0.28);
  g.fill();
  g.strokeStyle = withAlpha(c, 0.9);
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 0; i <= 16; i++) {
    const x = b.x + 2 + ((b.w - 4) * i) / 16;
    if (i) g.lineTo(x, top + Math.sin(i * 1.3 + ripple) * 1.5);
    else g.moveTo(x, top + Math.sin(ripple) * 1.5);
  }
  g.stroke();
  g.restore();
  // Dampf oder Reifperlen
  if (temp >= 35 || temp <= 12) {
    for (let i = 0; i < 3; i++) {
      const x = b.x + b.w * (0.18 + 0.32 * i);
      if (temp >= 35) {
        const q = v.still ? 0.4 : (v.time * 0.35 + i * 0.33) % 1;
        g.strokeStyle = withAlpha(v.th.muted, 0.55 * (1 - q));
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(x, top - 6 - q * 16);
        g.quadraticCurveTo(x + 7, top - 14 - q * 16, x, top - 22 - q * 16);
        g.stroke();
      } else {
        roundRect(g, x - 5, top - 3 + (v.still ? 0 : Math.sin(v.time * 2 + i) * 1.5), 11, 10, 3);
        g.fillStyle = withAlpha('#ffffff', 0.85);
        g.fill();
        g.strokeStyle = withAlpha(c, 0.8);
        g.lineWidth = 1;
        g.stroke();
      }
    }
  }
}

function scene(v: PanelView, r: Rect, l: number, rr: number, t: number): void {
  const g = v.g;
  const temps = [l, MID, rr];
  const W = r.w;
  const bw = Math.min((W - 2 * 8) / 3, r.h * 0.62);
  const bh = Math.min(bw * 0.72, r.h * 0.34);
  const gap = (W - 3 * bw) / 4;
  const bx = (i: number) => r.x + gap + i * (bw + gap);
  const capH = 58;
  const by = r.y + r.h - capH - bh;
  const bowls: Rect[] = [0, 1, 2].map((i) => ({ x: bx(i), y: by, w: bw, h: bh }));
  bowls.forEach((b, i) => bowl(v, b, temps[i]!));
  // Hände: außen bis SWITCH, dann beide in die mittlere Schüssel
  const q = Math.max(0, Math.min(1, (t - SWITCH + SHIFT) / SHIFT));
  const handW = Math.min(bw * 0.58, (by - r.y) / 1.9) * (1 - 0.34 * q);
  const handH = handW * 2.4;
  const yIn = by + bh * 0.2 - handH * 0.68;
  const lx = bx(0) + bw / 2 + (bx(1) + bw * 0.25 - bx(0) - bw / 2) * q;
  const rx = bx(2) + bw / 2 + (bx(1) + bw * 0.75 - bx(2) - bw / 2) * q;
  const lift = Math.sin(q * Math.PI) * handH * 0.15;
  const armTop = Math.max(r.y + 2, yIn - lift - handW * 1.3);
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w, r.h);
  g.clip();
  for (const [x, mirror] of [[lx, false], [rx, true]] as const) {
    const y = Math.max(armTop, yIn - lift);
    hand(v, x, y, handW, mirror, false, y - armTop);
    // Hemdsärmel
    g.fillStyle = v.th.dark ? '#3a4a66' : '#6c83ab';
    roundRect(g, x - handW * 0.4, armTop, handW * 0.8, handW * 0.3, 5);
    g.fill();
  }
  g.restore();
  bowls.forEach((b, i) => surface(v, b, temps[i]!));
  bowls.forEach((b, i) => {
    const txt = `${v.fmt.num(temps[i]!)} °C`;
    const cx = b.x + b.w / 2;
    label(v, txt, cx, b.y + b.h + 12, { size: fit(v, txt, 15, b.w, 700), weight: 700, align: 'center' });
  });
  // Empfindung unter den Schüsseln
  const names = [T(v, 'linke Hand', 'left hand'), T(v, 'rechte Hand', 'right hand')];
  const outer = [l, rr];
  const xs = [bx(0) + bw / 2, bx(2) + bw / 2];
  names.forEach((n, i) => {
    const cx = xs[i]!;
    const word = v.hide ? '?' : loc(v, FEELING[feeling(felt(outer[i]!, t))]);
    const full = v.hide ? '?' : `„${word}“`;
    label(v, n, cx, by + bh + 30, { size: fit(v, n, 12, bw + gap - 4), align: 'center', color: v.th.muted });
    label(v, full, cx, by + bh + 47, { size: fit(v, full, 15, bw + gap - 4, 700), weight: 700, align: 'center', color: water(v, bathAt(outer[i]!, t) + felt(outer[i]!, t)) });
  });
}

export function drawWarm(v: PanelView, r: Rect, l: number, rr: number, t: number, set: (t: number) => void): void {
  const f = frame(r);
  const [p, q] = split(r, f, 0.6, 0.6);
  const acc = v.th.series[0]!;
  card(v, p, acc);
  const y = cardTitle(v, p, T(v, 'Drei Schüsseln', 'Three bowls'), acc);
  const phase =
    t < SWITCH - SHIFT
      ? T(v, `Jede Hand liegt in ihrer Schüssel. Noch ${SWITCH - t} s bis zum Wechsel.`, `Each hand rests in its bowl. ${SWITCH - t} s until the change.`)
      : t < SWITCH
        ? T(v, 'Jetzt kommen beide Hände in die mittlere Schüssel.', 'Now both hands move into the middle bowl.')
        : T(v, 'Beide Hände liegen im selben Wasser.', 'Both hands are in the same water.');
  paragraph(v, phase, p.x + 12, y - 2, p.w - 24, { size: 13, maxH: 34 });
  scene(v, { x: p.x + 8, y: y + 36, w: p.w - 16, h: p.y + p.h - y - 42 }, l, rr, t);

  const blue = v.th.series[0]!;
  const red = v.th.series[3]!;
  const a = chart(v, q, {
    title: T(v, 'Empfindung', 'Sensation'),
    accent: acc,
    x1: T_MAX,
    y0: -30,
    y1: 30,
    xTicks: [0, 60, 120, 180],
    yTicks: [-30, -15, 0, 15, 30],
    xLabel: T(v, 'Zeit in s', 'time in s'),
    yLabel: T(v, 'Wasser minus Haut in °C', 'water minus skin in °C'),
    extraTop: 24,
  });
  if (!v.hide) {
    curve(v, a, T_MAX, (x) => felt(l, x), blue);
    curve(v, a, T_MAX, (x) => felt(rr, x), red, { dash: [7, 4] });
  }
  legend(
    v,
    [
      { text: T(v, 'links', 'left'), icon: lineIcon(v, blue) },
      { text: T(v, 'rechts', 'right'), icon: lineIcon(v, red, [7, 4]) },
    ],
    q.x + 14,
    a.top - 50,
    q.w - 28,
  );
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(v.th.muted, 0.7);
  g.setLineDash([2, 4]);
  g.beginPath();
  g.moveTo(a.X(SWITCH), a.top);
  g.lineTo(a.X(SWITCH), a.bottom);
  g.stroke();
  g.restore();
  handle(v, a, t, null, acc);
  if (v.hide) veil(v, { x: a.left + 10, y: a.top, w: a.right - a.left - 10, h: a.bottom - a.top - 4 }, T(v, 'erst vorhersagen', 'predict first'));
  v.grab('t', { x: a.left - 10, y: a.top - 10, w: a.right - a.left + 20, h: a.bottom - a.top + 30 }, (x) => set(Math.round(Math.max(0, Math.min(T_MAX, a.invX(x))))));
}
