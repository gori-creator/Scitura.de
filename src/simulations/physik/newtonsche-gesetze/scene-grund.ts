/** Ansicht 2: Grundgleichung F = m · a – Zuggewicht an der Rolle, Auto, Modellrakete. */
import { offscreenCanvas, roundRect, scaledSprite, withAlpha, type Rect } from '../../../sim-core';
import { arrow, chips, ground, layout, q, tag, text, values, type Message, type Row, type View } from './common';
import { braking, G, pulleyAcceleration, rocket, ropeForce, BURN, TYRE_MU } from './model';
import { carState, TRACK, type Run, type Settings } from './run';
import { foot, type ImageKey } from './tiles';

export const GRUND_TOPICS = ['rolle', 'auto', 'rakete'] as const;

export function grundMessage(v: View, p: Settings, s: Run): Message {
  if (p.gv === 'rolle') {
    const a = pulleyAcceleration(p.mc, p.mh, p.mu);
    if (a <= 0) return { tone: 'no', text: v.tr('mStick') };
    return { tone: 'info', text: v.tr('mPulley') };
  }
  if (p.gv === 'auto') {
    if (carState(p).limited) return { tone: 'no', text: v.tr('mTyre') };
    return { tone: 'info', text: v.tr(p.ak === 'brems' ? 'mCarBrake' : 'mCarStart') };
  }
  const r = rocket(p.rk / 1000, p.rs);
  if (!r.lifts) return { tone: 'no', text: v.tr('mPad') };
  return { tone: s.done ? 'ok' : 'info', text: v.tr('mRocket') };
}

function rows(v: View, p: Settings, s: Run): Row[] {
  const th = v.th;
  if (p.gv === 'rolle') {
    const a = pulleyAcceleration(p.mc, p.mh, p.mu);
    const drive = p.mh * G;
    const fr = p.mu * p.mc * G;
    return [
      { label: v.tr('rDrive'), value: q(v, drive, 'N', 3), color: th.series[1] },
      { label: v.tr('rFric'), value: q(v, Math.min(fr, drive), 'N', 3), color: th.series[0] },
      { label: v.tr('rTotalM'), value: `${v.fmt.num(p.mc + p.mh, 2)}\u00A0kg` },
      { label: v.tr('rA'), value: q(v, a, 'm/s²'), strong: true },
      { label: v.tr('rRope'), value: q(v, a > 0 ? ropeForce(p.mh, a) : drive, 'N', 3) },
      { label: v.tr('rTSV'), value: `${q(v, s.t, 's')} · ${q(v, s.x, 'm')} · ${q(v, s.v, 'm/s')}` },
    ];
  }
  if (p.gv === 'auto') {
    const c = carState(p);
    const b = braking(p.am, p.av / 3.6, c.F);
    return [
      { label: v.tr('rMass'), value: `${v.fmt.num(p.am, 0)}\u00A0kg` },
      { label: v.tr('rWanted'), value: `${v.fmt.num(p.af, 1)}\u00A0kN` },
      { label: v.tr('rActual'), value: q(v, c.F / 1000, 'kN'), color: th.series[1] },
      { label: v.tr(p.ak === 'brems' ? 'rDecel' : 'rA'), value: q(v, c.a, 'm/s²'), strong: true },
      ...(p.ak === 'brems'
        ? [
            { label: v.tr('rStop'), value: q(v, b.s, 'm', 1) },
            { label: v.tr('rStopT'), value: q(v, b.t, 's') },
          ]
        : [{ label: v.tr('rNowV'), value: q(v, s.v * 3.6, 'km/h', 1) }]),
    ];
  }
  const r = rocket(p.rk / 1000, p.rs);
  return [
    { label: v.tr('rThrust'), value: `${v.fmt.num(p.rs, 1)}\u00A0N`, color: th.series[2] },
    { label: v.tr('rWeight'), value: q(v, r.weight, 'N'), color: th.series[1] },
    { label: v.tr('rRes'), value: q(v, Math.max(0, p.rs - r.weight), 'N') },
    { label: v.tr('rA'), value: q(v, r.a, 'm/s²'), strong: true },
    { label: v.tr('rBurnV', { t: v.fmt.num(BURN, 1) }), value: q(v, r.v, 'm/s', 1) },
    { label: v.tr('rBurnH'), value: q(v, r.s, 'm', 1) },
  ];
}

export function drawGrund(v: View, r: Rect, p: Settings, s: Run): Rect {
  const head = chips(v, r.x + 8, r.y + 4, r.w - 16, GRUND_TOPICS.map((id) => ({ id: `gv-${id}`, label: v.tr(`gv_${id}`), active: p.gv === id })));
  const L = layout(v, r, head);
  v.g.save();
  roundRect(v.g, L.a.x, L.a.y, L.a.w, L.a.h, 9);
  v.g.clip();
  if (p.gv === 'rolle') drawPulley(v, L.a, p, s);
  else if (p.gv === 'auto') drawCar(v, L.a, p, s);
  else drawRocket(v, L.a, p, s);
  v.g.restore();
  values(v, L.t, rows(v, p, s));
  const keys: ImageKey[] = p.gv === 'rolle' ? ['kraftmesser', 'piece', 'wagen', 'schubkarre'] : p.gv === 'auto' ? ['auto', 'gurt', 'fahrrad', 'zug'] : ['start', 'ballon', 'station', 'rakete'];
  foot(v, L.foot, grundMessage(v, p, s), keys);
  return L.b;
}

// Ausschnitte der Fotos (Bildpunkte)
const CART_CROP: Rect = { x: 19, y: 100, w: 602, h: 119 };
const PULLEY_CROP: Rect = { x: 48, y: 15, w: 287, h: 353 };
const cache = new Map<string, HTMLCanvasElement>();

/** Freigestelltes Foto in w × h, im Dunkelmodus mit leichtem Schleier; null ohne Foto. */
export function cutout(v: View, key: string, crop: Rect, w: number, h: number): HTMLCanvasElement | null {
  const img = v.image(key);
  if (!img || w < 1 || h < 1) return null;
  const base = scaledSprite(img, w, h, v.dpr, { crop });
  if (!v.th.dark) return base;
  const id = `${key}|${Math.round(w)}|${Math.round(h)}|${v.dpr}|${v.th.bg}`;
  let out = cache.get(id);
  if (!out) {
    const { canvas, g } = offscreenCanvas(w, h, v.dpr);
    g.drawImage(base, 0, 0, w, h);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = withAlpha(v.th.bg, 0.3);
    g.fillRect(0, 0, w, h);
    if (cache.size > 30) cache.clear();
    cache.set(id, (out = canvas));
  }
  return out;
}

/** Fahrbahnwagen mit den Rädern auf `gy`; gibt Oberkante und Seilhöhe zurück. */
export function cart(v: View, x: number, gy: number, w: number): { mid: number; top: number } {
  const k = w / CART_CROP.w;
  const h = CART_CROP.h * k;
  const c = cutout(v, 'cart', CART_CROP, w, h);
  if (c) {
    v.g.drawImage(c, x, gy - h, w, h);
    return { mid: gy - (219 - 135) * k, top: gy - h };
  }
  const g = v.g;
  const bh = Math.max(16, w * 0.14);
  roundRect(g, x, gy - bh - 10, w, bh, 5);
  g.fillStyle = v.th.series[0]!;
  g.fill();
  g.fillStyle = v.th.text;
  for (const wx of [0.18, 0.82]) {
    g.beginPath();
    g.arc(x + w * wx, gy - 7, 7, 0, Math.PI * 2);
    g.fill();
  }
  return { mid: gy - 10 - bh / 2, top: gy - bh - 10 };
}

function drawPulley(v: View, r: Rect, p: Settings, s: Run): void {
  const g = v.g;
  const th = v.th;
  const gy = r.y + r.h * 0.62;
  const px = r.x + r.w - 56;
  const x0 = r.x + 10;
  const cw = Math.min(150, r.w * 0.28);
  const sx = (px - 18 - cw - x0) / TRACK;
  const x = x0 + s.x * sx;
  ground(v, r, gy);
  const c = cart(v, x, gy, cw);
  tag(v, r, `${v.fmt.num(p.mc, 1)}\u00A0kg`, x + cw / 2, c.top - 14, th.text);
  const pk = (gy - c.mid) / (210 - 17);
  const pulley = cutout(v, 'pulley', PULLEY_CROP, PULLEY_CROP.w * pk, PULLEY_CROP.h * pk);
  const R = pulley ? 86 * pk : 10;
  const pcx = pulley ? px + 10 - R : px;
  if (pulley) g.drawImage(pulley, pcx - (248 - PULLEY_CROP.x) * pk, c.mid + R - (103 - PULLEY_CROP.y) * pk, PULLEY_CROP.w * pk, PULLEY_CROP.h * pk);
  else {
    g.strokeStyle = th.text;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(px, c.mid + 10, 10, 0, Math.PI * 2);
    g.stroke();
  }
  const hs = 18 + 40 * Math.sqrt(p.mh / 0.5);
  const maxDrop = r.y + r.h - c.mid - R - hs * 0.8 - 6;
  const hy = c.mid + R + Math.min(8 + s.x * sx * 0.35, Math.max(8, maxDrop));
  g.strokeStyle = th.muted;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x + cw, c.mid);
  g.lineTo(pcx, c.mid);
  g.moveTo(pcx + R, c.mid + R);
  g.lineTo(pcx + R, hy);
  g.stroke();
  const piece = v.image('piece');
  const total = hs * 0.8;
  if (piece) {
    const k = Math.max(2, Math.min(6, Math.round(total / 9)));
    const dh = (total - (k - 1)) / k;
    const w = hs * 1.15;
    const sprite = scaledSprite(piece, w, dh, v.dpr);
    for (let i = 0; i < k; i++) g.drawImage(sprite, pcx + R - w / 2, hy + i * (dh + 1), w, dh);
  } else {
    roundRect(g, pcx + R - hs / 2, hy, hs, total, 4);
    g.fillStyle = th.series[3]!;
    g.fill();
  }
  text(v, `${v.fmt.num(p.mh * 1000, 0)}\u00A0g`, pcx + R - hs * 0.62 - 4, hy + total / 2 + 4, { size: 12, weight: 700, align: 'right' });
  const len = 26 + 110 * (p.mh / 0.5);
  arrow(v, x + cw / 2 - len / 2, c.top - 40, len, 0, th.series[1]!);
  tag(v, r, 'F', x + cw / 2, c.top - 58, th.series[1]!);
}

function drawCar(v: View, r: Rect, p: Settings, s: Run): void {
  const g = v.g;
  const th = v.th;
  const gy = r.y + r.h * 0.76;
  const c = carState(p);
  const stop = braking(p.am, p.av / 3.6, c.F).s;
  const total = p.ak === 'brems' ? Math.max(1, stop) : 0.5 * c.a * 36;
  const w = Math.min(r.w * 0.34, 220, r.h * 1.1);
  const h = (w * 90) / 200;
  const sx = (r.w - w - 24) / Math.max(1, total);
  const x = r.x + 12 + Math.min(s.x, total) * sx;
  ground(v, r, gy, 0);
  // Bremsweg bzw. Fahrstrecke als Maßlinie
  g.strokeStyle = withAlpha(th.muted, 0.9);
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(r.x + 12 + w * 0.5, gy + 12);
  g.lineTo(r.x + 12 + w * 0.5 + total * sx, gy + 12);
  g.stroke();
  if (p.ak === 'brems') tag(v, r, `${v.tr('rStop')}: ${q(v, stop, 'm', 1)}`, r.x + r.w / 2, gy + 24, th.muted);
  const photo = v.image('auto');
  if (photo) {
    const ph = (w * photo.naturalHeight) / photo.naturalWidth;
    g.drawImage(photo, x, gy - ph * 0.98, w, ph);
  } else {
    roundRect(g, x, gy - h * 0.6, w, h * 0.4, 8);
    g.fillStyle = th.series[0]!;
    g.fill();
    g.fillStyle = th.text;
    for (const wx of [0.22, 0.78]) {
      g.beginPath();
      g.arc(x + w * wx, gy - h * 0.18, h * 0.18, 0, Math.PI * 2);
      g.fill();
    }
  }
  const len = Math.min(r.w * 0.3, 20 + c.F / 90);
  const dir = p.ak === 'brems' ? -1 : 1;
  const mid = x + w / 2;
  const ay = gy - h - 16;
  arrow(v, mid - (dir * len) / 2, ay, dir * len, 0, th.series[1]!);
  tag(v, r, `F = ${q(v, c.F / 1000, 'kN')}`, mid, ay - 18, th.series[1]!);
  const vl = Math.min(r.w * 0.3, s.v * 4);
  if (vl > 8) {
    arrow(v, mid - vl / 2, ay - 40, vl, 0, th.series[2]!);
    tag(v, r, `v = ${q(v, s.v * 3.6, 'km/h', 0)}`, mid, ay - 58, th.series[2]!);
  }
  text(v, `${v.tr('rMu')}: ${v.fmt.num(TYRE_MU, 1)}`, r.x + r.w - 8, r.y + 18, { size: 12, color: th.muted, align: 'right' });
}

function drawRocket(v: View, r: Rect, p: Settings, s: Run): void {
  const g = v.g;
  const th = v.th;
  const rk = rocket(p.rk / 1000, p.rs);
  const gy = r.y + r.h - 16;
  const cx = r.x + r.w * 0.45;
  const h = Math.min(110, r.h * 0.42);
  const w = h * 0.38;
  const climb = rk.s > 0 ? Math.min(1, s.x / rk.s) : 0;
  const y = gy - h - climb * (r.h - h - 44);
  ground(v, r, gy);
  // Startrampe
  g.strokeStyle = th.muted;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(cx - w, gy);
  g.lineTo(cx - w, gy - h * 0.9);
  g.stroke();
  const photo = v.image('rakete');
  if (photo) {
    const pw = (h * photo.naturalWidth) / photo.naturalHeight;
    g.drawImage(photo, cx - pw / 2, y, pw, h);
  } else {
    g.fillStyle = withAlpha(th.series[0]!, 0.75);
    g.beginPath();
    g.moveTo(cx, y);
    g.lineTo(cx + w / 2, y + h * 0.3);
    g.lineTo(cx + w / 2, y + h * 0.82);
    g.lineTo(cx - w / 2, y + h * 0.82);
    g.lineTo(cx - w / 2, y + h * 0.3);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(cx - w / 2, y + h * 0.6);
    g.lineTo(cx - w, y + h);
    g.lineTo(cx - w / 2, y + h * 0.82);
    g.moveTo(cx + w / 2, y + h * 0.6);
    g.lineTo(cx + w, y + h);
    g.lineTo(cx + w / 2, y + h * 0.82);
    g.fill();
  }
  if (s.t > 0 && s.t < BURN) {
    g.fillStyle = withAlpha(th.series[3]!, 0.7);
    g.beginPath();
    g.moveTo(cx - w * 0.28, y + h * 0.86);
    g.lineTo(cx, y + h * 1.2);
    g.lineTo(cx + w * 0.28, y + h * 0.86);
    g.fill();
  }
  const big = Math.max(p.rs, rk.weight, 0.1);
  const k = (h * 0.75) / big;
  const lx = cx + w * 1.2 + 16;
  const my = y + h * 0.55;
  arrow(v, lx, my, 0, -p.rs * k, th.series[2]!);
  tag(v, r, `F = ${v.fmt.num(p.rs, 1)}\u00A0N`, lx + 46, my - p.rs * k * 0.6, th.series[2]!);
  arrow(v, lx - 8, my + 6, 0, rk.weight * k, th.series[1]!);
  tag(v, r, `F_G = ${q(v, rk.weight, 'N')}`, lx + 54, my + 6 + rk.weight * k * 0.6, th.series[1]!);
  text(v, `${v.fmt.num(p.rk, 0)}\u00A0g`, cx - w * 1.4 - 6, y + h * 0.5, { size: 13, weight: 700, align: 'right' });
}
