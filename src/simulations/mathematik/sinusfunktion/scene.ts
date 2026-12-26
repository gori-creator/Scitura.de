/**
 * Zeichnungen für die Karten: Riesenrad als Beispiel (Gondelhöhe = f(x)) und
 * vier kleine Bilder zur Wirkung von a, b, c und d.
 */
import { roundRect, text, withAlpha, type Rect } from '../../../sim-core';
import { evaluate, period, type SineParams } from './model';

interface SimTheme {
  dark: boolean;
  text: string;
  muted: string;
  font: string;
  series: readonly string[];
}

/** Passt das Riesenrad? Keine Gondel unter dem Boden, und das Rad ist groß genug zum Erkennen. */
export function wheelFits(sp: SineParams): boolean {
  const r = Math.abs(sp.a);
  return r >= 0.1 && sp.d - r >= -1e-9 && r / (sp.d + r) >= 0.25;
}

/**
 * Riesenrad: Nabe in der Höhe d, Radius |a|, die markierte Gondel steht in der
 * Höhe f(x). Eine Periode p entspricht einer Umdrehung.
 */
export function drawWheel(g: CanvasRenderingContext2D, theme: SimTheme, R: Rect, sp: SineParams, x: number, accent: string, label: string): void {
  const r = Math.abs(sp.a);
  const dark = theme.dark;
  const k = Math.min((R.h - 22) / (sp.d + r), (R.w - 90) / (2 * r), 120);
  const cx = R.x + R.w / 2 - 20;
  const ground = R.y + R.h - 6;
  const cy = ground - sp.d * k;
  const rad = r * k;
  const gon = Math.max(4, Math.min(9, rad * 0.14));
  // Winkel der markierten Gondel: die Höhe ist genau a · sin θ bzw. a · cos θ
  const th = sp.b * (x - sp.c) + (sp.base === 'cos' ? Math.PI / 2 : 0);
  const flip = sp.a < 0 ? -1 : 1;
  const at = (angle: number): [number, number] => [cx + rad * Math.cos(angle), cy - flip * rad * Math.sin(angle)];
  g.save();
  // Boden
  g.fillStyle = dark ? '#24453a' : '#a9d59f';
  roundRect(g, R.x, ground, R.w, 6, 3);
  g.fill();
  // Stützen
  const steel = dark ? '#8c9ab0' : '#7b8798';
  g.lineCap = 'round';
  g.strokeStyle = steel;
  g.lineWidth = Math.max(3, rad * 0.07);
  const foot = Math.max(rad * 0.45, 12);
  g.beginPath();
  g.moveTo(cx - foot, ground);
  g.lineTo(cx, cy);
  g.lineTo(cx + foot, ground);
  g.stroke();
  // Speichen und Felge
  g.strokeStyle = withAlpha(theme.text, 0.28);
  g.lineWidth = 1.2;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    g.moveTo(cx, cy);
    g.lineTo(...at(th + (i * Math.PI) / 4));
  }
  g.stroke();
  g.strokeStyle = steel;
  g.lineWidth = 3;
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = 1;
  g.beginPath();
  g.arc(cx, cy, rad * 0.86, 0, Math.PI * 2);
  g.stroke();
  // Gondeln (hängen immer senkrecht)
  const colors = [theme.series[0]!, theme.series[3]!, theme.series[2]!, theme.series[4]!];
  for (let i = 7; i >= 0; i--) {
    const [px, py] = at(th + (i * Math.PI) / 4);
    const own = i === 0;
    const s = own ? gon * 1.25 : gon;
    const fill = own ? accent : colors[i % 4]!;
    const grad = g.createLinearGradient(px - s, py, px + s, py);
    grad.addColorStop(0, fill);
    grad.addColorStop(0.45, withAlpha(fill, 0.72));
    grad.addColorStop(1, fill);
    g.fillStyle = grad;
    roundRect(g, px - s, py - s * 0.55, 2 * s, s * 1.5, s * 0.55);
    g.fill();
    // Fenster und Dach
    g.fillStyle = withAlpha('#ffffff', 0.75);
    g.fillRect(px - s * 0.65, py - s * 0.2, s * 1.3, s * 0.45);
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(px - s * 1.1, py - s * 0.45);
    g.quadraticCurveTo(px, py - s * 1.35, px + s * 1.1, py - s * 0.45);
    g.closePath();
    g.fill();
    if (own) {
      g.strokeStyle = theme.text;
      g.lineWidth = 1.4;
      roundRect(g, px - s, py - s * 0.55, 2 * s, s * 1.5, s * 0.55);
      g.stroke();
    }
  }
  g.fillStyle = steel;
  g.beginPath();
  g.arc(cx, cy, Math.max(3, rad * 0.08), 0, Math.PI * 2);
  g.fill();
  // Höhe der markierten Gondel: Maßstrich rechts neben dem Rad
  const [, gy] = at(th);
  const mx = cx + rad + gon * 2 + 8;
  const [gx] = at(th);
  g.strokeStyle = withAlpha(accent, 0.6);
  g.lineWidth = 1;
  g.setLineDash([4, 3]);
  g.beginPath();
  g.moveTo(gx, gy);
  g.lineTo(mx, gy);
  g.stroke();
  g.setLineDash([]);
  g.strokeStyle = accent;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(mx, ground);
  g.lineTo(mx, gy);
  g.moveTo(mx - 4, gy);
  g.lineTo(mx + 4, gy);
  g.stroke();
  text(g, label, mx + 6, Math.max(R.y + 8, Math.min(ground - 8, (gy + ground) / 2)), { font: `700 12px ${theme.font}`, color: accent, align: 'left' });
  g.restore();
}

export interface Mini {
  name: string;
  caption: string;
  color: string;
  active: boolean;
  /** Grundfunktion mit nur diesem Parameter verändert. */
  sp: SineParams;
}

/** Vier kleine Bilder (2 × 2): gestrichelt die Grundfunktion, farbig mit einem Parameter. */
export function drawMinis(g: CanvasRenderingContext2D, theme: SimTheme, R: Rect, minis: Mini[]): void {
  const gap = 6;
  const w = (R.w - gap) / 2;
  const h = (R.h - gap) / 2;
  minis.forEach((m, i) => {
    const x = R.x + (i % 2) * (w + gap);
    const y = R.y + Math.floor(i / 2) * (h + gap);
    g.save();
    g.fillStyle = m.active ? withAlpha(m.color, theme.dark ? 0.18 : 0.09) : withAlpha(theme.text, 0.035);
    roundRect(g, x, y, w, h, 8);
    g.fill();
    g.strokeStyle = m.active ? m.color : withAlpha(theme.text, 0.12);
    g.lineWidth = m.active ? 2 : 1;
    g.stroke();
    text(g, m.name, x + 8, y + 11, { font: `800 12px ${theme.font}`, color: m.active ? m.color : theme.muted, align: 'left' });
    let cap = m.caption;
    let size = 12;
    g.font = `500 ${size}px ${theme.font}`;
    const room = w - 14 - 16;
    while (size > 10.5 && g.measureText(cap).width > room) g.font = `500 ${(size -= 0.5)}px ${theme.font}`;
    text(g, cap, x + 22, y + 11, { font: g.font, color: theme.text, align: 'left' });
    // Kurven: eine gute Periode der Grundfunktion nach beiden Seiten
    const px0 = x + 6;
    const pw = w - 12;
    const top = y + 21;
    const ph = h - 25;
    const yr = Math.max(2.2, Math.abs(m.sp.a) + Math.abs(m.sp.d) + 0.2);
    const span = period(1) * 1.25;
    const toX = (v: number) => px0 + ((v + span / 4) / span) * pw;
    const toY = (v: number) => top + ph / 2 - (v / yr) * (ph / 2);
    g.beginPath();
    g.rect(px0, top, pw, ph);
    g.clip();
    g.strokeStyle = withAlpha(theme.text, 0.18);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(px0, toY(0));
    g.lineTo(px0 + pw, toY(0));
    g.moveTo(toX(0), top);
    g.lineTo(toX(0), top + ph);
    g.stroke();
    const curve = (sp: SineParams, color: string, width: number, dash: number[]) => {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.setLineDash(dash);
      g.beginPath();
      for (let j = 0; j <= 90; j++) {
        const v = -span / 4 + (span * j) / 90;
        if (j) g.lineTo(toX(v), toY(evaluate(sp, v)));
        else g.moveTo(toX(v), toY(evaluate(sp, v)));
      }
      g.stroke();
    };
    curve({ base: m.sp.base, a: 1, b: 1, c: 0, d: 0 }, theme.muted, 1.2, [4, 3]);
    curve(m.sp, m.active ? m.color : withAlpha(theme.text, 0.55), 2.2, []);
    g.restore();
  });
}
