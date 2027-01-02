/** Ansicht „Erster und weiterer Kontakt“: Schleimhaut mit Abwehrzellen, daneben die vier Schritte. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, cardTitle, chip, fit, frame, label, paragraph, split, veil, type PanelView } from '../../../sim-core/bio';
import { CONTACT_STEPS, loaded, symptoms } from './model';
import { allergen, antibody, ball, cellBody, framed, inside, mastCell, nucleus, palette, pollen, receptorsIgE, TAU } from './draw';
import { CONTACT_STEP, type ContactStep } from './names';

export interface ContactState {
  k: number;
  s: number;
  /** gezogenes Pollenkorn (nur Schritt 0) */
  drag: { x: number; y: number } | null;
  move: (x: number, y: number) => void;
  /** losgelassen: `on` über der Schleimhaut */
  drop: (on: boolean) => void;
}

export const contactStep = (k: number, s: number): ContactStep => CONTACT_STEP[k > 1 ? 1 : 0]![Math.max(0, Math.min(CONTACT_STEPS - 1, s))]!;

function scene(v: PanelView, r: Rect, s: ContactState): void {
  const g = v.g;
  const p = palette(v);
  const t = v.still ? 0 : v.time;
  const { k } = s;
  const step = Math.round(s.s);
  const first = k === 1;
  const ill = !v.hide && symptoms(k, step);
  const airH = r.h * 0.27;
  const epiH = Math.max(34, r.h * 0.1) + (ill ? 10 : 0);
  const epiY = r.y + airH;
  const T0 = epiY + epiH;
  const TH = r.y + r.h - T0;
  // Luft und Gewebe
  g.fillStyle = p.air;
  g.fillRect(r.x, r.y, r.w, airH);
  g.fillStyle = p.tissue;
  g.fillRect(r.x, T0 - 6, r.w, TH + 6);
  // Schleimhaut: Zellen mit Flimmerhärchen
  const n = Math.max(6, Math.round(r.w / 42));
  const cw = r.w / n;
  g.strokeStyle = p.epithelEdge;
  g.lineWidth = 1.4;
  g.lineCap = 'round';
  for (let i = 0; i < n * 4; i++) {
    const x = r.x + ((i + 0.5) * cw) / 4;
    const sway = Math.sin(t * 2.4 + i * 0.5) * 2.5;
    g.beginPath();
    g.moveTo(x, epiY + 2);
    g.quadraticCurveTo(x + sway * 0.3, epiY - 4, x + sway, epiY - 9);
    g.stroke();
  }
  for (let i = 0; i < n; i++) {
    const x = r.x + i * cw;
    const grad = g.createLinearGradient(0, epiY, 0, epiY + epiH);
    grad.addColorStop(0, p.epithel);
    grad.addColorStop(1, p.tissue);
    roundRect(g, x + 1, epiY, cw - 2, epiH, 8);
    g.fillStyle = ill ? withAlpha(v.th.series[1]!, 0.45) : grad;
    g.fill();
    g.strokeStyle = p.epithelEdge;
    g.lineWidth = 1.2;
    g.stroke();
    ball(v, x + cw / 2, epiY + epiH * 0.64, Math.min(cw, epiH) * 0.17, p.epithelEdge);
  }

  // Abwehrzellen
  const maxByH = Math.min((TH * 0.52 - 22) / 1.5, (TH * 0.48) / 1.2);
  const R = Math.max(20, Math.min(maxByH, r.w * (first ? 0.19 : 0.25)));
  const mx = r.x + r.w * (first ? 0.68 : 0.5);
  const my = T0 + TH * 0.47;
  const px = r.x + r.w * 0.2;
  const py = my;
  const dir = -TAU / 4;
  const released = !first && step >= 2 ? 6 : 0;
  const burst = step === 2 && !v.still ? Math.min(1, ((t * 0.6) % 1.4) + 0.05) : 1;
  mastCell(v, mx, my, R, v.hide ? 0 : released, dir, burst);
  const count = loaded(k, step) ? 8 : 0;
  const linked = !first && step >= 1 && !v.hide ? 3 : 0;
  receptorsIgE(v, mx, my, R, dir, count, linked);

  const pr = R * 0.56;
  if (first && step >= 1) {
    const plasma = step >= 2;
    cellBody(v, px, py, pr, pr * (plasma ? 0.86 : 1), p.plasma);
    nucleus(v, px - (plasma ? pr * 0.25 : 0), py + (plasma ? pr * 0.1 : 0), pr * (plasma ? 0.36 : 0.52), pr * (plasma ? 0.34 : 0.5), p.plasma);
    if (step === 1) {
      allergen(v, px + pr * 0.35, py - pr * 0.4, pr * 0.14);
      allergen(v, px + pr * 0.55, py - pr * 0.1, pr * 0.12);
    }
    if (plasma) {
      // IgE wandert von der Plasmazelle zur Mastzelle
      const from = px + pr * 1.15;
      const to = mx - R * 1.5;
      for (let i = 0; i < (step === 2 ? 3 : 1); i++) {
        const u = v.still || step === 3 ? (i + 0.5) / 3 : (t * 0.18 + i / 3) % 1;
        antibody(v, from + (to - from) * u, py - pr * 0.5 + i * pr * 0.55, -TAU / 4 + 0.5 + Math.sin(t + i) * 0.2, Math.min(R * 0.34, Math.max(8, to - from)));
      }
    }
  }

  // Pollen: in der Luft oder auf der Schleimhaut, Eiweiße wandern ins Gewebe
  const pr0 = Math.max(8, Math.min(20, r.w * 0.035));
  for (let i = 0; i < 6; i++) {
    const u = ((i * 0.618 + t * 0.03) % 1) * 0.9 + 0.05;
    const y = r.y + airH * (0.36 + ((i * 0.37) % 0.28)) + Math.sin(t * 1.1 + i) * 4;
    if (step === 0 && Math.abs(u - 0.5) < 0.2) continue;
    pollen(v, r.x + r.w * u, y, pr0 * 0.55);
  }
  if (step >= 1) {
    const spots = first ? [0.16, 0.26] : [0.4, 0.52, 0.62];
    for (const f of spots) pollen(v, r.x + r.w * f, epiY - pr0 * 0.9, pr0);
    const aim = first ? { x: px, y: py - pr } : { x: mx, y: my - R * 1.05 };
    if (step === 1)
      for (let i = 0; i < 4; i++) {
        const u = v.still ? (i + 1) / 5 : (t * 0.35 + i / 4) % 1;
        const x0 = r.x + r.w * spots[i % spots.length]!;
        allergen(v, x0 + (aim.x - x0) * u, epiY + (aim.y - epiY) * u, pr0 * 0.42);
      }
  }
  if (ill) {
    // Niesen: Tröpfchen in der Luft
    for (let i = 0; i < 38; i++) {
      const u = v.still ? ((i * 0.618) % 1) : (i * 0.618 + t * 0.6) % 1;
      const spread = (((i * 7) % 11) / 10 - 0.5) * airH * 0.7 * u;
      ball(v, r.x + r.w * (0.56 + u * 0.4), r.y + airH * 0.5 + spread, 1.5 + (1 - u) * 2.5, v.th.series[0]!);
    }
    label(v, T(v, 'Niesen!', 'Sneeze!'), r.x + r.w * 0.76, r.y + 16, { size: 15, weight: 750, align: 'center', halo: true });
  }
  if (step === 0) {
    const home = { x: r.x + r.w * 0.5, y: r.y + airH * 0.36 };
    const at = s.drag ?? { x: home.x, y: home.y + (v.still ? 0 : Math.sin(t * 2) * 3) };
    g.save();
    g.setLineDash([4, 4]);
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(at.x, at.y, pr0 * 2.1, 0, TAU);
    g.stroke();
    g.restore();
    pollen(v, at.x, at.y, pr0 * 1.25);
    const tip = T(v, 'Pollenkorn auf die Schleimhaut ziehen', 'Drag the pollen grain onto the lining');
    label(v, tip, home.x, r.y + airH - 15, { size: fit(v, tip, 12.5, r.w - 20, 650), weight: 650, align: 'center', halo: true });
    const box = { x: at.x - pr0 * 2.4, y: at.y - pr0 * 2.4, w: pr0 * 4.8, h: pr0 * 4.8 };
    v.grab('pollen', box, (x, y) => s.move(x, Math.min(y, epiY + epiH)), () => s.drop(!!s.drag && s.drag.y > epiY - pr0 * 3));
    v.hit('drop', { x: r.x, y: epiY - 6, w: r.w, h: epiH + 6 }, T(v, 'Pollen auf die Schleimhaut legen', 'Put pollen on the lining'));
  }
  // Beschriftungen
  label(v, T(v, 'Luft in der Nase', 'Air in the nose'), r.x + 10, r.y + 15, { size: 12, color: v.th.muted, halo: true });
  const lining = T(v, 'Schleimhaut', 'Lining');
  label(v, lining, r.x + 8, epiY + epiH + 11, { size: 12, color: v.th.muted, halo: true });
  const foot = r.y + r.h - 12;
  const mast = count ? T(v, 'Mastzelle mit IgE', 'Mast cell with IgE') : T(v, 'Mastzelle', 'Mast cell');
  label(v, mast, mx, foot, { size: fit(v, mast, 13, r.w * 0.5, 650), weight: 650, align: 'center', halo: true });
  if (first && step >= 1) {
    const name = step >= 2 ? T(v, 'Plasmazelle', 'Plasma cell') : T(v, 'B-Zelle', 'B cell');
    label(v, name, px, foot, { size: fit(v, name, 13, r.w * 0.34, 650), weight: 650, align: 'center', halo: true });
  }
}

function info(v: PanelView, r: Rect, s: ContactState): void {
  const g = v.g;
  const col = v.th.series[4]!;
  const step = Math.round(s.s);
  let y = cardTitle(v, r, s.k === 1 ? T(v, 'Erster Kontakt', 'First contact') : s.k === 2 ? T(v, 'Zweiter Kontakt', 'Second contact') : T(v, 'Späterer Kontakt', 'Later contact'), col);
  const x = r.x + 12;
  const w = r.w - 24;
  const bw = (w - 12) / 3;
  [1, 2, 3].forEach((k, i) => {
    const q = { x: x + i * (bw + 6), y, w: bw, h: 30 };
    const name = T(v, `Kontakt ${k}`, `Contact ${k}`);
    chip(v, q, name, s.k === k, col);
    v.hit(`k-${k}`, q, name);
  });
  y += 38;
  const rowH = r.h < 360 ? 29 : 33;
  for (let i = 0; i < CONTACT_STEPS; i++) {
    const q = { x, y: y + i * rowH, w, h: rowH - 4 };
    const on = i === step;
    roundRect(g, q.x, q.y, q.w, q.h, 8);
    g.fillStyle = on ? withAlpha(col, v.th.dark ? 0.3 : 0.15) : withAlpha(v.th.text, 0.04);
    g.fill();
    if (on) {
      g.strokeStyle = col;
      g.lineWidth = 1.8;
      g.stroke();
    }
    ball(v, q.x + 15, q.y + q.h / 2, 10, on ? col : v.th.muted);
    label(v, String(i + 1), q.x + 15, q.y + q.h / 2 + 0.5, { size: 12, weight: 700, align: 'center', color: '#ffffff' });
    const name = v.hide ? '?' : contactStep(s.k, i).title[v.lang];
    label(v, name, q.x + 31, q.y + q.h / 2 + 0.5, { size: fit(v, name, 13.5, q.w - 38, on ? 650 : 400), weight: on ? 650 : 400 });
    v.hit(`s-${i}`, q, v.hide ? `${i + 1}` : name);
  }
  y += CONTACT_STEPS * rowH + 4;
  const rest = r.y + r.h - y - 10;
  if (v.hide) {
    veil(v, { x, y, w, h: Math.min(rest, 100) }, T(v, 'Was passiert hier?', 'What happens here?'));
    return;
  }
  const textH = paragraph(v, contactStep(s.k, step).text[v.lang], x, y, w, { size: 14, maxH: rest });
  y += textH + 8;
  const room = r.y + r.h - y - 26;
  if (room >= 70) {
    const h = Math.min(room, w * 0.6);
    const pw = Math.min(w, h * 1.5);
    const box = { x: x + (w - pw) / 2, y: r.y + r.h - 26 - h, w: pw, h };
    framed(v, 'pollen', box, (q) => {
      pollen(v, q.x + q.w * 0.35, q.y + q.h * 0.5, q.h * 0.25, '#a8a8a8');
      pollen(v, q.x + q.w * 0.68, q.y + q.h * 0.55, q.h * 0.2, '#b8b8b8', 0);
    }, 'cover');
    const cap = T(v, 'Pollen (Elektronenmikroskop, verschiedene Arten)', 'Pollen (electron microscope, various species)');
    label(v, w > 300 ? cap : T(v, 'Pollen im Elektronenmikroskop', 'Pollen, electron microscope'), x + w / 2, r.y + r.h - 14, { size: fit(v, cap, 11.5, w), align: 'center', color: v.th.muted });
  }
}

export function drawContact(v: PanelView, r: Rect, s: ContactState): void {
  const [a, b] = split(r, frame(r), 0.6, 0.55);
  inside(v, a, () => scene(v, a, s));
  inside(v, b, () => info(v, b, s), v.th.series[4]);
}
