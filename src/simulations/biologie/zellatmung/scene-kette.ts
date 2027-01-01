/** Ansicht „Atmungskette“: Innenmembran mit Elektronenkette, Protonenpumpen und ATP-Synthase. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, drawStraightMembrane, fit, fluidCard, frame, label, paragraph, T, type PanelView } from '../../../sim-core/bio';
import { arrow, ball, C, coin } from './draw';
import { chainState } from './model';

export interface ChainView {
  oxygen: boolean;
  uncoupler: boolean;
  /** weich nachgeführte Modellwerte in Prozent */
  flow: number;
  gradient: number;
  atp: number;
  heat: number;
  /** aufgelaufene Wege für Elektronen, Protonen und Rotor */
  run: number;
  spin: number;
}

function complex(v: PanelView, x: number, y: number, w: number, h: number, name: string, on: boolean): void {
  const g = v.g;
  const col = bioColors(v.th).protein;
  const gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  gr.addColorStop(0, mixColor(col, '#ffffff', 0.35));
  gr.addColorStop(1, mixColor(col, '#000000', 0.18));
  roundRect(g, x - w / 2, y - h / 2, w, h, w * 0.4);
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = on ? mixColor(col, '#000000', 0.4) : withAlpha(v.th.muted, 0.6);
  g.lineWidth = 2;
  g.stroke();
  label(v, name, x, y, { size: 13, weight: 750, align: 'center', color: '#ffffff' });
}

function synthase(v: PanelView, x: number, y: number, k: number, spin: number): void {
  const g = v.g;
  const col = v.th.series[3]!;
  const dark = mixColor(col, '#000000', 0.35);
  // Rotor in der Membran: Rippen wandern
  roundRect(g, x - 20 * k, y - 17 * k, 40 * k, 34 * k, 7 * k);
  g.fillStyle = mixColor(col, '#ffffff', 0.25);
  g.fill();
  g.strokeStyle = dark;
  g.lineWidth = 1.8;
  g.stroke();
  g.save();
  g.beginPath();
  g.rect(x - 19 * k, y - 16 * k, 38 * k, 32 * k);
  g.clip();
  g.strokeStyle = withAlpha(dark, 0.6);
  for (let i = -1; i < 6; i++) {
    const px = x - 20 * k + (((i * 8 + spin * 24) % 48) + 48) % 48 * k;
    g.beginPath();
    g.moveTo(px, y - 16 * k);
    g.lineTo(px, y + 16 * k);
    g.stroke();
  }
  g.restore();
  // Stiel und Kopf in der Matrix
  g.fillStyle = dark;
  g.fillRect(x - 4 * k, y + 17 * k, 8 * k, 17 * k);
  for (let i = 0; i < 3; i++) {
    const a = Math.sin(spin * 2 + (i * Math.PI * 2) / 3);
    ball(v, x + (i - 1) * 15 * k, y + 44 * k, (13 + a * 1.2) * k, mixColor(col, i === 1 ? '#ffffff' : '#000000', 0.12));
  }
}

function membraneScene(v: PanelView, r: Rect, s: ChainView): void {
  const g = v.g;
  const c = C(v);
  const k = Math.min(1, r.w / 440, r.h / 300);
  const my = r.y + r.h * 0.49;
  const th = 34 * k;
  // Matrix unten in der Farbe des Mitochondriums
  g.fillStyle = withAlpha(bioColors(v.th).mitochondrion, v.th.dark ? 0.16 : 0.09);
  g.fillRect(r.x, my, r.w, r.y + r.h - my);
  label(v, T(v, 'Zwischenraum', 'Intermembrane space'), r.x + 14, r.y + 18, { size: 12.5, color: v.th.muted });
  label(v, T(v, 'Matrix', 'Matrix'), r.x + 14, r.y + r.h - 16, { size: 12.5, color: v.th.muted });
  drawStraightMembrane(g, v.th, r.x, my, r.x + r.w, my, { thickness: th, time: v.still ? undefined : v.time });
  const X = (f: number): number => r.x + r.w * f;
  const xs = [X(0.13), X(0.34), X(0.55)] as const;
  const sx = X(0.81);
  const h = 62 * k;
  const w = 42 * k;

  // Protonen im Zwischenraum: Menge zeigt das Gefälle
  const shown = v.hide ? 9 : Math.round(3 + (s.gradient / 100) * 19);
  for (let i = 0; i < shown; i++) {
    const px = r.x + 24 + (((0.5 + i * 0.7548777) % 1) + (v.still ? 0 : Math.sin(v.time * 0.7 + i * 2.1) * 0.012)) * (r.w - 48);
    const py = r.y + 42 + ((0.5 + i * 0.569840291) % 1) * (my - h / 2 - r.y - 64);
    ball(v, px, py, 7 * k, c.proton, '+');
  }
  // Weg der Elektronen
  g.strokeStyle = withAlpha(c.electron, 0.45);
  g.lineWidth = 3;
  g.setLineDash([5, 5]);
  g.beginPath();
  g.moveTo(xs[0], my + 18 * k);
  g.lineTo(xs[2], my + 18 * k);
  g.stroke();
  g.setLineDash([]);
  xs.forEach((x, i) => complex(v, x, my, w, h, ['I', 'III', 'IV'][i]!, s.oxygen));
  const flowing = s.flow > 4 && !v.hide;
  for (let i = 0; i < 5; i++) {
    const u = (((s.run * 0.35 + i / 5) % 1) + 1) % 1;
    ball(v, xs[0] + (xs[2] - xs[0]) * u, my + 19 * k, 5.5 * k, c.electron, '−');
  }
  // Protonenpumpen
  xs.forEach((x, i) => {
    const u = (((s.run * 0.5 + i * 0.33) % 1) + 1) % 1;
    arrow(v, x + w * 0.72, my + 30 * k, x + w * 0.72, my - 34 * k, withAlpha(c.proton, flowing || v.hide ? 0.7 : 0.18), 2.2);
    if (flowing) ball(v, x + w * 0.72, my + 30 * k - u * 64 * k, 6.5 * k, c.proton, '+', Math.sin(u * Math.PI));
  });
  // NADH gibt Elektronen ab, Sauerstoff nimmt sie auf
  const low = my + h / 2;
  coin(v, xs[0] - 8 * k, low + 24 * k, 18 * k, 'NADH', c.nadh);
  arrow(v, xs[0] - 4 * k, low + 8 * k, xs[0], low - 4 * k, c.electron, 2);
  if (s.oxygen) {
    label(v, '½ O₂ + 2 H⁺', xs[2] - 10 * k, low + 18 * k, { size: 12.5, weight: 650, align: 'center', color: c.o2 });
    label(v, '→ H₂O', xs[2] - 10 * k, low + 35 * k, { size: 13, weight: 750, align: 'center', color: c.water });
  } else {
    label(v, T(v, 'kein O₂', 'no O₂'), xs[2], low + 18 * k, { size: 13.5, weight: 750, align: 'center', color: c.o2 });
    if (!v.hide) label(v, T(v, 'Stau!', 'Jam!'), xs[2], low + 36 * k, { size: 13, weight: 650, align: 'center' });
  }
  synthase(v, sx, my, k, s.spin);
  if (!v.hide && s.atp > 4) {
    const u = ((s.spin * 0.5) % 1 + 1) % 1;
    ball(v, sx, my - 48 * k + u * 30 * k, 6.5 * k, c.proton, '+', 1 - u * 0.4);
    coin(v, sx + 34 * k, my + (50 + u * 26) * k, 14 * k, 'ATP', c.atp, 1 - u * 0.6);
  }
  label(v, T(v, 'ATP-Synthase', 'ATP synthase'), Math.min(sx, r.x + r.w - 46), my + 92 * k, { size: 12.5, weight: 650, align: 'center' });
  if (s.uncoupler) {
    // Entkoppler: Protonen rutschen ohne ATP-Synthase zurück
    const ux = (xs[2] + sx) / 2 + 6 * k;
    const g2 = v.g;
    roundRect(g2, ux - 9 * k, my - 24 * k, 18 * k, 48 * k, 9 * k);
    g2.fillStyle = v.th.dark ? '#3b2230' : '#fbe3ec';
    g2.fill();
    g2.strokeStyle = v.th.series[1]!;
    g2.lineWidth = 2;
    g2.stroke();
    if (!v.hide && s.oxygen)
      for (let i = 0; i < 2; i++) {
        const u = (((s.run * 0.6 + i * 0.5) % 1) + 1) % 1;
        ball(v, ux, my - 30 * k + u * 60 * k, 6 * k, c.proton, '+', Math.sin(u * Math.PI));
      }
    label(v, T(v, 'Loch', 'leak'), ux, my - 38 * k, { size: 12.5, weight: 650, align: 'center' });
  }
}

const story = (v: PanelView, s: ChainView): string =>
  v.hide
    ? T(v, 'Was passiert, wenn Sauerstoff fehlt oder die Membran ein Loch für Protonen hat? Begründe zuerst, dann decke auf.', 'What happens if there is no oxygen or if the membrane has a leak for protons? Give reasons first, then reveal.')
    : !s.oxygen
      ? T(v, 'Ohne Sauerstoff nimmt niemand die Elektronen ab. Die Kette staut sich, es werden keine Protonen mehr gepumpt, und die ATP-Synthase bleibt stehen.', 'Without oxygen nothing takes up the electrons. The chain jams, no more protons are pumped, and the ATP synthase stops.')
      : s.uncoupler
        ? T(v, 'Die Protonen fließen durch das Loch zurück. Die Kette läuft schnell, aber ohne ATP: Die Energie wird zu Wärme. Im braunen Fettgewebe von Babys und Winterschläfern ist das nützlich.', 'The protons flow back through the leak. The chain runs fast but makes no ATP: the energy becomes heat. This is useful in the brown fat of babies and hibernating animals.')
        : T(v, 'Elektronen wandern durch die Kette und treiben Pumpen an. Die Protonen stauen sich wie Wasser hinter einer Mauer. Beim Zurückfließen drehen sie die ATP-Synthase.', 'Electrons move along the chain and drive pumps. The protons build up like water behind a dam. As they flow back they turn the ATP synthase.');

function meters(v: PanelView, r: Rect, s: ChainView): void {
  const c = C(v);
  const g = v.g;
  const acc = v.th.series[3]!;
  card(v, r, acc);
  const y0 = cardTitle(v, r, s.oxygen ? (s.uncoupler ? T(v, 'Mit Entkoppler', 'With uncoupler') : T(v, 'Mit Sauerstoff', 'With oxygen')) : T(v, 'Ohne Sauerstoff', 'Without oxygen'), acc);
  const x = r.x + 14;
  const w = r.w - 28;
  const rows = [
    [T(v, 'Elektronenfluss', 'Electron flow'), s.flow, c.electron],
    [T(v, 'Protonengefälle', 'Proton gradient'), s.gradient, c.proton],
    [T(v, 'ATP-Bildung', 'ATP production'), s.atp, c.atp],
    [T(v, 'Wärme', 'Heat'), s.heat, v.th.series[4]!],
  ] as const;
  const rh = Math.min(42, Math.max(33, r.h * 0.1));
  const block = rows.length * rh + 18;
  const used = paragraph(v, story(v, s), x, y0 + 2, w, { size: 14, maxH: r.y + r.h - y0 - block - 14 });
  let y = Math.min(y0 + used + 16, r.y + r.h - block - 8);
  for (const [name, val, col] of rows) {
    label(v, name, x, y + 9, { size: fit(v, name, 13, w - 56) });
    label(v, v.hide ? '?' : `${v.fmt.num(Math.round(val), 0)} %`, x + w, y + 9, { size: 13.5, weight: 700, align: 'right' });
    roundRect(g, x, y + 19, w, 8, 4);
    g.fillStyle = withAlpha(v.th.text, 0.1);
    g.fill();
    const len = v.hide ? 0 : Math.min(1, val / 250) * w;
    if (len > 3) {
      roundRect(g, x, y + 19, len, 8, 4);
      g.fillStyle = col;
      g.fill();
    }
    y += rh;
  }
  const note = T(v, 'Modellwerte, Normalfall = 100 %', 'Model values, normal = 100 %');
  label(v, note, x, y + 6, { size: fit(v, note, 12, w), color: v.th.muted });
}

/** Modellwerte weich an den neuen Zustand führen */
export function follow(s: ChainView, dt: number): void {
  const goal = chainState(s.oxygen, s.uncoupler);
  const q = 1 - Math.exp(-dt * 2.2);
  s.flow += (goal.flow - s.flow) * q;
  s.gradient += (goal.gradient - s.gradient) * q;
  s.atp += (goal.atp - s.atp) * q;
  s.heat += (goal.heat - s.heat) * q;
  s.run += (dt * s.flow) / 100;
  s.spin += (dt * s.atp) / 100;
}

export function drawChain(v: PanelView, r: Rect, s: ChainView): void {
  const f = frame(r);
  const a: Rect = { x: f.pad, y: f.pad, w: 0, h: 0 };
  const b: Rect = { x: f.pad, y: f.pad, w: 0, h: 0 };
  if (f.narrow) {
    a.w = b.w = r.w - 2 * f.pad;
    a.h = Math.min(a.w * 0.84, (r.h - 2 * f.pad - f.gap) * 0.5);
    b.y = a.y + a.h + f.gap;
    b.h = r.h - b.y - f.pad;
  } else {
    a.w = (r.w - 2 * f.pad - f.gap) * 0.64;
    b.x = a.x + a.w + f.gap;
    b.w = r.w - b.x - f.pad;
    a.h = b.h = r.h - 2 * f.pad;
  }
  fluidCard(v, a, () => membraneScene(v, a, s));
  meters(v, b, s);
}
