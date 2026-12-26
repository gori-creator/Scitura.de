/** Ansicht „LCD-Anzeige“: Bildpunkt zwischen gekreuzten Filtern, Helligkeit über der Spannung. */
import { roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { drawLamp, drawLampPhoto, drawLcdPanel, drawLcdPanelPhoto, lampPhotoReach, lcdInk } from './art';
import { axes, curve, dot } from './chart';
import { below, foot, grid, layout, path, tag, text, title, type Message, type Tv, type View } from './common';
import { lcdBrightness, lcdTwist, SEGMENTS } from './model';

const DEG = Math.PI / 180;

export interface LcdState {
  /** Spannung als Anteil 0…1 */
  u: number;
  digit: number;
  t: number;
  hidden: boolean;
}

export function lcdMessage(tv: Tv, s: LcdState): Message {
  if (s.hidden) return { tone: 'info', text: tv.tr('lcdHidden') };
  if (s.u <= 0) return { tone: 'info', text: tv.tr('lcdOff') };
  if (s.u >= 1) return { tone: 'ok', text: tv.tr('lcdOn') };
  return { tone: 'info', text: tv.tr('lcdMid') };
}

export function lcdSummary(tv: Tv, s: LcdState): string {
  if (s.hidden) return tv.tr('lcdSum', { p: '?', d: '?' });
  return tv.tr('lcdSum', { p: tv.fmt.num((lcdBrightness(s.u) / 0.5) * 100, 0), d: tv.fmt.num(lcdTwist(s.u), 0) });
}

/**
 * Bildpunkt im Schrägbild: Laufrichtung nach rechts, die beiden Querrichtungen
 * nach oben und schräg nach links unten.
 */
function cell(v: View, r: Rect, s: LcdState): void {
  const g = v.g;
  const th = v.th;
  const cy = r.y + r.h * 0.46;
  const h = Math.min(r.h * 0.26, r.w * 0.11, 64);
  const P = (x: number, y: number, z: number): [number, number] => [x - 0.5 * z, cy - y + 0.32 * z];
  const lampS = Math.min(30, h * 0.8);
  const lampImg = v.image('lamp');
  const xl = r.x + 4 + (lampImg ? lampPhotoReach(lampS) : lampS * 1.15);
  const span = r.x + r.w - 6 - xl;
  const [x1, x2, x3] = [xl + span * 0.19, xl + span * 0.52, xl + span * 0.82];
  if (lampImg) drawLampPhoto(g, th, lampImg, xl, cy, lampS, 1, v.dpr);
  else drawLamp(g, th, xl, cy, lampS, 1);
  path(v, [[xl, cy], [r.x + r.w - 4, cy]], withAlpha(th.muted, 0.6), 1, false, [4, 4]);

  const twist = lcdTwist(s.u);
  const bright = lcdBrightness(s.u) / 0.5;
  const col = th.series[0]!;
  const wave = (from: number, to: number, deg: number, amp: number) => {
    if (amp < 0.02) return;
    const c = Math.cos(deg * DEG);
    const sn = Math.sin(deg * DEG);
    for (let x = from; x < to; x += 11) {
      const e = Math.cos((x - s.t * 60) * 0.11) * amp * h * 0.7;
      path(v, [[x, cy], P(x, e * c, e * sn)], col, 2);
    }
  };
  const plateAt = (x: number, deg: number, label: string) => {
    const q = [P(x, h, -h), P(x, h, h), P(x, -h, h), P(x, -h, -h)];
    g.beginPath();
    q.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    g.fillStyle = withAlpha(th.text, 0.12);
    g.fill();
    g.strokeStyle = th.text;
    g.lineWidth = 1.5;
    g.stroke();
    const c = Math.cos(deg * DEG);
    const sn = Math.sin(deg * DEG);
    for (const o of [-0.55, 0, 0.55]) {
      const off = [-sn * o * h, c * o * h] as const;
      path(v, [P(x, off[0] - c * h * 0.8, off[1] - sn * h * 0.8), P(x, off[0] + c * h * 0.8, off[1] + sn * h * 0.8)], th.series[3]!, 2.5);
    }
    text(v, label, x, cy + h * 1.32 + 16, { size: 12, color: th.muted, align: 'center' });
  };

  wave(xl + 8, x1 - h * 0.5, 0, 1);
  plateAt(x1, 0, v.tr('filter1'));
  wave(x1 + 10, x2 - span * 0.14, 0, 0.71);
  // Flüssigkristall: Moleküle drehen sich schrittweise, mit Spannung richten sie sich längs aus
  const cw = span * 0.24;
  roundRect(g, x2 - cw / 2, cy - h * 1.1, cw, h * 2.2, 8);
  g.fillStyle = withAlpha(th.series[2]!, 0.1);
  g.fill();
  g.strokeStyle = withAlpha(th.series[2]!, 0.7);
  g.lineWidth = 1.5;
  g.stroke();
  for (let j = 0; j < 6; j++) {
    const x = x2 - cw / 2 + (cw * (j + 0.5)) / 6;
    const a = ((90 * (1 - s.u) * j) / 5) * DEG;
    const len = h * 0.55;
    const along = s.u * len;
    const across = (1 - s.u) * len;
    path(v, [P(x - along / 2, -Math.cos(a) * across, -Math.sin(a) * across), P(x + along / 2, Math.cos(a) * across, Math.sin(a) * across)], th.series[2]!, 4);
  }
  wave(x2 + cw / 2 + 4, x3 - h * 0.5, twist, 0.71);
  plateAt(x3, 90, v.tr('filter2'));
  if (!s.hidden) wave(x3 + 10, r.x + r.w - 2, 90, 0.71 * Math.sqrt(bright));
  text(v, v.tr('crystal'), x2, cy + h * 1.32 + 16, { size: 12, color: th.series[2]!, align: 'center' });
  tag(v, s.hidden ? v.tr('crystalShort', { d: '?' }) : v.tr('crystalShort', { d: v.fmt.num(twist, 0) }), x2, cy - h * 1.1 - 14, th.series[2]!);
}

/** Sieben-Segment-Anzeige: Segmente der Ziffer bekommen Spannung. */
function display(v: View, r: Rect, s: LcdState): void {
  const g = v.g;
  const th = v.th;
  const dh = Math.min(r.h * 0.6, r.w * 0.95, 180);
  const dw = dh * 0.55;
  const ox = r.x + (r.w - dw) / 2;
  const oy = r.y + (r.h - dh) / 2;
  const tk = dw * 0.16;
  const img = v.image('lcd');
  if (img) drawLcdPanelPhoto(g, th, img, ox + dw / 2, oy + dh / 2, dh, v.dpr);
  else {
    g.save();
    softShadow(g, th.dark, 6, 2);
    drawLcdPanel(g, th, ox - tk * 2.2, oy - tk * 2.2, dw + 4.4 * tk, dh + 4.4 * tk);
    g.restore();
  }
  const on = SEGMENTS[Math.round(s.digit)] ?? '';
  const segs: Record<string, [number, number, number, number]> = {
    a: [tk, 0, dw - 2 * tk, tk],
    b: [dw - tk, tk, tk, dh / 2 - 1.5 * tk],
    c: [dw - tk, dh / 2 + tk / 2, tk, dh / 2 - 1.5 * tk],
    d: [tk, dh - tk, dw - 2 * tk, tk],
    e: [0, dh / 2 + tk / 2, tk, dh / 2 - 1.5 * tk],
    f: [0, tk, tk, dh / 2 - 1.5 * tk],
    g: [tk, dh / 2 - tk / 2, dw - 2 * tk, tk],
  };
  for (const [key, [sx, sy, sw, sh]] of Object.entries(segs)) {
    const bri = on.includes(key) && !s.hidden ? lcdBrightness(s.u) / 0.5 : 1;
    roundRect(g, ox + sx, oy + sy, sw, sh, tk / 2);
    g.fillStyle = lcdInk(1 - bri);
    g.fill();
  }
}

export function drawLcd(v: View, r: Rect, s: LcdState): void {
  title(v, v.tr('lcdTitle'), r.w);
  const L = layout(v, r, 0, v.compact ? { a: 0.25, b: 0.21 } : { a: 0.3, b: 0.24 });
  const pw = Math.min(L.a.w * (v.compact ? 0.2 : 0.26), 170);
  cell(v, { ...L.a, w: L.a.w - pw - 6 }, s);
  display(v, { x: L.a.x + L.a.w - pw, y: L.a.y, w: pw, h: L.a.h }, s);
  const c = v.th.series[1]!;
  const a = axes(
    v,
    L.b,
    { min: 0, max: 100, label: v.tr('axisU'), ticks: [0, 25, 50, 75, 100] },
    { min: 0, max: 1, label: v.tr('axisBright'), ticks: [0, 0.5, 1] },
  );
  if (!s.hidden) {
    curve(v, a, (u) => lcdBrightness(u / 100) / 0.5, 0, 100, c);
    dot(v, a.X(s.u * 100), a.Y(lcdBrightness(s.u) / 0.5), c);
  }
  const h = s.hidden;
  const pc = (x: number) => `${v.fmt.fixed(100 * x, 1)}\u00A0%`;
  const used = grid(v, L.t, [v.tr('colBehind'), v.tr('colDir'), v.tr('colI')], [
    { cells: [v.tr('rowLamp'), v.tr('anyDir'), pc(1)] },
    { cells: [v.tr('rowF1'), '0°', pc(0.5)] },
    { cells: [v.tr('crystal'), h ? '?' : `${v.fmt.num(lcdTwist(s.u), 0)}°`, pc(0.5)] },
    { active: true, cells: [v.tr('rowF2'), '90°', h ? '?' : pc(lcdBrightness(s.u))] },
  ]);
  foot(v, below(v, L, used), lcdMessage(v, s), ['watch', 'phone', 'monitor']);
}
