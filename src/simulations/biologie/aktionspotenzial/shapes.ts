/** Natrium-Kalium-Pumpe; die übrigen Bausteine stehen im Biologie-Kern (`sim-core/bio/signals`). */
import { drawIon, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';

export { drawIon, drawKChannel, drawNaChannel, flow, ionColor, row, slider, wrap1, type Ion } from '../../../sim-core/bio';

/** Natrium-Kalium-Pumpe: je Runde 3 Na⁺ hinaus, 2 K⁺ hinein. `phase` null = steht still */
export function drawPump(v: PanelView, x: number, y: number, w: number, h: number, phase: number | null): void {
  const g = v.g;
  const on = phase !== null;
  const c = on ? v.th.series[4]! : v.th.muted;
  const p = phase ?? 0.1;
  const out = p < 0.5;
  g.save();
  const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  gr.addColorStop(0, mixColor(c, '#000000', 0.2));
  gr.addColorStop(0.5, mixColor(c, '#ffffff', 0.3));
  gr.addColorStop(1, mixColor(c, '#000000', 0.2));
  g.fillStyle = gr;
  g.strokeStyle = mixColor(c, '#000000', 0.4);
  g.lineWidth = 1.3;
  // zwei Hälften, die sich abwechselnd nach innen und nach außen öffnen
  for (const s of [-1, 1]) {
    const top = out ? 0.3 : 0.05;
    const bot = out ? 0.05 : 0.3;
    g.beginPath();
    g.moveTo(x + s * w * (out ? top : 0.08), y - h / 2);
    g.quadraticCurveTo(x + s * w * 0.56, y - h * 0.52, x + s * w * 0.5, y);
    g.quadraticCurveTo(x + s * w * 0.56, y + h * 0.52, x + s * w * (out ? 0.08 : bot), y + h / 2);
    g.quadraticCurveTo(x + s * w * 0.18, y, x + s * w * (out ? top : 0.08), y - h / 2);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.restore();
  if (!on) return;
  const q = out ? p * 2 : (p - 0.5) * 2;
  const n = out ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const dy = out ? 0.75 - 1.7 * q : -0.75 + 1.7 * q;
    drawIon(v, x + (i - (n - 1) / 2) * 11, y + dy * h * 0.62, 5, out ? 'na' : 'k', Math.min(1, Math.sin(Math.PI * q) * 3));
  }
}
