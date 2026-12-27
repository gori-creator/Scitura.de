/** Kleine Zeichenhilfen der Ansichten: Pfeile, Zuckerpunkte, Wertezeilen, Textkarte. */
import { drawArrowHead, roundRect, seededRandom, withAlpha, mixColor, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, label, paragraph, wrap, type BioView } from '../../../sim-core/bio';

/** dicker Pfeil mit Kontur aus der Hintergrundfarbe */
export function arrow(v: BioView, x1: number, y1: number, x2: number, y2: number, color: string, width = 4): void {
  const g = v.g;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const head = width * 2.4;
  g.save();
  g.lineCap = 'round';
  for (const [col, extra] of [[withAlpha(v.th.bg, 0.85), 3], [color, 0]] as const) {
    g.strokeStyle = col;
    g.lineWidth = width + extra;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2 - Math.cos(a) * head * 0.6, y2 - Math.sin(a) * head * 0.6);
    g.stroke();
    drawArrowHead(g, x2 + Math.cos(a) * extra, y2 + Math.sin(a) * extra, a, head + extra * 2, col);
  }
  g.restore();
}

/** Flüssigkeit: heller Wasserton, der im Dunkeln dunkel bleibt */
export const liquid = (v: BioView, strength = 1): string => mixColor(v.th.dark ? '#10161f' : '#ffffff', bioColors(v.th).water, (v.th.dark ? 0.24 : 0.16) * strength);

/** fest verteilte Zuckerpunkte (Außenlösung); `amount` = Anzahl */
export function dots(v: BioView, r: Rect, amount: number, seed: number, radius = 2.6): void {
  const rand = seededRandom(seed);
  const g = v.g;
  const color = bioColors(v.th).solute;
  g.save();
  g.fillStyle = color;
  g.strokeStyle = mixColor(color, '#000000', 0.3);
  g.lineWidth = 0.7;
  for (let i = 0; i < amount; i++) {
    const x = r.x + radius + rand() * (r.w - 2 * radius);
    const y = r.y + radius + rand() * (r.h - 2 * radius);
    g.beginPath();
    g.arc(x, y, radius, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

/** Zeile „Name ······ Wert“ in einer Karte; gibt die neue y-Position zurück. */
export function row(v: BioView, r: Rect, y: number, name: string, value: string, color?: string): number {
  label(v, name, r.x + 14, y + 8, { size: 13, color: v.th.muted });
  label(v, value, r.x + r.w - 14, y + 8, { size: 14, weight: 700, align: 'right', color });
  return y + 22;
}

/** Karte mit Überschrift und Fließtext; der Text passt sich an die Höhe an. */
export function textCard(v: BioView, r: Rect, title: string, body: string[], accent: string): void {
  card(v, r, accent);
  let y = cardTitle(v, r, title, accent);
  for (const part of body) {
    const room = r.y + r.h - 8 - y;
    if (room < 16) break;
    y += paragraph(v, part, r.x + 14, y, r.w - 28, { size: 13.5, maxH: room }) + 7;
  }
}

/** benötigte Höhe einer Textkarte bei der Breite `w` */
export function textCardHeight(v: BioView, w: number, body: string[]): number {
  return 52 + body.reduce((s, part) => s + wrap(v, part, w - 28, 13.5).length * 19 + 7, 0);
}

/** Schild mit Rahmen: kurzer Name im Bild */
export function tag(v: BioView, s: string, x: number, y: number, o: { align?: CanvasTextAlign; color?: string; size?: number } = {}): void {
  const size = o.size ?? 12.5;
  v.g.font = `600 ${size}px ${v.th.font}`;
  const w = v.g.measureText(s).width + 14;
  const left = o.align === 'right' ? x - w : o.align === 'left' ? x : x - w / 2;
  v.g.save();
  roundRect(v.g, left, y - size / 2 - 5, w, size + 10, 7);
  v.g.fillStyle = withAlpha(v.th.bg, 0.92);
  v.g.fill();
  v.g.strokeStyle = withAlpha(o.color ?? v.th.text, 0.45);
  v.g.lineWidth = 1;
  v.g.stroke();
  v.g.restore();
  label(v, s, left + 7, y, { size, weight: 600, color: o.color });
}
