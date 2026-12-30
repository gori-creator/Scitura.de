/**
 * Gezeichnete Geräte: Thermocycler, Reaktionsgefäß, Mikropipette, Netzgerät.
 * Fotos ersetzen sie, sobald sie vorliegen; die Zeichnung ist der Ersatz.
 */
import { drawImageFit, mixColor, roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { fit, label, type PanelView } from '../../../sim-core/bio';

/** Materialfarben (hell und dunkel) */
export function material(v: PanelView) {
  const d = v.th.dark;
  return {
    body: d ? '#475367' : '#e7ebf2',
    bodyShade: d ? '#2b3445' : '#aab4c4',
    bodyLight: d ? '#5d6b82' : '#ffffff',
    dark: d ? '#161c28' : '#2b3342',
    metal: d ? '#8b96a8' : '#c3cbd8',
    metalShade: d ? '#4f596b' : '#7f8a9c',
    screen: d ? '#0a1a14' : '#10261d',
    screenText: '#8ff0b0',
    glass: d ? '#9fb8d8' : '#6f8fb8',
    pipette: d ? '#cfd6e2' : '#f3f5f9',
    accent: v.th.series[0]!,
  };
}

/** Farbe zur Temperatur: blau (55 °C) über orange (72 °C) zu rot (95 °C) */
export function heatColor(v: PanelView, temp: number): string {
  const [blue, red, , orange] = v.th.series as [string, string, string, string];
  if (temp <= 72) return mixColor(blue, orange, Math.min(1, Math.max(0, (temp - 55) / 17)));
  return mixColor(orange, red, Math.min(1, (temp - 72) / 23));
}

function box(v: PanelView, r: Rect, radius: number, top: string, bottom: string, shadow = false): void {
  const g = v.g;
  g.save();
  if (shadow) softShadow(g, v.th.dark, 16, 7);
  const gr = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  gr.addColorStop(0, top);
  gr.addColorStop(1, bottom);
  roundRect(g, r.x, r.y, r.w, r.h, radius);
  g.fillStyle = gr;
  g.fill();
  g.restore();
}

/** Thermocycler von vorn, etwas von oben: Heizblock mit Gefäßen, Deckel offen, Anzeige. */
export function drawCycler(v: PanelView, r: Rect, temp: number, stepText: string): void {
  const g = v.g;
  const photo = v.image('cycler');
  const show = `${v.hide ? '?' : v.fmt.num(Math.round(temp), 0)} °C`;
  if (photo) {
    const h = r.h - 30;
    drawImageFit(g, photo, { x: r.x, y: r.y, w: r.w, h }, 'contain');
    label(v, `${show} · ${stepText}`, r.x + r.w / 2, r.y + h + 16, { size: fit(v, `${show} · ${stepText}`, 14, r.w - 8, 700), weight: 700, align: 'center', color: heatColor(v, temp), halo: true });
    return;
  }
  const m = material(v);
  const w = Math.min(r.w, r.h * 1.3);
  const h = w / 1.3;
  const x = r.x + (r.w - w) / 2;
  const y = r.y + (r.h - h) / 2;
  const glow = heatColor(v, temp);
  // Deckel (aufgeklappt, hinten)
  box(v, { x: x + w * 0.12, y, w: w * 0.76, h: h * 0.34 }, w * 0.05, m.bodyLight, m.bodyShade, true);
  box(v, { x: x + w * 0.17, y: y + h * 0.05, w: w * 0.66, h: h * 0.22 }, w * 0.03, m.metalShade, m.metal);
  // Gehäuse
  const by = y + h * 0.3;
  box(v, { x: x + w * 0.04, y: by, w: w * 0.92, h: h * 0.68 }, w * 0.06, m.body, m.bodyShade, true);
  // Deckfläche mit Heizblock
  g.beginPath();
  g.moveTo(x + w * 0.14, by + h * 0.03);
  g.lineTo(x + w * 0.86, by + h * 0.03);
  g.lineTo(x + w * 0.93, by + h * 0.3);
  g.lineTo(x + w * 0.07, by + h * 0.3);
  g.closePath();
  g.fillStyle = m.bodyLight;
  g.fill();
  g.beginPath();
  g.moveTo(x + w * 0.21, by + h * 0.06);
  g.lineTo(x + w * 0.79, by + h * 0.06);
  g.lineTo(x + w * 0.84, by + h * 0.27);
  g.lineTo(x + w * 0.16, by + h * 0.27);
  g.closePath();
  g.fillStyle = mixColor(m.metal, glow, 0.32);
  g.fill();
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 8; col++) {
      const spread = 0.56 + row * 0.04;
      const cx = x + w / 2 + (col - 3.5) * ((w * spread) / 8);
      const cy = by + h * (0.095 + row * 0.066);
      g.beginPath();
      g.ellipse(cx, cy, w * 0.022, h * 0.022, 0, 0, Math.PI * 2);
      g.fillStyle = m.dark;
      g.fill();
      // Deckel der kleinen Gefäße
      if (row === 1 && col >= 2 && col <= 5) {
        g.beginPath();
        g.ellipse(cx, cy - h * 0.012, w * 0.024, h * 0.02, 0, 0, Math.PI * 2);
        g.fillStyle = mixColor(m.bodyLight, glow, 0.25);
        g.fill();
        g.strokeStyle = m.metalShade;
        g.lineWidth = 1;
        g.stroke();
      }
    }
  // Front: Anzeige und Tasten
  const scr: Rect = { x: x + w * 0.11, y: by + h * 0.36, w: w * 0.56, h: h * 0.25 };
  box(v, scr, 5, m.screen, mixColor(m.screen, '#000000', 0.3));
  label(v, show, scr.x + scr.w / 2, scr.y + scr.h * 0.36, { size: Math.max(13, scr.h * 0.48), weight: 750, align: 'center', color: m.screenText });
  label(v, stepText, scr.x + scr.w / 2, scr.y + scr.h * 0.78, { size: fit(v, stepText, Math.max(11, scr.h * 0.26), scr.w - 8), align: 'center', color: withAlpha(m.screenText, 0.85) });
  for (let i = 0; i < 2; i++) {
    const cx = x + w * (0.76 + i * 0.1);
    g.beginPath();
    g.arc(cx, by + h * 0.43, w * 0.028, 0, Math.PI * 2);
    g.fillStyle = m.dark;
    g.fill();
    g.beginPath();
    g.arc(cx, by + h * 0.55, w * 0.022, 0, Math.PI * 2);
    g.fillStyle = i ? m.metal : glow;
    g.fill();
  }
  // Füße
  for (const fx of [0.14, 0.78]) box(v, { x: x + w * fx, y: by + h * 0.66, w: w * 0.08, h: h * 0.035 }, 3, m.dark, m.dark);
}

/** Reaktionsgefäß (Schnittbild): Umriss mit Deckel und Spitzboden; `level` 0 … 1 Füllhöhe */
export function drawTube(v: PanelView, cx: number, top: number, h: number, level: number, liquid: string): { liquidTop: number; bottom: number } {
  const g = v.g;
  const photo = v.image('tube');
  const w = h * 0.36;
  const bottom = top + h;
  const lv = Math.min(1, Math.max(0, level));
  const coneTop = top + h * 0.55;
  const liquidTop = bottom - h * 0.72 * lv;
  const outline = (): void => {
    g.beginPath();
    g.moveTo(cx - w / 2, top + h * 0.1);
    g.lineTo(cx - w / 2, coneTop);
    g.quadraticCurveTo(cx - w * 0.42, coneTop + h * 0.14, cx - w * 0.11, bottom - h * 0.03);
    g.quadraticCurveTo(cx, bottom + h * 0.015, cx + w * 0.11, bottom - h * 0.03);
    g.quadraticCurveTo(cx + w * 0.42, coneTop + h * 0.14, cx + w / 2, coneTop);
    g.lineTo(cx + w / 2, top + h * 0.1);
    g.closePath();
  };
  const m = material(v);
  if (photo) drawImageFit(g, photo, { x: cx - h / 2, y: top, w: h, h }, 'contain');
  g.save();
  outline();
  if (!photo) {
    softShadow(g, v.th.dark, 14, 6);
    g.fillStyle = withAlpha(m.glass, v.th.dark ? 0.12 : 0.1);
    g.fill();
    g.shadowColor = 'transparent';
  }
  g.clip();
  if (lv > 0) {
    const gr = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    gr.addColorStop(0, withAlpha(liquid, 0.55));
    gr.addColorStop(0.35, withAlpha(liquid, 0.25));
    gr.addColorStop(1, withAlpha(liquid, 0.5));
    g.fillStyle = gr;
    g.fillRect(cx - w, liquidTop, 2 * w, bottom - liquidTop + 4);
    g.strokeStyle = withAlpha(liquid, 0.9);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(cx - w / 2, liquidTop);
    g.quadraticCurveTo(cx, liquidTop + h * 0.02, cx + w / 2, liquidTop);
    g.stroke();
  }
  g.restore();
  if (!photo) {
    outline();
    g.strokeStyle = m.glass;
    g.lineWidth = 2.2;
    g.stroke();
    // Glanzstreifen
    g.save();
    g.strokeStyle = withAlpha('#ffffff', v.th.dark ? 0.35 : 0.85);
    g.lineWidth = w * 0.07;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx - w * 0.33, top + h * 0.17);
    g.lineTo(cx - w * 0.33, coneTop - h * 0.02);
    g.stroke();
    g.restore();
    // Rand und offener Deckel
    box(v, { x: cx - w * 0.6, y: top + h * 0.045, w: w * 1.2, h: h * 0.06 }, 3, m.bodyLight, m.bodyShade);
    g.strokeStyle = m.bodyShade;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(cx + w * 0.55, top + h * 0.07);
    g.quadraticCurveTo(cx + w * 0.85, top + h * 0.06, cx + w * 0.82, top - h * 0.01);
    g.stroke();
    box(v, { x: cx + w * 0.56, y: top - h * 0.07, w: w * 0.6, h: h * 0.065 }, 3, m.bodyLight, m.bodyShade);
    // Skala
    g.strokeStyle = withAlpha(m.glass, 0.8);
    g.lineWidth = 1;
    for (let i = 1; i <= 4; i++) {
      const y = coneTop - i * h * 0.085;
      g.beginPath();
      g.moveTo(cx + w * 0.5, y);
      g.lineTo(cx + w * (i % 2 ? 0.34 : 0.26), y);
      g.stroke();
    }
  }
  return { liquidTop, bottom };
}

/** Mikropipette schräg von oben links; `(tx, ty)` ist die Spitze */
export function drawPipette(v: PanelView, tx: number, ty: number, len: number, angle = -0.55, tipColor?: string): void {
  const g = v.g;
  const photo = v.image('pipette');
  const m = material(v);
  g.save();
  g.translate(tx, ty);
  g.rotate(angle);
  if (photo) {
    const w = len * (photo.width / photo.height);
    g.drawImage(photo, -w / 2, -len, w, len);
    g.restore();
    return;
  }
  const u = len / 100;
  // Spitze (Einweg, durchsichtig)
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(-4.2 * u, -30 * u);
  g.lineTo(4.2 * u, -30 * u);
  g.closePath();
  g.fillStyle = withAlpha(m.glass, 0.22);
  g.fill();
  g.strokeStyle = m.glass;
  g.lineWidth = 1.2;
  g.stroke();
  if (tipColor) {
    g.beginPath();
    g.moveTo(0, -1.5 * u);
    g.lineTo(-2.4 * u, -18 * u);
    g.lineTo(2.4 * u, -18 * u);
    g.closePath();
    g.fillStyle = withAlpha(tipColor, 0.85);
    g.fill();
  }
  // Schaft und Griff
  box(v, { x: -4.6 * u, y: -44 * u, w: 9.2 * u, h: 14 * u }, 2 * u, m.metal, m.metalShade);
  g.save();
  softShadow(g, v.th.dark, 10, 4);
  const gr = g.createLinearGradient(-9 * u, 0, 9 * u, 0);
  gr.addColorStop(0, m.metalShade);
  gr.addColorStop(0.35, m.pipette);
  gr.addColorStop(1, m.metal);
  roundRect(g, -8 * u, -88 * u, 16 * u, 46 * u, 6 * u);
  g.fillStyle = gr;
  g.fill();
  g.restore();
  // Volumenfenster und Abwerfer
  box(v, { x: -4.5 * u, y: -72 * u, w: 9 * u, h: 13 * u }, 1.5 * u, m.screen, m.screen);
  for (let i = 0; i < 3; i++) {
    g.fillStyle = m.screenText;
    g.fillRect(-2 * u, (-69.5 + i * 3.6) * u, 4 * u, 1.6 * u);
  }
  box(v, { x: 7 * u, y: -82 * u, w: 4 * u, h: 36 * u }, 2 * u, m.bodyLight, m.bodyShade);
  // Daumenknopf und Fingerhaken
  box(v, { x: -3 * u, y: -96 * u, w: 6 * u, h: 9 * u }, 2 * u, m.metal, m.metalShade);
  box(v, { x: -6 * u, y: -100 * u, w: 12 * u, h: 6 * u }, 3 * u, m.accent, mixColor(m.accent, '#000000', 0.3));
  g.strokeStyle = m.metalShade;
  g.lineWidth = 4 * u;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-8 * u, -84 * u);
  g.quadraticCurveTo(-18 * u, -84 * u, -15 * u, -74 * u);
  g.stroke();
  g.restore();
}

/** Netzgerät; gibt die beiden Buchsen zurück (rot = plus, schwarz = minus) */
export function drawSupply(v: PanelView, r: Rect, volt: number): { plus: { x: number; y: number }; minus: { x: number; y: number } } {
  const g = v.g;
  const photo = v.image('netz');
  const m = material(v);
  const ratio = 347 / 251;
  const w = Math.min(r.w, r.h * ratio);
  const h = w / ratio;
  const x = r.x + (r.w - w) / 2;
  const y = r.y + (r.h - h) / 2;
  const P = (fx: number, fy: number) => ({ x: x + fx * w, y: y + fy * h });
  const value = `${v.fmt.num(volt, 0)} V`;
  const screen: Rect = { x: x + w * 0.39, y: y + h * 0.18, w: w * 0.48, h: h * 0.27 };
  if (photo) {
    g.save();
    if (v.th.dark) g.globalAlpha = 0.9;
    g.drawImage(photo, x, y, w, h);
    g.restore();
  } else {
    box(v, { x: x + w * 0.02, y: y + h * 0.04, w: w * 0.96, h: h * 0.9 }, w * 0.04, m.body, m.bodyShade, true);
    box(v, screen, 4, m.screen, m.screen);
    g.beginPath();
    g.arc(x + w * 0.19, y + h * 0.3, w * 0.085, 0, Math.PI * 2);
    g.fillStyle = m.dark;
    g.fill();
    g.strokeStyle = m.bodyLight;
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(x + w * 0.19, y + h * 0.3);
    g.lineTo(x + w * 0.19 + Math.cos((volt / 150) * 4.2 - 3.6) * w * 0.07, y + h * 0.3 + Math.sin((volt / 150) * 4.2 - 3.6) * w * 0.07);
    g.stroke();
    box(v, { x: x + w * 0.11, y: y + h * 0.62, w: w * 0.1, h: h * 0.19 }, 3, m.dark, m.dark);
    for (const [fx, c] of [
      [0.43, v.th.series[1]!],
      [0.61, m.dark],
    ] as const) {
      g.beginPath();
      g.arc(x + w * fx, y + h * 0.66, w * 0.05, 0, Math.PI * 2);
      g.fillStyle = c;
      g.fill();
      g.strokeStyle = m.metal;
      g.lineWidth = 2;
      g.stroke();
    }
    label(v, '+', x + w * 0.43, y + h * 0.53, { size: Math.max(11, w * 0.07), weight: 800, align: 'center' });
    label(v, '−', x + w * 0.61, y + h * 0.53, { size: Math.max(11, w * 0.07), weight: 800, align: 'center' });
    for (const fx of [0.1, 0.8]) box(v, { x: x + w * fx, y: y + h * 0.93, w: w * 0.1, h: h * 0.06 }, 2, m.dark, m.dark);
  }
  label(v, value, screen.x + screen.w / 2, screen.y + screen.h / 2 + 0.5, { size: Math.max(12, screen.h * 0.6), weight: 750, align: 'center', color: m.screenText });
  return { plus: P(0.43, 0.66), minus: P(0.605, 0.66) };
}
