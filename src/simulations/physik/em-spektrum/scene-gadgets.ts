/** Ansicht „Geräte im Alltag“: Gerät wählen, Lage im Frequenzband, Wellenlänge und Photonenenergie. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, box, layout, loc, mythMessage, paragraph, say, segment, text, values, wrap, type View } from './common';
import { REGION_INFO } from './data';
import { energyText, freqText, lengthText, pow10 } from './fmt';
import { C_LIGHT, GADGETS, isIonizing, photonEnergyEv, regionOf, REGIONS, wavelengthOf, wavelengthToRgb, type GadgetId } from './model';
import { regionColor } from './scene-spectrum';
import { caption, drawTile, outline, picture, type ImageKey } from './tiles';

export const GADGET_PHOTO: Record<GadgetId, ImageKey> = {
  mittelwelle: 'radio',
  ukw: 'radio',
  handy: 'phone',
  gps: 'gpssat',
  wlan: 'router',
  mikro: 'mikro',
  fernbed: 'remote',
  lampe: 'led',
  uvlampe: 'uvlamp',
  roentgen: 'xray',
};

const F0 = 5;
const F1 = 19;

/** Frequenzband logarithmisch mit allen Geräten als Marken. */
function freqBand(v: View, r: Rect, selected: GadgetId): void {
  const g = v.g;
  const th = v.th;
  const x0 = r.x + 14;
  const x1 = r.x + r.w - 14;
  const X = (f: number) => x0 + ((Math.log10(f) - F0) / (F1 - F0)) * (x1 - x0);
  const y = r.y + 18;
  const h = Math.max(14, Math.min(22, r.h - 36));
  for (const reg of REGIONS) {
    const fa = Math.max(10 ** F0, C_LIGHT / reg.max);
    const fb = Math.min(10 ** F1, C_LIGHT / reg.min);
    if (fb <= fa) continue;
    g.fillStyle = withAlpha(regionColor(v, reg.id), 0.35);
    g.fillRect(X(fa), y, X(fb) - X(fa), h);
  }
  for (let l = 380; l < 780; l += 8) {
    const [cr, cg, cb] = wavelengthToRgb(l);
    g.fillStyle = `rgb(${cr},${cg},${cb})`;
    g.fillRect(X(C_LIGHT / ((l + 8) * 1e-9)), y, Math.max(1, X(C_LIGHT / (l * 1e-9)) - X(C_LIGHT / ((l + 8) * 1e-9))), h);
  }
  g.strokeStyle = th.axis;
  g.lineWidth = 1;
  g.strokeRect(x0, y, x1 - x0, h);
  for (let e = F0; e <= F1; e += v.compact ? 4 : 2) text(v, `${pow10(e)}\u00a0Hz`, Math.max(x0 + 16, Math.min(x1 - 16, X(10 ** e))), y + h + 15, { size: 12, color: th.muted, align: 'center' });
  for (const id of Object.keys(GADGETS) as GadgetId[]) {
    const sel = id === selected;
    const x = X(GADGETS[id].f);
    segment(v, x, y - (sel ? 8 : 2), x, y + h, sel ? th.text : withAlpha(th.text, 0.45), sel ? 3 : 1);
  }
  const sx = X(GADGETS[selected].f);
  const name = loc(v, [GADGETS[selected].name.de, GADGETS[selected].name.en]);
  text(v, name, Math.max(r.x + 90, Math.min(r.x + r.w - 90, sx)), r.y + 10, { size: 12, weight: 700, color: th.series[0]!, align: 'center' });
}

function stage(v: View, r: Rect, id: GadgetId): void {
  const g = v.g;
  const th = v.th;
  box(v, r);
  const lam = wavelengthOf(GADGETS[id].f);
  const col = regionColor(v, regionOf(lam));
  const pw = Math.min(r.w * 0.66, (r.h - 20) * 1.6);
  const pic: Rect = { x: r.x + r.w * 0.04, y: r.y + 10, w: pw, h: r.h - 20 };
  picture(v, pic, GADGET_PHOTO[id]);
  // Strahlung als Bögen in der Farbe des Bereichs; Abstand nach Frequenz angedeutet
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 9);
  g.clip();
  const gap = 8 + 14 * (1 - (Math.log10(GADGETS[id].f) - F0) / (F1 - F0));
  const ex = pic.x + pic.w - 6;
  const ey = r.y + r.h / 2;
  for (let k = 0; k < 8; k++) {
    const rr = 10 + k * gap;
    if (ex + rr > r.x + r.w - 6) break;
    g.strokeStyle = withAlpha(col, Math.max(0.25, 0.9 - k * 0.1));
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(ex, ey, rr, -0.6, 0.6);
    g.stroke();
  }
  g.restore();
}

function facts(v: View, r: Rect, id: GadgetId): void {
  const gd = GADGETS[id];
  const lam = wavelengthOf(gd.f);
  const reg = regionOf(lam);
  const rows = [
    { label: say(v, 'Frequenz f', 'frequency f'), value: freqText(v.fmt, gd.f) },
    { label: say(v, 'Wellenlänge λ', 'wavelength λ'), value: lengthText(v.fmt, lam) },
    { label: say(v, 'Energie je Photon', 'energy per photon'), value: v.hidden ? '?' : energyText(v.fmt, photonEnergyEv(lam)), strong: true },
    { label: say(v, 'Bereich', 'region'), value: v.hidden ? '?' : loc(v, REGION_INFO[reg].short) },
    { label: say(v, 'ionisiert?', 'ionising?'), value: v.hidden ? '?' : isIonizing(lam) ? say(v, 'ja', 'yes') : say(v, 'nein', 'no') },
  ];
  const h = values(v, { x: r.x, y: r.y, w: r.w, h: Math.min(r.h * 0.55, 118) }, rows);
  const fact = loc(v, [gd.fact.de, gd.fact.en]);
  const size = v.compact ? 12 : 13;
  // Die Erklärung steht auch unter „Ergebnisse“; hier nur, wenn sie ganz hineinpasst
  if (!v.compact && !v.hidden && h + 6 + wrap(v, fact, r.w - 8, size).length * Math.round(size * 1.36) <= r.h) paragraph(v, fact, r.x + 4, r.y + h + 4, r.w - 8, { size });
}

function picker(v: View, r: Rect, selected: GadgetId): void {
  const ids = Object.keys(GADGETS) as GadgetId[];
  const cols = v.compact ? 5 : 2;
  const rows = Math.ceil(ids.length / cols);
  const gap = 5;
  const w = (r.w - (cols - 1) * gap) / cols;
  const h = (r.h - (rows - 1) * gap) / rows;
  const short: Record<GadgetId, [string, string]> = {
    mittelwelle: ['Mittelwelle', 'medium wave'],
    ukw: ['UKW', 'FM radio'],
    handy: ['Handy', 'phone'],
    gps: ['GPS', 'GPS'],
    wlan: ['WLAN', 'Wi-Fi'],
    mikro: ['Herd', 'oven'],
    fernbed: ['Fernbed.', 'remote'],
    lampe: ['Licht', 'light'],
    uvlampe: ['UV', 'UV'],
    roentgen: ['Röntgen', 'X-ray'],
  };
  ids.forEach((id, i) => {
    const rr: Rect = { x: r.x + (i % cols) * (w + gap), y: r.y + Math.floor(i / cols) * (h + gap), w, h };
    drawTile(v, rr, GADGET_PHOTO[id], loc(v, short[id]));
    if (id === selected) outline(v, { x: rr.x, y: rr.y, w: rr.w, h: rr.h - 19 });
    v.hit(`ger-${id}`, rr, `${loc(v, short[id])} (${caption(v, GADGET_PHOTO[id])})`);
  });
}

export function drawGadgetView(v: View, r: Rect, s: { ger: GadgetId }): void {
  const L = layout(v, r, 0, v.compact ? { a: 0.3, b: 0.2, t: 0.17 } : { body: 0.74, wide: 0.5 });
  stage(v, L.a, s.ger);
  if (v.compact) {
    picker(v, L.b, s.ger);
    facts(v, L.t, s.ger);
  } else {
    facts(v, L.t, s.ger);
    picker(v, L.b, s.ger);
  }
  const bandH = v.compact ? 56 : 60;
  freqBand(v, { x: L.foot.x, y: L.foot.y, w: L.foot.w, h: bandH }, s.ger);
  const msg = mythMessage(v, ['„Jede Strahlung von Geräten ist gefährlich oder radioaktiv.“', '“All radiation from devices is dangerous or radioactive.”'], [
    'Funk, WLAN und Licht ionisieren nicht. Erst ab fernem UV reicht die Energie eines Photons dafür.',
    'Radio, Wi-Fi and light do not ionise. Only from far UV onwards is one photon energetic enough.',
  ]);
  if (L.foot.h - bandH > 24) banner(v, L.foot.x, L.foot.y + bandH + 6, L.foot.w, msg);
}
