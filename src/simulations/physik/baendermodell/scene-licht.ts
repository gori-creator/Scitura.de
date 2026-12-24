/** Ansicht „Licht und Bandlücke“: Wird das Photon geschluckt? Und LEDs, die Licht aussenden. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, badColor, box, chips, dot, frame, hotColor, line, mainColor, okColor, ring, segment, table, text, wrap, type Message, type Tv, type View } from './common';
import { absorbs, appearance, cutoffNm, LEDS, ledOf, LIGHT_STUFF, lightStuff, photonEnergy, VIS_MAX, VIS_MIN, wavelengthRgb, type Appearance } from './model';
import { bandRect, energyArrow, scaleY } from './parts';
import { photos, type ImageKey } from './tiles';

export type LightMode = 'absorb' | 'led';

export interface LichtState {
  mode: LightMode;
  stuff: string;
  nm: number;
  led: string;
  hidden: boolean;
}

export const NM_LO = 200;
export const NM_HI = 2000;

/** Kurzname der sichtbaren Farbe bzw. „UV“/„IR“ als Textschlüssel. */
export function regionKey(nm: number): string {
  if (nm < VIS_MIN) return 'uv';
  if (nm > VIS_MAX) return 'ir';
  if (nm < 450) return 'violet';
  if (nm < 495) return 'blue';
  if (nm < 570) return 'green';
  if (nm < 590) return 'yellow';
  if (nm < 625) return 'orange';
  return 'red';
}

export const lambdaOfLed = (gap: number): number => 1239.84 / gap;

export function lichtMessage(t: Tv, s: LichtState): Message {
  if (s.mode === 'led') {
    const led = ledOf(s.led);
    if (s.hidden) return { tone: 'info', text: t.tr('lHiddenLed') };
    const nm = lambdaOfLed(led.gap);
    return { tone: 'ok', text: t.tr('lLed', { g: t.fmt.fixed(led.gap, 2), l: t.fmt.num(Math.round(nm), 0), c: t.tr(`reg_${regionKey(nm)}`) }) };
  }
  const st = lightStuff(s.stuff);
  if (s.hidden) return { tone: 'info', text: t.tr('lHidden', { m: st.name[t.lang] }) };
  const e = photonEnergy(s.nm);
  const vars = { e: t.fmt.fixed(e, 2), g: t.fmt.fixed(st.gap, 2), m: st.name[t.lang] };
  return absorbs(st.gap, s.nm) ? { tone: 'no', text: t.tr('lAbsorb', vars) } : { tone: 'ok', text: t.tr('lPass', vars) };
}

/** Wellenlängenstreifen mit Photon und Grenze. */
function spectrum(v: View, r: Rect, s: LichtState, gap: number): void {
  const X = (nm: number) => r.x + ((nm - NM_LO) / (NM_HI - NM_LO)) * r.w;
  const g = v.g;
  const barY = r.y + 16;
  const barH = 14;
  g.save();
  for (let px = 0; px < r.w; px += 2) {
    const nm = NM_LO + (px / r.w) * (NM_HI - NM_LO);
    g.fillStyle = wavelengthRgb(nm) ?? withAlpha(v.th.text, nm < VIS_MIN ? 0.3 : 0.14);
    g.fillRect(r.x + px, barY, 2.5, barH);
  }
  g.restore();
  text(v, v.tr('uvShort'), X(280), barY - 4, { size: 12, color: v.th.muted, align: 'center' });
  text(v, v.tr('irShort'), X(1400), barY - 4, { size: 12, color: v.th.muted, align: 'center' });
  for (const nm of v.compact ? [200, 1000, 1500, 2000] : [200, 500, 1000, 1500, 2000]) {
    const align = nm === 200 ? 'left' : nm === 2000 ? 'right' : 'center';
    text(v, `${v.fmt.num(nm, 0)} nm`, X(nm), barY + barH + 14, { size: 12, color: v.th.muted, align });
  }
  const px = X(s.nm);
  g.save();
  g.fillStyle = v.th.text;
  g.beginPath();
  g.moveTo(px, barY);
  g.lineTo(px - 6, barY - 9);
  g.lineTo(px + 6, barY - 9);
  g.closePath();
  g.fill();
  g.restore();
  segment(v, px, barY, px, barY + barH, v.th.bg, 2);
  const cut = cutoffNm(gap);
  if (!s.hidden && cut <= NM_HI && cut >= NM_LO) {
    const cx = X(cut);
    segment(v, cx, barY - 3, cx, barY + barH + 3, hotColor(v), 2.4);
    text(v, `λ_g = ${v.fmt.num(Math.round(cut), 0)} nm`, Math.max(r.x + 45, Math.min(r.x + r.w - 45, cx)), barY + barH + 32, { size: 12.5, weight: 700, color: hotColor(v), align: 'center' });
  }
}

/** Wellenzug von links nach rechts zwischen x0 und x1. */
function wave(v: View, x0: number, x1: number, y: number, nm: number, color: string, amp = 7): void {
  const g = v.g;
  const period = Math.max(10, Math.min(46, nm / 24));
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2.6;
  g.beginPath();
  for (let x = x0; x <= x1; x += 2) {
    const yy = y + amp * Math.sin((2 * Math.PI * (x - x0)) / period - v.time * 8);
    if (x === x0) g.moveTo(x, yy);
    else g.lineTo(x, yy);
  }
  g.stroke();
  g.restore();
}

const SWATCH: Record<Appearance, string> = { clear: 'rgba(160, 200, 225, 0.18)', yellow: '#e8c92e', orange: '#e8802a', red: '#b3293a', opaque: '#5a5f66' };

/** Lichtstrahl trifft Kristall: durch oder geschluckt. */
function scene(v: View, r: Rect, s: LichtState): void {
  const st = lightStuff(s.stuff);
  const color = wavelengthRgb(s.nm) ?? v.th.series[4]!;
  const dashed = wavelengthRgb(s.nm) === null;
  const cx = r.x + r.w * 0.5;
  const bw = Math.min(110, r.w * 0.3);
  const nameH = r.w < 260 ? 48 : 36;
  const bh = r.h - nameH;
  const by = r.y + 4;
  const g = v.g;
  const look = appearance(st.gap);
  g.save();
  roundRect(g, cx - bw / 2, by, bw, bh, 10);
  g.fillStyle = s.hidden ? withAlpha(v.th.text, 0.12) : SWATCH[look];
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  const mid = by + bh / 2;
  g.save();
  if (dashed) g.setLineDash([6, 4]);
  wave(v, r.x + 6, cx - bw / 2 - 2, mid, s.nm, color);
  g.restore();
  if (!s.hidden) {
    if (absorbs(st.gap, s.nm)) {
      for (let k = 0; k < 3; k++) ring(v, cx - bw / 2 + 12 + k * 6, mid, 4 + k * 6, withAlpha(badColor(v), 0.9 - k * 0.25), 1.8);
      if (r.w >= 260) line(v, v.tr('lEaten'), r.x + r.w - 6, mid + 4, r.w / 2 - bw / 2 - 12, { size: 13, weight: 700, color: badColor(v), align: 'right' });
    } else {
      if (dashed) g.setLineDash([6, 4]);
      wave(v, cx + bw / 2 + 2, r.x + r.w - 14, mid, s.nm, color);
      g.setLineDash([]);
      arrow(v, r.x + r.w - 20, mid, r.x + r.w - 4, mid, color, 2);
    }
  }
  const about = wrap(v, s.hidden ? '?' : v.tr(`look_${look}`), r.w - 4, 12).slice(0, 2);
  const nameY = r.y + r.h - 2 - about.length * 14;
  line(v, st.name[v.lang], cx, nameY, r.w - 8, { size: 13, weight: 700, align: 'center' });
  about.forEach((ln, k) => line(v, ln, cx, nameY + 14 * (k + 1), r.w - 4, { size: 12, color: v.th.muted, align: 'center' }));
}

/** Zwei Bänder mit Photon-Pfeil: maßstäbliche Energien. */
function bandScheme(v: View, r: Rect, gap: number, photon: number, emission: boolean, hidden: boolean): void {
  const top = r.y + 2;
  const bottom = r.y + r.h - 2;
  const lo = -1.6;
  const hi = Math.max(gap, photon) + 1.4;
  const Y = scaleY(lo, hi, top, bottom);
  energyArrow(v, r.x + 16, top, bottom, v.tr('energy'));
  const x = r.x + 26;
  const small = r.w < 190;
  const w = r.w - 26 - (small ? 34 : 66);
  bandRect(v, x, w, Y(-1.5), Y(0), mainColor(v));
  bandRect(v, x, w, Y(gap), Y(gap + Math.min(1.2, hi - gap - 0.1)), v.th.series[4]!);
  text(v, small ? v.tr('lbCbTiny') : v.tr('lbCbShort'), x + 6, Y(gap) - 6, { size: 12, weight: 700 });
  text(v, small ? v.tr('lbVbTiny') : v.tr('lbVbShort'), x + 6, Y(0) + 15, { size: 12, weight: 700 });
  const xg = x + w + 8;
  segment(v, xg, Y(0), xg, Y(gap), v.th.text, 1.4);
  segment(v, xg - 3, Y(0), xg + 3, Y(0), v.th.text, 1.4);
  segment(v, xg - 3, Y(gap), xg + 3, Y(gap), v.th.text, 1.4);
  text(v, 'E_g', xg + 8, (Y(0) + Y(gap)) / 2 + 4, { size: 13, weight: 700 });
  if (hidden) return;
  const col = emission ? okColor(v) : hotColor(v);
  const px = x + w * (small ? 0.72 : 0.55);
  if (emission) {
    dot(v, px, Y(gap) + 5, 4.5, mainColor(v));
    arrow(v, px, Y(gap) + 10, px, Y(0) - 4, col, 2.6);
    ring(v, px, Y(0) + 6, 4.5, v.th.series[1]!);
    if (!small) wave(v, px + 10, x + w - 2, (Y(0) + Y(gap)) / 2, lambdaOfLed(gap), col, 5);
  } else {
    const end = Math.min(photon, hi - 0.1);
    const from = Y(0);
    arrow(v, px, from, px, Y(end), photon >= gap ? col : badColor(v), 2.6);
    if (photon >= gap) {
      dot(v, px, Y(gap) - 6, 4.5, mainColor(v));
      ring(v, px, Y(0) - 3, 4.5, v.th.series[1]!);
    } else text(v, v.tr('noJump'), px + 8, Y(end) - 2, { size: 12, color: badColor(v), weight: 700 });
  }
}

export function drawLicht(v: View, r: Rect, s: LichtState): void {
  const a = frame(v, r, v.tr('tLicht'), lichtMessage(v, s));
  let y = a.y + chips(v, a.x, a.y, a.w, (['absorb', 'led'] as const).map((m) => ({ id: `lr-${m}`, label: v.tr(`lr_${m}`), active: s.mode === m })), 2, 28) + 6;
  const wide = !v.compact;
  if (s.mode === 'absorb') {
    y += chips(v, a.x, y, a.w, LIGHT_STUFF.map((st) => ({ id: `lm-${st.id}`, label: st.name[v.lang], active: s.stuff === st.id })), wide ? 5 : 3, wide ? 26 : 25) + 6;
  } else {
    y += chips(v, a.x, y, a.w, LEDS.map((l) => ({ id: `ld-${l.id}`, label: l.name[v.lang], aria: `${l.name[v.lang]} LED`, active: s.led === l.id })), wide ? 6 : 3, 26) + 6;
  }
  const h = a.bottom - y;
  const rowH = wide ? 20 : 18;
  if (s.mode === 'absorb') {
    const st = lightStuff(s.stuff);
    const e = photonEnergy(s.nm);
    const hid = s.hidden;
    const cut = cutoffNm(st.gap);
    const rows: string[][] = [
      [v.tr('lLambda'), `${v.fmt.num(s.nm, 0)} nm (${v.tr(`reg_${regionKey(s.nm)}`)})`],
      [v.tr('lPhoton'), `${v.fmt.fixed(e, 2)} eV`],
      [v.tr('lGap'), hid ? '?' : `${v.fmt.fixed(st.gap, 2)} eV`],
      [v.tr('lCut'), hid ? '?' : `${v.fmt.num(Math.round(cut), 0)} nm`],
      [v.tr('lHeat'), hid ? '?' : absorbs(st.gap, s.nm) ? `${v.fmt.fixed(e - st.gap, 2)} eV` : v.tr('none')],
    ];
    const tableH = rowH * (rows.length + 1) + 3;
    const specH = 70;
    spectrum(v, { x: a.x + 4, y, w: a.w - 8, h: specH }, s, st.gap);
    y += specH;
    const rest = a.bottom - y;
    if (wide) {
      const sw = a.w * 0.44;
      scene(v, { x: a.x, y, w: sw, h: Math.min(150, rest * 0.5) }, s);
      bandScheme(v, { x: a.x, y: y + Math.min(150, rest * 0.5) + 6, w: sw, h: rest - Math.min(150, rest * 0.5) - 6 }, st.gap, e, false, hid);
      table(v, a.x + sw + 8, y, a.w - sw - 8, [v.tr('lQty'), v.tr('lValue')], rows, { widths: [1, 1.35], rowH });
      let yy = y + tableH + 18;
      for (const ln of v.tr('lNote').split(' | ')) {
        line(v, ln, a.x + sw + 8, yy, a.w - sw - 8, { size: 12.5, color: v.th.muted });
        yy += 18;
      }
    } else {
      const sh = rest - tableH - 6;
      scene(v, { x: a.x, y, w: a.w * 0.56, h: sh }, s);
      bandScheme(v, { x: a.x + a.w * 0.58, y: y + 4, w: a.w * 0.42, h: sh - 8 }, st.gap, e, false, hid);
      table(v, a.x, a.bottom - tableH, a.w, [v.tr('lQty'), v.tr('lValue')], rows, { widths: [1.45, 1.4], rowH });
    }
  } else {
    const led = ledOf(s.led);
    const nm = lambdaOfLed(led.gap);
    const hid = s.hidden;
    const rows: string[][] = [
      [v.tr('lStuff'), led.stuff],
      [v.tr('lPhoton'), hid ? '?' : `≈ ${v.fmt.fixed(led.gap, 2)} eV`],
      [v.tr('lLambda'), hid ? '?' : `≈ ${v.fmt.num(Math.round(nm), 0)} nm (${v.tr(`reg_${regionKey(nm)}`)})`],
      [v.tr('lVolt'), hid ? '?' : `${v.tr('atLeast')} ${v.fmt.fixed(led.gap, 1)} V`],
    ];
    const tableH = rowH * (rows.length + 1) + 3;
    const lampW = wide ? a.w * 0.44 : a.w * 0.4;
    const lampH = wide ? h : h - tableH - 8;
    lamp(v, { x: a.x, y, w: lampW, h: lampH }, hid ? null : nm);
    const bx: Rect = { x: a.x + lampW + 8, y, w: a.w - lampW - 8, h: wide ? h - tableH - 8 : lampH };
    bandScheme(v, bx, led.gap, led.gap, true, hid);
    const tr: Rect = wide ? { x: bx.x, y: a.bottom - tableH, w: bx.w, h: tableH } : { x: a.x, y: a.bottom - tableH, w: a.w, h: tableH };
    table(v, tr.x, tr.y, tr.w, [v.tr('lQty'), v.tr('lValue')], rows, { widths: wide ? [1, 1.5] : [1.45, 1.4], rowH });
  }
  const list: ImageKey[] = s.mode === 'led' ? ['ledfarben', 'fernbedienung', 'ledlampe', 'monitor'] : s.stuff === 'si' ? ['wafer', 'solarzelle', 'chip'] : s.stuff === 'diamant' || s.stuff === 'quarz' ? ['diamant', 'quarz', 'sonnencreme'] : s.stuff === 'zno' ? ['sonnencreme', 'solarpanel', 'diamant'] : s.stuff === 'cds' ? ['cdspigment', 'prisma', 'quarz'] : s.stuff === 'sic' ? ['siliciumcarbid', 'chip', 'netzgeraet'] : s.stuff === 'ge' ? ['germanium', 'wafer', 'prisma'] : ['galliumarsenid', 'solarzelle', 'fernbedienung'];
  photos(v, a.x, a.photoY, a.w, a.photoBottom, [...list, 'prisma', 'led'].filter((k, i, all) => all.indexOf(k) === i) as ImageKey[]);
}

/** Leuchtdiode mit Schein in der Farbe des Lichts (unsichtbares Licht: gestrichelter Schein). */
function lamp(v: View, r: Rect, nm: number | null): void {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const R = Math.max(20, Math.min(r.w * 0.22, r.h * 0.2));
  const cy = r.y + r.h * 0.4;
  const color = nm === null ? withAlpha(v.th.text, 0.25) : wavelengthRgb(nm);
  if (color) {
    for (let i = 3; i >= 1; i--) {
      g.save();
      g.globalAlpha = 0.1 + 0.03 * Math.sin(v.time * 4 + i);
      g.fillStyle = color;
      g.beginPath();
      g.arc(cx, cy, R * (1 + i * 0.45), 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  } else {
    ring(v, cx, cy, R * 1.6, withAlpha(v.th.series[4]!, 0.8), 1.5);
    text(v, v.tr('invisible'), cx, cy - R * 1.75, { size: 12, color: v.th.muted, align: 'center' });
  }
  g.save();
  g.beginPath();
  g.arc(cx, cy, R, Math.PI, 0);
  g.lineTo(cx + R, cy + R * 0.7);
  g.lineTo(cx - R, cy + R * 0.7);
  g.closePath();
  g.fillStyle = color ? color : withAlpha(v.th.series[4]!, 0.35);
  g.fill();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
  const base = cy + R * 0.7;
  box(v, { x: cx - R * 1.1, y: base, w: R * 2.2, h: 8 });
  segment(v, cx - R * 0.45, base + 8, cx - R * 0.45, base + 8 + R * 1.2, v.th.muted, 3);
  segment(v, cx + R * 0.45, base + 8, cx + R * 0.45, base + 8 + R * 0.95, v.th.muted, 3);
  text(v, '+', cx - R * 0.45 - 12, base + 8 + R * 0.6, { size: 16, weight: 700, color: v.th.muted, align: 'center' });
  text(v, '−', cx + R * 0.45 + 12, base + 8 + R * 0.6, { size: 16, weight: 700, color: v.th.muted, align: 'center' });
}
