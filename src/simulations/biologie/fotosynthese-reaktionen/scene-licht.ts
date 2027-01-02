/** Ansicht „Lichtreaktionen“: Thylakoidmembran mit den Fotosystemen, Elektronentransport und ATP-Synthase. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, drawStraightMembrane, fit, fluidCard, frame, label, split, T, type PanelView } from '../../../sim-core/bio';
import { arrow, ball, block, C, info } from './draw';
import { lightBalance } from './model';

export interface LightScene {
  steps: number;
  light: boolean;
  poison: boolean;
}

const TAU = Math.PI * 2;
const frac = (x: number) => ((x % 1) + 1) % 1;

/** Punkt bei Anteil u auf einem Linienzug */
function along(pts: readonly (readonly [number, number])[], u: number): [number, number] {
  const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]));
  let d = u * len.reduce((s, x) => s + x, 0);
  let i = 0;
  while (i < len.length - 1 && d > len[i]!) d -= len[i++]!;
  const k = len[i] ? d / len[i]! : 0;
  return [pts[i]![0] + (pts[i + 1]![0] - pts[i]![0]) * k, pts[i]![1] + (pts[i + 1]![1] - pts[i]![1]) * k];
}

function photon(v: PanelView, x: number, y: number, len: number, on: boolean, phase: number): void {
  const g = v.g;
  const c = C(v).light;
  g.save();
  g.strokeStyle = on ? c : withAlpha(v.th.muted, 0.35);
  g.lineWidth = 2.4;
  g.beginPath();
  for (let i = 0; i <= 20; i++) {
    const u = i / 20;
    const px = x + Math.sin(u * TAU * 2.5 - phase * 6) * 4;
    if (i) g.lineTo(px, y - len * (1 - u));
    else g.moveTo(px, y - len);
  }
  g.stroke();
  g.restore();
  if (on) arrow(v, x, y - 4, x, y + 5, c, 2.2);
}

function scene(v: PanelView, r: Rect, s: LightScene): void {
  const g = v.g;
  const c = C(v);
  const k = Math.min(1.3, r.w / 420, r.h / 300);
  const move = !v.still && s.light;
  const t = move ? v.time : 0.35;
  const linear = s.light && !s.poison;
  const my = r.y + r.h * 0.54;
  const th = 40 * k;
  // Innenraum (unten) leicht gefärbt
  g.fillStyle = withAlpha(c.proton, v.th.dark ? 0.1 : 0.07);
  g.fillRect(r.x, my, r.w, r.y + r.h - my);
  if (!s.light) {
    g.fillStyle = v.th.dark ? 'rgba(0,0,0,0.35)' : 'rgba(20,30,50,0.1)';
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  label(v, T(v, 'Stroma (pH 8)', 'Stroma (pH 8)'), r.x + 10, r.y + 14, { size: 12.5, weight: 650, color: v.th.muted });
  label(v, T(v, 'Thylakoid-Innenraum (pH 5)', 'Thylakoid lumen (pH 5)'), r.x + 10, r.y + r.h - 12, { size: 12.5, weight: 650, color: v.th.muted });
  drawStraightMembrane(g, v.th, r.x, my, r.x + r.w, my, { thickness: th, time: move ? v.time : undefined });
  const X = (f: number) => r.x + r.w * f;
  const p2 = X(0.15);
  const et = X(0.39);
  const p1 = X(0.61);
  const syn = X(0.88);
  const h = 66 * k;
  const w = 52 * k;
  const green = bioColors(v.th).chloroplast;

  // Protonen: im Innenraum viele bei Licht
  const inside = v.hide ? 10 : linear ? 10 + s.steps * 4 : s.light ? 6 : 3;
  for (let i = 0; i < inside; i++) {
    const px = r.x + 18 + frac(0.37 + i * 0.7548777 + Math.sin(t * 0.6 + i * 2.1) * 0.01) * (r.w - 36);
    const py = my + h / 2 + 52 * k + frac(0.2 + i * 0.569840291) * Math.max(10, r.y + r.h - my - h / 2 - 76 * k);
    ball(v, px, py, 6.5 * k, c.proton, '+');
  }

  // Lichtquanten auf beide Fotosysteme
  const top = my - h / 2;
  photon(v, p2 - 10 * k, top - 6, 44 * k, s.light, t);
  photon(v, p1 - 10 * k, top - 6, 44 * k, s.light, t + 0.4);

  // Weg der Elektronen
  const path: [number, number][] = [
    [p2, my + 24 * k],
    [p2 + 16 * k, my + 13 * k],
    [et, my + 8 * k],
    [p1 - 14 * k, my + 20 * k],
    [p1 + 18 * k, my + 10 * k],
    [p1 + 18 * k, my - 32 * k],
    [p1 + 22 * k, my - 66 * k],
  ];
  g.save();
  g.strokeStyle = withAlpha(c.electron, linear ? 0.7 : 0.3);
  g.lineWidth = 3;
  g.setLineDash([5, 5]);
  g.beginPath();
  path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.restore();

  block(v, p2 - w / 2, my - h / 2, w, h, green, 16 * k);
  block(v, et - w * 0.42, my - h * 0.36, w * 0.84, h * 0.72, bioColors(v.th).protein, 12 * k);
  block(v, p1 - w / 2, my - h / 2, w, h, green, 16 * k);
  label(v, 'FS II', p2 - 2 * k, my - 14 * k, { size: 14 * Math.max(0.85, k), weight: 800, align: 'center', color: '#ffffff' });
  label(v, 'FS I', p1 - 6 * k, my - 14 * k, { size: 14 * Math.max(0.85, k), weight: 800, align: 'center', color: '#ffffff' });
  const etName = T(v, 'Elektronentransport', 'Electron transport');
  label(v, etName, et, my - h / 2 - 8, { size: fit(v, etName, 12.5, (p1 - p2) * 0.75), weight: 650, align: 'center', halo: true });

  // Elektronen wandern; mit Hemmstoff stauen sie sich hinter Fotosystem II
  if (!v.hide) {
    if (linear)
      for (let i = 0; i < 6; i++) {
        const [x, y] = along(path, frac(t * 0.22 + i / 6));
        ball(v, x, y, 6 * k, c.electron, '−');
      }
    else if (s.poison && s.light)
      for (let i = 0; i < 2; i++) ball(v, p2 + (i * 14 - 10) * k, my + 18 * k, 6 * k, c.electron, '−');
  }
  if (s.poison) {
    const x = p2 + w / 2 + 8 * k;
    const y = my + 12 * k;
    g.save();
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 6 * k;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - 9 * k, y - 9 * k);
    g.lineTo(x + 9 * k, y + 9 * k);
    g.moveTo(x + 9 * k, y - 9 * k);
    g.lineTo(x - 9 * k, y + 9 * k);
    g.stroke();
    g.restore();
    const name = T(v, 'Hemmstoff DCMU', 'Inhibitor DCMU');
    label(v, name, p2 - w / 2, my - h / 2 - 58 * k, { size: 12.5, weight: 700, color: v.th.series[1], halo: true });
  }

  // Wasserspaltung innen an Fotosystem II
  const low = my + h / 2;
  const wy = low + 18 * k;
  label(v, '2 H₂O', p2 - 4 * k, wy, { size: 13, weight: 700, align: 'center', color: c.water, halo: true });
  if (linear && !v.hide) {
    label(v, '→ O₂ + 4 H⁺', p2 + 6 * k, wy + 17 * k, { size: 12.5, weight: 700, align: 'center', color: c.oxygen, halo: true });
    for (let i = 0; i < 2; i++) {
      const u = frac(t * 0.18 + i / 2);
      ball(v, p2 + w * 0.55 + u * 20 * k, low + u * 8 * k, 5 * k, c.oxygen, undefined, 1 - u);
    }
  } else if (!v.hide) label(v, T(v, 'bleibt ganz', 'stays whole'), p2, wy + 17 * k, { size: 12.5, align: 'center', color: v.th.muted, halo: true });

  // H⁺ werden beim Transport von außen nach innen mitgenommen
  arrow(v, et + w * 0.62, my - 34 * k, et + w * 0.62, my + 40 * k, withAlpha(c.proton, linear || v.hide ? 0.75 : 0.2), 2.4);
  if (linear && !v.hide) ball(v, et + w * 0.62, my - 34 * k + frac(t * 0.5) * 68 * k, 6.5 * k, c.proton, '+', Math.sin(frac(t * 0.5) * Math.PI));

  // NADP⁺ wird im Stroma zu NADPH
  const nx = p1 + 6 * k;
  const ny = my - h / 2 - 48 * k;
  block(v, nx, ny - 13 * k, 66 * k, 26 * k, c.nadph, 13 * k, linear || v.hide ? 1 : 0.35);
  label(v, linear && !v.hide ? 'NADPH' : 'NADP⁺', nx + 33 * k, ny + 1, { size: 13, weight: 750, align: 'center', color: '#ffffff' });

  // ATP-Synthase: Rotor in der Membran, Kopf im Stroma
  const col = c.atp;
  const dark = mixColor(col, '#000000', 0.35);
  const turning = s.light && !v.hide;
  const spin = turning && move ? v.time * (linear ? 1 : 0.35) : 0;
  block(v, syn - 20 * k, my - 20 * k, 40 * k, 40 * k, col, 8 * k);
  g.save();
  g.strokeStyle = withAlpha(dark, 0.7);
  g.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const px = syn - 18 * k + frac(i / 4 + spin * 0.4) * 36 * k;
    g.beginPath();
    g.moveTo(px, my - 18 * k);
    g.lineTo(px, my + 18 * k);
    g.stroke();
  }
  g.restore();
  g.fillStyle = dark;
  g.fillRect(syn - 4 * k, my - 40 * k, 8 * k, 20 * k);
  for (let i = 0; i < 3; i++) ball(v, syn + (i - 1) * 14 * k, my - 50 * k, (14 + Math.sin(spin * 3 + (i * TAU) / 3)) * k, mixColor(col, i === 1 ? '#ffffff' : '#000000', 0.1));
  arrow(v, syn, my + 40 * k, syn, my + 22 * k, withAlpha(c.proton, s.light ? 0.8 : 0.2), 2.4);
  if (turning) {
    ball(v, syn, my + 34 * k - frac(t * 0.6) * 24 * k, 6 * k, c.proton, '+', 1 - frac(t * 0.6) * 0.5);
    const u = frac(t * 0.3);
    block(v, syn - 20 * k, my - (88 + u * 16) * k, 40 * k, 20 * k, col, 10 * k, 1 - u * 0.5);
    label(v, 'ATP', syn, my - (78 + u * 16) * k + 0.5, { size: 12, weight: 800, align: 'center', color: '#ffffff' });
  }
  const sn = T(v, 'ATP-Synthase', 'ATP synthase');
  const lx = Math.min(syn, r.x + r.w - 52);
  roundRect(g, lx - 48, low + 10 * k, 96, 18, 8);
  g.fillStyle = withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.85);
  g.fill();
  label(v, sn, lx, low + 10 * k + 10, { size: fit(v, sn, 12, 90), weight: 650, align: 'center' });
}

export function drawLight(v: PanelView, r: Rect, s: LightScene): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.66, 0.56);
  fluidCard(v, a, () => scene(v, a, s));
  const bal = lightBalance(s.steps, s.light, s.poison);
  const n = (x: number, d = 0) => v.fmt.num(x, d);
  const title = !s.light ? T(v, 'Licht aus', 'Light off') : s.poison ? T(v, 'Mit Hemmstoff', 'With inhibitor') : T(v, 'Bilanz', 'Balance');
  const text = v.hide
    ? T(v, 'Was passiert mit O₂, NADPH und ATP? Sage es voraus und decke dann auf.', 'What happens to O₂, NADPH and ATP? Predict, then reveal.')
    : !s.light
      ? T(v, 'Ohne Licht wandern keine Elektronen. Es entstehen weder O₂ noch ATP noch NADPH.', 'Without light no electrons move. Neither O₂ nor ATP nor NADPH is formed.')
      : s.poison
        ? T(v, 'DCMU stoppt den Elektronentransport hinter FS II. Kein O₂, kein NADPH. Nur ein Kreislauf um FS I liefert noch etwas ATP.', 'DCMU stops electron transport after PS II. No O₂, no NADPH. Only a cycle around PS I still gives some ATP.')
        : T(v, 'Elektronen wandern vom Wasser zum NADP⁺. H⁺ sammelt sich innen und treibt die ATP-Synthase.', 'Electrons move from water to NADP⁺. H⁺ collects inside and drives the ATP synthase.');
  info(
    v,
    b,
    title,
    v.th.series[2]!,
    text,
    [
      { name: T(v, 'Lichtquanten', 'Light quanta'), value: n(bal.photons) },
      { name: T(v, 'H₂O gespalten', 'H₂O split'), value: n(bal.water) },
      { name: T(v, 'O₂ frei', 'O₂ released'), value: n(bal.o2) },
      { name: 'NADPH', value: n(bal.nadph) },
      { name: T(v, 'H⁺ mehr innen', 'extra H⁺ inside'), value: n(bal.hWater + bal.hPump) },
      { name: T(v, 'ATP daraus etwa', 'ATP from them, about'), value: n(bal.atp, 1) },
    ],
    T(v, 'Gezählt nur der gerade Weg; Modellwerte.', 'Only the linear path counted; model values.'),
  );
}
