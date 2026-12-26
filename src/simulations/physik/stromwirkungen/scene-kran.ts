/** Ansicht „Schrottkran“: Elektromagnet, Haltekraft über der Stromstärke und Sättigung. */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { coldColor, cover, foot, hotColor, layout, legend, nf, segment, table, tag, warnColor, okColor, type Chart, type Params, type View } from './common';
import { CRANE_FMAX, holdForce } from './model';
import { ground, hash } from './parts';

export const G_EARTH = 9.81;

export function craneState(p: Params): { F: number; G: number; lifts: boolean } {
  const F = holdForce(p.kn, p.ki);
  const G = p.kl * G_EARTH;
  return { F, G, lifts: p.ki > 0 && F > G };
}

/** Seilführung im Foto: Ausschnitt 38|41, 947 × 942; Seil bei x = 933 unter der Laufkatze (y = 338). */
const CRANE_CROP: Rect = { x: 38, y: 41, w: 947, h: 942 };
const MAGNET_CROP: Rect = { x: 18, y: 15, w: 475, h: 353 };

function scene(v: View, r: Rect, p: Params, lift: number): void {
  const g = v.g;
  const th = v.th;
  const { lifts } = craneState(p);
  cover(v, 'scrapyard', r);
  const ground0 = r.y + r.h - 12;
  const cx = r.x + r.w * 0.62;
  let armY = r.y + 40;
  const crane = v.image('crane');
  if (crane && crane.naturalWidth) {
    const k = Math.min((ground0 - r.y - 8) / CRANE_CROP.h, (cx - r.x - 4) / (933 - CRANE_CROP.x));
    const left = cx - (933 - CRANE_CROP.x) * k;
    const top = ground0 - CRANE_CROP.h * k;
    g.drawImage(crane, CRANE_CROP.x, CRANE_CROP.y, CRANE_CROP.w, CRANE_CROP.h, left, top, CRANE_CROP.w * k, CRANE_CROP.h * k);
    armY = top + (338 - CRANE_CROP.y) * k - 4;
  } else {
    segment(v, r.x + 30, ground0, r.x + 30, armY, warnColor(v), 5);
    segment(v, r.x + 20, armY, cx + 20, armY, warnColor(v), 5);
    for (let y = armY; y < ground0 - 16; y += 18) segment(v, r.x + 22, y, r.x + 38, y + 18, warnColor(v), 1.5);
  }
  const sc = Math.max(0.6, Math.min(1.3, r.h / 250));
  const pileH = (14 + Math.min(34, p.kl / 34)) * sc;
  const low = ground0 - pileH - 14;
  const high = Math.min(low, armY + 44 * sc);
  const magY = low - lift * (low - high);
  const mw = 84 * sc;
  const magH = (mw * MAGNET_CROP.h) / MAGNET_CROP.w;
  const magnet = v.image('liftMagnet');
  const magTop = magY + 10 * sc - magH;
  segment(v, cx - 3, armY, cx - 3, magTop + 4, withAlpha(th.text, 0.8), 1.5);
  segment(v, cx + 3, armY, cx + 3, magTop + 4, withAlpha(th.text, 0.8), 1.5);
  if (magnet && magnet.naturalWidth) g.drawImage(magnet, MAGNET_CROP.x, MAGNET_CROP.y, MAGNET_CROP.w, MAGNET_CROP.h, cx - mw / 2, magTop, mw, magH);
  else {
    g.save();
    roundRect(g, cx - mw / 2, magY - 10 * sc, mw, 20 * sc, 6);
    g.fillStyle = withAlpha(th.text, 0.6);
    g.fill();
    g.restore();
  }
  const on = Math.min(1, (p.kn * p.ki) / 3000);
  if (p.ki > 0) {
    g.save();
    g.strokeStyle = withAlpha(coldColor(v), 0.3 + 0.55 * on);
    g.lineWidth = 1.5;
    for (let k = 1; k <= 3; k++) {
      g.beginPath();
      g.ellipse(cx, magY + 10 * sc, mw / 2 - 4, (5 + k * 6 * on) * sc, 0, 0, Math.PI);
      g.stroke();
    }
    g.restore();
  }
  const pileTop = lifts ? magY + 10 * sc : ground0 - pileH;
  for (let i = 0; i < 12; i++) {
    const w = (12 + hash(i) * 20) * sc;
    const h = (5 + hash(i + 9) * 7) * sc;
    const x = cx + (-42 + hash(i + 20) * 70) * sc;
    const y = pileTop + hash(i + 30) * Math.max(0, pileH - h);
    g.save();
    g.translate(x + w / 2, y + h / 2);
    g.rotate((hash(i + 40) - 0.5) * 0.8);
    g.fillStyle = ['#7c8592', '#8f6a4a', '#5f6a78', '#9a7b5a'][i % 4]!;
    roundRect(g, -w / 2, -h / 2, w, h, 2);
    g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.3)';
    g.lineWidth = 1;
    g.stroke();
    g.restore();
  }
  ground(v, r.x + 4, r.x + r.w - 4, ground0);
  tag(v, `${nf(v, p.kl)}\u00a0kg`, cx + mw / 2 + 36, pileTop + pileH / 2, th.text, r);
  const msg = v.veiled ? '?' : p.ki <= 0 ? v.tr('kOff') : lifts ? v.tr('kLift') : v.tr('kDrop');
  tag(v, msg, r.x + r.w / 2, r.y + 16, v.veiled ? th.muted : lifts ? okColor(v) : hotColor(v), r);
  const spool = v.image('coil');
  if (!v.compact && spool && spool.naturalWidth && r.x + r.w - cx - mw > 90) {
    const box: Rect = { x: r.x + r.w - 108, y: r.y + 34, w: 100, h: 74 };
    g.save();
    roundRect(g, box.x, box.y, box.w, box.h, 8);
    g.fillStyle = withAlpha(th.bg, 0.85);
    g.fill();
    g.restore();
    drawImageFit(g, spool, { x: box.x + 4, y: box.y + 4, w: box.w - 8, h: box.h - 24 });
    tag(v, `N = ${nf(v, p.kn)}`, box.x + box.w / 2, box.y + box.h - 10, th.text);
  }
}

export function drawKran(v: View, r: Rect, p: Params, chart: Chart, lift: number): void {
  const lay = layout(v, r, { a: v.compact ? 0.33 : 0.48, t: 140 });
  scene(v, lay.a, p, lift);
  const { F, G } = craneState(p);
  const lh = legend(v, lay.b.x + 4, lay.b.y, lay.b.w - 8, [
    { label: `N = ${p.kn}`, color: coldColor(v) },
    { label: v.tr('kWeight'), color: hotColor(v), dash: true },
  ]);
  chart({ x: lay.b.x, y: lay.b.y + lh, w: lay.b.w, h: lay.b.h - lh }, { x: [0, 5], y: [0, 13], xLabel: 'I (A)', yLabel: 'F (kN)' }, (plot) => {
    plot.hline(CRANE_FMAX / 1000, { color: v.th.muted, width: 1, dash: [3, 4] });
    plot.text(5, CRANE_FMAX / 1000, v.tr('saturated'), { color: v.th.muted, size: 12, align: 'right', offset: [-2, -7] });
    plot.hline(G / 1000, { color: hotColor(v), width: 1.8, dash: [6, 4] });
    plot.fn((I) => holdForce(p.kn, I) / 1000, { color: coldColor(v), width: 3, from: 0, to: 5 });
    if (!v.veiled) plot.point(p.ki, F / 1000, { color: v.th.text, radius: 5 });
  });
  const currents = [1, 2, 3, 4, 5];
  table(v, lay.t, {
    head: ['I', 'F', v.tr('col_lifts')],
    rows: currents.map((I) => {
      const f = holdForce(p.kn, I);
      return { cells: [`${I}\u00a0A`, `${v.veiled ? '?' : nf(v, f / 1000, 1)}\u00a0kN`, v.veiled ? '?' : v.tr(f > G ? 'yes' : 'no')], active: I === Math.round(p.ki), color: f > G ? okColor(v) : warnColor(v) };
    }),
  });
  const msg = v.veiled ? v.tr('msg_craneTask') : v.tr('msg_crane', { F: nf(v, F / 1000, 1), G: nf(v, G / 1000, 1), m: nf(v, p.kl) });
  foot(v, lay.foot, msg, ['liftMagnet', 'motor', 'bell', 'door'], coldColor(v));
}
