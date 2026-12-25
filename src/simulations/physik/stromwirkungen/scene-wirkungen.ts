/** Ansicht „Wirkungen des Stroms“: Stromkreis mit Sicherung, Diagramm I über U und Tabelle der Geräte. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { coldColor, foot, hotColor, layout, legend, nf, segment, table, tag, warnColor, okColor, type Chart, type Params, type View } from './common';
import { current, fuseBlows, power, R_DEVICE, type Device } from './model';
import { flow, hash, meter, sideTile, source, sub, wire, type Pt } from './parts';
import type { ImageKey } from './tiles';

export const DEVICES: readonly Device[] = ['lampe', 'heiz', 'spule', 'wasser'];
const EFFECT: Record<Device, string> = { lampe: 'light', heiz: 'heat', spule: 'magnet', wasser: 'chem' };
const PHOTOS: Record<Device, ImageKey[]> = {
  lampe: ['bulb', 'torch', 'battery'],
  heiz: ['toaster', 'iron', 'immersion'],
  spule: ['coil', 'bell', 'clip', 'motor'],
  wasser: ['beaker', 'supply', 'carbattery'],
};
const DEVICE_PHOTO: Record<Device, ImageKey> = { lampe: 'bulb', heiz: 'heater', spule: 'nail', wasser: 'beaker' };

export interface CircuitState {
  I: number;
  blown: boolean;
  /** Strom durch das Gerät. */
  device: number;
}

export function circuit(p: Params): CircuitState {
  const I = current(p.U, p.geraet as Device, p.kurz);
  const blown = fuseBlows(I, Number(p.sich));
  return { I, blown, device: blown || p.kurz ? 0 : I };
}

function deviceDrawing(v: View, x: number, y: number, k: number, dev: Device, I: number, P: number): void {
  const g = v.g;
  const th = v.th;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.strokeStyle = th.text;
  g.lineWidth = 2;
  if (dev === 'lampe') {
    const a = Math.min(1, P / 12);
    if (a > 0.02) {
      const grd = g.createRadialGradient(0, 0, 4, 0, 0, 58);
      grd.addColorStop(0, withAlpha(th.series[3]!, 0.75 * a));
      grd.addColorStop(1, withAlpha(th.series[3]!, 0));
      g.fillStyle = grd;
      g.beginPath();
      g.arc(0, 0, 58, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = th.bg;
    g.beginPath();
    g.arc(0, 0, 22, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = withAlpha(th.series[3]!, 0.1 + 0.75 * a);
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(-15.5, -15.5);
    g.lineTo(15.5, 15.5);
    g.moveTo(15.5, -15.5);
    g.lineTo(-15.5, 15.5);
    g.moveTo(0, -36);
    g.lineTo(0, -22);
    g.moveTo(0, 22);
    g.lineTo(0, 36);
    g.stroke();
  } else if (dev === 'heiz') {
    const a = Math.min(1, P / 36);
    g.strokeStyle = a > 0.05 ? th.series[1]! : th.text;
    g.lineWidth = 2 + 3 * a;
    g.beginPath();
    g.moveTo(0, -36);
    for (let i = 1; i < 14; i++) g.lineTo(i % 2 ? 11 : -11, -36 + (i / 14) * 72);
    g.lineTo(0, 36);
    g.stroke();
    g.strokeStyle = withAlpha(th.series[1]!, 0.75 * a);
    g.lineWidth = 2;
    for (const side of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        g.beginPath();
        for (let s = 0; s <= 30; s++) {
          const xx = side * (20 + j * 9) + 3 * Math.sin(s / 3 + v.t * 4);
          const yy = 24 - s * 1.6;
          if (s) g.lineTo(xx, yy);
          else g.moveTo(xx, yy);
        }
        g.stroke();
      }
    }
  } else if (dev === 'spule') {
    // Eisenkern senkrecht, Spule darum
    g.fillStyle = withAlpha(th.muted, 0.55);
    g.fillRect(-8, -36, 16, 82);
    g.strokeStyle = th.series[0]!;
    g.lineWidth = 2.5;
    for (let i = 0; i < 7; i++) {
      g.beginPath();
      g.ellipse(0, -27 + i * 9, 17, 4.5, 0, 0, Math.PI * 2);
      g.stroke();
    }
    // Büroklammern am unteren Kernende: je mehr Strom, desto mehr
    const n = Math.min(8, Math.floor(I * 4));
    g.strokeStyle = th.text;
    g.lineWidth = 1.5;
    for (let k = 0; k < n; k++) {
      g.beginPath();
      roundRect(g, -14 + (k % 3) * 9, 46 + Math.floor(k / 3) * 11, 9, 15, 4);
      g.stroke();
    }
    for (let k = n; k < 8; k++) {
      g.beginPath();
      roundRect(g, -46 + (k - n) * 13, 86 - (k % 2) * 4, 15, 7, 3);
      g.stroke();
    }
  } else {
    g.fillStyle = withAlpha(th.series[0]!, 0.14);
    g.fillRect(-30, -12, 60, 52);
    g.strokeRect(-30, -28, 60, 68);
    g.fillStyle = th.text;
    g.fillRect(-17, -36, 5, 66);
    g.fillRect(12, -36, 5, 66);
    const n = Math.round(I * 22);
    g.strokeStyle = th.series[0]!;
    g.lineWidth = 1.2;
    for (let k = 0; k < n; k++) {
      const side = k % 2 ? 1 : -1;
      g.beginPath();
      g.arc(side * 15 + (hash(k) - 0.5) * 12, 30 - ((v.t * 25 + hash(k + 9) * 60) % 40), 2 + hash(k + 3), 0, Math.PI * 2);
      g.stroke();
    }
  }
  g.restore();
}

function scene(v: View, r: Rect, p: Params): void {
  const g = v.g;
  const th = v.th;
  const dev = p.geraet as Device;
  const s = circuit(p);
  const veiled = v.veiled;
  const photoW = Math.min(v.compact ? 76 : 150, r.w * 0.22);
  const w = r.w - photoW - 12;
  const x0 = r.x + (v.compact ? 26 : Math.max(50, w * 0.1));
  const x1 = r.x + w - (v.compact ? 56 : Math.max(96, w * 0.14));
  const y0 = r.y + 32;
  const y1 = r.y + r.h - 20;
  const cy = (y0 + y1) / 2;
  const k = Math.max(0.5, Math.min(1.25, (y1 - y0) / 190));
  const half = 36 * k;
  // Leitungen
  wire(v, [
    [x0, cy - 7],
    [x0, y0],
    [x1, y0],
    [x1, cy - half],
  ]);
  wire(v, [
    [x1, cy + half],
    [x1, y1],
    [x0, y1],
    [x0, cy + 7],
  ]);
  source(v, x0, cy);
  sub(v, `${nf(v, p.U, p.U % 1 ? 1 : 0)}\u00a0V`, x0 + 20, cy, { align: 'left', size: 13 });
  // Kurzschlussbrücke
  if (p.kurz) {
    const bx = x1 - Math.max(30, 38 * k);
    const up = cy - half - 8;
    const down = cy + half + 8;
    wire(
      v,
      [
        [x1, up],
        [bx, up],
        [bx, down],
        [x1, down],
      ],
      warnColor(v),
      3.5,
    );
    tag(v, v.tr('short'), bx - 8, v.compact ? cy + (y1 - cy) * 0.5 : cy, warnColor(v), r, 'right');
  }
  // Ladungen: Plus → Minus (technische Stromrichtung)
  if (!s.blown && s.I > 0) {
    const speed = 22 + 24 * Math.min(s.I, 5);
    const path: Pt[] = p.kurz
      ? [
          [x0, y0],
          [x1, y0],
          [x1, cy - half - 8],
          [x1 - Math.max(30, 38 * k), cy - half - 8],
          [x1 - Math.max(30, 38 * k), cy + half + 8],
          [x1, cy + half + 8],
          [x1, y1],
          [x0, y1],
        ]
      : [
          [x0, y0],
          [x1, y0],
          [x1, y1],
          [x0, y1],
        ];
    flow(v, path, speed, coldColor(v));
  }
  if (!p.kurz) deviceDrawing(v, x1, cy, k, dev, s.device, s.blown ? 0 : power(p.U, dev, false));
  else deviceDrawing(v, x1, cy, k, dev, 0, 0);
  // Sicherung oben
  const fx = x0 + (x1 - x0) * (v.compact ? 0.22 : 0.3);
  g.save();
  roundRect(g, fx - 24, y0 - 9, 48, 18, 4);
  g.fillStyle = th.bg;
  g.fill();
  g.strokeStyle = s.blown ? warnColor(v) : th.text;
  g.lineWidth = 1.8;
  g.stroke();
  g.restore();
  if (s.blown) {
    segment(v, fx - 24, y0, fx - 7, y0, warnColor(v), 2);
    segment(v, fx + 7, y0 + 3, fx + 24, y0, warnColor(v), 2);
  } else segment(v, fx - 24, y0, fx + 24, y0, th.text, 1.5);
  tag(v, v.compact ? `${p.sich}\u00a0A-${v.tr('fuseShort')}` : `${v.tr('fuse')} ${p.sich}\u00a0A`, fx, y0 - 20, s.blown ? warnColor(v) : th.muted, r);
  // Zwei Messgeräte: vor und hinter dem Gerät
  const amps = veiled ? '?' : nf(v, s.blown ? 0 : s.I, 2);
  const mx = x0 + (x1 - x0) * (v.compact ? 0.82 : 0.72);
  meter(v, mx, y0);
  meter(v, mx, y1);
  tag(v, `${amps}\u00a0A`, mx, y0 - 21, coldColor(v), r);
  tag(v, `${amps}\u00a0A`, mx, y1 - 22, coldColor(v), r);
  // Foto zum Gerät
  const ph = Math.min(photoW * 1.15, r.h - 10);
  const tile: Rect = { x: r.x + r.w - photoW, y: r.y + (r.h - ph) / 2, w: photoW, h: ph };
  sideTile(v, tile, DEVICE_PHOTO[dev]);
  if (p.kurz || circuit(p).blown) {
    // Durch das Gerät fließt kein nennenswerter Strom: Foto abblenden (die Lampe leuchtet nicht)
    v.g.fillStyle = withAlpha(v.th.bg, 0.68);
    v.g.fillRect(tile.x, tile.y, tile.w, tile.h);
    tag(v, v.lang === 'de' ? 'aus' : 'off', tile.x + tile.w / 2, tile.y + tile.h - 16, v.th.text, r);
  }
}

export function drawWirkungen(v: View, r: Rect, p: Params, chart: Chart): void {
  const lay = layout(v, r, { a: v.compact ? 0.3 : 0.45 });
  scene(v, lay.a, p);
  const dev = p.geraet as Device;
  const s = circuit(p);
  const fuse = Number(p.sich);
  const colors: Record<Device, string> = { lampe: warnColor(v), heiz: hotColor(v), spule: coldColor(v), wasser: okColor(v) };
  const lh = legend(v, lay.b.x + 4, lay.b.y, lay.b.w - 8, DEVICES.map((d) => ({ label: v.tr(`dev_${d}`), color: colors[d] })));
  chart({ x: lay.b.x, y: lay.b.y + lh, w: lay.b.w, h: lay.b.h - lh }, { x: [0, 12], y: [0, 6], xLabel: 'U (V)', yLabel: 'I (A)' }, (plot) => {
    plot.hline(fuse, { color: warnColor(v), width: 1.5, dash: [6, 4] });
    plot.text(0.4, fuse, v.tr('fuseLine', { r: fuse }), { color: warnColor(v), size: 12, weight: 'bold', align: 'left', offset: [2, -8] });
    if (!v.veiled)
      for (const d of DEVICES) plot.segment([0, 0], [12, current(12, d, false)], { color: colors[d], width: d === dev ? 3.5 : 1.5 });
    if (!v.veiled && !p.kurz) plot.point(p.U, Math.min(6, s.I), { color: colors[dev], radius: 5 });
  });
  table(v, lay.t, {
    head: [v.tr('col_device'), 'R', 'I', 'P'],
    rows: DEVICES.map((d) => ({
      cells: [
        v.tr(`dev_${d}`),
        `${nf(v, R_DEVICE[d])}\u00a0Ω`,
        `${v.veiled ? '?' : nf(v, current(p.U, d, false), 2)}\u00a0A`,
        `${v.veiled ? '?' : nf(v, power(p.U, d, false), 1)}\u00a0W`,
      ],
      color: colors[d],
      active: d === dev && !p.kurz,
    })),
  });
  let msg: string;
  let color = coldColor(v);
  if (p.kurz) {
    msg = v.tr(s.blown ? 'msg_shortBlown' : 'msg_short', { I: v.veiled ? '?' : nf(v, s.I, 1) });
    color = warnColor(v);
  } else if (s.blown) {
    msg = v.tr('msg_blown', { I: v.veiled ? '?' : nf(v, s.I, 1), r: fuse });
    color = warnColor(v);
  } else msg = v.tr('msg_used', { e: v.tr(EFFECT[dev]) });
  foot(v, lay.foot, msg, PHOTOS[dev], color);
}
