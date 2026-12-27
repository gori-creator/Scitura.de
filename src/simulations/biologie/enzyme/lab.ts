/** Laborgeräte dieser Simulation: Wasserbad, Tüpfelplatte, Tropfflasche; dazu Ei als Alltagsvergleich. */
import { roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { label } from '../../../sim-core/bio';
import { liquidColor, mixColor, substanceColor } from '../../../sim-core/chem';
import type { EnzView } from './common';
import { hash } from './model';

/** Farbe der Iodprobe je nach Anteil der Stärke: blauschwarz, violett, rotbraun, gelbbraun */
export function iodineColor(v: EnzView, share: number): string {
  const stops: [number, string][] = [
    [0, substanceColor('iodineSolution', v.th)],
    [0.055, substanceColor('iodineSolution', v.th)],
    [0.13, substanceColor('iodineGlycogen', v.th)],
    [0.32, substanceColor('iodineAmylopectin', v.th)],
    [0.6, substanceColor('iodineAmylose', v.th)],
    [1, mixColor(substanceColor('iodineAmylose', v.th), '#000000', v.th.dark ? 0.25 : 0.3)],
  ];
  for (let i = 1; i < stops.length; i++) {
    const [a, ca] = stops[i - 1]!;
    const [b, cb] = stops[i]!;
    if (share <= b) return mixColor(ca, cb, (share - a) / (b - a));
  }
  return stops[stops.length - 1]![1];
}

/**
 * Wasserbad: Edelstahlwanne mit Sichtfenster, Wasser, Bedienfeld mit Temperaturanzeige.
 * `inside` zeichnet, was im Wasser steht; Wasserschleier und Rand liegen davor.
 */
export function drawWaterBath(v: EnzView, x: number, bottom: number, w: number, h: number, T: number, inside: (water: { top: number; bottom: number }) => void): void {
  const g = v.g;
  const dark = v.th.dark;
  const steel = dark ? '#8d99a8' : '#c9d1da';
  const panel = Math.max(26, h * 0.24);
  const top = bottom - h;
  const winB = bottom - panel;
  const wall = Math.max(6, w * 0.035);
  const water = liquidColor(v.th);
  const surface = top + (winB - top) * 0.2;
  // Rückwand
  g.save();
  softShadow(g, dark, 14, 6);
  g.fillStyle = mixColor(steel, '#000000', 0.32);
  roundRect(g, x, top, w, h, 7);
  g.fill();
  g.restore();
  const back = g.createLinearGradient(x, 0, x + w, 0);
  back.addColorStop(0, mixColor(steel, '#000000', 0.42));
  back.addColorStop(0.5, mixColor(steel, '#000000', 0.18));
  back.addColorStop(1, mixColor(steel, '#000000', 0.42));
  g.fillStyle = back;
  g.fillRect(x + wall, top + 3, w - 2 * wall, winB - top - 3);
  // Wasser hinter den Gläsern
  g.fillStyle = withAlpha(mixColor(water, dark ? '#24405c' : '#ffffff', 0.35), 0.85);
  g.fillRect(x + wall, surface, w - 2 * wall, winB - surface);
  inside({ top: surface, bottom: winB });
  // Wasser davor
  const front = g.createLinearGradient(0, surface, 0, winB);
  front.addColorStop(0, withAlpha(water, 0.2));
  front.addColorStop(1, withAlpha(water, 0.42));
  g.fillStyle = front;
  g.fillRect(x + wall, surface, w - 2 * wall, winB - surface);
  const t = v.still ? 0 : v.time;
  g.strokeStyle = withAlpha('#ffffff', 0.75);
  g.lineWidth = 1.6;
  g.beginPath();
  for (let px = x + wall; px <= x + w - wall; px += 4) {
    const yy = surface + Math.sin(px * 0.09 + t * 2) * (T > 70 ? 1.8 : 0.7);
    if (px === x + wall) g.moveTo(px, yy);
    else g.lineTo(px, yy);
  }
  g.stroke();
  if (T <= 6) {
    // Eisstücke an der Oberfläche
    for (let i = 0; i < Math.floor(w / 34); i++) {
      const s = Math.min(18, w * 0.075);
      const ix = x + wall + 8 + (i + 0.2 + 0.5 * hash(i + 60)) * ((w - 2 * wall - 16 - s) / Math.floor(w / 34));
      g.save();
      g.translate(ix + s / 2, surface + s * 0.22 + Math.sin(t + i) * 0.8);
      g.rotate((hash(i + 70) - 0.5) * 0.7);
      const ice = g.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
      ice.addColorStop(0, 'rgba(255,255,255,0.95)');
      ice.addColorStop(1, 'rgba(190,220,245,0.75)');
      g.fillStyle = ice;
      roundRect(g, -s / 2, -s / 2, s, s * 0.8, 3);
      g.fill();
      g.strokeStyle = 'rgba(90,130,170,0.5)';
      g.lineWidth = 1;
      g.stroke();
      g.restore();
    }
  }
  if (T >= 60) {
    // Dampf
    g.save();
    g.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const sx = x + w * (0.2 + 0.2 * i);
      const p = (t * 0.35 + i * 0.27) % 1;
      g.strokeStyle = withAlpha(dark ? '#dfe8f2' : '#8fa3b8', 0.42 * Math.sin(Math.PI * (v.still ? 0.5 : p)));
      g.lineWidth = 3;
      g.beginPath();
      const y0 = top - 4 - (v.still ? 0.3 : p) * 16;
      g.moveTo(sx, y0);
      g.bezierCurveTo(sx - 7, y0 - 7, sx + 7, y0 - 13, sx, y0 - 20);
      g.stroke();
    }
    g.restore();
  }
  // Rahmen: Seiten, Rand oben, Bedienfeld
  const metal = g.createLinearGradient(0, top, 0, bottom);
  metal.addColorStop(0, mixColor(steel, '#ffffff', dark ? 0.2 : 0.6));
  metal.addColorStop(0.5, steel);
  metal.addColorStop(1, mixColor(steel, '#000000', 0.25));
  g.fillStyle = metal;
  g.fillRect(x, top + 4, wall, h - 8);
  g.fillRect(x + w - wall, top + 4, wall, h - 8);
  roundRect(g, x, winB, w, panel, 6);
  g.fill();
  g.strokeStyle = withAlpha('#ffffff', 0.55);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x + 5, winB + 1);
  g.lineTo(x + w - 5, winB + 1);
  g.stroke();
  roundRect(g, x - 4, top - 3, wall + 4, 8, 3);
  g.fillStyle = mixColor(steel, '#ffffff', dark ? 0.12 : 0.4);
  g.fill();
  roundRect(g, x + w - wall, top - 3, wall + 4, 8, 3);
  g.fill();
  // Anzeige und Drehknopf
  const dw = Math.min(74, w * 0.46);
  const dh = Math.min(22, panel * 0.7);
  const dy = winB + (panel - dh) / 2;
  g.fillStyle = '#101820';
  roundRect(g, x + w * 0.1, dy, dw, dh, 4);
  g.fill();
  label(v, `${v.fmt.num(T, 0)} °C`, x + w * 0.1 + dw / 2, dy + dh / 2 + 0.5, { size: Math.max(12, Math.min(15, dh * 0.7)), weight: 700, align: 'center', color: '#ffb27a' });
  const kr = Math.min(9, panel * 0.3);
  const kx = x + w * 0.82;
  const ky = winB + panel / 2;
  const kg = g.createRadialGradient(kx - kr * 0.3, ky - kr * 0.4, 0, kx, ky, kr);
  kg.addColorStop(0, '#6b7684');
  kg.addColorStop(1, '#232a33');
  g.fillStyle = kg;
  g.beginPath();
  g.arc(kx, ky, kr, 0, Math.PI * 2);
  g.fill();
  const ka = -2.3 + (T / 80) * 4.6 - Math.PI / 2;
  g.strokeStyle = '#ffffff';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(kx + Math.cos(ka) * kr * 0.3, ky + Math.sin(ka) * kr * 0.3);
  g.lineTo(kx + Math.cos(ka) * kr * 0.85, ky + Math.sin(ka) * kr * 0.85);
  g.stroke();
}

/** Tüpfelplatte von oben: Porzellan mit runden Mulden; gibt die Mitten der Mulden zurück */
export function drawSpotPlate(v: EnzView, r: Rect, cols: number, colors: readonly (string | null)[]): { x: number; y: number; r: number }[] {
  const g = v.g;
  const dark = v.th.dark;
  const rows = Math.ceil(colors.length / cols);
  const china = dark ? '#c4cbd4' : '#f7f8fa';
  g.save();
  softShadow(g, dark, 14, 5);
  const gr = g.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
  gr.addColorStop(0, mixColor(china, '#ffffff', 0.6));
  gr.addColorStop(1, mixColor(china, '#000000', 0.1));
  g.fillStyle = gr;
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.fill();
  g.restore();
  g.save();
  g.strokeStyle = mixColor(china, '#000000', 0.22);
  g.lineWidth = 1.2;
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.stroke();
  g.restore();
  const cw = r.w / cols;
  const ch = r.h / rows;
  // unter jeder Mulde bleibt Platz für die Uhrzeit
  const rad = Math.min(cw * 0.36, (ch - 17) * 0.44);
  return colors.map((c, i) => {
    const x = r.x + cw * ((i % cols) + 0.5);
    const y = r.y + ch * Math.floor(i / cols) + rad + 6;
    const well = g.createRadialGradient(x - rad * 0.25, y - rad * 0.3, rad * 0.1, x, y, rad);
    well.addColorStop(0, mixColor(china, '#000000', 0.2));
    well.addColorStop(0.75, mixColor(china, '#000000', 0.1));
    well.addColorStop(1, mixColor(china, '#000000', 0.26));
    g.fillStyle = well;
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
    if (c) {
      const q = rad * 0.84;
      const d = g.createRadialGradient(x - q * 0.35, y - q * 0.4, q * 0.05, x, y, q);
      d.addColorStop(0, mixColor(c, '#ffffff', 0.45));
      d.addColorStop(0.4, c);
      d.addColorStop(1, mixColor(c, '#000000', 0.28));
      g.fillStyle = d;
      g.beginPath();
      g.arc(x, y, q, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.7)';
      g.beginPath();
      g.ellipse(x - q * 0.36, y - q * 0.44, q * 0.2, q * 0.12, -0.6, 0, Math.PI * 2);
      g.fill();
    }
    return { x, y, r: rad };
  });
}

/** Braune Tropfflasche mit schwarzem Gummihütchen */
export function drawDropper(v: EnzView, x: number, bottom: number, h: number): void {
  const g = v.g;
  const w = h * 0.42;
  const brown = v.th.dark ? '#9a5a26' : '#8a4a1a';
  const body = h * 0.58;
  g.save();
  softShadow(g, v.th.dark, 8, 3);
  const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  gr.addColorStop(0, mixColor(brown, '#000000', 0.35));
  gr.addColorStop(0.28, mixColor(brown, '#ffffff', 0.35));
  gr.addColorStop(0.5, brown);
  gr.addColorStop(1, mixColor(brown, '#000000', 0.45));
  g.fillStyle = gr;
  roundRect(g, x - w / 2, bottom - body, w, body, w * 0.18);
  g.fill();
  g.restore();
  g.fillStyle = gr;
  roundRect(g, x - w * 0.24, bottom - body - h * 0.07, w * 0.48, h * 0.1, 2);
  g.fill();
  const rubber = g.createLinearGradient(x - w * 0.3, 0, x + w * 0.3, 0);
  rubber.addColorStop(0, '#15181d');
  rubber.addColorStop(0.35, '#5b636e');
  rubber.addColorStop(1, '#0c0e11');
  g.fillStyle = rubber;
  roundRect(g, x - w * 0.3, bottom - body - h * 0.16, w * 0.6, h * 0.11, 3);
  g.fill();
  roundRect(g, x - w * 0.17, bottom - h, w * 0.34, h * 0.3, w * 0.16);
  g.fill();
}

/** Ei: roh in der Glasschale (klares Eiklar) oder gebraten (weißes Eiklar) */
export function drawEgg(v: EnzView, x: number, y: number, R: number, cooked: boolean): void {
  const g = v.g;
  const dark = v.th.dark;
  const yolk = v.th.dark ? '#f0b440' : '#f2a91e';
  g.save();
  g.translate(x, y);
  if (cooked) {
    softShadow(g, dark, 8, 3);
    const w = g.createRadialGradient(-R * 0.3, -R * 0.2, 0, 0, 0, R * 1.1);
    w.addColorStop(0, '#ffffff');
    w.addColorStop(0.75, dark ? '#e6e9ee' : '#f6f4ee');
    w.addColorStop(1, '#d9c9a4');
    g.fillStyle = w;
    g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const q = R * (0.93 + 0.08 * Math.sin(3 * a + 1) + 0.05 * Math.sin(5 * a));
      g.lineTo(q * Math.cos(a), q * 0.72 * Math.sin(a));
    }
    g.closePath();
    g.fill();
  } else {
    softShadow(g, dark, 8, 3);
    g.fillStyle = withAlpha(dark ? '#9fc0d8' : '#dcebf4', 0.9);
    g.beginPath();
    g.ellipse(0, 0, R, R * 0.72, 0, 0, Math.PI * 2);
    g.fill();
    g.shadowColor = 'rgba(0,0,0,0)';
    g.fillStyle = withAlpha(dark ? '#f5e7b8' : '#f3e6b4', 0.55);
    g.beginPath();
    g.ellipse(0, R * 0.03, R * 0.84, R * 0.57, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = withAlpha(dark ? '#e6f1f8' : '#7f9fb5', 0.8);
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(0, 0, R, R * 0.72, 0, 0, Math.PI * 2);
    g.stroke();
  }
  g.shadowColor = 'rgba(0,0,0,0)';
  const yr = R * 0.36;
  const yg = g.createRadialGradient(-yr * 0.35, -yr * 0.4, 0, 0, 0, yr);
  yg.addColorStop(0, '#ffe9a0');
  yg.addColorStop(0.5, yolk);
  yg.addColorStop(1, mixColor(yolk, '#7a3a00', 0.4));
  g.fillStyle = yg;
  g.beginPath();
  g.ellipse(R * 0.05, -R * 0.02, yr, yr * 0.8, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}
