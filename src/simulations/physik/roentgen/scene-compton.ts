/** Ansicht „Compton-Effekt“: Stoß eines Röntgenquants mit einem freien Elektron. */
import { subText, withAlpha, type Rect } from '../../../sim-core';
import { arrow, axes, card, chips, dot, mainColor, polyline, say, table, text, title, badColor, type Message, type Tv, type View } from './common';
import { page, tail, type Shot } from './layout';
import { comptonElectron, comptonLambda, comptonShift, energyOf, recoilAngle, LAMBDA_C } from './model';

export interface ComptonState {
  /** Wellenlänge vor dem Stoß in pm. */
  l0: number;
  phi: number;
  hidden: boolean;
}

export function comptonRows(t: Pick<Tv, 'lang' | 'fmt'>, s: ComptonState): string[][] {
  const hide = (x: string): string => (s.hidden ? '?' : x);
  const l2 = comptonLambda(s.l0, s.phi);
  return [
    [say(t, 'vorher: λ', 'before: λ'), `${t.fmt.num(s.l0, 0)} pm`],
    [say(t, 'Verschiebung Δλ', 'Shift Δλ'), hide(`${t.fmt.fixed(comptonShift(s.phi), 2)} pm`)],
    [say(t, "nachher: λ'", "after: λ'"), hide(`${t.fmt.fixed(l2, 2)} pm`)],
    [say(t, 'Photon vorher', 'photon before'), `${t.fmt.fixed(energyOf(s.l0), 2)} keV`],
    [say(t, 'Photon nachher', 'photon after'), hide(`${t.fmt.fixed(energyOf(l2), 2)} keV`)],
    [say(t, 'Elektron ≈', 'electron ≈'), hide(`${t.fmt.fixed(comptonElectron(s.l0, s.phi), 2)} keV`)],
  ];
}

export function comptonMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: ComptonState): Message {
  if (s.hidden) return { tone: 'info', text: say(t, "Sage voraus: Wie groß ist λ' nach dem Stoß?", "Predict: how large is λ' after the collision?") };
  if (s.phi === 0) return { tone: 'info', text: say(t, 'Ohne Ablenkung gibt das Photon keine Energie ab: λ bleibt gleich.', 'Without deflection the photon loses no energy: λ stays the same.') };
  return {
    tone: 'ok',
    text: say(
      t,
      `Δλ hängt nur vom Streuwinkel ab, nicht von λ. Am größten ist Δλ bei 180° (${t.fmt.fixed(2 * LAMBDA_C, 2)} pm): Das Photon hat einen Impuls h/λ.`,
      `Δλ depends only on the scattering angle, not on λ. It is largest at 180° (${t.fmt.fixed(2 * LAMBDA_C, 2)} pm): the photon carries momentum h/λ.`,
    ),
  };
}

export function comptonShots(v: Pick<View, 'lang'>): Shot[] {
  return [
    { key: 'graphit', caption: say(v, 'Compton streute an Graphit', 'Compton scattered off graphite') },
    { key: 'zaehlrohr', caption: say(v, 'Detektor für das Streuquant', 'detector for the scattered quantum') },
    { key: 'lif', caption: say(v, 'Kristall misst λ', 'a crystal measures λ') },
    { key: 'zaehlgeraet', caption: say(v, 'Zählen', 'counting') },
  ];
}

function scene(v: View, rr: Rect, s: ComptonState, phase: number): void {
  card(v, rr);
  const g = v.g;
  const cx = rr.x + rr.w * 0.42;
  const cy = rr.y + rr.h * 0.62;
  const len = Math.min(rr.w * 0.34, rr.h * 0.5);
  const phi = (s.phi * Math.PI) / 180;
  const l2 = comptonLambda(s.l0, s.phi);
  const k = Math.min(1.4, 40 / s.l0);
  const wave = (x0: number, y0: number, ang: number, lam: number, length: number, color: string) => {
    const lp = Math.max(7, lam * k);
    g.save();
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i <= 140; i++) {
      const u = (i / 140) * length;
      const w = 6 * Math.sin((2 * Math.PI * u) / lp - phase * Math.PI * 2);
      const x = x0 + u * Math.cos(ang) - w * Math.sin(ang);
      const y = y0 + u * Math.sin(ang) + w * Math.cos(ang);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.stroke();
    g.restore();
  };
  polyline(v, [[cx, cy], [cx + len, cy]], withAlpha(v.th.muted, 0.7), 1, [4, 4]);
  wave(cx - len - 10, cy, 0, s.l0, len, mainColor(v));
  // Nahe 180° läge die gestreute Welle auf der einlaufenden: dann etwas nach oben versetzen.
  const lift = Math.max(0, s.phi - 150) * 0.5;
  wave(cx + 12 * Math.cos(phi), cy - 12 * Math.sin(phi) - lift, -phi, l2, len - 12, badColor(v));
  dot(v, cx, cy, 8, v.th.series[2]!);
  if (s.phi > 0 && !s.hidden) {
    const ra = (recoilAngle(s.l0, s.phi) * Math.PI) / 180;
    const el = 24 + Math.min(len * 0.6, Math.sqrt(comptonElectron(s.l0, s.phi)) * 14);
    arrow(v, cx + 8 * Math.cos(ra), cy + 8 * Math.sin(ra), cx + el * Math.cos(ra), cy + Math.min(rr.y + rr.h - 26 - cy, el * Math.sin(ra)), v.th.series[2]!, 2.4);
  }
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.2;
  g.beginPath();
  g.arc(cx, cy, 30, -phi, 0);
  g.stroke();
  g.restore();
  subText(g, 'φ', cx + 40 * Math.cos(phi / 2), cy - 40 * Math.sin(phi / 2) + 4, { size: 14, family: v.th.mathFont, weight: 700, color: v.th.text, halo: v.th.bg });
  text(v, say(v, 'blau: Photon vorher', 'blue: photon before'), rr.x + 10, rr.y + 17, { color: mainColor(v) });
  text(v, say(v, 'rot: nachher', 'red: after'), rr.x + rr.w - 10, rr.y + 17, { color: badColor(v), align: 'right' });
  text(v, say(v, 'grün: Elektron', 'green: electron'), rr.x + 10, rr.y + rr.h - 9, { color: v.th.series[2]! });
}

function chart(v: View, rr: Rect, s: ComptonState): void {
  card(v, rr);
  const yMax = 5.5;
  const a = axes(v, rr, { xMin: 0, xMax: 180, yMax, xTicks: [0, 45, 90, 135, 180], xLabel: say(v, 'Streuwinkel φ in °', 'scattering angle φ in °'), yLabel: say(v, 'Δλ in pm', 'Δλ in pm') });
  if (s.hidden) return;
  polyline(v, Array.from({ length: 91 }, (_, i) => [a.x(i * 2), a.y(comptonShift(i * 2))] as const), badColor(v), 2.2);
  dot(v, a.x(s.phi), a.y(comptonShift(s.phi)), 5, mainColor(v));
}

export function drawCompton(v: View, r: Rect, s: ComptonState, phase: number): void {
  title(v, say(v, 'Compton-Effekt', 'Compton effect'), r.w);
  let y = r.y + 30;
  y += chips(v, r.x + 8, y, r.w - 16, [45, 90, 135, 180].map((a) => ({ id: `phi-${a}`, label: `${a}°`, active: s.phi === a })), 4, 30) + 8;
  const p = page(v, r, y);
  const rows = comptonRows(v, s);
  const head = [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')];
  const h = (p.wide ? p.bottom : p.limit) - y;
  const sH = Math.min(p.wide ? 270 : 160, h * 0.4);
  scene(v, { x: p.left.x, y, w: p.left.w, h: sH }, s, phase);
  if (p.wide) {
    chart(v, { x: p.left.x, y: y + sH + 8, w: p.left.w, h: Math.min(230, p.bottom - y - sH - 8) }, s);
    const th = table(v, p.right.x, y, p.right.w, head, rows, { widths: [1, 1], rowH: 24 });
    tail(v, p, y + th + 8, comptonMessage(v, s), comptonShots(v));
  } else {
    const th = table(v, p.left.x, y + sH + 8, p.left.w, head, rows, { widths: [1, 1], rowH: 19 });
    let yy = y + sH + th + 16;
    if (p.limit - yy >= 120) {
      chart(v, { x: p.left.x, y: yy, w: p.left.w, h: Math.min(150, p.limit - yy) }, s);
      yy += Math.min(150, p.limit - yy) + 8;
    }
    tail(v, p, yy, comptonMessage(v, s), comptonShots(v));
  }
}
