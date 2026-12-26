/**
 * Messaufbau mit zwei Halbzellen: Labortisch, zwei Bechergläser (Metall-,
 * Platin- oder Wasserstoff-Elektrode), Salzbrücke, Voltmeter und Kabel,
 * wahlweise ein Widerstand, durch den Strom fließt. Fotos (Labortisch,
 * Voltmeter, Bleche) werden benutzt, wenn sie vorhanden sind; sonst zeichnen
 * die Kern-Bausteine dieselben Teile. Was sich ändert (Lösungsfarbe,
 * Niederschlag, Elektronen, Belag), ist immer gezeichnet.
 */
import { drawArrowHead, mixColor, roundRect, subText, withAlpha } from '../../../sim-core';
import {
  aqueousColor,
  drawBeaker,
  drawElectrode,
  drawGasElectrode,
  drawLabelPill,
  drawMeter,
  drawResistor,
  drawSaltBridge,
  metalSurfaceColor,
  redoxRoleColors,
  type AqueousTint,
  type ChemTheme,
} from '../../../sim-core/chem';
import type { Side } from './model';
import type { Box, Lang } from './util';

type Img = HTMLImageElement | null;

export interface SceneImages {
  bench: Img;
  voltmeter: Img;
  /** Elektrodenblech je Elementsymbol (klein geschrieben). */
  plate: (symbol: string) => Img;
}

export interface BeakerSpec {
  /** Metallblech, Platinblech oder Wasserstoff-Elektrode (Glasglocke). */
  kind: 'metal' | 'pt' | 'gas';
  /** Elementsymbol der Elektrode. */
  electrode: string;
  tint: AqueousTint;
  /** Farbstärke 0–1. */
  strength: number;
  /** Erste Zeile unter dem Becher (Lösung). */
  solution: string;
  /** Zweite Zeile (Konzentration oder pH). */
  detail: string;
  /** Niederschlag am Boden (Löslichkeit). */
  precipitate?: 'white' | 'cream' | 'yellow';
  /** Zusatzzeile unter Lösung und Konzentration (z. B. „Standard-Wasserstoff-Halbzelle“). */
  note?: string;
  /** Belag (0–1) bzw. Abtrag (−1–0) der Elektrode im Betrieb. */
  deposit?: number;
}

export interface SceneOptions extends Box {
  theme: ChemTheme;
  lang: Lang;
  left: BeakerSpec;
  right: BeakerSpec;
  /** Anzeige des Voltmeters (mit Vorzeichen), „?“ im Aufgabenmodus. */
  meterText: string;
  /** Seite des Pluspols; null = keine Spannung oder verborgen. */
  cathode: Side | null;
  /** Pole und Vorgänge beschriften. */
  showRoles: boolean;
  /** Widerstand angeschlossen, Strom fließt (Elektronen laufen). */
  resistor: string | null;
  flowing: boolean;
  /** Phase der Elektronen im Draht (0–1, läuft mit der Zeit). */
  flow: number;
  images: SceneImages;
  /** Gestrichelte Hervorhebung einer Elektrode (Vorhersage). */
  highlight: Side | null;
  /** Text über der hervorgehobenen Elektrode. */
  highlightText?: string;
  time: number;
}

export interface SceneLayout {
  electrode: Record<Side, Box>;
  beaker: Record<Side, Box>;
  device: Box;
  bridge: { x1: number; x2: number; top: number; bottom: number };
}

/**
 * Lage aller Teile (auch fürs Antippen der Elektroden). Mit Widerstand
 * rückt das Voltmeter nach oben, der Widerstand sitzt darunter.
 */
export function sceneLayout(o: Box, withResistor = false, noteLine = false): SceneLayout {
  // Platz für die Schilder unter den Bechern (zwei, mit Zusatz drei Zeilen)
  const bottomPad = Math.max(noteLine ? 62 : 46, o.h * 0.13);
  // Höhe reicht für Elektroden (1,28·bh über dem Tisch), Messgerät (≈ 0,8·bh) und ggf. Widerstand
  const fit = (o.h - bottomPad - (withResistor ? 52 : 14)) / 2.1;
  const bh = Math.max(40, Math.min(o.h * 0.46, o.w * 0.35, fit));
  const bw = bh * 0.78;
  const base = o.y + o.h - bottomPad;
  const cxL = o.x + o.w * 0.27;
  const cxR = o.x + o.w * 0.73;
  const ew = Math.max(12, bw * 0.16);
  const eh = bh * 1.18;
  const eTop = base - bh * 0.1 - eh;
  const devW = Math.min(o.w * 0.28, bh * 1.05);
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
    device: { x: o.x + o.w / 2, y: Math.max(o.y + devH * 0.55 + 4, eTop - devH * (withResistor ? 1.6 : 0.7)), w: devW, h: devH },
    bridge: { x1: cxL + bw * 0.22, x2: cxR - bw * 0.22, top: eTop + eh * 0.12, bottom: base - bh * 0.32 },
  };
}

/** Punkt und Richtung auf der Bézierkurve eines Kabels. */
function cablePoint(x1: number, y1: number, x2: number, y2: number, sag: number, s: number): { x: number; y: number; a: number } {
  const u = 1 - s;
  const p1y = y1 + sag;
  const p2y = y2 + sag;
  const x = u * u * u * x1 + 3 * u * u * s * x1 + 3 * u * s * s * x2 + s * s * s * x2;
  const y = u * u * u * y1 + 3 * u * u * s * p1y + 3 * u * s * s * p2y + s * s * s * y2;
  const dx = 6 * u * s * (x2 - x1);
  const dy = 3 * u * u * (p1y - y1) + 6 * u * s * (p2y - p1y) + 3 * s * s * (y2 - p2y);
  return { x, y, a: Math.atan2(dy, dx) };
}

function drawCablePath(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, sag: number, color: string): void {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 2.4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.bezierCurveTo(x1, y1 + sag, x2, y2 + sag, x2, y2);
  g.stroke();
  g.restore();
}

/** Labortisch: Foto oder schlichte Tischplatte. */
export function drawBench(g: CanvasRenderingContext2D, o: Box & { theme: ChemTheme; image: Img }, base: number): void {
  const t = o.theme;
  const img = o.image;
  if (img) {
    g.save();
    g.beginPath();
    g.rect(o.x, o.y, o.w, o.h);
    g.clip();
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

/** Farbe eines Niederschlags (Silberhalogenide). */
function precipitateColor(kind: 'white' | 'cream' | 'yellow', t: ChemTheme): string {
  const white = t.dark ? mixColor(t.bg, '#ffffff', 0.85) : '#f4f4f0';
  if (kind === 'white') return white;
  if (kind === 'cream') return mixColor(white, '#f2e6a0', 0.6);
  return mixColor(white, '#f0d040', 0.8);
}

/** Niederschlag als Häufchen am Becherboden mit einigen Körnchen in der Schwebe. */
function drawPrecipitate(g: CanvasRenderingContext2D, b: Box, kind: 'white' | 'cream' | 'yellow', t: ChemTheme, time: number): void {
  const col = precipitateColor(kind, t);
  const floorY = b.y - b.h * 0.04;
  const hw = b.w * 0.38;
  g.save();
  g.fillStyle = col;
  g.strokeStyle = withAlpha(t.axis, 0.45);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(b.x - hw, floorY);
  g.bezierCurveTo(b.x - hw * 0.6, floorY - b.h * 0.1, b.x + hw * 0.6, floorY - b.h * 0.1, b.x + hw, floorY);
  g.closePath();
  g.fill();
  g.stroke();
  for (let i = 0; i < 12; i++) {
    const ph = (i * 0.137 + time * 0.03) % 1;
    const x = b.x - hw + ((i * 61) % 100) / 100 * 2 * hw;
    const y = floorY - b.h * 0.12 - ph * b.h * 0.35;
    g.beginPath();
    g.arc(x, y, 1.6, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Textzeilen auf einer deckenden Plakette, mittig um `x`; `y` ist die Mitte der ersten Zeile. */
function plateText(g: CanvasRenderingContext2D, t: ChemTheme, lines: readonly string[], x: number, y: number, size: number): void {
  const lh = size * 1.35;
  g.save();
  g.font = `700 ${size}px ${t.font}`;
  const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 10;
  g.fillStyle = withAlpha(t.bg, 0.94);
  roundRect(g, x - w / 2, y - lh / 2 - 2, w, lines.length * lh + 4, 6);
  g.fill();
  g.restore();
  lines.forEach((line, i) => subText(g, line, x, y + i * lh, { size, family: t.font, weight: i === 0 ? 700 : 600, color: t.text, baseline: 'middle' }));
}

/** Elektrode zeichnen (Foto oder Kern-Baustein), Belag oder Abtrag, Symbol. */
function drawPlate(g: CanvasRenderingContext2D, o: SceneOptions, side: Side, spec: BeakerSpec, r: Box, liquidTop: number): void {
  const t = o.theme;
  const color = metalSurfaceColor(spec.electrode, t);
  if (spec.kind === 'gas') {
    const bellW = r.w * 2.2;
    drawGasElectrode(g, { x: r.x, top: r.y, bottom: r.y + r.h, w: bellW, theme: t, color: metalSurfaceColor('Pt', t), bubbles: 0.8, time: o.time });
    // „H₂“ außen neben der Glocke: oben läuft das Kabel
    const outer = side === 'left' ? -1 : 1;
    plateText(g, t, ['H₂'], r.x + outer * (bellW * (side === 'left' ? 0.5 : 1.05) + 13), r.y + r.h * 0.3, 11.5);
  } else {
    const dep = spec.deposit ?? 0;
    // Abtrag macht das Blech unter der Flüssigkeit schmaler
    const w = r.w * (dep < 0 ? Math.max(0.55, 1 + dep * 0.45) : 1);
    const img = o.images.plate(spec.electrode);
    if (img) g.drawImage(img, r.x - r.w / 2, r.y, r.w, r.h);
    else drawElectrode(g, { x: r.x, top: r.y, bottom: r.y + r.h, w: r.w, color, theme: t });
    if (dep < 0) {
      // Abtrag: gestrichelter Umriss zeigt, wie weit sich das Blech aufgelöst hat
      g.save();
      g.strokeStyle = withAlpha(mixColor(color, '#000000', 0.3), 0.8);
      g.setLineDash([2, 3]);
      g.lineWidth = 1;
      g.strokeRect(r.x - w / 2, liquidTop, w, r.y + r.h - liquidTop);
      g.restore();
    }
    if (dep > 0.01) {
      const a = Math.min(0.85, 0.3 + dep);
      const depCol = mixColor(color, '#000000', 0.15);
      const extra = Math.min(r.w * 0.5, dep * r.w * 0.6);
      g.save();
      g.fillStyle = withAlpha(depCol, a);
      roundRect(g, r.x - r.w / 2 - extra / 2, liquidTop, r.w + extra, r.y + r.h - liquidTop, 2);
      g.fill();
      g.fillStyle = withAlpha(mixColor(depCol, '#ffffff', 0.35), a);
      for (let i = 0; i < 16; i++) {
        const yy = liquidTop + (((i * 37) % 100) / 100) * (r.y + r.h - liquidTop);
        const xx = r.x - (r.w + extra) / 2 + (((i * 53) % 100) / 100) * (r.w + extra);
        g.beginPath();
        g.arc(xx, yy, 1.2, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }
    subText(g, spec.electrode, r.x, r.y + r.h * 0.18, { size: Math.max(11, Math.min(15, r.w * 0.85)), family: t.font, weight: 700, color: t.text, halo: t.bg, haloWidth: 4 });
  }
  if (o.highlight === side) {
    g.save();
    g.strokeStyle = t.series[3]!;
    g.lineWidth = 3;
    g.setLineDash([6, 4]);
    const hw = spec.kind === 'gas' ? r.w * 1.5 : r.w * 0.9;
    roundRect(g, r.x - hw, r.y - 8, hw * 2, r.h + 16, 8);
    g.stroke();
    g.restore();
    if (o.highlightText) subText(g, o.highlightText, r.x, r.y - 18, { size: 11.5, family: t.font, weight: 700, color: t.series[3]!, halo: t.bg, haloWidth: 3 });
  }
}

/** Voltmeter: Foto mit gezeichneter Anzeige oder Kern-Baustein; gibt die Buchsen zurück. */
function drawVoltmeter(g: CanvasRenderingContext2D, o: SceneOptions, d: Box): { com: { x: number; y: number }; v: { x: number; y: number } } {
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
    // Lage von Anzeige und Buchsen am Foto ausgemessen
    const dx = x + iw * 0.1;
    const dy = y + ih * 0.195;
    const dw = iw * 0.8;
    const dh = ih * 0.23;
    const size = Math.min(dh * 0.7, dw / 5.5);
    g.save();
    g.fillStyle = '#1b2430';
    g.textAlign = 'right';
    g.textBaseline = 'middle';
    g.font = `500 ${size * 0.55}px ${t.font}`;
    const uw = g.measureText('V').width;
    g.fillText('V', dx + dw - 6, dy + dh * 0.58);
    g.font = `600 ${size}px ${t.font}`;
    g.fillText(value, dx + dw - 10 - uw, dy + dh * 0.55);
    g.restore();
    return { com: { x: x + iw * 0.212, y: y + ih * 0.737 }, v: { x: x + iw * 0.785, y: y + ih * 0.737 } };
  }
  const m = drawMeter(g, { x: d.x, y: d.y, w: d.w, h: d.h, value, unit: 'V', theme: t });
  return { com: m.minus, v: m.plus };
}

/** Aufbau zeichnen; gibt die Lage zurück. */
export function drawScene(g: CanvasRenderingContext2D, o: SceneOptions): SceneLayout {
  const t = o.theme;
  const lay = sceneLayout(o, o.resistor !== null, !!o.left.note);
  const rc = redoxRoleColors(t);
  drawBench(g, { ...o, image: o.images.bench }, lay.beaker.left.y);

  const level = 0.72;
  const liquidTop: Record<Side, number> = { left: 0, right: 0 };
  for (const side of ['left', 'right'] as const) {
    const b = lay.beaker[side];
    const spec = o[side];
    drawBeaker(g, { x: b.x, y: b.y, h: b.h, theme: t, level, liquid: aqueousColor(spec.tint, spec.strength, t), marks: false });
    liquidTop[side] = b.y - b.h * level * 0.8;
    if (spec.precipitate) drawPrecipitate(g, b, spec.precipitate, t, o.time);
  }
  drawSaltBridge(g, { x1: lay.bridge.x1, x2: lay.bridge.x2, top: lay.bridge.top, bottom: lay.bridge.bottom, w: Math.max(9, lay.beaker.left.w * 0.11), theme: t });
  for (const side of ['left', 'right'] as const) drawPlate(g, o, side, o[side], lay.electrode[side], liquidTop[side]);

  // Voltmeter (COM links) und Kabel
  const m = drawVoltmeter(g, o, lay.device);
  const eL = lay.electrode.left;
  const eR = lay.electrode.right;
  const topL = { x: eL.x, y: eL.y - 6 };
  const topR = { x: eR.x, y: eR.y - 6 };
  const sag = Math.max(18, (topL.y - m.com.y) * 0.4);
  drawCablePath(g, m.com.x, m.com.y, topL.x, topL.y, sag, t.text);
  drawCablePath(g, m.v.x, m.v.y, topR.x, topR.y, sag, t.series[1]!);
  for (const p of [topL, topR]) {
    g.save();
    g.fillStyle = t.series[1]!;
    roundRect(g, p.x - 6, p.y - 3, 12, 8, 2);
    g.fill();
    g.restore();
  }
  // Buchsenbezeichnungen über den Buchsen (darunter hängen die Kabel), beim kleinen Gerät außen daneben
  const small = m.v.x - m.com.x < 80;
  plateText(g, t, ['COM'], m.com.x - (small ? 26 : 0), m.com.y - (small ? 0 : 16), 11);
  plateText(g, t, ['V'], m.v.x + (small ? 17 : 0), m.v.y - (small ? 0 : 16), 11);

  // Widerstand unter dem Messgerät, parallel zu den Elektroden
  if (o.resistor) {
    const d = lay.device;
    const ry = Math.min(d.y + d.h * 0.5 + Math.max(40, d.h * 0.8), lay.electrode.left.y - 4);
    const term = drawResistor(g, { x: d.x, y: ry, size: d.w * 0.55, theme: t, label: o.resistor });
    const sagR = Math.max(14, (topL.y - ry) * 0.35);
    drawCablePath(g, term.left.x, term.left.y, topL.x, topL.y, sagR, withAlpha(t.text, 0.8));
    drawCablePath(g, term.right.x, term.right.y, topR.x, topR.y, sagR, withAlpha(t.series[1]!, 0.8));
    // Elektronen von der Anode durch den Widerstand zur Kathode
    if (o.cathode) {
      const anodeLeft = o.cathode === 'right';
      const color = o.flowing ? rc.electron : withAlpha(rc.electron, 0.35);
      const segs = [
        { dev: anodeLeft ? term.left : term.right, el: anodeLeft ? topL : topR, towardDevice: true },
        { dev: anodeLeft ? term.right : term.left, el: anodeLeft ? topR : topL, towardDevice: false },
      ];
      for (const s of segs) {
        const n = 6;
        for (let i = 0; i < n; i++) {
          const ph = (((i / n + (o.flowing ? o.flow : 0)) % 1) + 1) % 1;
          const along = s.towardDevice ? 1 - ph : ph;
          const p = cablePoint(s.dev.x, s.dev.y, s.el.x, s.el.y, sagR, along);
          g.save();
          g.fillStyle = color;
          g.beginPath();
          g.arc(p.x, p.y, 3.4, 0, Math.PI * 2);
          g.fill();
          g.restore();
          if (i === 2) {
            const dir = s.towardDevice ? p.a + Math.PI : p.a;
            drawArrowHead(g, p.x + Math.cos(dir) * 10, p.y + Math.sin(dir) * 10, dir, 9, color);
          }
        }
      }
    }
  }

  // Beschriftung der Lösungen und Pole
  for (const side of ['left', 'right'] as const) {
    const bk = lay.beaker[side];
    const spec = o[side];
    const size = Math.max(11, Math.min(13, bk.w * 0.11));
    const lines = spec.note ? [spec.solution, spec.detail, spec.note] : [spec.solution, spec.detail];
    g.save();
    g.font = `700 ${size}px ${t.font}`;
    const half = Math.max(...lines.map((l) => g.measureText(l).width)) / 2 + 5;
    g.restore();
    plateText(g, t, lines, Math.min(o.x + o.w - half - 2, Math.max(o.x + half + 2, bk.x)), bk.y + 14, size);
    if (o.showRoles && o.cathode) {
      const isCathode = o.cathode === side;
      const de = o.lang === 'de';
      const label = isCathode ? (de ? 'Pluspol (Kathode)' : 'positive (cathode)') : de ? 'Minuspol (Anode)' : 'negative (anode)';
      drawLabelPill(g, t, label, bk.x, bk.y - bk.h * 0.86, isCathode ? rc.red : rc.ox, 11.5);
    }
  }
  return lay;
}
