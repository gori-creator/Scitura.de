/** Ansicht 1: Trägheit – bremsender und anfahrender Lastwagen, Gleiten ohne Antrieb. */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, chips, ground, layout, q, tag, text, values, type Message, type Row, type View } from './common';
import { boxDeceleration, G, glide, SURFACES, type SurfaceId } from './model';
import { BRAKE, GAP, T_BRAKE, V0, type Run, type Settings } from './run';
import { foot, type ImageKey } from './tiles';

export const TRAEG_TOPICS = ['brems', 'anfahr', 'gleit'] as const;
export const SURFACE_IDS = Object.keys(SURFACES) as SurfaceId[];

export function traegMessage(v: View, p: Settings, s: Run): Message {
  if (p.tv === 'gleit') {
    if (SURFACES[p.un as SurfaceId] === 0) return { tone: 'ok', text: v.tr('mGlideFree') };
    return { tone: s.done ? 'no' : 'info', text: v.tr('mGlide') };
  }
  const acc = p.tv === 'anfahr' ? p.ab : BRAKE;
  if (!p.gurt && p.mub * G >= acc) return { tone: 'ok', text: v.tr('mHeld') };
  if (s.hit) return { tone: 'no', text: v.tr(p.tv === 'anfahr' ? 'mStartHit' : 'mBrakeHit') };
  if (p.gurt) return { tone: 'ok', text: v.tr('mBelt') };
  return { tone: 'info', text: v.tr(p.tv === 'anfahr' ? 'mStart' : 'mBrake') };
}

function rows(v: View, p: Settings, s: Run): Row[] {
  const th = v.th;
  if (p.tv === 'gleit') {
    const r = glide(p.u0, SURFACES[p.un as SurfaceId]);
    return [
      { label: v.tr('rV0'), value: `${v.fmt.num(p.u0, 1)}\u00A0m/s` },
      { label: v.tr('rMu'), value: v.fmt.num(SURFACES[p.un as SurfaceId], 2) },
      { label: v.tr('rDecel'), value: q(v, r.a, 'm/s²') },
      { label: v.tr('rStop'), value: Number.isFinite(r.s) ? q(v, r.s, 'm', 1) : v.tr('never'), strong: true },
      { label: v.tr('rNowV'), value: q(v, s.v, 'm/s'), color: th.series[3] },
      { label: v.tr('rNowS'), value: q(v, s.x, 'm', 1) },
    ];
  }
  const acc = p.tv === 'anfahr' ? p.ab : BRAKE;
  const boxA = p.gurt ? acc : boxDeceleration(acc, p.mub);
  return [
    { label: v.tr(p.tv === 'anfahr' ? 'rTruckAcc' : 'rTruckBrake'), value: `${v.fmt.num(acc, 1)}\u00A0m/s²`, color: th.series[0] },
    { label: v.tr('rBoxMax'), value: p.gurt ? v.tr('belt') : q(v, p.mub * G, 'm/s²') },
    { label: v.tr('rBoxA'), value: q(v, boxA, 'm/s²'), color: th.series[3], strong: true },
    { label: v.tr('rTruckV'), value: q(v, s.v, 'm/s', 1) },
    { label: v.tr('rBoxV'), value: q(v, s.v2, 'm/s', 1) },
    { label: v.tr('rShift'), value: q(v, Math.abs(s.x2 - s.x), 'm') },
  ];
}

export function drawTraeg(v: View, r: Rect, p: Settings, s: Run): Rect {
  const head = chips(v, r.x + 8, r.y + 4, r.w - 16, TRAEG_TOPICS.map((id) => ({ id: `tv-${id}`, label: v.tr(`tv_${id}`), active: p.tv === id })));
  const L = layout(v, r, head);
  v.g.save();
  roundRect(v.g, L.a.x, L.a.y, L.a.w, L.a.h, 9);
  v.g.clip();
  if (p.tv === 'gleit') drawSlide(v, L.a, p, s);
  else drawTruck(v, L.a, p, s);
  v.g.restore();
  values(v, L.t, rows(v, p, s));
  const keys: ImageKey[] = p.tv === 'gleit' ? ['puck', 'eis', 'station', 'gedeck'] : p.tv === 'anfahr' ? ['haltegriff', 'zug', 'gedeck', 'schubkarre'] : ['gurt', 'auto', 'haltegriff', 'gedeck'];
  foot(v, L.foot, traegMessage(v, p, s), keys);
  return L.b;
}

/** Lastwagen mit Kiste; beim Bremsen rutscht sie nach vorn, beim Anfahren nach hinten. */
function drawTruck(v: View, r: Rect, p: Settings, s: Run): void {
  const g = v.g;
  const th = v.th;
  const bg = v.image('countryside');
  if (bg) {
    drawImageFit(g, bg, r, 'cover');
    if (th.dark) {
      g.fillStyle = withAlpha(th.bg, 0.45);
      g.fillRect(r.x, r.y, r.w, r.h);
    }
  }
  const gy = r.y + r.h * 0.8;
  const truckW = Math.min(r.w * 0.55, r.h * 1.7, 330);
  const truckH = (truckW * 329) / 980;
  const anfahr = p.tv === 'anfahr';
  const total = anfahr ? 0.5 * p.ab * 2 * 2 : V0 * T_BRAKE + (V0 * V0) / (2 * BRAKE) + 1.5;
  const sx = Math.max(0, r.w - 24 - truckW) / total;
  const x = r.x + 12 + s.x * sx;
  ground(v, r, gy, 0);
  const truck = v.image('truck');
  let bed: number;
  const cw = truckW * 0.74;
  if (truck) {
    g.drawImage(truck, 23, 91, 980, 329, x, gy - truckH, truckW, truckH);
    bed = gy - truckH * 0.56;
  } else {
    g.fillStyle = withAlpha(th.series[0]!, 0.8);
    bed = gy - truckH * 0.5;
    g.fillRect(x, bed, cw, truckH * 0.14);
    g.fillRect(x + cw, gy - truckH * 0.9, truckW - cw, truckH * 0.72);
    g.fillStyle = th.text;
    for (const wx of [0.14, 0.62, 0.9]) {
      g.beginPath();
      g.arc(x + truckW * wx, gy - truckH * 0.13, truckH * 0.14, 0, Math.PI * 2);
      g.fill();
    }
  }
  const bw = cw * 0.27;
  // Weg der Kiste relativ zur Ladefläche
  const room = cw - 14 - bw;
  const bx = anfahr ? x + 7 + room * (1 + (s.x2 - s.x) / GAP) : x + 7 + ((s.x2 - s.x) * room) / GAP;
  const bh = bw * 0.9;
  const crate = v.image('crate');
  if (crate) g.drawImage(crate, 15, 10, 482, 490, bx, bed - bh, bw, bh);
  else {
    roundRect(g, bx, bed - bh, bw, bh, 4);
    g.fillStyle = withAlpha(th.series[3]!, 0.85);
    g.fill();
    g.strokeStyle = th.text;
    g.lineWidth = 1.5;
    g.stroke();
  }
  if (p.gurt) {
    g.strokeStyle = th.series[1]!;
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(bx - 6, bed);
    g.lineTo(bx + bw / 2, bed - bh - 3);
    g.lineTo(bx + bw + 6, bed);
    g.stroke();
  }
  tag(v, r, v.tr('box'), bx + bw / 2, bed - bh - 16, th.text);
}

/** Ein Puck gleitet auf der gewählten Unterlage; die Kamera fährt mit. */
function drawSlide(v: View, r: Rect, p: Settings, s: Run): void {
  const g = v.g;
  const th = v.th;
  const gy = r.y + r.h * 0.68;
  const ppm = Math.max(16, r.w / 11);
  const home = r.x + r.w * 0.2;
  const camera = Math.max(0, s.x * ppm - r.w * 0.45);
  const floor: Rect = { x: r.x, y: gy, w: r.w, h: r.y + r.h - gy };
  const colors: Record<SurfaceId, string> = { teppich: withAlpha(th.series[1]!, 0.35), holz: withAlpha(th.series[3]!, 0.4), eis: withAlpha(th.series[0]!, 0.18), luft: withAlpha(th.series[2]!, 0.15) };
  g.fillStyle = withAlpha(th.text, 0.03);
  g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle = colors[p.un as SurfaceId];
  g.fillRect(floor.x, floor.y, floor.w, floor.h);
  const ice = p.un === 'eis' ? v.image('eis') : null;
  if (ice) drawImageFit(g, ice, floor, 'cover');
  g.strokeStyle = th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(r.x, gy);
  g.lineTo(r.x + r.w, gy);
  g.stroke();
  // Meterleiste, die mit der Kamera wandert
  const stride = ppm < 24 ? 5 : 2;
  for (let m = 0; m < 200; m += stride) {
    const x = home + m * ppm - camera;
    if (x > r.x + r.w - 14) break;
    if (x < r.x + 4) continue;
    g.strokeStyle = withAlpha(th.text, 0.5);
    g.beginPath();
    g.moveTo(x, gy);
    g.lineTo(x, gy + 7);
    g.stroke();
    text(v, `${m}\u00A0m`, x, r.y + r.h - 6, { size: 12, color: th.muted, align: 'center' });
  }
  // Unterlage mit Teppichfransen bzw. Luftdüsen kenntlich machen
  g.strokeStyle = withAlpha(th.text, 0.35);
  g.lineWidth = 1.2;
  if (p.un === 'teppich' || p.un === 'luft') {
    for (let x = r.x + 6 - (camera % 9); x < r.x + r.w; x += 9) {
      g.beginPath();
      if (p.un === 'teppich') {
        g.moveTo(x, gy + 2);
        g.lineTo(x + 3, gy - 3);
      } else g.arc(x, gy + 3, 1.2, 0, Math.PI * 2);
      g.stroke();
    }
  }
  const pw = Math.min(90, r.w * 0.16);
  const x = home + s.x * ppm - camera;
  const photo = v.image('puck');
  if (photo) {
    const h = (pw * photo.naturalHeight) / photo.naturalWidth;
    g.drawImage(photo, x - pw / 2, gy - h * 0.82, pw, h);
  } else {
    roundRect(g, x - pw / 2, gy - pw * 0.34, pw, pw * 0.34, pw * 0.1);
    g.fillStyle = withAlpha(th.text, 0.75);
    g.fill();
  }
  const len = Math.min(90, s.v * 18);
  arrow(v, x, gy - pw * 0.55 - 14, len, 0, th.series[2]!);
  if (s.v > 0.05) tag(v, r, `v = ${q(v, s.v, 'm/s', 1)}`, x + len / 2, gy - pw * 0.55 - 30, th.series[2]!);
  const fr = SURFACES[p.un as SurfaceId];
  if (s.v > 0.01 && fr > 0) {
    arrow(v, x - pw / 2, gy - 6, -Math.max(14, fr * 120), 0, th.series[1]!);
    tag(v, r, v.tr('fric'), x - pw / 2 - 45, gy - 22, th.series[1]!);
  }
  tag(v, r, v.tr(`un_${p.un}`), r.x + r.w / 2, r.y + 14, th.text);
}
