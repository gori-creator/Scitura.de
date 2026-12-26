/**
 * Schrittliste zwischen Matrix und Regelkasten: erledigte Schritte mit ihrer
 * Umformung, der aktuelle hervorgehoben, kommende blass und ohne Zahlen.
 */
import { roundRect, text, withAlpha, type Rect } from '../../../sim-core';

export interface PlanTheme {
  dark: boolean;
  bg: string;
  text: string;
  muted: string;
  font: string;
}

export interface PlanItem {
  label: string;
  color: string;
}

/** `done` = Zahl der ausgeführten Schritte. Entfällt, wenn weniger als zwei Zeilen Platz haben. */
export function drawPlan(g: CanvasRenderingContext2D, t: PlanTheme, r: Rect, title: string, items: PlanItem[], done: number): void {
  const rowH = 24;
  const head = 22;
  const room = Math.floor((r.h - head) / rowH);
  const n = items.length;
  if (!n || room < Math.min(2, n)) return;
  const count = Math.min(n, room);
  // Ausschnitt um den aktuellen Schritt
  const from = Math.max(0, Math.min(n - count, done - 1 - Math.floor(count / 2)));
  text(g, title, r.x, r.y + 9, { align: 'left', font: `700 13px ${t.font}`, color: t.muted });
  for (let i = from; i < from + count; i++) {
    const y = r.y + head + (i - from) * rowH + rowH / 2;
    const item = items[i]!;
    const past = i < done;
    const current = i === done - 1;
    if (current) {
      g.save();
      g.fillStyle = withAlpha(item.color, t.dark ? 0.2 : 0.1);
      roundRect(g, r.x - 4, y - rowH / 2 + 1, r.w + 8, rowH - 2, 7);
      g.fill();
      g.restore();
    }
    g.save();
    g.beginPath();
    g.arc(r.x + 9, y, 9, 0, 2 * Math.PI);
    if (past) {
      g.fillStyle = item.color;
      g.fill();
    } else {
      g.strokeStyle = withAlpha(t.muted, 0.6);
      g.lineWidth = 1.3;
      g.stroke();
    }
    g.restore();
    text(g, String(i + 1), r.x + 9, y + 0.5, { font: `700 12px ${t.font}`, color: past ? t.bg : t.muted });
    g.save();
    if (!past) g.globalAlpha = 0.75;
    text(g, item.label, r.x + 26, y + 0.5, { align: 'left', font: `${current ? 700 : past ? 600 : 500} 13px ${t.font}`, color: past ? t.text : t.muted });
    g.restore();
  }
}
