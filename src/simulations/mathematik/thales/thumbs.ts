/**
 * Schrittliste mit kleinen Vorschaubildern (Beweis, Tangenten, Konstruktion):
 * erledigt, aktuell (hinterlegt), kommend (blass). Die Bilder sind schematisch.
 */
import { roundRect, subText, withAlpha, type Rect } from '../../../sim-core';

export type StepKind = 'proof' | 'tangent' | 'construct';

interface ThumbTheme {
  dark: boolean;
  text: string;
  muted: string;
  grid: string;
  font: string;
  series: readonly string[];
}

export const STEP_ROW = 42;

type P = [number, number];

/** Vorschaubild zum Schritt k in einem Feld von 48 × 36 Pixeln (Mitte cx | cy). */
function thumb(g: CanvasRenderingContext2D, t: ThumbTheme, kind: StepKind, k: number, cx: number, cy: number): void {
  const line = (pts: P[], color: string, width = 1.4, close = false) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (close) g.closePath();
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  };
  const fill = (pts: P[], color: string) => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = withAlpha(color, 0.35);
    g.fill();
  };
  const circle = (x: number, y: number, r: number, color: string, dash = false) => {
    g.beginPath();
    g.setLineDash(dash ? [3, 2] : []);
    g.arc(x, y, r, 0, Math.PI * 2);
    g.strokeStyle = color;
    g.lineWidth = 1.4;
    g.stroke();
    g.setLineDash([]);
  };
  const dot = (x: number, y: number, color: string) => {
    g.beginPath();
    g.arc(x, y, 2.2, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();
  };
  const s = t.series;
  if (kind === 'proof') {
    const r = 16;
    const A: P = [cx - r, cy];
    const B: P = [cx + r, cy];
    const M: P = [cx, cy];
    const C: P = [cx + r * Math.cos(1.15), cy - r * Math.sin(1.15)];
    circle(cx, cy, r, s[4]!);
    if (k >= 3) {
      fill([A, M, C], s[0]!);
      fill([M, B, C], s[1]!);
    }
    line([A, B, C], t.text, 1.4, true);
    if (k >= 2) line([M, C], s[4]!, 1.4);
    if (k >= 4) {
      for (const [v, col] of [[A, s[0]!], [B, s[1]!]] as const) dot(v[0], v[1], col);
    }
    if (k >= 5) dot(C[0], C[1], s[2]!);
  } else if (kind === 'construct') {
    const r = 17;
    const y = cy + 8;
    const A: P = [cx - r, y];
    const B: P = [cx + r, y];
    const C: P = [cx + r * Math.cos(1.45), y - r * Math.sin(1.45)];
    if (k >= 2) {
      g.beginPath();
      g.arc(cx, y, r, Math.PI, 0);
      g.strokeStyle = s[4]!;
      g.lineWidth = 1.4;
      g.stroke();
    }
    if (k >= 3) {
      const a = Math.hypot(C[0] - B[0], C[1] - B[1]);
      g.beginPath();
      g.setLineDash([3, 2]);
      g.arc(B[0], B[1], a, Math.PI * 1.08, Math.PI * 1.45);
      g.strokeStyle = s[1]!;
      g.stroke();
      g.setLineDash([]);
      dot(C[0], C[1], s[2]!);
    }
    if (k >= 4) {
      fill([A, B, C], s[2]!);
      line([A, C, B], t.text);
    }
    line([A, B], t.text, 2);
  } else {
    const O: P = [cx - 11, cy + 2];
    const Q: P = [cx + 19, cy + 2];
    const r = 10;
    const M: P = [(O[0] + Q[0]) / 2, O[1]];
    const d = Q[0] - O[0];
    const x = (r * r) / d;
    const h = r * Math.sqrt(1 - (r * r) / (d * d));
    circle(O[0], O[1], r, s[0]!);
    line([O, Q], t.muted, 1);
    if (k >= 3) circle(M[0], M[1], d / 2, s[4]!, true);
    if (k >= 4) {
      for (const sign of [-1, 1]) {
        const T: P = [O[0] + x, O[1] + sign * h];
        line([Q, [T[0] + (T[0] - Q[0]) * 0.25, T[1] + (T[1] - Q[1]) * 0.25]], s[3]!);
        dot(T[0], T[1], s[2]!);
      }
    }
    if (k >= 2) dot(M[0], M[1], s[4]!);
    dot(Q[0], Q[1], s[3]!);
  }
}

/**
 * Zeichnet die Liste aller Schritte. `hideComing`: kommende Schritte nur mit
 * Titel (beim Beweis und bei der Konstruktion soll nichts verraten werden).
 */
export function drawStepList(g: CanvasRenderingContext2D, t: ThumbTheme, r: Rect, kind: StepKind, titles: string[], step: number, color: string, hideComing: boolean): void {
  titles.forEach((title, i) => {
    const k = i + 1;
    const y = r.y + i * STEP_ROW;
    const mid = y + STEP_ROW / 2;
    g.save();
    if (k === step) {
      roundRect(g, r.x - 4, y + 1, r.w + 8, STEP_ROW - 2, 8);
      g.fillStyle = withAlpha(color, t.dark ? 0.22 : 0.12);
      g.fill();
    }
    g.globalAlpha = k > step ? 0.45 : 1;
    roundRect(g, r.x, y + 3, 52, STEP_ROW - 6, 6);
    g.strokeStyle = t.grid;
    g.lineWidth = 1;
    g.stroke();
    if (k > step && hideComing) {
      g.font = `700 14px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(String(k), r.x + 26, mid);
    } else thumb(g, t, kind, k, r.x + 26, mid);
    let size = 13;
    g.font = `${k === step ? 700 : 500} ${size}px ${t.font}`;
    const label = `${k}. ${title}`;
    while (g.measureText(label).width > r.w - 62 && size > 12) g.font = `${k === step ? 700 : 500} ${(size -= 0.5)}px ${t.font}`;
    subText(g, label, r.x + 62, mid, { size, family: t.font, weight: k === step ? 700 : 500, color: t.text, align: 'left' });
    g.restore();
  });
}
