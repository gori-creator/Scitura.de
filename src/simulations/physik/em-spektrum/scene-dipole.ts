/** Ansicht „Hertz’scher Dipol“: Ladungen im Stab, E- und B-Feld der Welle und Antennenlängen. */
import { MINUS, roundRect, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { banner, bannerHeight, box, layout, legend, mythMessage, say, segment, text, values, type View } from './common';
import { freqText, lengthText } from './fmt';
import { dipoleLength, monopoleLength, realDipoleLength, SHORTENING, wavelengthOf } from './model';
import { photos } from './tiles';

export interface DipoleState {
  fMHz: number;
  phase: number;
}

function scene(v: View, r: Rect, s: DipoleState): void {
  const g = v.g;
  const th = v.th;
  box(v, r);
  const ax = r.x + (v.compact ? 36 : 52);
  const cy = r.y + r.h * 0.46;
  const len = Math.min(r.h * 0.66, 230);
  const si = Math.sin(s.phase);
  const co = Math.cos(s.phase);
  g.save();
  softShadow(g, th.dark, 8, 2);
  const rod = g.createLinearGradient(ax - 5, 0, ax + 5, 0);
  rod.addColorStop(0, '#6d747e');
  rod.addColorStop(0.4, '#eef1f4');
  rod.addColorStop(1, '#5a616b');
  g.fillStyle = rod;
  roundRect(g, ax - 5, cy - len / 2, 10, len / 2 - 12, 5);
  g.fill();
  roundRect(g, ax - 5, cy + 12, 10, len / 2 - 12, 5);
  g.fill();
  g.fillStyle = th.dark ? '#3a4250' : '#4d5565';
  roundRect(g, ax - 13, cy - 12, 26, 24, 6);
  g.fill();
  g.restore();
  g.save();
  g.strokeStyle = '#ffd27a';
  g.lineWidth = 2;
  g.beginPath();
  for (let k = 0; k <= 20; k++) {
    const x = ax - 8 + (16 * k) / 20;
    const y = cy - 4 * Math.sin((k / 20) * 2 * Math.PI);
    if (k) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.stroke();
  g.restore();
  const charge = (y: number, sign: number) => {
    const q = sign * si;
    const rad = 6 + 8 * Math.abs(q);
    g.fillStyle = withAlpha(q >= 0 ? th.series[1]! : th.series[0]!, 0.25 + 0.6 * Math.abs(q));
    g.beginPath();
    g.arc(ax, y, rad, 0, Math.PI * 2);
    g.fill();
    text(v, q >= 0 ? '+' : MINUS, ax, y + 1, { size: 12 + 8 * Math.abs(q), weight: 700, align: 'center', base: 'middle' });
  };
  charge(cy - len / 2, 1);
  charge(cy + len / 2, -1);
  if (Math.abs(co) > 0.1) {
    const dir = co > 0 ? -1 : 1;
    const l2 = (len / 3.2) * Math.abs(co);
    const xa = ax + 18;
    segment(v, xa, cy - (dir * l2) / 2, xa, cy + (dir * l2) / 2, th.series[3]!, 3);
    g.fillStyle = th.series[3]!;
    g.beginPath();
    g.moveTo(xa, cy + (dir * l2) / 2 + dir * 8);
    g.lineTo(xa - 5, cy + (dir * l2) / 2);
    g.lineTo(xa + 5, cy + (dir * l2) / 2);
    g.closePath();
    g.fill();
    text(v, 'I', xa + 8, cy + 4, { size: 14, weight: 700, color: th.series[3]! });
  }
  // Welle: E-Pfeile senkrecht, B-Feld senkrecht zur Bildebene (Punkt: heraus, Kreuz: hinein)
  const x0 = ax + 46;
  const x1 = r.x + r.w - 12;
  const lpx = (x1 - x0) / 2;
  const amp = Math.min(len * 0.36, r.h * 0.26);
  segment(v, x0, cy, x1, cy, withAlpha(th.muted, 0.5), 1);
  const n = Math.max(10, Math.floor((x1 - x0) / 15));
  for (let k = 0; k <= n; k++) {
    const x = x0 + (k * (x1 - x0)) / n;
    const e = Math.sin(s.phase - (2 * Math.PI * (x - x0)) / lpx);
    const a = amp * e;
    if (Math.abs(a) < 4) continue;
    const d = Math.sign(a);
    segment(v, x, cy, x, cy - a + d * 6, th.series[0]!, 2.5);
    g.fillStyle = th.series[0]!;
    g.beginPath();
    g.moveTo(x, cy - a);
    g.lineTo(x - 4, cy - a + d * 8);
    g.lineTo(x + 4, cy - a + d * 8);
    g.closePath();
    g.fill();
  }
  // B-Zeile unterhalb der Welle
  const by = Math.min(cy + amp + 22, r.y + r.h - 30);
  for (let k = 0; k <= n; k++) {
    const x = x0 + (k * (x1 - x0)) / n;
    const e = Math.sin(s.phase - (2 * Math.PI * (x - x0)) / lpx);
    const rad = 2 + 5 * Math.abs(e);
    if (Math.abs(e) < 0.12) continue;
    g.strokeStyle = th.series[3]!;
    g.fillStyle = th.series[3]!;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(x, by, rad, 0, Math.PI * 2);
    g.stroke();
    if (e > 0) {
      g.beginPath();
      g.arc(x, by, Math.max(1.2, rad * 0.3), 0, Math.PI * 2);
      g.fill();
    } else {
      const c = rad * 0.6;
      segment(v, x - c, by - c, x + c, by + c, th.series[3]!, 1.6);
      segment(v, x - c, by + c, x + c, by - c, th.series[3]!, 1.6);
    }
  }
  const yb = cy - amp - 12;
  segment(v, x0, yb, x0 + lpx, yb, th.text, 1.5);
  segment(v, x0, yb - 5, x0, yb + 5, th.text, 1.5);
  segment(v, x0 + lpx, yb - 5, x0 + lpx, yb + 5, th.text, 1.5);
  text(v, v.hidden ? 'λ = ?' : `λ ≈ ${lengthText(v.fmt, wavelengthOf(s.fMHz * 1e6))}`, x0 + lpx / 2, yb - 8, { size: 13, weight: 700, align: 'center' });
  text(v, say(v, 'E (Pfeile)', 'E (arrows)'), x0, r.y + r.h - 9, { size: 12, weight: 700, color: th.series[0]! });
  text(v, say(v, 'B ⊙ ⊗ (senkrecht zum Bild)', 'B ⊙ ⊗ (⊥ page)'), x1, r.y + r.h - 9, { size: 12, weight: 700, color: th.series[3]!, align: 'right' });
}

function graph(v: View, r: Rect, s: DipoleState): void {
  const g = v.g;
  const th = v.th;
  box(v, r);
  const lg = legend(v, r.x + 8, r.y + 4, r.w - 16, [
    { label: say(v, 'E-Feld', 'E field'), color: th.series[0]! },
    { label: say(v, 'B-Feld (in Phase)', 'B field (in phase)'), color: th.series[3]!, dash: true },
  ]);
  const x0 = r.x + 12;
  const x1 = r.x + r.w - 12;
  const top = r.y + 8 + lg;
  const bot = r.y + r.h - 34;
  const cy = (top + bot) / 2;
  const amp = (bot - top) / 2 - 4;
  // Feld über dem Weg, um null herum; B mit kleinerer Höhe gezeichnet, damit beide zu sehen sind
  segment(v, x0, cy, x1, cy, withAlpha(th.text, 0.5), 1);
  for (let k = 0; k <= 4; k++) {
    const x = x0 + ((x1 - x0) * k) / 4;
    segment(v, x, top, x, bot, withAlpha(th.text, 0.12), 1);
    text(v, v.fmt.num(k / 2, 1), Math.max(x0 + 8, Math.min(x1 - 10, x)), bot + 14, { size: 12, color: th.muted, align: 'center' });
  }
  for (const [scale, color, width, dash] of [[1, th.series[0]!, 3, []], [0.6, th.series[3]!, 2.5, [6, 4]]] as const) {
    g.save();
    g.strokeStyle = color;
    g.lineWidth = width;
    g.setLineDash([...dash]);
    g.beginPath();
    for (let i = 0; i <= 160; i++) {
      const x = x0 + ((x1 - x0) * i) / 160;
      const y = cy - amp * scale * Math.sin(s.phase - (4 * Math.PI * i) / 160);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.stroke();
    g.restore();
  }
  const one = v.hidden ? '' : ` (1\u00a0λ ≈ ${lengthText(v.fmt, wavelengthOf(s.fMHz * 1e6))})`;
  text(v, say(v, `Weg x in λ${one}`, `position x in λ${one}`), x1, r.y + r.h - 6, { size: 12, color: th.muted, weight: 700, align: 'right' });
}

function table(v: View, r: Rect, s: DipoleState): void {
  const f = s.fMHz * 1e6;
  const rows = [
    { label: say(v, 'Frequenz f', 'frequency f'), value: freqText(v.fmt, f) },
    { label: say(v, 'Wellenlänge λ = c / f', 'wavelength λ = c / f'), value: lengthText(v.fmt, wavelengthOf(f)) },
    { label: say(v, 'Dipol λ/2', 'dipole λ/2'), value: lengthText(v.fmt, dipoleLength(f)), strong: true },
    { label: say(v, `gebaut: ${v.fmt.num(SHORTENING, 2)} · λ/2`, `built: ${v.fmt.num(SHORTENING, 2)} · λ/2`), value: lengthText(v.fmt, realDipoleLength(f)) },
    { label: say(v, 'Stab über Metallfläche λ/4', 'rod over metal surface λ/4'), value: lengthText(v.fmt, monopoleLength(f)) },
  ];
  const shown = v.compact ? rows.slice(0, 4) : rows;
  // In Aufgaben-Links bleiben die Längen offen (nur die Frequenz ist gegeben)
  values(v, r, v.hidden ? shown.map((row, i) => (i ? { ...row, value: '?' } : row)) : shown);
}

export function drawDipoleView(v: View, r: Rect, s: DipoleState): void {
  const L = layout(v, r, 0, v.compact ? { a: 0.27, b: 0.2, t: 0.15 } : { body: 0.68, wide: 0.66 });
  scene(v, L.a, s);
  graph(v, L.b, s);
  table(v, L.t, s);
  const msg = mythMessage(v, ['„Elektromagnetische Wellen brauchen ein Medium, so wie Schall die Luft.“', '“Electromagnetic waves need a medium, like sound needs air.”'], [
    'E- und B-Feld erzeugen sich gegenseitig, stehen senkrecht zueinander und schwingen (fern vom Sender) in Phase. So läuft die Welle durchs Vakuum.',
    'E and B fields create each other, are perpendicular and (far from the source) in phase. That is how the wave crosses a vacuum.',
  ]);
  const bh = bannerHeight(v, msg, L.foot.w);
  banner(v, L.foot.x, L.foot.y, L.foot.w, msg);
  photos(v, { x: L.foot.x, y: L.foot.y + bh + 5, w: L.foot.w, h: L.foot.h - bh - 5 }, ['dipolekit', 'yagi', 'mast', 'tower', 'walkie']);
}
