/** Zellen als kleine plastische Modelle. */
import { mixColor, roundRect, withAlpha } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import type { Goal, Start } from './model';

export const TAU = Math.PI * 2;

export interface Palette {
  base: string;
  cell: string;
  nucleus: string;
  inner: string;
  outer: string;
  mark: string;
  red: string;
  white: string;
  platelet: string;
  nerve: string;
  muscle: string;
  gut: string;
  skin: string;
  placenta: string;
  geneA: string;
  geneB: string;
}

export function palette(v: PanelView): Palette {
  const [blue, red, green, orange, violet, teal] = v.th.series as [string, string, string, string, string, string];
  const base = v.th.dark ? '#121a26' : '#ffffff';
  return {
    base,
    cell: mixColor(teal, base, v.th.dark ? 0.35 : 0.5),
    nucleus: violet,
    inner: mixColor(violet, base, 0.2),
    outer: mixColor(teal, base, 0.3),
    mark: orange,
    red,
    white: mixColor(blue, base, 0.55),
    platelet: mixColor(orange, red, 0.5),
    nerve: blue,
    muscle: mixColor(red, orange, 0.25),
    gut: mixColor(orange, base, 0.15),
    skin: mixColor(orange, base, 0.45),
    placenta: mixColor(teal, green, 0.5),
    geneA: blue,
    geneB: orange,
  };
}

export function shadow(v: PanelView, x: number, y: number, rx: number, ry: number, alpha = 0.16): void {
  const g = v.g;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, TAU);
  g.fillStyle = withAlpha('#000000', v.th.dark ? alpha * 2 : alpha);
  g.fill();
}

/** Verlauf mit Licht von oben links */
export function shade(v: PanelView, x: number, y: number, r: number, color: string): CanvasGradient {
  const gr = v.g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r * 1.15);
  gr.addColorStop(0, mixColor(color, '#ffffff', v.th.dark ? 0.3 : 0.65));
  gr.addColorStop(0.55, color);
  gr.addColorStop(1, mixColor(color, '#000000', v.th.dark ? 0.35 : 0.25));
  return gr;
}

export function blob(v: PanelView, x: number, y: number, rx: number, ry: number, color: string, rot = 0): void {
  const g = v.g;
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, TAU);
  g.fillStyle = shade(v, x, y, Math.max(rx, ry), color);
  g.fill();
  g.strokeStyle = mixColor(color, '#000000', 0.35);
  g.lineWidth = Math.max(1, Math.min(2, rx / 12));
  g.stroke();
}

/** runde Zelle mit Zellkern; `marked` mit kräftigem Rand */
export function cell(v: PanelView, x: number, y: number, r: number, color: string, marked = false): void {
  const p = palette(v);
  blob(v, x, y, r, r, marked ? p.mark : color);
  blob(v, x + r * 0.06, y + r * 0.1, r * 0.36, r * 0.34, mixColor(p.nucleus, p.base, marked ? 0.05 : 0.2));
  if (marked) {
    const g = v.g;
    g.beginPath();
    g.arc(x, y, r + 1.5, 0, TAU);
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.stroke();
  }
}

/** Zelltyp als Zeichnung, passend in einen Kreis mit Radius r */
export function icon(v: PanelView, kind: Goal | Start, x: number, y: number, r: number): void {
  const g = v.g;
  const p = palette(v);
  switch (kind) {
    case 'zygote':
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.strokeStyle = withAlpha(v.th.muted, 0.8);
      g.lineWidth = Math.max(1.5, r * 0.12);
      g.stroke();
      cell(v, x, y, r * 0.82, p.cell);
      break;
    case 'es':
      cell(v, x, y, r * 0.86, p.inner);
      break;
    case 'blut':
      cell(v, x, y, r * 0.86, mixColor(p.red, p.base, 0.45));
      break;
    case 'hautsz':
      blob(v, x, y, r * 0.75, r * 0.95, p.skin);
      blob(v, x, y + r * 0.2, r * 0.32, r * 0.36, p.nucleus);
      break;
    case 'nerv':
    case 'koerper': {
      g.strokeStyle = mixColor(p.nerve, '#000000', 0.15);
      g.lineCap = 'round';
      g.lineWidth = Math.max(1.5, r * 0.13);
      for (const a of [2.2, 3.1, 4, 4.9, 1.4]) {
        const ex = x - r * 0.25 + Math.cos(a) * r * 0.8;
        const ey = y + Math.sin(a) * r * 0.9;
        g.beginPath();
        g.moveTo(x - r * 0.25, y);
        g.quadraticCurveTo((x + ex) / 2, (y + ey) / 2 - r * 0.15, ex, ey);
        g.stroke();
      }
      g.beginPath();
      g.moveTo(x - r * 0.25, y);
      g.quadraticCurveTo(x + r * 0.35, y + r * 0.2, x + r, y + r * 0.05);
      g.stroke();
      blob(v, x - r * 0.25, y, r * 0.42, r * 0.4, p.nerve);
      blob(v, x - r * 0.25, y, r * 0.16, r * 0.16, p.nucleus);
      break;
    }
    case 'muskel': {
      g.save();
      g.translate(x, y);
      g.rotate(-0.5);
      blob(v, 0, 0, r * 1.05, r * 0.48, p.muscle);
      g.strokeStyle = withAlpha('#000000', 0.25);
      g.lineWidth = 1;
      for (let k = -3; k <= 3; k++) {
        g.beginPath();
        g.moveTo(k * r * 0.24, -r * 0.38);
        g.lineTo(k * r * 0.24, r * 0.38);
        g.stroke();
      }
      blob(v, -r * 0.35, -r * 0.2, r * 0.2, r * 0.1, p.nucleus);
      blob(v, r * 0.4, r * 0.2, r * 0.2, r * 0.1, p.nucleus);
      g.restore();
      break;
    }
    case 'darm': {
      g.strokeStyle = mixColor(p.gut, '#000000', 0.2);
      g.lineWidth = Math.max(1.2, r * 0.11);
      g.lineCap = 'round';
      for (let k = -2; k <= 2; k++) {
        g.beginPath();
        g.moveTo(x + k * r * 0.22, y - r * 0.6);
        g.lineTo(x + k * r * 0.24, y - r * 0.95);
        g.stroke();
      }
      roundRect(g, x - r * 0.62, y - r * 0.68, r * 1.24, r * 1.6, r * 0.28);
      g.fillStyle = shade(v, x, y, r, p.gut);
      g.fill();
      g.strokeStyle = mixColor(p.gut, '#000000', 0.35);
      g.lineWidth = 1.2;
      g.stroke();
      blob(v, x, y + r * 0.4, r * 0.28, r * 0.28, p.nucleus);
      break;
    }
    case 'rot':
      blob(v, x, y, r * 0.88, r * 0.74, p.red);
      blob(v, x, y, r * 0.36, r * 0.28, mixColor(p.red, '#000000', 0.18));
      break;
    case 'weiss':
      blob(v, x, y, r * 0.85, r * 0.85, p.white);
      for (const [dx, dy, s] of [
        [-0.25, -0.1, 0.3],
        [0.2, -0.18, 0.25],
        [0.05, 0.25, 0.28],
      ] as const)
        blob(v, x + dx * r, y + dy * r, s * r, s * r, p.nucleus);
      break;
    case 'platt':
      for (const [dx, dy, s, a] of [
        [-0.4, -0.25, 0.4, 0.3],
        [0.4, -0.05, 0.36, -0.5],
        [-0.1, 0.45, 0.34, 1],
      ] as const)
        blob(v, x + dx * r, y + dy * r, s * r, s * r * 0.62, p.platelet, a);
      break;
    case 'haut':
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU + 0.3;
        g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r * 0.62);
      }
      g.closePath();
      g.fillStyle = shade(v, x, y, r, p.skin);
      g.fill();
      g.strokeStyle = mixColor(p.skin, '#000000', 0.35);
      g.lineWidth = 1.4;
      g.stroke();
      blob(v, x, y, r * 0.28, r * 0.18, p.nucleus);
      break;
    case 'mutterkuchen':
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + (k - 2) * 0.62;
        blob(v, x + Math.cos(a) * r * 0.62, y + r * 0.45 + Math.sin(a) * r * 0.85, r * 0.26, r * 0.32, p.placenta, a + Math.PI / 2);
      }
      blob(v, x, y + r * 0.45, r * 0.85, r * 0.34, p.placenta);
      break;
  }
}
