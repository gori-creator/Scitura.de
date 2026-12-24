/**
 * Laborszene der galvanischen Zelle: Labortisch, zwei Bechergläser mit
 * Elektroden, Salzbrücke, Verbraucher oder Messgerät und Kabel. Bilder
 * (Fotos) werden benutzt, wenn sie vorhanden sind; sonst zeichnen die
 * Kern-Bausteine dieselben Teile. Elektronen im Draht und Ionen in der
 * Salzbrücke laufen als gezeichnete Teilchen.
 */
import { drawArrowHead, mixColor, roundRect, subText, withAlpha } from '../../../sim-core';
import { plate } from './util';
import {
  drawBeaker,
  drawElectrode,
  drawGasElectrode,
  drawLightBulb,
  drawMeter,
  drawMotor,
  drawResistor,
  drawSaltBridge,
  type ChemTheme,
  type ChemTheme as Theme,
} from '../../../sim-core/chem';
import type { Lang } from './util';
import type { HalfCellOption, LoadKind, Side } from './model';
import { metalColor, pill, roleColors, solutionColor, tintStrength, type Loc } from './util';

type Img = HTMLImageElement | null;

export interface SceneImages {
  bench: Img;
  voltmeter: Img;
  bulb: Img;
  motor: Img;
  resistor: Img;
  /** Elektrodenblech je Elementsymbol (klein geschrieben). */
  plate: (symbol: string) => Img;
}

export interface HalfView {
  option: HalfCellOption;
  /** Konzentration des ersten Ions (Farbe und Beschriftung). */
  c: number;
  /** Konzentration für die Farbe (z. B. Cu²⁺ oder Fe³⁺). */
  colorC: number;
  /** Anteil der Elektrodenmasse gegenüber dem Start (Metallelektroden), für die Breite. */
  massFraction: number;
  /** Abgeschiedene Masse auf dieser Elektrode relativ zur Startmasse (Belag). */
  deposit: number;
}

export interface SceneOptions {
  x: number;
  y: number;
  w: number;
  h: number;
  theme: Theme;
  lang: Lang;
  left: HalfView;
  right: HalfView;
  bridge: boolean;
  load: LoadKind;
  /** Text auf der Anzeige des Messgeräts (z. B. „1,10“), leer = Strich. */
  meterText: string;
  /** Kabel am Messgerät vertauscht (COM rechts). */
  meterFlipped: boolean;
  /** Seite der Kathode; null = keine Spannung. */
  cathode: Side | null;
  /** Anode/Kathode, Pole und Vorgänge beschriften. */
  showRoles: boolean;
  /** Elektronen und Ionen laufen (Phase in 0..1 je Sekunde × Geschwindigkeit). */
  flow: number;
  /** Strom fließt sichtbar (sonst stehen die Teilchen). */
  flowing: boolean;
  bulbBrightness: number;
  motorAngle: number;
  resistorLabel: string;
  images: SceneImages;
  /** Hervorhebung beim Antippen/Vorhersagen. */
  highlight: Side | null;
  /** Zusätzliche Markierung der Vorhersage (richtig/falsch). */
  predicted: Side | null;
  time: number;
}

export interface SceneLayout {
  electrode: Record<Side, { x: number; y: number; w: number; h: number }>;
  beaker: Record<Side, { x: number; y: number; w: number; h: number }>;
  device: { x: number; y: number; w: number; h: number };
  bridge: { x1: number; x2: number; top: number; bottom: number };
}

const tx = (l: Loc, lang: Lang) => l[lang];

/** Lage aller Teile in der Szene (auch für das Antippen). */
export function sceneLayout(o: Pick<SceneOptions, 'x' | 'y' | 'w' | 'h'>): SceneLayout {
  const bh = Math.min(o.h * 0.42, o.w * 0.3);
  const bw = bh * 0.78;
  const base = o.y + o.h - Math.max(26, o.h * 0.09);
  const cxL = o.x + o.w * 0.27;
  const cxR = o.x + o.w * 0.73;
  const ew = Math.max(12, bw * 0.16);
  const eh = bh * 1.18;
  const eTop = base - bh * 0.1 - eh;
  const devW = Math.min(o.w * 0.26, bh * 1.05);
  const devH = devW * 0.75;
  return {
    beaker: {
      left: { x: cxL, y: base, w: bw, h: bh },
      right: { x: cxR, y: base, w: bw, h: bh },
    },
    electrode: {
      left: { x: cxL - bw * 0.16, y: eTop, w: ew, h: eh },
      right: { x: cxR + bw * 0.16, y: eTop, w: ew, h: eh },
    },
    device: { x: o.x + o.w / 2, y: Math.max(o.y + devH * 0.55 + 6, eTop - devH * 0.75), w: devW, h: devH },
    bridge: { x1: cxL + bw * 0.22, x2: cxR - bw * 0.22, top: eTop + eh * 0.1, bottom: base - bh * 0.32 },
  };
}

/** Punkt auf der kubischen Bézierkurve des Kabels (wie `drawCable`). */
function cablePoint(x1: number, y1: number, x2: number, y2: number, sag: number, s: number): { x: number; y: number; a: number } {
  const p0 = { x: x1, y: y1 };
  const p1 = { x: x1, y: y1 + sag };
  const p2 = { x: x2, y: y2 + sag };
  const p3 = { x: x2, y: y2 };
  const u = 1 - s;
  const x = u * u * u * p0.x + 3 * u * u * s * p1.x + 3 * u * s * s * p2.x + s * s * s * p3.x;
  const y = u * u * u * p0.y + 3 * u * u * s * p1.y + 3 * u * s * s * p2.y + s * s * s * p3.y;
  const dx = 3 * u * u * (p1.x - p0.x) + 6 * u * s * (p2.x - p1.x) + 3 * s * s * (p3.x - p2.x);
  const dy = 3 * u * u * (p1.y - p0.y) + 6 * u * s * (p2.y - p1.y) + 3 * s * s * (p3.y - p2.y);
  return { x, y, a: Math.atan2(dy, dx) };
}

function drawCablePath(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, sag: number, color: string, width: number): void {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.bezierCurveTo(x1, y1 + sag, x2, y2 + sag, x2, y2);
  g.stroke();
  g.restore();
}

/** Hintergrund: Foto des Labortischs oder schlichte Tischplatte. */
function drawBench(g: CanvasRenderingContext2D, o: SceneOptions, base: number): void {
  const t = o.theme;
  const img = o.images.bench;
  if (img) {
    g.save();
    g.beginPath();
    g.rect(o.x, o.y, o.w, o.h);
    g.clip();
    // Tischkante des Fotos (unteres Viertel) auf die Grundlinie der Gläser legen
    const scale = Math.max(o.w / img.width, (o.h * 1.05) / img.height);
    const iw = img.width * scale;
    const ih = img.height * scale;
    const top = Math.min(o.y, base + ih * 0.06 - ih * 0.75);
    g.globalAlpha = t.dark ? 0.55 : 0.9;
    g.drawImage(img, o.x + (o.w - iw) / 2, top, iw, ih);
    g.restore();
    return;
  }
  g.save();
  const top = base - 4;
  const grad = g.createLinearGradient(0, top, 0, o.y + o.h);
  const desk = t.dark ? mixColor(t.bg, '#ffffff', 0.08) : mixColor(t.bg, t.muted, 0.12);
  grad.addColorStop(0, mixColor(desk, '#ffffff', t.dark ? 0.06 : 0.35));
  grad.addColorStop(1, desk);
  g.fillStyle = grad;
  g.fillRect(o.x, top, o.w, o.y + o.h - top);
  g.strokeStyle = withAlpha(t.axis, 0.35);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(o.x, top + 0.5);
  g.lineTo(o.x + o.w, top + 0.5);
  g.stroke();
  g.restore();
}

/** Elektrode zeichnen: Foto des Blechs oder Kern-Baustein; dazu Belag und Klemme. */
function drawPlate(g: CanvasRenderingContext2D, o: SceneOptions, side: Side, view: HalfView, r: { x: number; y: number; w: number; h: number }, liquidTop: number): void {
  const t = o.theme;
  const ct = t as ChemTheme;
  const sym = view.option.electrode;
  const color = metalColor(sym, t);
  const gas = view.option.gas;
  if (gas) {
    drawGasElectrode(g, {
      x: r.x,
      top: r.y,
      bottom: r.y + r.h,
      w: r.w * 2.2,
      theme: ct,
      color,
      gas: gas === 'H2' ? 'H₂' : 'Cl₂',
      bubbles: 0.8,
      time: o.time,
    });
    return;
  }
  // Breite folgt der Masse (dünner beim Auflösen), mindestens ein Strich
  const wScale = view.option.metal ? Math.max(0.12, Math.sqrt(Math.max(0, view.massFraction))) : 1;
  const w = r.w * wScale;
  const img = o.images.plate(sym);
  if (img) {
    g.drawImage(img, r.x - w / 2, r.y, w, r.h);
  } else {
    drawElectrode(g, { x: r.x, top: r.y, bottom: r.y + r.h, w, color, theme: ct });
  }
  // Belag aus abgeschiedenem Metall (unter der Flüssigkeit)
  if (view.deposit > 0.002 && view.option.metal) {
    const a = Math.min(0.85, 0.25 + view.deposit * 2);
    const dep = mixColor(metalColor(view.option.metal, t), '#000000', 0.15);
    g.save();
    g.fillStyle = withAlpha(dep, a);
    const extra = Math.min(r.w * 0.35, view.deposit * r.w);
    roundRect(g, r.x - w / 2 - extra / 2, liquidTop, w + extra, r.y + r.h - liquidTop, 2);
    g.fill();
    // Körnung
    g.fillStyle = withAlpha(mixColor(dep, '#ffffff', 0.3), a);
    for (let i = 0; i < 14; i++) {
      const yy = liquidTop + ((i * 37) % 100) / 100 * (r.y + r.h - liquidTop);
      const xx = r.x - (w + extra) / 2 + ((i * 53) % 100) / 100 * (w + extra);
      g.beginPath();
      g.arc(xx, yy, 1.2, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  // Symbol auf dem Blech
  subText(g, sym, r.x, r.y + r.h * 0.18, { size: Math.max(11, Math.min(15, r.w * 0.85)), family: t.font, weight: 700, color: t.text, halo: t.bg, haloWidth: 4 });
  // Hervorhebung (Antippen / Vorhersage)
  if (o.highlight === side) {
    g.save();
    g.strokeStyle = t.series[3]!;
    g.lineWidth = 3;
    g.setLineDash([6, 4]);
    roundRect(g, r.x - r.w * 0.9, r.y - 8, r.w * 1.8, r.h + 16, 8);
    g.stroke();
    g.restore();
  }
}

/** Messgerät: Foto mit gezeichneter Anzeige oder Kern-Baustein. Gibt die Buchsen zurück. */
function drawMeterDevice(g: CanvasRenderingContext2D, o: SceneOptions, d: SceneLayout['device']): { com: { x: number; y: number }; v: { x: number; y: number } } {
  const t = o.theme;
  const img = o.images.voltmeter;
  const value = o.meterText || '– – –';
  if (img) {
    const scale = Math.min(d.w / img.width, d.h / img.height);
    const iw = img.width * scale;
    const ih = img.height * scale;
    const x = d.x - iw / 2;
    const y = d.y - ih / 2;
    g.drawImage(img, x, y, iw, ih);
    // Anzeige im oberen Drittel (Bildvorgabe in docs/BILDER.md)
    const dx = x + iw * 0.16;
    const dy = y + ih * 0.1;
    const dw = iw * 0.68;
    const dh = ih * 0.26;
    const size = Math.min(dh * 0.7, dw / 5);
    g.save();
    g.font = `600 ${size}px ${t.font}`;
    g.fillStyle = '#1b2430';
    g.textAlign = 'right';
    g.textBaseline = 'middle';
    g.font = `500 ${size * 0.55}px ${t.font}`;
    const uw = g.measureText('V').width;
    g.fillText('V', dx + dw - 6, dy + dh * 0.58);
    g.font = `600 ${size}px ${t.font}`;
    g.fillText(value, dx + dw - 10 - uw, dy + dh * 0.55);
    g.restore();
    return { com: { x: x + iw * 0.3, y: y + ih * 0.86 }, v: { x: x + iw * 0.7, y: y + ih * 0.86 } };
  }
  const m = drawMeter(g, { x: d.x, y: d.y, w: d.w, h: d.h, value, unit: 'V', theme: t as ChemTheme });
  return { com: m.minus, v: m.plus };
}

function drawLoadDevice(g: CanvasRenderingContext2D, o: SceneOptions, d: SceneLayout['device']): { a: { x: number; y: number }; b: { x: number; y: number } } {
  const t = o.theme as ChemTheme;
  const size = d.w * 0.72;
  const y = d.y + d.h * 0.45;
  const fromImage = (img: HTMLImageElement, want: number) => {
    // nie über den oberen Rand der Szene hinaus (Lampe und Motor sind hoch)
    const w = Math.min(want, ((y - o.y - 4) * img.width) / img.height);
    const scale = w / img.width;
    const ih = img.height * scale;
    g.drawImage(img, d.x - w / 2, y - ih, w, ih);
    // Buchsen vorn auf dem Sockel (Bildvorgabe: zwei Buchsen unten)
    return { a: { x: d.x - w * 0.3, y: y - ih * 0.12 }, b: { x: d.x + w * 0.3, y: y - ih * 0.12 } };
  };
  if (o.load === 'bulb') {
    const img = o.images.bulb;
    if (img) {
      const term = fromImage(img, size * 0.9);
      // Glühen darüber
      if (o.bulbBrightness > 0.01) {
        const cy = y - size * 0.95;
        g.save();
        const r = size * (0.5 + 0.4 * o.bulbBrightness);
        const grad = g.createRadialGradient(d.x, cy, 2, d.x, cy, r);
        grad.addColorStop(0, withAlpha(mixColor(t.series[3]!, '#ffffff', 0.6), 0.7 * o.bulbBrightness));
        grad.addColorStop(1, withAlpha(t.series[3]!, 0));
        g.fillStyle = grad;
        g.beginPath();
        g.arc(d.x, cy, r, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      return term;
    }
    const term = drawLightBulb(g, { x: d.x, y, size, theme: t, brightness: o.bulbBrightness });
    return { a: term.left, b: term.right };
  }
  if (o.load === 'motor') {
    const img = o.images.motor;
    if (img) {
      const term = fromImage(img, size);
      // Propeller gezeichnet über dem Foto (Achse oben in der Mitte)
      const ay = y - (img.height * (size / img.width)) * 0.97;
      g.save();
      g.fillStyle = withAlpha(t.series[0]!, 0.85);
      for (const k of [0, Math.PI]) {
        const ca = Math.cos(o.motorAngle + k);
        g.beginPath();
        g.ellipse(d.x + (ca * size * 0.55) / 2, ay, Math.abs(ca) * size * 0.27 + 1, size * 0.07, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      return term;
    }
    const term = drawMotor(g, { x: d.x, y, size, theme: t, angle: o.motorAngle });
    return { a: term.left, b: term.right };
  }
  if (o.load === 'resistor') {
    const img = o.images.resistor;
    if (img) {
      const term = fromImage(img, size * 1.1);
      subText(g, o.resistorLabel, d.x, y + 12, { size: 12, family: t.font, weight: 600, color: t.text, halo: t.bg, haloWidth: 3 });
      return term;
    }
    const term = drawResistor(g, { x: d.x, y, size, theme: t, label: o.resistorLabel });
    return { a: term.left, b: term.right };
  }
  // offener Schalter: nur zwei lose Kabelenden
  return { a: { x: d.x - d.w * 0.25, y: d.y }, b: { x: d.x + d.w * 0.25, y: d.y } };
}

/** Szene zeichnen; gibt die Lage zurück (für Antippen und Teilchen). */
export function drawScene(g: CanvasRenderingContext2D, o: SceneOptions): SceneLayout {
  const t = o.theme;
  const ct = t as ChemTheme;
  const lay = sceneLayout(o);
  const rc = roleColors(t);
  drawBench(g, o, lay.beaker.left.y);

  // Bechergläser mit Lösung
  const level = 0.72;
  const liquidTop: Record<Side, number> = { left: 0, right: 0 };
  for (const side of ['left', 'right'] as const) {
    const b = lay.beaker[side];
    const v = side === 'left' ? o.left : o.right;
    const liquid = solutionColor(v.option.tint, tintStrength(v.colorC), t);
    drawBeaker(g, { x: b.x, y: b.y, h: b.h, theme: ct, level, liquid, marks: false });
    liquidTop[side] = b.y - b.h * level * 0.8;
  }

  // Salzbrücke
  if (o.bridge) drawSaltBridge(g, { x1: lay.bridge.x1, x2: lay.bridge.x2, top: lay.bridge.top, bottom: lay.bridge.bottom, w: Math.max(9, lay.beaker.left.w * 0.11), theme: ct });

  // Elektroden
  for (const side of ['left', 'right'] as const) drawPlate(g, o, side, side === 'left' ? o.left : o.right, lay.electrode[side], liquidTop[side]);

  // Gerät und Kabel
  const d = lay.device;
  let a: { x: number; y: number };
  let b: { x: number; y: number };
  if (o.load === 'meter') {
    const m = drawMeterDevice(g, o, d);
    a = o.meterFlipped ? m.v : m.com;
    b = o.meterFlipped ? m.com : m.v;
  } else {
    const term = drawLoadDevice(g, o, d);
    a = term.a;
    b = term.b;
  }
  const eL = lay.electrode.left;
  const eR = lay.electrode.right;
  const topL = { x: eL.x, y: eL.y - 6 };
  const topR = { x: eR.x, y: eR.y - 6 };
  const sag = Math.max(18, (topL.y - a.y) * 0.4);
  const colL = o.meterFlipped && o.load === 'meter' ? t.series[1]! : t.text;
  const colR = o.meterFlipped && o.load === 'meter' ? t.text : t.series[1]!;
  drawCablePath(g, a.x, a.y, topL.x, topL.y, sag, colL, 2.4);
  drawCablePath(g, b.x, b.y, topR.x, topR.y, sag, colR, 2.4);
  // Klemmen
  for (const p of [topL, topR]) {
    g.save();
    g.fillStyle = t.series[1]!;
    roundRect(g, p.x - 6, p.y - 3, 12, 8, 2);
    g.fill();
    g.restore();
  }

  // Elektronen im Draht (Anode → Verbraucher → Kathode)
  if (o.cathode && o.load !== 'open') {
    const anodeLeft = o.cathode === 'right';
    const segs = [
      { from: anodeLeft ? topL : topR, to: anodeLeft ? a : b, rev: true },
      { from: anodeLeft ? b : a, to: anodeLeft ? topR : topL, rev: false },
    ];
    const n = 7;
    for (const s of segs) {
      for (let i = 0; i < n; i++) {
        const ph = (((i / n + (o.flowing ? o.flow : 0)) % 1) + 1) % 1;
        // Kabelkurve ist von Gerät (Start) zur Elektrode (Ende) definiert
        const dev = s.rev ? s.to : s.from;
        const el = s.rev ? s.from : s.to;
        const along = s.rev ? 1 - ph : ph;
        const p = cablePoint(dev.x, dev.y, el.x, el.y, sag, along);
        g.save();
        g.fillStyle = o.flowing ? rc.electron : withAlpha(rc.electron, 0.35);
        g.beginPath();
        g.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
        g.fill();
        if (i === 3) {
          // Richtungspfeil
          const dir = s.rev ? p.a + Math.PI : p.a;
          drawArrowHead(g, p.x + Math.cos(dir) * 10, p.y + Math.sin(dir) * 10, dir, 9, o.flowing ? rc.electron : withAlpha(rc.electron, 0.35));
        }
        g.restore();
      }
    }
    if (o.showRoles) {
      const mid = cablePoint(anodeLeft ? a.x : b.x, anodeLeft ? a.y : b.y, anodeLeft ? topL.x : topR.x, anodeLeft ? topL.y : topR.y, sag, 0.5);
      subText(g, 'e⁻', mid.x + (anodeLeft ? -16 : 16), mid.y - 10, { size: 14, family: t.font, weight: 700, color: rc.electron, halo: t.bg, haloWidth: 3 });
    }
  }

  // Ionen in der Salzbrücke
  if (o.bridge && o.cathode) {
    const br = lay.bridge;
    const r = (br.x2 - br.x1) / 2;
    const cx = (br.x1 + br.x2) / 2;
    const len = 2 * (br.bottom - (br.top + r)) + Math.PI * r;
    const at = (s: number) => {
      // s = 0 linkes Ende unten, s = 1 rechtes Ende unten
      const d0 = s * len;
      const leg = br.bottom - (br.top + r);
      if (d0 < leg) return { x: br.x1, y: br.bottom - d0 };
      if (d0 < leg + Math.PI * r) {
        const ang = Math.PI + (d0 - leg) / r;
        return { x: cx + r * Math.cos(ang), y: br.top + r + r * Math.sin(ang) };
      }
      return { x: br.x2, y: br.top + r + (d0 - leg - Math.PI * r) };
    };
    const toRight = o.cathode === 'right';
    const k = 5;
    for (let i = 0; i < k; i++) {
      const ph = (((i / k + (o.flowing ? o.flow * 0.5 : 0)) % 1) + 1) % 1;
      // Kationen zur Kathode
      const pc = at(toRight ? ph : 1 - ph);
      g.save();
      g.fillStyle = o.flowing ? rc.cation : withAlpha(rc.cation, 0.4);
      g.beginPath();
      g.arc(pc.x, pc.y, 3.2, 0, Math.PI * 2);
      g.fill();
      // Anionen zur Anode
      const pa = at(toRight ? (1 - ph + 0.1) % 1 : (ph + 0.1) % 1);
      g.fillStyle = o.flowing ? rc.anion : withAlpha(rc.anion, 0.4);
      g.beginPath();
      g.arc(pa.x, pa.y, 3.2, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    if (o.showRoles) {
      const top = br.top + 44;
      subText(g, toRight ? 'K⁺ →' : '← K⁺', cx, top - 16, { size: 12, family: t.font, weight: 700, color: rc.cation, halo: t.bg, haloWidth: 3 });
      subText(g, toRight ? '← NO₃⁻' : 'NO₃⁻ →', cx, top, { size: 12, family: t.font, weight: 700, color: rc.anion, halo: t.bg, haloWidth: 3 });
    }
  }

  // Beschriftung der Lösungen und Rollen
  for (const side of ['left', 'right'] as const) {
    const bk = lay.beaker[side];
    const v = side === 'left' ? o.left : o.right;
    const name = tx(v.option.solution, o.lang);
    const nameSize = Math.max(11, Math.min(13, bk.w * 0.11));
    g.save();
    g.font = `600 ${nameSize}px ${t.font}`;
    const nameW = g.measureText(name).width + 12;
    g.restore();
    plate(g, t.bg, bk.x, bk.y - bk.h * 0.16 - nameSize / 2 - 3, nameW, nameSize + 6);
    subText(g, name, bk.x, bk.y - bk.h * 0.16, { size: nameSize, family: t.font, weight: 600, color: t.text });
    if (o.showRoles && o.cathode) {
      const isCathode = o.cathode === side;
      const label = isCathode ? (o.lang === 'de' ? 'Kathode (+)' : 'Cathode (+)') : o.lang === 'de' ? 'Anode (−)' : 'Anode (−)';
      const sub = isCathode ? (o.lang === 'de' ? 'Reduktion' : 'reduction') : o.lang === 'de' ? 'Oxidation' : 'oxidation';
      const yy = bk.y + 16;
      // Reicht der Platz unter dem Becher nicht für zwei Zeilen, steht die Rolle mit im Etikett
      const col = isCathode ? rc.red : rc.ox;
      if (o.y + o.h - yy >= 30) {
        pill(g, t, label, bk.x, yy, col, 12);
        subText(g, sub, bk.x, yy + 18, { size: 11, family: t.font, weight: 600, color: col, halo: t.bg, haloWidth: 3 });
      } else pill(g, t, `${label}: ${sub}`, bk.x, yy, col, 11);
    }
  }
  if (o.predicted) {
    const bk = lay.beaker[o.predicted];
    subText(g, o.lang === 'de' ? 'Deine Wahl: Minuspol' : 'Your choice: negative pole', bk.x, lay.electrode[o.predicted].y - 16, {
      size: 11,
      family: t.font,
      weight: 700,
      color: t.series[3]!,
      halo: t.bg,
      haloWidth: 3,
    });
  }
  return lay;
}
