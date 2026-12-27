/** Ansicht „Teilchen“: Kammer mit senkrechter teildurchlässiger Membran, Zähler und Spiegel. */
import { roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, drawChannel, drawStraightMembrane, label, T, type BioView } from '../../../sim-core/bio';
import { drawSphere } from '../../../sim-core/chem';
import { arrow, liquid, row, tag, textCard, textCardHeight } from './common';
import { equilibriumShift, osmoticPressure, PORES, type Chamber } from './model';

export interface ParticleState {
  chamber: Chamber;
  deep: boolean;
  hide: boolean;
}

export function drawParticleView(v: BioView, r: Rect, s: ParticleState): void {
  const narrow = r.w < 620;
  const sideW = narrow ? r.w - 20 : Math.min(300, r.w * 0.33);
  const tank: Rect = narrow ? { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: Math.min(r.h * 0.52, r.w * 1.15) } : { x: r.x + 10, y: r.y + 10, w: r.w - sideW - 30, h: r.h - 20 };
  drawTank(v, tank, s);
  const counters: Rect = narrow ? { x: r.x + 10, y: tank.y + tank.h + 10, w: sideW, h: s.deep ? 176 : 112 } : { x: tank.x + tank.w + 10, y: r.y + 10, w: sideW, h: s.deep ? 184 : 120 };
  drawCounters(v, counters, s);
  const rest: Rect = { x: counters.x, y: counters.y + counters.h + 10, w: counters.w, h: r.y + r.h - 10 - (counters.y + counters.h + 10) };
  if (rest.h > 60) explain(v, rest, s);
}

function drawTank(v: BioView, r: Rect, s: ParticleState): void {
  const g = v.g;
  const th = v.th;
  const c = bioColors(th);
  const ch = s.chamber;
  const inner: Rect = { x: r.x + 8, y: r.y + 62, w: r.w - 16, h: r.h - 62 - 30 };
  const mx = inner.x + inner.w / 2;
  const half = 9;
  const sideW = inner.w / 2 - half;
  const top = (side: 0 | 1) => inner.y + inner.h * (1 - ch.level(side));
  const x0 = (side: 0 | 1) => (side === 0 ? inner.x : mx + half);
  // u läuft von der Außenwand zur Membran
  const px = (side: 0 | 1, u: number) => (side === 0 ? x0(0) + u * sideW : x0(1) + (1 - u) * sideW);
  const py = (side: 0 | 1, h: number) => inner.y + inner.h - h * (inner.h * ch.level(side));
  // Gefäß
  g.save();
  softShadow(g, th.dark, 16, 5);
  roundRect(g, inner.x - 8, inner.y - 6, inner.w + 16, inner.h + 14, 14);
  g.fillStyle = th.dark ? '#141b26' : '#fdfeff';
  g.fill();
  g.restore();
  g.strokeStyle = withAlpha(th.text, 0.45);
  g.lineWidth = 2.5;
  roundRect(g, inner.x - 8, inner.y - 6, inner.w + 16, inner.h + 14, 14);
  g.stroke();
  for (const side of [0, 1] as const) {
    const y = top(side);
    const grad = g.createLinearGradient(0, y, 0, inner.y + inner.h);
    grad.addColorStop(0, liquid(v, 0.75));
    grad.addColorStop(1, liquid(v, 1.45));
    g.fillStyle = grad;
    g.fillRect(x0(side), y, sideW + half * (side === 0 ? 1 : 0), inner.y + inner.h - y);
    if (side === 1) g.fillRect(mx, y, half, inner.y + inner.h - y);
    g.strokeStyle = c.water;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x0(side), y);
    g.lineTo(x0(side) + sideW, y);
    g.stroke();
  }
  // Ausgangshöhe
  g.save();
  g.setLineDash([5, 5]);
  g.strokeStyle = withAlpha(th.text, 0.4);
  g.lineWidth = 1.2;
  const y0 = inner.y + inner.h * (1 - 0.65);
  g.beginPath();
  g.moveTo(inner.x, y0);
  g.lineTo(inner.x + inner.w, y0);
  g.stroke();
  g.restore();
  // Membran mit drei Kanälen
  const channel = Math.max(20, Math.min(30, inner.h * 0.075));
  const gaps = PORES.map((p) => ({ at: p * inner.h, width: channel }));
  drawStraightMembrane(g, th, mx, inner.y + inner.h, mx, inner.y + 8, { thickness: half * 2.4, gaps, time: v.still ? undefined : v.time });
  for (const p of PORES) drawChannel(g, th, mx, inner.y + inner.h * (1 - p), { width: channel, height: half * 3.2, open: 1, angle: Math.PI / 2 });
  // Teilchen
  const rw = Math.max(3.4, Math.min(6.2, inner.w / 110));
  for (const m of ch.water) drawSphere(g, px(m.side, m.u), py(m.side, m.h), rw, c.water, { dark: v.th.dark });
  for (const m of ch.solute) drawSphere(g, px(m.side, m.u * 0.92), py(m.side, m.h), rw * 1.7, c.solute, { dark: v.th.dark });
  for (const tr of ch.transits) {
    const from = tr.from;
    const to = (1 - from) as 0 | 1;
    const yPore = inner.y + inner.h * (1 - PORES[tr.pore]!);
    const ax = px(from, tr.u0);
    const ay = inner.y + inner.h * (1 - tr.y0);
    const inX = mx + (from === 0 ? -22 : 22);
    const outX = mx + (from === 0 ? 22 : -22);
    const endX = px(to, 0.9);
    const endY = Math.max(yPore, top(to) + 4);
    let x: number;
    let y: number;
    if (tr.t < 0.4) {
      const k = tr.t / 0.4;
      x = ax + (inX - ax) * k;
      y = ay + (yPore - ay) * k;
    } else if (tr.t < 0.75) {
      x = inX + (outX - inX) * ((tr.t - 0.4) / 0.35);
      y = yPore;
    } else {
      const k = (tr.t - 0.75) / 0.25;
      x = outX + (endX - outX) * k;
      y = yPore + (endY - yPore) * k;
    }
    g.fillStyle = withAlpha(th.series[from === 0 ? 2 : 4]!, 0.45);
    g.beginPath();
    g.arc(x, y, rw * 1.9, 0, Math.PI * 2);
    g.fill();
    drawSphere(g, x, y, rw, c.water, { dark: v.th.dark });
  }
  // Höhenunterschied
  const diff = Math.abs(top(0) - top(1));
  if (diff > 12) {
    const x = ch.shift > 0 ? inner.x + inner.w - 16 : inner.x + 16;
    const a = Math.min(top(0), top(1));
    g.strokeStyle = th.text;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x, a);
    g.lineTo(x, a + diff);
    g.moveTo(x - 6, a);
    g.lineTo(x + 6, a);
    g.moveTo(x - 6, a + diff);
    g.lineTo(x + 6, a + diff);
    g.stroke();
    tag(v, 'Δh', x + (ch.shift > 0 ? -18 : 18), a + diff / 2);
  }
  // Überschriften je Seite
  const conc = (side: 0 | 1) => (side === 0 ? ch.cl / (1 - ch.shift) : ch.cr / (1 + ch.shift));
  for (const side of [0, 1] as const) {
    const cx = x0(side) + sideW / 2;
    label(v, side === 0 ? T(v, 'links', 'left') : T(v, 'rechts', 'right'), cx, r.y + 14, { size: 15, weight: 700, align: 'center' });
    label(v, `${v.fmt.num(conc(side), 2)} mol/L`, cx, r.y + 34, { size: 13.5, align: 'center', color: th.muted });
  }
  // Legende unter dem Gefäß
  const ly = inner.y + inner.h + 24;
  const items: [string, string, number][] = [
    [T(v, 'Wasser', 'water'), c.water, 5],
    [T(v, 'gelöst', 'solute'), c.solute, 8],
    [T(v, 'Kanal in der Membran', 'channel in the membrane'), c.protein, 6],
  ];
  g.font = `400 12.5px ${th.font}`;
  const widths = items.map(([s2]) => g.measureText(s2).width + 26);
  let lx = r.x + (r.w - widths.reduce((a, b) => a + b, 0)) / 2;
  items.forEach(([name, color, rad], i) => {
    drawSphere(g, lx + 9, ly, rad, color, { dark: v.th.dark });
    label(v, name, lx + 20, ly, { size: 12.5 });
    lx += widths[i]!;
  });
}

function drawCounters(v: BioView, r: Rect, s: ParticleState): void {
  const th = v.th;
  const ch = s.chamber;
  card(v, r, th.series[0]);
  let y = cardTitle(v, r, T(v, 'Gewanderte Wasserteilchen', 'Water particles that crossed'), th.series[0], T(v, 'Gewandert', 'Crossed'));
  const w3 = (r.w - 28) / 3;
  const cells: [string, string, string][] = [
    [T(v, 'nach rechts', 'to the right'), String(ch.toRight), th.series[2]!],
    [T(v, 'nach links', 'to the left'), String(ch.toLeft), th.series[4]!],
    [T(v, 'netto', 'net'), s.hide ? '?' : ch.net === 0 ? '0' : `${Math.abs(ch.net)} ${ch.net > 0 ? '→' : '←'}`, th.text],
  ];
  cells.forEach(([name, value, color], i) => {
    const cx = r.x + 14 + w3 * (i + 0.5);
    label(v, value, cx, y + 16, { size: 26, weight: 750, align: 'center', color });
    label(v, name, cx, y + 42, { size: 12, align: 'center', color: th.muted });
  });
  y += 62;
  if (s.deep) {
    const pl = osmoticPressure(ch.cl / (1 - ch.shift));
    const pr = osmoticPressure(ch.cr / (1 + ch.shift));
    y = row(v, r, y, T(v, 'π links (20 °C)', 'π left (20 °C)'), `${v.fmt.num(pl, 1)} bar`);
    y = row(v, r, y, T(v, 'π rechts (20 °C)', 'π right (20 °C)'), `${v.fmt.num(pr, 1)} bar`);
    row(v, r, y, 'Δπ', `${v.fmt.num(Math.abs(pr - pl), 1)} bar`);
  }
}

function explain(v: BioView, r: Rect, s: ParticleState): void {
  const ch = s.chamber;
  const same = Math.abs(ch.cl - ch.cr) < 1e-9;
  const settled = Math.abs(ch.shift - equilibriumShift(ch.cl, ch.cr)) < 0.05;
  const th = v.th;
  if (s.hide) {
    textCard(v, r, T(v, 'Beobachte', 'Observe'), [T(v, 'Zähle beide Richtungen. Wohin geht das Wasser netto, und warum?', 'Count both directions. Which way does water move on balance, and why?')], th.series[5]!);
    return;
  }
  const lower = ch.cl < ch.cr ? T(v, 'links', 'left') : T(v, 'rechts', 'right');
  const body = same
    ? [
        T(v, 'Gleiche Konzentration: Wasser geht in beide Richtungen, im Mittel gleich viel.', 'Same concentration: water crosses both ways, on average equally often.'),
        T(v, 'Kein Nettostrom heißt nicht Stillstand.', 'No net flow does not mean standstill.'),
      ]
    : settled
      ? [
          T(v, 'Gleichgewicht: Die höhere Säule drückt zurück. Jetzt gehen wieder etwa gleich viele in beide Richtungen.', 'Equilibrium: the taller column pushes back. Now about equally many cross in both directions.'),
          T(v, 'Die Spiegelhöhen sind stark verkleinert dargestellt.', 'The column heights are shown greatly reduced.'),
        ]
      : [
          T(v, `Auf der verdünnten Seite (${lower}) treffen mehr Wasserteilchen die Poren. Netto wandert Wasser zur höheren Konzentration.`, `On the dilute side (${lower}) more water particles hit the pores. On balance water moves to the higher concentration.`),
          T(v, 'Die gelösten Teilchen kommen nicht durch.', 'The dissolved particles cannot pass.'),
        ];
  const need = textCardHeight(v, r.w, body) + (same || settled ? 0 : 30);
  const box = { ...r, h: Math.min(r.h, need) };
  textCard(v, box, T(v, 'Was passiert?', 'What happens?'), body, th.series[5]!);
  // Im Gleichgewicht gibt es kein Netto, also auch keinen Netto-Pfeil.
  if (box.h >= need && !same && !settled) {
    const y = box.y + box.h - 20;
    const dir = ch.cr > ch.cl ? 1 : -1;
    arrow(v, r.x + r.w / 2 - 40 * dir, y, r.x + r.w / 2 + 40 * dir, y, bioColors(th).water, 5);
  }
}
