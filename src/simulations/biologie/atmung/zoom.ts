/** Lupen-Bilder zu den sechs Stationen (eigene Koordinaten −50…50). */
import { roundRect, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import type { StationId } from './model';
import { bloodCell, branch, colors, molecule } from './shapes';

const wrap1 = (x: number): number => ((x % 1) + 1) % 1;

export function drawLupe(v: PanelView, box: Rect, id: StationId): void {
  const g = v.g;
  const c = colors(v);
  const t = v.still ? 0.35 : v.time;
  const flesh = mixColor(c.lung, c.cavity, v.th.dark ? 0.35 : 0.3);
  g.save();
  g.translate(box.x + box.w / 2, box.y + box.h / 2);
  g.scale(box.w / 100, box.h / 100);
  g.fillStyle = c.cavity;
  g.fillRect(-50, -50, 100, 100);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const dot = (x: number, y: number, r: number, color: string) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  /** Zellen mit Flimmerhärchen, die nach links schlagen (nach oben zum Rachen) */
  const cilia = (y: number) => {
    g.fillStyle = flesh;
    g.fillRect(-50, y, 100, 50 - y);
    for (let i = 0; i < 7; i++) {
      const x = -50 + i * 15;
      roundRect(g, x + 0.8, y, 13.4, 24, 4);
      g.fillStyle = mixColor(c.lung, '#ffffff', v.th.dark ? 0.08 : 0.4);
      g.fill();
      g.strokeStyle = c.lungDark;
      g.lineWidth = 0.9;
      g.stroke();
      dot(x + 7.5, y + 15, 3.6, mixColor(c.lungDark, c.tubeDark, 0.5));
    }
    g.strokeStyle = c.lungDark;
    g.lineWidth = 1.1;
    for (let i = 0; i < 34; i++) {
      const x = -49 + i * 3;
      const bend = Math.sin(t * 5 - i * 0.55) * 4;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + bend * 0.3, y - 7, x - bend, y - 12);
      g.stroke();
    }
  };
  if (id === 'nase') {
    g.fillStyle = flesh;
    g.beginPath();
    g.moveTo(-50, -50);
    g.lineTo(50, -50);
    g.lineTo(50, -28);
    g.quadraticCurveTo(0, -40, -50, -26);
    g.fill();
    g.fillRect(-50, 30, 100, 20);
    // Nasenmuschel
    g.strokeStyle = c.lungDark;
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(-14, 0);
    g.quadraticCurveTo(18, -12, 50, -2);
    g.stroke();
    // Härchen
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.2;
    for (let i = 0; i < 9; i++) {
      const x = -46 + i * 4.6;
      for (const [y0, dir] of [[-29, 1], [30, -1]] as const) {
        g.beginPath();
        g.moveTo(x, y0);
        g.quadraticCurveTo(x + 6, y0 + dir * 9, x + 3, y0 + dir * 17);
        g.stroke();
      }
    }
    // Staub bleibt hängen, Luft strömt weiter
    for (let i = 0; i < 7; i++) dot(-42 + ((i * 13) % 34), i % 2 ? -18 + (i % 3) * 3 : 19 - (i % 3) * 3, 2.2, c.bone === '#f4eddc' ? '#8a7355' : '#c7ab7c');
    for (let i = 0; i < 9; i++) {
      const f = wrap1(i / 9 + t * 0.14);
      dot(-50 + f * 100, (i % 3) * 9 + 8 - Math.max(0, f - 0.25) * 6, 2.3, c.o2);
    }
  } else if (id === 'rachen') {
    // Blick von der Seite: Luftröhre vorn, Speiseröhre hinten
    const swallow = v.still ? 0 : Math.max(0, Math.sin(t * 1.3)) ** 3;
    g.fillStyle = flesh;
    g.fillRect(-50, -50, 100, 100);
    g.strokeStyle = c.cavity;
    g.lineWidth = 26;
    g.beginPath();
    g.moveTo(6, -54);
    g.lineTo(6, -12);
    g.stroke();
    g.strokeStyle = c.tube;
    g.lineWidth = 20;
    g.beginPath();
    g.moveTo(2, -14);
    g.lineTo(-12, 54);
    g.stroke();
    g.strokeStyle = mixColor(c.muscle, c.cavity, 0.35);
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(12, -14);
    g.quadraticCurveTo(24, 14, 22, 54);
    g.stroke();
    // Kehldeckel
    g.save();
    g.translate(-11, -8);
    g.rotate(-1.15 + 1.45 * swallow);
    g.fillStyle = c.tubeDark;
    roundRect(g, 0, -3.5, 26, 7, 3.5);
    g.fill();
    g.restore();
    // Stimmbänder
    g.strokeStyle = c.tubeDark;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-15, 13);
    g.lineTo(-7, 14);
    g.moveTo(0, 16);
    g.lineTo(8, 17);
    g.stroke();
    // Bissen beim Schlucken
    if (swallow > 0.05) dot(8 + 14 * swallow, -40 + 62 * swallow, 7, mixColor('#c7ab7c', c.cavity, 0.1));
  } else if (id === 'luftroehre') {
    cilia(14);
    g.fillStyle = mixColor('#e4c94e', c.cavity, 0.45);
    g.fillRect(-50, -5, 100, 7);
    const colorDust = v.th.dark ? '#c7ab7c' : '#8a7355';
    for (let i = 0; i < 6; i++) dot(50 - wrap1(i / 6 + t * 0.08) * 100, -2 + (i % 2) * 2, 2.4, colorDust);
    // Knorpelspange angeschnitten
    roundRect(g, -38, 40, 76, 9, 4.5);
    g.fillStyle = c.tube;
    g.fill();
    g.strokeStyle = c.tubeDark;
    g.lineWidth = 1.4;
    g.stroke();
    for (let i = 0; i < 8; i++) dot(-50 + wrap1(i / 8 + t * 0.2) * 100, -30 + (i % 3) * 7, 2.3, c.o2);
  } else if (id === 'bronchien' || id === 'bronchiolen') {
    const fine = id === 'bronchiolen';
    if (!fine) {
      branch(g, 0, -52, Math.PI / 2, 28, 17, 0, c.tubeDark);
      branch(g, 0, -24, Math.PI / 2 + 0.7, 26, 12, 3, c.tubeDark);
      branch(g, 0, -24, Math.PI / 2 - 0.7, 26, 12, 3, c.tubeDark);
      g.strokeStyle = c.tube;
      g.lineWidth = 2.6;
      for (const y of [-46, -38, -30]) {
        g.beginPath();
        g.moveTo(-6.5, y);
        g.quadraticCurveTo(0, y + 3, 6.5, y);
        g.stroke();
      }
    } else {
      branch(g, -6, -52, Math.PI / 2 - 0.15, 28, 8, 0, c.tubeDark);
      for (const [a, len] of [[2.3, 24], [1.0, 28], [1.75, 40]] as const) {
        const x = -2;
        const y = -26;
        branch(g, x, y, a, len, 5, 0, c.tubeDark);
        const ex = x + Math.cos(a) * len;
        const ey = y + Math.sin(a) * len;
        for (const [dx, dy] of [[0, 8], [-8, 3], [8, 3], [-5, 13], [6, 12]] as const) {
          dot(ex + dx, ey + dy, 6.5, mixColor(c.lung, '#ffffff', v.th.dark ? 0.05 : 0.35));
          g.strokeStyle = c.lungDark;
          g.lineWidth = 1;
          g.stroke();
        }
      }
    }
    for (let i = 0; i < 6; i++) {
      const f = wrap1(i / 6 + t * 0.18);
      dot((i % 2 ? 1 : -1) * Math.max(0, f - 0.3) * 28 + (fine ? -3 : 0), -50 + f * 62, 2.3, c.o2);
    }
  } else {
    // Bläschen mit Kapillare
    for (const [x, y, r] of [[-13, -16, 22], [18, -10, 20], [-4, 14, 23]] as const) {
      dot(x, y, r, mixColor(c.lung, '#ffffff', v.th.dark ? 0.02 : 0.45));
      g.strokeStyle = c.lungDark;
      g.lineWidth = 2;
      g.stroke();
    }
    g.strokeStyle = mixColor(c.rich, c.cavity, 0.25);
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(-50, 22);
    g.bezierCurveTo(-18, 56, 30, 40, 50, 4);
    g.stroke();
    for (let i = 0; i < 6; i++) {
      const f = wrap1(i / 6 + t * 0.07);
      const u = 1 - f;
      const x = u ** 3 * -50 + 3 * u * u * f * -18 + 3 * u * f * f * 30 + f ** 3 * 50;
      const y = u ** 3 * 22 + 3 * u * u * f * 56 + 3 * u * f * f * 40 + f ** 3 * 4;
      bloodCell(v, x, y, 4.6, mixColor(c.poor, c.rich, Math.min(1, f * 1.8)), f);
    }
    for (let i = 0; i < 6; i++) {
      const f = wrap1(i / 6 + t * 0.3);
      molecule(v, -28 + i * 10, 12 + f * 28, 'o2', 1.9);
    }
  }
  g.restore();
}
