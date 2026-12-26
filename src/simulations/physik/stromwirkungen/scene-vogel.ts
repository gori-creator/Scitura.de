/** Ansicht „Vogel auf der Leitung“: Entscheidend ist die Spannung zwischen zwei berührten Stellen. */
import { roundRect, scaledSprite, withAlpha, type Rect } from '../../../sim-core';
import { coldColor, cover, foot, hotColor, layout, nf, segment, table, tag, warnColor, okColor, type Chart, type Params, type View } from './common';
import { contactVoltage, type Contact } from './model';
import { flow, ground, person, wire } from './parts';

/** Angenommener Widerstand zwischen den Füßen eines Vogels (grobe Annahme). */
export const R_BIRD = 10_000;
/** Widerstand je Meter Leiterseil in Ω (Richtwert). */
export const R_WIRE = 1e-4;

export const birdVoltage = (p: Params): number => contactVoltage(p.kon as Contact, p.vi, p.vd / 100, R_WIRE);

function scene(v: View, r: Rect, p: Params): void {
  const g = v.g;
  const th = v.th;
  const floor = r.y + r.h - 14;
  const y1 = r.y + r.h * 0.5;
  const y2 = r.y + r.h * 0.66;
  if (!cover(v, 'lineSky', { ...r, h: floor - r.y })) {
    g.fillStyle = withAlpha(th.series[0]!, 0.1);
    g.fillRect(r.x, r.y, r.w, floor - r.y);
  }
  for (const mx of [r.x + 20, r.x + r.w - 20]) {
    g.fillStyle = withAlpha(th.text, 0.55);
    g.fillRect(mx - 4, y1 - 12, 8, floor - y1 + 12);
    g.fillRect(mx - 20, y1 - 14, 40, 6);
    g.fillRect(mx - 20, y2 - 14, 40, 6);
    g.fillStyle = '#7aa3bb';
    for (const yy of [y1, y2]) {
      for (let k = 0; k < 2; k++) {
        g.beginPath();
        g.ellipse(mx, yy - 8 + k * 4, 5, 2, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  const bend = (x: number) => {
    const u = (x - r.x - 20) / (r.w - 40);
    return 20 * u * (1 - u);
  };
  for (const [y, lab] of [
    [y1, 'L1'],
    [y2, 'L2'],
  ] as const) {
    const pts = Array.from({ length: 25 }, (_, i): [number, number] => {
      const x = r.x + 20 + (i / 24) * (r.w - 40);
      return [x, y + bend(x)];
    });
    wire(v, pts, th.text, 3);
    flow(v, pts, 30, warnColor(v), 60, 2.5);
    tag(v, lab, r.x + 46, y - 12, th.text);
  }
  const k = p.kon as Contact;
  const col = v.veiled ? v.th.muted : k === 'eins' ? okColor(v) : hotColor(v);
  const bx = r.x + r.w * 0.42;
  const by = y1 + bend(bx);
  if (k === 'eins') {
    const img = v.image('sparrow');
    const w = Math.min(90, r.w * 0.22);
    if (img && img.naturalWidth) g.drawImage(img, 11, 113, 489, 284, bx - w * 0.55, by - (w * 284) / 489, w, (w * 284) / 489);
    else simpleBird(v, bx, by, 1);
  } else if (k === 'zwei') {
    const img = v.image('stork');
    const s = (y2 - y1) / 185;
    if (img && img.naturalWidth) {
      // Foto 768 × 768, gespiegelt: Füße bei 365 | 558, Flügelspitze auf L2
      g.save();
      g.translate(bx, by);
      g.scale(-1, 1);
      g.drawImage(scaledSprite(img, 768 * s, 768 * s, v.dpr), -365 * s, -558 * s, 768 * s, 768 * s);
      g.restore();
    } else {
      simpleBird(v, bx, by, 2);
      segment(v, bx - 20, by - 20, bx - 34, y2 + bend(bx - 34), col, 6);
    }
  } else {
    const kh = Math.min(120, (floor - y1) * 0.92);
    const kx = bx + r.w * 0.12;
    const ky = y1 + bend(kx);
    const flyer = person(v, 'grip', kx + Math.min(60, r.w * 0.14), floor, kh, v.tr('body'));
    wire(v, [[kx, ky], flyer.hand], hotColor(v), 2, [5, 4]);
    const kite = v.image('kite');
    const kk = Math.min(54, r.h * 0.22) / 480;
    if (kite && kite.naturalWidth) g.drawImage(scaledSprite(kite, 512 * kk, 768 * kk, v.dpr), kx - 247 * kk, ky - 186 * kk, 512 * kk, 768 * kk);
    else {
      g.save();
      g.fillStyle = hotColor(v);
      g.beginPath();
      g.moveTo(kx, ky - 26);
      g.lineTo(kx + 14, ky);
      g.lineTo(kx, ky + 20);
      g.lineTo(kx - 14, ky);
      g.closePath();
      g.fill();
      g.restore();
    }
    flow(v, [[kx, ky], flyer.hand, flyer.shoulder, flyer.hip, flyer.foot], 40, hotColor(v), 26, 3);
  }
  ground(v, r.x + 4, r.x + r.w - 4, floor);
  const U = birdVoltage(p);
  const label = v.veiled ? '?' : k === 'eins' ? `${nf(v, U * 1000, 1)}\u00a0mV` : `${nf(v, U, 0)}\u00a0V`;
  tag(v, `U ≈ ${label}`, r.x + r.w / 2 + Math.min(70, r.w * 0.14), r.y + 16, col, r);
}

function simpleBird(v: View, x: number, y: number, s: number): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = v.th.series[3]!;
  g.beginPath();
  g.ellipse(0, -14, 15, 10, -0.15, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.arc(13, -23, 7, 0, Math.PI * 2);
  g.fill();
  roundRect(g, -5, -6, 2, 6, 1);
  g.fill();
  roundRect(g, 3, -6, 2, 6, 1);
  g.fill();
  g.beginPath();
  g.moveTo(19, -25);
  g.lineTo(28, -22);
  g.lineTo(19, -20);
  g.fill();
  g.restore();
}

export function drawVogel(v: View, r: Rect, p: Params, chart: Chart): void {
  const lay = layout(v, r, { a: v.compact ? 0.34 : 0.48, t: 140 });
  scene(v, lay.a, p);
  const U1 = contactVoltage('eins', p.vi, p.vd / 100, R_WIRE);
  chart(lay.b, { x: [0, 60], y: [0, 40], xLabel: v.tr('ax_d'), yLabel: 'U (mV)' }, (plot) => {
    for (const I of [50, 200, 600]) {
      const active = I === p.vi;
      plot.segment([0, 0], [60, contactVoltage('eins', I, 0.6, R_WIRE) * 1000], { color: active ? coldColor(v) : v.th.muted, width: active ? 3 : 1.2 });
      plot.text(60, contactVoltage('eins', I, 0.6, R_WIRE) * 1000, `${I}\u00a0A`, { color: v.th.muted, size: 12, align: 'right', offset: [0, -9] });
    }
    if (![50, 200, 600].includes(p.vi)) plot.segment([0, 0], [60, contactVoltage('eins', p.vi, 0.6, R_WIRE) * 1000], { color: coldColor(v), width: 3 });
    if (!v.veiled) plot.point(p.vd, U1 * 1000, { color: v.th.text, radius: 5 });
  });
  const k = p.kon as Contact;
  table(v, lay.t, {
    head: [v.tr('col_contact'), 'U', v.tr('col_result')],
    rows: [
      { cells: [v.tr('c_eins'), v.veiled ? '?' : `${nf(v, U1 * 1000, 1)}\u00a0mV`, v.veiled ? '?' : v.tr('harmless')], active: k === 'eins', color: okColor(v) },
      { cells: [v.tr('c_zwei'), v.veiled ? '?' : '400\u00a0V', v.veiled ? '?' : v.tr('lethal')], active: k === 'zwei', color: hotColor(v) },
      { cells: [v.tr('c_boden'), v.veiled ? '?' : '230\u00a0V', v.veiled ? '?' : v.tr('lethal')], active: k === 'boden', color: hotColor(v) },
    ],
  });
  const micro = (U1 / R_BIRD) * 1e6;
  const msg = v.veiled
    ? v.tr('msg_birdTask')
    : k === 'eins'
      ? v.tr('msg_birdOne', { U: nf(v, U1 * 1000, 1), I: nf(v, micro, 1), vi: nf(v, p.vi), vd: nf(v, p.vd) })
      : v.tr(k === 'zwei' ? 'vZwei' : 'vBoden');
  foot(v, lay.foot, msg, ['mast', 'sparrow', 'stork', 'kite'], k === 'eins' ? coldColor(v) : hotColor(v));
}
