/**
 * Becken als kleine Szene: Foto eines Glastanks (sonst gezeichnet) mit Wasser
 * bis zur Füllhöhe, Skala in Litern und Pfeil für Zu- oder Abfluss.
 */
import { drawCard, drawImageDimmed, roundRect, withAlpha, type Rect } from '../../../sim-core';
import type { CardTheme } from './cards';

/** wassertank.webp: sichtbarer Ausschnitt und Tankkörper in Bildpixeln. */
const CROP = { x: 146, y: 22, w: 347, h: 467 };
const BODY = { x: 150, y: 78, w: 338, h: 380 };
const CAP = 40;

export interface TankScene {
  title: string;
  volume: string;
  value: number;
  rate: number;
  rateText: string;
  water: string;
  inColor: string;
  outColor: string;
}

export function drawTankScene(g: CanvasRenderingContext2D, theme: CardTheme, r: Rect, photo: HTMLImageElement | null, s: TankScene): void {
  drawCard(g, r, theme, s.water);
  const cx = r.x + r.w / 2;
  g.save();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `750 13.5px ${theme.font}`;
  g.fillStyle = theme.text;
  g.fillText(s.title, cx, r.y + 17);
  const flowing = Math.abs(s.rate) > 0.05;
  const flowColor = s.rate > 0 ? s.inColor : s.outColor;
  if (flowing) {
    g.font = `700 12.5px ${theme.font}`;
    g.fillStyle = flowColor;
    g.fillText(s.rateText, cx, r.y + 36, r.w - 12);
  }
  g.restore();

  // Platz für Skala (links), Abflusspfeil (rechts), Zufluss (oben) und Menge (unten)
  const availW = r.w - 62;
  const availH = r.h - 104;
  const bw = Math.max(40, Math.min(availW, availH * (BODY.w / BODY.h) * 0.86));
  const bh = bw * (BODY.h / BODY.w);
  const bx = cx - bw / 2 + 4;
  const by = r.y + 70 + Math.max(0, (availH - bh * 1.16) / 2);
  const level = by + bh - (bh * Math.max(0, Math.min(CAP, s.value))) / CAP;
  const k = bw / BODY.w;
  if (photo) {
    const dst = [CROP.x, CROP.y, CROP.w, CROP.h, bx - (BODY.x - CROP.x) * k, by - (BODY.y - CROP.y) * k, CROP.w * k, CROP.h * k];
    drawImageDimmed(g, photo, theme.dark ? 0.65 : 1, ...dst);
  }
  g.save();
  roundRect(g, bx, by, bw, bh, photo ? 6 : 10);
  g.save();
  g.clip();
  g.fillStyle = withAlpha(s.water, 0.45);
  g.fillRect(bx, level, bw, by + bh - level);
  g.strokeStyle = s.water;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(bx, level);
  g.lineTo(bx + bw, level);
  g.stroke();
  g.restore();
  if (!photo) {
    roundRect(g, bx, by, bw, bh, 10);
    g.strokeStyle = theme.text;
    g.lineWidth = 2;
    g.stroke();
  }
  // Skala alle 10 l
  g.font = `600 11.5px ${theme.font}`;
  g.textAlign = 'right';
  g.textBaseline = 'middle';
  for (let l = 0; l <= CAP; l += 10) {
    const y = by + bh - (bh * l) / CAP;
    g.strokeStyle = theme.muted;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(bx - 5, y);
    g.lineTo(bx + 5, y);
    g.stroke();
    g.fillStyle = theme.muted;
    g.fillText(String(l), bx - 9, y);
  }
  if (flowing) {
    g.strokeStyle = g.fillStyle = flowColor;
    g.lineWidth = Math.min(7, 2 + Math.abs(s.rate));
    g.lineCap = 'round';
    const head = (x: number, y: number, dx: number, dy: number) => {
      g.beginPath();
      g.moveTo(x + dx * 7, y + dy * 7);
      g.lineTo(x - dy * 7, y + dx * 7);
      g.lineTo(x + dy * 7, y - dx * 7);
      g.closePath();
      g.fill();
    };
    g.beginPath();
    if (s.rate > 0) {
      g.moveTo(cx + 4, r.y + 48);
      g.lineTo(cx + 4, by - 4);
      g.stroke();
      head(cx + 4, by - 5, 0, 1);
    } else {
      const y = by + bh - 14;
      g.moveTo(bx + bw - 4, y);
      g.lineTo(bx + bw + 12, y);
      g.stroke();
      head(bx + bw + 12, y, 1, 0);
    }
  }
  g.font = `800 18px ${theme.font}`;
  g.fillStyle = theme.text;
  g.textAlign = 'center';
  g.fillText(s.volume, cx + 4, r.y + r.h - 17);
  g.restore();
}
