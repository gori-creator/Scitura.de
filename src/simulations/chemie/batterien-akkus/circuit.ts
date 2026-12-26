/**
 * Stromkreis um die Zelle: Verbraucher (Lampe, Motor, Widerstand) oder
 * Ladegerät, Messgerät, Kabel mit wandernden Elektronen, beim Bleiakku der
 * Säureheber (Aräometer). Die Zelle selbst zeichnet `cell.ts`.
 *
 * Fotos (Ladegerät, Säureheber) sind optional; ohne Foto zeichnet die
 * Simulation die Geräte selbst. Anzeige, Leuchte, Schwimmer-Skala und
 * Flüssigkeitsstand sind immer gezeichnet.
 */
import { roundRect, subText, withAlpha } from '../../../sim-core';
import { drawLightBulb, drawMeter, drawMotor, drawResistor, drawSphere, mixColor } from '../../../sim-core/chem';
import { drawCellSection, type CellDrawOptions, type CellLayout } from './cell';
import { cellShape, type Direction, type LoadKind } from './model';
import { cardFill, roleColors, type Box, type Lang, type Theme } from './util';

type Pt = { x: number; y: number };
type Img = HTMLImageElement | null | undefined;

/** Elektronen als Punkte entlang eines Linienzugs (Phase in Streckenlängen). */
export function flowDots(g: CanvasRenderingContext2D, t: Theme, pts: Pt[], phase: number, reverse: boolean, active: boolean): void {
  if (!active || pts.length < 2) return;
  const segs: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.y - pts[i - 1]!.y);
    segs.push(d);
    total += d;
  }
  if (total <= 0) return;
  const spacing = 26;
  const n = Math.floor(total / spacing);
  const color = roleColors(t).electron;
  g.save();
  for (let k = 0; k < n; k++) {
    let s = (k * spacing + phase) % total;
    if (s < 0) s += total;
    if (reverse) s = total - s;
    let i = 0;
    while (i < segs.length - 1 && s > segs[i]!) {
      s -= segs[i]!;
      i++;
    }
    const a = pts[i]!;
    const b = pts[i + 1]!;
    const f = segs[i]! > 0 ? s / segs[i]! : 0;
    drawSphere(g, a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, 3.6, color, { dark: t.dark });
  }
  g.restore();
}

/** Linienzug als Kabel (eckig, abgerundete Ecken genügen hier). */
function wire(g: CanvasRenderingContext2D, pts: Pt[], color: string): void {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 3.2;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
  g.stroke();
  g.restore();
}

/** Ladegerät (Foto oder gezeichnet) mit Anzeige und Leuchte. */
export function drawCharger(g: CanvasRenderingContext2D, o: Box & { theme: Theme; lang: Lang; image: Img; text: string; led: 'off' | 'charging' | 'full' | 'warn' }): { plus: Pt; minus: Pt } {
  const t = o.theme;
  const ar = 640 / 420;
  let w = o.w;
  let h = w / ar;
  if (h > o.h) {
    h = o.h;
    w = h * ar;
  }
  const x = o.x + (o.w - w) / 2;
  const y = o.y + (o.h - h) / 2;
  if (o.image) g.drawImage(o.image, x, y, w, h);
  else {
    g.save();
    const grad = g.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, mixColor(t.bg, t.muted, t.dark ? 0.45 : 0.18));
    grad.addColorStop(1, mixColor(t.bg, t.muted, t.dark ? 0.6 : 0.35));
    g.fillStyle = grad;
    roundRect(g, x, y, w, h, 12);
    g.fill();
    g.strokeStyle = withAlpha(t.text, 0.4);
    g.lineWidth = 1.2;
    g.stroke();
    g.restore();
  }
  // Anzeige (immer gezeichnet, an fester Stelle im Gerät)
  const d: Box = { x: x + w * 0.12, y: y + h * 0.16, w: w * 0.56, h: h * 0.3 };
  g.save();
  g.fillStyle = t.dark ? mixColor(t.series[2]!, '#000000', 0.6) : mixColor(t.series[2]!, '#ffffff', 0.82);
  roundRect(g, d.x, d.y, d.w, d.h, 4);
  g.fill();
  g.restore();
  subText(g, o.text, d.x + d.w / 2, d.y + d.h / 2, {
    size: Math.max(10, Math.min(d.h * 0.42, d.w / Math.max(6, o.text.length * 0.55))),
    family: t.font,
    weight: 700,
    color: t.dark ? mixColor(t.series[2]!, '#ffffff', 0.6) : t.text,
  });
  // Leuchte
  const lc = o.led === 'charging' ? t.series[3]! : o.led === 'full' ? t.series[2]! : o.led === 'warn' ? t.series[1]! : withAlpha(t.muted, 0.5);
  const lx = x + w * 0.82;
  const ly = y + h * 0.31;
  g.save();
  if (o.led !== 'off') {
    g.shadowColor = lc;
    g.shadowBlur = 12;
  }
  g.fillStyle = lc;
  g.beginPath();
  g.arc(lx, ly, Math.max(4, h * 0.06), 0, Math.PI * 2);
  g.fill();
  g.restore();
  const name = o.lang === 'de' ? 'Ladegerät' : 'Charger';
  const ns = Math.max(11, h * 0.09);
  g.save();
  g.font = `700 ${ns}px ${t.font}`;
  const nw = g.measureText(name).width + 14;
  g.globalAlpha = 0.94;
  g.fillStyle = t.bg;
  roundRect(g, x + w / 2 - nw / 2, y + h * 0.62 - ns * 0.8, nw, ns * 1.6, 6);
  g.fill();
  g.restore();
  subText(g, name, x + w / 2, y + h * 0.62, { size: ns, family: t.font, weight: 700, color: t.text });
  // Buchsen
  const by = y + h * 0.84;
  const plus = { x: x + w * 0.3, y: by };
  const minus = { x: x + w * 0.7, y: by };
  for (const [p, c, s] of [
    [plus, t.series[1]!, '+'],
    [minus, t.text, '−'],
  ] as const) {
    g.fillStyle = c;
    g.beginPath();
    g.arc(p.x, p.y, Math.max(4, h * 0.05), 0, Math.PI * 2);
    g.fill();
    subText(g, s, p.x + h * 0.11, p.y, { size: Math.max(11, h * 0.1), family: t.font, weight: 800, color: t.text, halo: t.bg, haloWidth: 3 });
  }
  return { plus, minus };
}

/**
 * Säureheber (Aräometer): Glasrohr mit Gummiball, darin ein Schwimmer. Je
 * dichter die Säure, desto weiter ragt der Schwimmer heraus. Skala 1,10–1,30.
 */
export function drawHydrometer(g: CanvasRenderingContext2D, o: Box & { theme: Theme; lang: Lang; image: Img; density: number; hide: boolean; fmt: (v: number) => string }): void {
  const t = o.theme;
  const ar = 220 / 900;
  let h = o.h;
  let w = h * ar;
  if (w > o.w) {
    w = o.w;
    h = w / ar;
  }
  const x = o.x + (o.w - w) / 2;
  const y = o.y + (o.h - h) / 2;
  const tube: Box = { x: x + w * 0.22, y: y + h * 0.26, w: w * 0.56, h: h * 0.62 };
  if (o.image) g.drawImage(o.image, x, y, w, h);
  else {
    g.save();
    // Gummiball oben
    g.fillStyle = mixColor(t.series[1]!, '#000000', 0.35);
    g.beginPath();
    g.ellipse(x + w / 2, y + h * 0.13, w * 0.45, h * 0.12, 0, 0, Math.PI * 2);
    g.fill();
    // Rohr
    g.fillStyle = withAlpha(cardFill(t), 0.6);
    g.strokeStyle = withAlpha(t.text, 0.55);
    g.lineWidth = 1.4;
    roundRect(g, tube.x, tube.y, tube.w, tube.h, tube.w * 0.3);
    g.fill();
    g.stroke();
    // Ansaugspitze
    g.beginPath();
    g.moveTo(x + w * 0.45, tube.y + tube.h);
    g.lineTo(x + w * 0.48, y + h);
    g.lineTo(x + w * 0.52, y + h);
    g.lineTo(x + w * 0.55, tube.y + tube.h);
    g.stroke();
    g.restore();
  }
  // Säure im Rohr (immer gezeichnet)
  const liq: Box = { x: tube.x + 3, y: tube.y + tube.h * 0.3, w: tube.w - 6, h: tube.h * 0.68 };
  g.save();
  g.fillStyle = withAlpha(mixColor(t.series[5]!, t.series[0]!, 0.3), 0.35);
  roundRect(g, liq.x, liq.y, liq.w, liq.h, tube.w * 0.25);
  g.fill();
  // Schwimmer: dichter → ragt höher heraus
  const f = Math.max(0, Math.min(1, (o.density - 1.1) / 0.2));
  const floatH = tube.h * 0.6;
  const fy = liq.y - floatH * (0.15 + 0.3 * f);
  const fx = tube.x + tube.w / 2;
  g.fillStyle = withAlpha(t.text, 0.12);
  g.strokeStyle = withAlpha(t.text, 0.6);
  g.lineWidth = 1.2;
  g.beginPath();
  g.ellipse(fx, fy + floatH * 0.78, tube.w * 0.28, floatH * 0.2, 0, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  roundRect(g, fx - tube.w * 0.09, fy, tube.w * 0.18, floatH * 0.6, 3);
  g.fill();
  g.stroke();
  // Skala am Schwimmerhals: 1,30 oben … 1,10 unten; abgelesen an der Oberfläche
  for (let k = 0; k <= 4; k++) {
    const v = 1.3 - k * 0.05;
    const yy = fy + 4 + (k / 4) * (floatH * 0.52);
    g.strokeStyle = withAlpha(t.text, 0.7);
    g.beginPath();
    g.moveTo(fx - tube.w * 0.09, yy);
    g.lineTo(fx - tube.w * 0.02, yy);
    g.stroke();
    if (k % 2 === 0) {
      const size = Math.max(8.5, Math.min(12, tube.w * 0.2));
      g.font = `400 ${size}px ${t.font}`;
      const lw = g.measureText(o.fmt(v)).width;
      const right = fx + tube.w * 0.55 + lw <= o.x + o.w;
      subText(g, o.fmt(v), right ? fx + tube.w * 0.55 : tube.x - 3, yy, { size, family: t.font, color: t.muted, align: right ? 'left' : 'right', halo: t.bg, haloWidth: 3 });
    }
  }
  g.strokeStyle = t.series[0]!;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(liq.x, liq.y);
  g.lineTo(liq.x + liq.w, liq.y);
  g.stroke();
  g.restore();
  // Beschriftungen nicht über den rechten Rand hinaus
  const label = o.hide ? 'ρ = ?' : `ρ = ${o.fmt(o.density)} g/cm³`;
  const edge = o.x + o.w - 2;
  for (const [text, yy, size, weight, color] of [
    [label, y + h + 14, 12, 700, t.text],
    [o.lang === 'de' ? 'Säureheber' : 'Hydrometer', y - 10, 11.5, 600, t.muted],
  ] as const) {
    g.font = `${weight} ${size}px ${t.font}`;
    const tw = g.measureText(text).width;
    const cx = Math.min(x + w / 2, edge - tw / 2);
    subText(g, text, cx, yy, { size, family: t.font, weight, color, halo: t.bg, haloWidth: 4 });
  }
}

export interface SceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  cell: Omit<CellDrawOptions, 'box' | 'theme' | 'lang'>;
  dir: Direction;
  /** Verbraucher (Entladen) oder Ladegerät (Laden). */
  device: LoadKind | 'charger' | 'none';
  /** Leistung am Verbraucher 0…1 (Lampenhelligkeit). */
  brightness: number;
  motorAngle: number;
  resistorLabel: string;
  flowing: boolean;
  /** Elektronen-Phase (wächst mit der Zeit). */
  phase: number;
  meterU: string;
  meterI: string;
  /** Messgeräte zeichnen (Standard: ja). */
  meters?: boolean;
  charger?: { text: string; led: 'off' | 'charging' | 'full' | 'warn'; image: Img };
  hydrometer?: { density: number; hide: boolean; image: Img; fmt: (v: number) => string };
  /** Fotos (Runde 19): Glühlampe mit Fassung, Messgerät mit leerem Zifferblatt */
  photos?: { bulb?: Img; meter?: Img };
}

export interface SceneLayout {
  cell: CellLayout;
  cellBox: Box;
  device: Box;
  /** Freie Fläche unter dem Gerät (Messgeräte oder Teilchenlupen). */
  slots: { a: { x: number; y: number }; b: { x: number; y: number }; r: number };
}

/**
 * Szene: Zelle links (Schnitt), Gerät rechts oben, Spannungs- und
 * Strommesser rechts unten, beim Bleiakku der Säureheber ganz rechts.
 */
export function drawCircuitScene(g: CanvasRenderingContext2D, o: SceneOptions): SceneLayout {
  const t = o.theme;
  const { box } = o;
  const de = o.lang === 'de';
  const withHydro = !!o.hydrometer;
  const plates = cellShape(o.cell.id) === 'plates';
  const hydroW = withHydro ? (box.w < 520 ? box.w * 0.19 : Math.min(box.w * 0.16, 90)) : 0;
  const cellW = (box.w - hydroW) * (plates ? 0.5 : 0.44);
  const cellBox: Box = { x: box.x, y: box.y + 26, w: cellW, h: box.h - 46 };
  const cell = drawCellSection(g, { ...o.cell, box: cellBox, theme: t, lang: o.lang });
  const rx = box.x + cellW + 6;
  const rw = box.w - hydroW - cellW - 12;
  // Gerät oben in der rechten Spalte, etwas links der Mitte (rechts läuft die Leitung zum Minuspol)
  const devSize = Math.max(30, Math.min(rw * 0.34, box.h * 0.19));
  const devX = rx + rw * 0.42;
  const devY = box.y + devSize * 1.45 + 6;
  const device: Box = { x: devX - devSize * 0.65, y: devY - devSize * 1.4, w: devSize * 1.3, h: devSize * 1.4 };
  const wireColor = withAlpha(t.text, 0.65);
  let devPlus: Pt;
  let devMinus: Pt;
  if (o.device === 'charger' && o.charger) {
    const ch: Box = { x: rx + 4, y: box.y + 4, w: rw * 0.86, h: box.h * 0.3 };
    const c = drawCharger(g, { ...ch, theme: t, lang: o.lang, image: o.charger.image, text: o.charger.text, led: o.charger.led });
    device.x = ch.x;
    device.y = ch.y;
    device.w = ch.w;
    device.h = ch.h;
    devPlus = c.plus;
    devMinus = c.minus;
  } else if (o.device === 'lamp') {
    const bulb = o.photos?.bulb;
    if (bulb && bulb.width > 0) {
      // Foto 300 × 420: Sockel mit zwei Buchsen unten; das Leuchten bleibt gezeichnet darüber
      const ih = devSize * 1.45;
      const iw = (ih * bulb.width) / bulb.height;
      g.drawImage(bulb, devX - iw / 2, devY - ih, iw, ih);
      if (o.brightness > 0.01) {
        const cy = devY - ih * 0.74;
        const r = devSize * (0.55 + 0.45 * o.brightness);
        const warm = t.series[3]!;
        g.save();
        const grad = g.createRadialGradient(devX, cy, 2, devX, cy, r);
        grad.addColorStop(0, withAlpha(mixColor(warm, '#ffffff', 0.6), 0.7 * o.brightness));
        grad.addColorStop(1, withAlpha(warm, 0));
        g.fillStyle = grad;
        g.beginPath();
        g.arc(devX, cy, r, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      devPlus = { x: devX - iw * 0.27, y: devY - ih * 0.13 };
      devMinus = { x: devX + iw * 0.27, y: devY - ih * 0.13 };
    } else {
      const term = drawLightBulb(g, { x: devX, y: devY, size: devSize, theme: t, brightness: o.brightness });
      devPlus = term.left;
      devMinus = term.right;
    }
  } else if (o.device === 'motor') {
    const term = drawMotor(g, { x: devX, y: devY, size: devSize, theme: t, angle: o.motorAngle });
    devPlus = term.left;
    devMinus = term.right;
  } else if (o.device === 'resistor') {
    const term = drawResistor(g, { x: devX, y: devY, size: devSize, theme: t, label: o.resistorLabel });
    devPlus = term.left;
    devMinus = term.right;
  } else {
    devPlus = { x: devX - devSize / 2, y: devY };
    devMinus = { x: devX + devSize / 2, y: devY };
  }
  // Leitungen: Pluspol → Gerät (+), Minuspol → Gerät (−)
  const topY = Math.min(cell.plus.y, cell.minus.y) - 18;
  const plusPath: Pt[] = [cell.plus, { x: cell.plus.x, y: plates ? topY : cell.plus.y - 14 }, { x: devPlus.x, y: plates ? topY : cell.plus.y - 14 }, devPlus];
  const lowY = plates ? topY - 14 : cell.minus.y + 12;
  const sideX = rx + rw - 4;
  const minusPath: Pt[] = plates
    ? [cell.minus, { x: cell.minus.x, y: lowY }, { x: sideX, y: lowY }, { x: sideX, y: devMinus.y }, devMinus]
    : [cell.minus, { x: cell.minus.x, y: lowY }, { x: sideX, y: lowY }, { x: sideX, y: devMinus.y }, devMinus];
  if (o.device !== 'none') {
    wire(g, plusPath, mixColor(t.series[1]!, wireColor, 0.4));
    wire(g, minusPath, wireColor);
    // Elektronen: Entladen vom Minuspol über das Gerät zum Pluspol;
    // Laden: Das Ladegerät pumpt Elektronen in den Minuspol.
    const toMinus = o.dir === 'charge';
    flowDots(g, t, minusPath, o.phase, toMinus, o.flowing);
    flowDots(g, t, plusPath, o.phase, !toMinus, o.flowing);
  }
  // Messgeräte
  if (o.meters !== false) drawMeters();
  function drawMeters() {
    // Schmal: Geräte breiter und Formelzeichen statt Wörter, damit sich nichts berührt
    const short = rw * 0.36 < 72;
    const mw = short ? rw * 0.44 : Math.min(rw * 0.36, 110);
    const mh = mw * 0.7;
    const my = box.y + box.h * 0.64;
    const photo = o.photos?.meter;
    const xa = rx + rw * (short ? 0.24 : 0.22);
    const xb = rx + rw * (short ? 0.72 : 0.62);
    if (photo && photo.width > 0) {
      photoMeter(xa, my, mw, o.meterU, 'V', short ? 'U' : de ? 'Spannung' : 'Voltage', photo);
      photoMeter(xb, my, mw, o.meterI, 'A', short ? 'I' : de ? 'Strom' : 'Current', photo);
    } else {
      drawMeter(g, { x: xa, y: my, w: mw, h: mh, value: o.meterU, unit: 'V', theme: t, label: short ? 'U' : de ? 'Spannung' : 'Voltage' });
      drawMeter(g, { x: xb, y: my, w: mw, h: mh, value: o.meterI, unit: 'A', theme: t, label: short ? 'I' : de ? 'Strom' : 'Current' });
    }
  }
  /** Messgerät als Foto (322 × 321, Zifferblatt Mitte 161/161, Radius 116); Wert als Digitalanzeige auf dem Zifferblatt */
  function photoMeter(cx: number, cy: number, w: number, value: string, unit: string, label: string, img: HTMLImageElement): void {
    const s = (w * 0.86) / img.width;
    const iw = img.width * s;
    const ih = img.height * s;
    g.drawImage(img, cx - iw / 2, cy - ih / 2, iw, ih);
    const R = 116 * s;
    // Anzeige mindestens so groß, dass Wert und Einheit mit 11 px hineinpassen
    let size = Math.max(11, Math.min(R * 0.45, (R * 1.5 - 8) / Math.max(3.4, value.length + unit.length * 0.7) * 1.45));
    g.save();
    g.font = `700 ${size}px ${t.font}`;
    const lw = Math.max(R * 1.5, g.measureText(`${value} ${unit}`).width + 8);
    g.restore();
    const lh = Math.max(R * 0.7, size + 6);
    g.save();
    g.fillStyle = mixColor(t.series[2]!, '#ffffff', 0.82);
    roundRect(g, cx - lw / 2, cy - lh / 2, lw, lh, 4);
    g.fill();
    g.strokeStyle = 'rgba(40,50,60,0.55)';
    g.lineWidth = 1;
    g.stroke();
    g.restore();
    subText(g, `${value} ${unit}`, cx, cy + 1, { size, family: t.font, weight: 700, color: '#1c2530', baseline: 'middle' });
    subText(g, label, cx, cy - ih / 2 - 8, { size: Math.max(11, ih * 0.1), family: t.font, weight: 600, color: t.text, baseline: 'middle', halo: t.bg, haloWidth: 3 });
  }
  if (o.hydrometer) {
    drawHydrometer(g, {
      x: box.x + box.w - hydroW,
      y: box.y + box.h * 0.12,
      w: hydroW,
      h: box.h * 0.72,
      theme: t,
      lang: o.lang,
      image: o.hydrometer.image,
      density: o.hydrometer.density,
      hide: o.hydrometer.hide,
      fmt: o.hydrometer.fmt,
    });
  }
  return {
    cell,
    cellBox,
    device,
    slots: { a: { x: rx + rw * 0.25, y: box.y + box.h * 0.64 }, b: { x: rx + rw * 0.7, y: box.y + box.h * 0.64 }, r: Math.max(24, Math.min(rw * 0.2, box.h * 0.15, 62)) },
  };
}
