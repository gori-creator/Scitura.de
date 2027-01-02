/** Ansicht „Virus in der Zelle“: sechs Schritte in einer Wirtszelle (Modell). */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chip, fit, frame, label, loc, measure, paragraph, split, type PanelView } from '../../../sim-core/bio';
import { STEPS } from './model';
import { STEP, STEP_TEXT } from './names';
import { ball, drawCapsid, drawGenome, drawVirus, inside, palette, TAU } from './draw';

const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

function tag(v: PanelView, text: string, x: number, y: number, r: Rect): void {
  if (v.hide) return;
  const w = measure(v, text, 12, 650) + 12;
  const cx = Math.max(r.x + w / 2 + 6, Math.min(r.x + r.w - w / 2 - 6, x));
  roundRect(v.g, cx - w / 2, y - 9, w, 18, 6);
  v.g.fillStyle = withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.88);
  v.g.fill();
  label(v, text, cx, y + 0.5, { size: 12, weight: 650, align: 'center' });
}

/** `u`: Fortschritt im Schritt, 0 bis 1 */
function hostCell(v: PanelView, r: Rect, step: number, u: number): void {
  const g = v.g;
  const p = palette(v);
  card(v, r, v.th.series[0]);
  const top = cardTitle(v, r, T(v, 'Wirtszelle (nicht maßstäblich)', 'Host cell (not to scale)'), v.th.series[0], T(v, 'Wirtszelle', 'Host cell'));
  const h = r.y + r.h - top;
  const cellTop = top + h * 0.34;
  const cell: Rect = { x: r.x + 14, y: cellTop, w: r.w - 28, h: r.y + r.h - cellTop - 12 };
  const R = Math.min(60, cell.h / 2.4);
  const vr = Math.max(12, Math.min(30, Math.min(h * 0.085, r.w * 0.055)));
  // Zellkörper
  const body = () => roundRect(g, cell.x, cell.y, cell.w, cell.h, R);
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.22)';
  g.shadowBlur = 12;
  g.shadowOffsetY = 4;
  body();
  g.fillStyle = p.cell;
  g.fill();
  g.restore();
  const gr = g.createRadialGradient(cell.x + cell.w * 0.35, cell.y + cell.h * 0.25, 10, cell.x + cell.w / 2, cell.y + cell.h / 2, cell.w * 0.7);
  gr.addColorStop(0, mixColor(p.cell, '#ffffff', v.th.dark ? 0.08 : 0.55));
  gr.addColorStop(1, p.cell);
  body();
  g.fillStyle = gr;
  g.fill();
  const damaged = step === 5;
  g.strokeStyle = p.membrane;
  g.lineWidth = 6;
  if (damaged) g.setLineDash([cell.w * 0.18, 5]);
  body();
  g.stroke();
  g.setLineDash([]);
  g.strokeStyle = withAlpha('#ffffff', v.th.dark ? 0.15 : 0.6);
  g.lineWidth = 1.5;
  body();
  g.stroke();
  // Zellkern und Ribosomen
  const nr = Math.min(cell.h * 0.24, cell.w * 0.13);
  const nx = cell.x + cell.w - nr - 24;
  const ny = cell.y + cell.h - nr - 18;
  ball(v, nx, ny, nr, p.nucleus);
  drawGenome(v, nx, ny, nr * 0.65);
  const ribos: [number, number][] = [
    [0.36, 0.52],
    [0.44, 0.66],
    [0.3, 0.74],
    [0.54, 0.56],
    [0.5, 0.82],
    [0.22, 0.58],
  ].map(([a, b]) => [cell.x + cell.w * a!, cell.y + cell.h * b!]);
  const rr = Math.max(4, vr * 0.32);
  for (const [x, y] of ribos) {
    if (step === 3) ball(v, x, y, rr * 1.9, withAlpha(v.th.series[4]!, 0.45));
    ball(v, x, y + rr * 0.5, rr, p.ribosome);
    ball(v, x, y - rr * 0.45, rr * 0.75, p.ribosome);
  }
  // Rezeptoren auf der Membran
  const vx = cell.x + cell.w * 0.28;
  const recept = (x: number) => {
    g.strokeStyle = p.cellEdge;
    g.lineWidth = Math.max(2.5, vr * 0.16);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, cell.y);
    g.lineTo(x, cell.y - vr * 0.42);
    g.lineTo(x - vr * 0.22, cell.y - vr * 0.68);
    g.moveTo(x, cell.y - vr * 0.42);
    g.lineTo(x + vr * 0.22, cell.y - vr * 0.68);
    g.stroke();
  };
  [vx - vr * 0.75, vx + vr * 0.75, cell.x + cell.w * 0.58, cell.x + cell.w * 0.78].forEach(recept);
  const dockY = cell.y - vr * 1.62;
  if (step === 0) {
    const k = ease(u / 0.8);
    const x = vx - (1 - k) * cell.w * 0.14;
    const y = dockY - (1 - k) * (cell.y - top - vr * 3);
    drawVirus(v, x, y, vr, null, { shadow: false });
    tag(v, 'Virus', x + vr * 2.6, y, r);
    tag(v, T(v, 'Rezeptor', 'receptor'), cell.x + cell.w * 0.68, cell.y - vr - 12, r);
  } else if (step === 1) {
    const k = ease(u / 0.5);
    const inner = ease((u - 0.45) / 0.55);
    const x = vx + inner * cell.w * 0.04;
    const y = dockY + k * vr * 1.9 + inner * cell.h * 0.25;
    if (u < 0.45) {
      g.save();
      g.globalAlpha = 1 - ease((u - 0.25) / 0.2) * 0.6;
      drawVirus(v, x, y, vr, null, { shadow: false });
      g.restore();
    } else {
      // Hülle ist mit der Membran verschmolzen, das Kapsid öffnet sich
      g.strokeStyle = p.envelope;
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(vx - vr, cell.y);
      g.lineTo(vx + vr, cell.y);
      g.stroke();
      drawCapsid(v, x, y, vr * 0.62, null, inner < 0.6);
      if (inner >= 0.6) drawGenome(v, x + ease((u - 0.8) / 0.2) * vr * 1.4, y + vr * 0.2, vr * 0.55);
    }
    tag(v, T(v, 'Kapsid', 'capsid'), x + vr * 2.4, y, r);
  } else if (step === 2) {
    const k = ease(u / 0.7);
    const sx = vx + cell.w * 0.04;
    const sy = cell.y + cell.h * 0.3;
    const [tx, ty] = ribos[0]!;
    const x = sx + (tx - sx) * k;
    const y = sy + (ty - vr * 0.9 - sy) * k;
    drawCapsid(v, vx - vr, cell.y + vr, vr * 0.45, null, false);
    drawGenome(v, x, y, vr * 0.75, true);
    tag(v, T(v, 'Erbgut des Virus', 'virus genome'), x + vr * 3.2, y - vr * 0.4, r);
    tag(v, T(v, 'Ribosomen', 'ribosomes'), cell.x + cell.w * 0.18, cell.y + cell.h * 0.86, r);
  } else if (step === 3) {
    const made = v.still ? 6 : Math.floor(ease(u / 0.85) * 6 + 0.001);
    for (let i = 0; i < 6; i++) {
      const [x, y] = ribos[i]!;
      if (i >= made) continue;
      drawGenome(v, x + vr * 1.05, y - vr * 0.2, vr * 0.55);
      for (let j = 0; j < 3; j++) ball(v, x - vr * 0.7 + j * vr * 0.34, y - vr * 0.95 - (j % 2) * 5, vr * 0.16, p.capsid);
    }
    drawGenome(v, ribos[0]![0], ribos[0]![1] - vr * 0.9, vr * 0.75);
    tag(v, T(v, 'Proteine', 'proteins'), cell.x + cell.w * 0.18, cell.y + cell.h * 0.38, r);
  } else if (step === 4) {
    const k = ease(u / 0.8);
    for (let i = 0; i < 6; i++) {
      const [x, y] = ribos[i]!;
      const gx = x + vr * 1.05 * (1 - k);
      if (k < 0.75) drawGenome(v, gx, y - vr * 0.2, vr * 0.5);
      for (let j = 0; j < 6; j++) {
        if (k >= 0.75) break;
        const a = (j / 6) * TAU;
        const d = vr * (1.5 - k * 1.2);
        ball(v, x + Math.cos(a) * d, y + Math.sin(a) * d, vr * 0.16, p.capsid);
      }
      if (k >= 0.75) drawCapsid(v, x, y, vr * 0.72);
    }
    tag(v, T(v, 'neue Kapside', 'new capsids'), cell.x + cell.w * 0.2, cell.y + cell.h * 0.38, r);
  } else {
    const spots = [0.14, 0.32, 0.5, 0.68, 0.86];
    spots.forEach((s, i) => {
      const k = ease((u - i * 0.07) / 0.6);
      const x = cell.x + cell.w * s;
      const y = cell.y - vr * 0.1 - k * (cell.y - top - vr * 2.2) * (0.6 + 0.4 * ((i * 3) % 5) * 0.2);
      if (k < 0.25) {
        // Knospe: Membran wölbt sich um das Kapsid
        g.beginPath();
        g.arc(x, cell.y - k * vr * 2, vr, Math.PI, TAU);
        g.fillStyle = p.cell;
        g.fill();
        g.strokeStyle = p.membrane;
        g.lineWidth = 5;
        g.stroke();
        drawCapsid(v, x, cell.y - k * vr * 2, vr * 0.6);
      } else drawVirus(v, x, y, vr, null, { shadow: false });
    });
    tag(v, T(v, 'neue Viren', 'new viruses'), cell.x + cell.w * 0.8, top + 12, r);
  }
  tag(v, T(v, 'Zellkern', 'nucleus'), nx, ny + nr * 0.55 + 4, r);
  // Membran benennen, wo nichts im Weg ist
  if (step === 2 || step === 3 || step === 4) tag(v, T(v, 'Zellmembran', 'cell membrane'), cell.x + cell.w * 0.72, cell.y + 16, r);
}

export function drawCycle(v: PanelView, r: Rect, step: number, u: number): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.62, 0.55);
  inside(v, a, () => hostCell(v, a, step, v.hide ? 0.7 : u));
  inside(v, b, () => {
    const c = v.th.series[0]!;
    card(v, b, c);
    let y = cardTitle(v, b, T(v, 'Vermehrung in sechs Schritten', 'Replication in six steps'), c, T(v, 'Sechs Schritte', 'Six steps'));
    const names = STEPS.map((s, i) => (v.hide ? `${i + 1}` : `${i + 1} · ${loc(v, STEP[s])}`));
    const cols = 2;
    const w = (b.w - 20 - 6) / cols;
    const rowH = Math.min(34, Math.max(27, (b.h - 150) / 6));
    STEPS.forEach((_, i) => {
      const q: Rect = { x: b.x + 10 + (i % cols) * (w + 6), y: y + Math.floor(i / cols) * (rowH + 5), w, h: rowH };
      chip(v, q, names[i]!, i === step, c, 13);
      v.hit(`st-${i}`, q, v.hide ? `${T(v, 'Schritt', 'Step')} ${i + 1}` : names[i]!);
    });
    y += 3 * (rowH + 5) + 8;
    const s = STEPS[step]!;
    const room = b.y + b.h - y - 10;
    if (v.hide) paragraph(v, T(v, 'Was passiert in diesem Schritt? Beschreibe, was du siehst.', 'What happens in this step? Describe what you see.'), b.x + 12, y, b.w - 24, { size: 13.5, maxH: room });
    else {
      const head = loc(v, STEP[s]);
      label(v, head, b.x + 12, y + 9, { size: fit(v, head, 15, b.w - 24, 700), weight: 700 });
      paragraph(v, loc(v, STEP_TEXT[s]), b.x + 12, y + 22, b.w - 24, { size: 13.5, maxH: room - 22 });
    }
  });
}
