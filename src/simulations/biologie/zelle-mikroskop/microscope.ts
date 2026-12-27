/** Lichtmikroskop in Seitenansicht (gezeichnet), im Entwurfsmaß 220 × 250. */
import { mixColor, roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import type { BioView } from '../../../sim-core/bio';
import type { Objective } from './model';

type G = CanvasRenderingContext2D;
type Theme = BioView['th'];

export interface ScopeState {
  objective: Objective;
  focus: number;
  aperture: number;
}

export interface ScopeAnchors {
  eyepiece: [number, number];
  objective: [number, number];
  stage: [number, number];
  diaphragm: [number, number];
  knob: [number, number];
  lamp: [number, number];
  revolver: Rect;
}

function metal(g: G, x0: number, x1: number, base: string): CanvasGradient {
  const grad = g.createLinearGradient(x0, 0, x1, 0);
  grad.addColorStop(0, mixColor(base, '#000000', 0.35));
  grad.addColorStop(0.35, mixColor(base, '#ffffff', 0.45));
  grad.addColorStop(1, mixColor(base, '#000000', 0.2));
  return grad;
}

/** Zeichnet das Mikroskop in `box` und liefert die Stellen für Beschriftungen. */
export function drawMicroscope(g: G, th: Theme, box: Rect, s: ScopeState): ScopeAnchors {
  const k = Math.min(box.w / 220, box.h / 250);
  const ox = box.x + (box.w - 220 * k) / 2;
  const oy = box.y + (box.h - 250 * k) / 2;
  const P = (x: number, y: number): [number, number] => [ox + x * k, oy + y * k];
  const body = th.dark ? '#aab4c4' : '#d8dde5';
  const dark = th.dark ? '#596273' : '#3b4352';
  const chrome = '#c4cad3';
  g.save();
  g.translate(ox, oy);
  g.scale(k, k);
  g.lineJoin = 'round';

  // Fuß
  g.save();
  softShadow(g, th.dark, 12, 5);
  g.fillStyle = metal(g, 40, 190, body);
  g.beginPath();
  g.moveTo(48, 242);
  g.quadraticCurveTo(40, 222, 66, 218);
  g.lineTo(178, 218);
  g.quadraticCurveTo(192, 224, 188, 242);
  g.closePath();
  g.fill();
  g.restore();
  g.fillStyle = dark;
  roundRect(g, 46, 240, 144, 6, 3);
  g.fill();

  // Stativarm
  g.fillStyle = metal(g, 130, 190, body);
  g.strokeStyle = mixColor(body, '#000000', 0.35);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(150, 220);
  g.quadraticCurveTo(190, 170, 172, 98);
  g.quadraticCurveTo(160, 56, 116, 54);
  g.lineTo(118, 80);
  g.quadraticCurveTo(146, 82, 150, 112);
  g.quadraticCurveTo(160, 176, 128, 220);
  g.closePath();
  g.fill();
  g.stroke();

  // Lampe und Blende unter dem Tisch
  const open = s.aperture / 100;
  const glow = g.createRadialGradient(92, 212, 2, 92, 212, 34);
  glow.addColorStop(0, withAlpha('#ffe9a0', 0.35 + 0.6 * open));
  glow.addColorStop(1, withAlpha('#ffe9a0', 0));
  g.fillStyle = glow;
  g.fillRect(58, 178, 68, 42);
  g.fillStyle = metal(g, 74, 110, dark);
  roundRect(g, 74, 209, 36, 11, 4);
  g.fill();
  g.fillStyle = mixColor('#fff3bd', '#8d8462', 1 - open);
  g.beginPath();
  g.ellipse(92, 209, 13, 3.2, 0, 0, Math.PI * 2);
  g.fill();
  // Lichtstrahl nach oben, Breite nach Blende
  const half = 3 + 9 * open;
  g.fillStyle = withAlpha('#ffd95c', 0.28);
  g.beginPath();
  g.moveTo(92 - half, 207);
  g.lineTo(92 - 4, 158);
  g.lineTo(92 + 4, 158);
  g.lineTo(92 + half, 207);
  g.fill();
  g.fillStyle = metal(g, 68, 118, chrome);
  roundRect(g, 70, 176, 44, 13, 3);
  g.fill();
  g.strokeStyle = dark;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(112, 183);
  g.lineTo(125 - open * 6, 193);
  g.stroke();
  g.fillStyle = dark;
  g.beginPath();
  g.arc(125 - open * 6, 193, 3.4, 0, Math.PI * 2);
  g.fill();

  // Objekttisch mit Objektträger und Klammern
  g.save();
  softShadow(g, th.dark, 8, 3);
  g.fillStyle = metal(g, 36, 160, dark);
  roundRect(g, 38, 158, 120, 12, 3);
  g.fill();
  g.restore();
  g.fillStyle = withAlpha('#bfe4f2', 0.95);
  roundRect(g, 56, 153, 72, 5, 1.5);
  g.fill();
  g.fillStyle = withAlpha('#7ab5cc', 0.9);
  g.fillRect(83, 151.5, 18, 2);
  g.strokeStyle = chrome;
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(44, 158);
  g.quadraticCurveTo(56, 146, 66, 153);
  g.moveTo(140, 158);
  g.quadraticCurveTo(128, 146, 118, 153);
  g.stroke();

  // Tubus mit Okular (schräg nach links oben)
  g.save();
  g.translate(96, 76);
  g.rotate(-0.42);
  g.fillStyle = metal(g, -13, 13, body);
  g.strokeStyle = mixColor(body, '#000000', 0.35);
  g.lineWidth = 1;
  roundRect(g, -13, -48, 26, 52, 5);
  g.fill();
  g.stroke();
  g.fillStyle = metal(g, -10, 10, chrome);
  roundRect(g, -9, -58, 18, 12, 2);
  g.fill();
  g.fillStyle = metal(g, -13, 13, dark);
  roundRect(g, -12, -71, 24, 15, 4);
  g.fill();
  g.restore();
  g.fillStyle = metal(g, 74, 128, body);
  roundRect(g, 74, 68, 52, 24, 8);
  g.fill();
  g.stroke();

  // Revolver mit drei Objektiven
  const obj = (angle: number, len: number, ring: string, active: boolean) => {
    g.save();
    g.translate(95, 96);
    g.rotate(angle);
    g.fillStyle = metal(g, -9, 9, chrome);
    roundRect(g, -9, 4, 18, len * 0.66, 2);
    g.fill();
    g.fillStyle = metal(g, -6, 6, chrome);
    g.beginPath();
    g.moveTo(-8, 4 + len * 0.66);
    g.lineTo(8, 4 + len * 0.66);
    g.lineTo(4, 4 + len);
    g.lineTo(-4, 4 + len);
    g.closePath();
    g.fill();
    g.fillStyle = ring;
    g.fillRect(-9, 9, 18, 4.5);
    if (active) {
      g.strokeStyle = th.series[3]!;
      g.lineWidth = 2;
      roundRect(g, -11, 2, 22, len + 4, 4);
      g.stroke();
    }
    g.restore();
  };
  const lens: Record<Objective, { len: number; ring: string }> = { 4: { len: 30, ring: '#cc3f3f' }, 10: { len: 39, ring: '#e2b100' }, 40: { len: 50, ring: '#2c7fd6' } };
  const others = ([4, 10, 40] as Objective[]).filter((o) => o !== s.objective);
  obj(0.95, lens[others[0]!].len * 0.85, lens[others[0]!].ring, false);
  obj(-0.95, lens[others[1]!].len * 0.85, lens[others[1]!].ring, false);
  obj(0, lens[s.objective].len, lens[s.objective].ring, true);
  g.fillStyle = metal(g, 72, 118, dark);
  g.beginPath();
  g.ellipse(95, 95, 24, 8, 0, 0, Math.PI * 2);
  g.fill();

  // Triebrad (dreht sich mit der Schärfeeinstellung)
  const knob = (x: number, y: number, r: number) => {
    const grad = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
    grad.addColorStop(0, mixColor(dark, '#ffffff', 0.45));
    grad.addColorStop(1, dark);
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  knob(166, 178, 17);
  const a = s.focus * 0.12;
  g.strokeStyle = withAlpha('#ffffff', 0.45);
  g.lineWidth = 1.3;
  for (let i = 0; i < 10; i++) {
    const b = a + (i * Math.PI) / 5;
    g.beginPath();
    g.moveTo(166 + Math.cos(b) * 12, 178 + Math.sin(b) * 12);
    g.lineTo(166 + Math.cos(b) * 16, 178 + Math.sin(b) * 16);
    g.stroke();
  }
  knob(166, 178, 9);
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(166 + Math.cos(a - 1.57) * 6, 178 + Math.sin(a - 1.57) * 6, 1.8, 0, Math.PI * 2);
  g.fill();
  g.restore();

  return {
    eyepiece: P(64, 14),
    objective: P(95, 118),
    stage: P(42, 163),
    diaphragm: P(72, 183),
    knob: P(182, 178),
    lamp: P(76, 214),
    revolver: { x: ox + 66 * k, y: oy + 88 * k, w: 58 * k, h: 60 * k },
  };
}
