/**
 * Bildkacheln mit Alltagsbezug (docs/BILDER.md, Abschnitt
 * „pseudocode-werkstatt“). Fehlt ein Foto, zeichnet die Kachel die
 * Ersatzgrafik aus der Spalte „Ersatzgrafik“. Code, Tabellen und Werte
 * bleiben immer gezeichnet; die Kacheln sind nur Beiwerk.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { text, wrap, type View } from './common';

/** Bildschlüssel → Dateiname (für `images` in index.ts). */
export const IMAGES = {
  variablen: 'schubladen.webp',
  liste: 'eierkarton.webp',
  text: 'perlenkette.webp',
  rekursion: 'matroschka.webp',
  fehler: 'lupe.webp',
  trace: 'notizblock.webp',
  stapel: 'tellerstapel.webp',
  tests: 'klemmbrett.webp',
  funktion: 'zahnraeder.webp',
} as const;

export type ImageKey = keyof typeof IMAGES;

/** Kachel mit Foto oder Ersatzgrafik und kurzer Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: string, caption: string): void {
  const g = v.g;
  const th = v.th;
  const capLines = caption ? wrap(v, caption, r.w - 8, 12).slice(0, 3) : [];
  const capH = capLines.length * 16 + (capLines.length ? 6 : 0);
  const pic: Rect = { x: r.x, y: r.y, w: r.w, h: Math.max(20, r.h - capH) };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.fillStyle = withAlpha(th.text, th.dark ? 0.06 : 0.035);
  g.fill();
  g.clip();
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(pic.w / img.naturalWidth, pic.h / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    g.drawImage(img, pic.x + (pic.w - w) / 2, pic.y + (pic.h - h) / 2, w, h);
  } else drawFallback(v, pic, key);
  g.restore();
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  capLines.forEach((ln, k) => text(v, ln, r.x + 2, pic.y + pic.h + 16 + k * 16, { size: 12, color: th.muted }));
}

/** Ersatzgrafiken (docs/BILDER.md, Spalte „Ersatzgrafik“). */
function drawFallback(v: View, r: Rect, key: string): void {
  const g = v.g;
  const th = v.th;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const s = Math.min(r.w, r.h);
  const line = withAlpha(th.text, 0.6);
  const fillA = (i: number, a = 0.28) => withAlpha(th.series[i % th.series.length]!, a);
  g.save();
  g.lineWidth = 2;
  g.strokeStyle = line;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  switch (key) {
    case 'variablen': {
      // drei Kästen mit Griff, der mittlere halb offen
      const w = s * 0.9;
      const h = s * 0.2;
      const x = cx - w / 2;
      for (let i = 0; i < 3; i++) {
        const y = cy - h * 1.6 + i * (h + 6);
        const dx = i === 1 ? w * 0.12 : 0;
        g.beginPath();
        roundRect(g, x + dx, y, w, h, 4);
        g.fillStyle = fillA(2, i === 1 ? 0.4 : 0.2);
        g.fill();
        g.stroke();
        g.beginPath();
        g.moveTo(cx + dx - w * 0.1, y + h / 2);
        g.lineTo(cx + dx + w * 0.1, y + h / 2);
        g.lineWidth = 3;
        g.stroke();
        g.lineWidth = 2;
      }
      break;
    }
    case 'liste': {
      // Reihe von Mulden mit Indizes darunter (Indizes als Punkte, ohne Zahlen im Bild)
      const n = 6;
      const cw = (r.w * 0.86) / n;
      const x0 = cx - (cw * n) / 2;
      const rad = Math.min(cw * 0.38, s * 0.16);
      g.beginPath();
      roundRect(g, x0 - 4, cy - rad - 8, cw * n + 8, rad * 2 + 16, 6);
      g.fillStyle = withAlpha(th.text, th.dark ? 0.08 : 0.05);
      g.fill();
      g.stroke();
      for (let i = 0; i < n; i++) {
        g.beginPath();
        g.arc(x0 + cw * (i + 0.5), cy, rad, 0, Math.PI * 2);
        g.fillStyle = i % 3 === 2 ? withAlpha(th.text, 0.06) : fillA(0, 0.35);
        g.fill();
        g.stroke();
      }
      break;
    }
    case 'text': {
      // Perlen auf einer Schnur
      const n = 7;
      const x0 = r.x + r.w * 0.1;
      const x1 = r.x + r.w * 0.9;
      g.beginPath();
      g.moveTo(x0 - 6, cy + 4);
      g.quadraticCurveTo(cx, cy + s * 0.12, x1 + 6, cy + 4);
      g.stroke();
      const rad = Math.min((x1 - x0) / n / 2 - 1, s * 0.12);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        const x = x0 + (x1 - x0) * t;
        const y = cy + 4 + Math.sin(Math.PI * t) * s * 0.06;
        g.beginPath();
        g.arc(x, y, rad, 0, Math.PI * 2);
        g.fillStyle = fillA(i, 0.5);
        g.fill();
        g.stroke();
      }
      break;
    }
    case 'rekursion': {
      // ineinander gezeichnete Puppenumrisse
      for (let i = 0; i < 4; i++) {
        const k = 1 - i * 0.22;
        const hh = s * 0.4 * k;
        const ww = s * 0.24 * k;
        const by = cy + s * 0.38;
        g.beginPath();
        g.ellipse(cx, by - hh * 0.55, ww, hh * 0.55, 0, 0, Math.PI * 2);
        g.moveTo(cx + ww * 0.62, by - hh * 1.18);
        g.ellipse(cx, by - hh * 1.18, ww * 0.62, hh * 0.32, 0, 0, Math.PI * 2);
        g.fillStyle = fillA(i + 1, 0.22);
        g.fill();
        g.stroke();
      }
      break;
    }
    case 'fehler': {
      // Lupe
      const rad = s * 0.24;
      const lx = cx - s * 0.06;
      const ly = cy - s * 0.06;
      g.beginPath();
      g.arc(lx, ly, rad, 0, Math.PI * 2);
      g.fillStyle = fillA(0, 0.15);
      g.fill();
      g.lineWidth = 4;
      g.stroke();
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(lx + rad * 0.72, ly + rad * 0.72);
      g.lineTo(lx + rad * 1.7, ly + rad * 1.7);
      g.stroke();
      break;
    }
    case 'trace': {
      // Block mit Tabellenlinien
      const w = s * 0.78;
      const h = s * 0.8;
      const x = cx - w / 2;
      const y = cy - h / 2;
      g.beginPath();
      roundRect(g, x, y, w, h, 4);
      g.fillStyle = withAlpha(th.bg, 0.9);
      g.fill();
      g.stroke();
      g.lineWidth = 1;
      for (let i = 1; i < 6; i++) {
        g.beginPath();
        g.moveTo(x + 6, y + (h * i) / 6);
        g.lineTo(x + w - 6, y + (h * i) / 6);
        g.stroke();
      }
      for (let i = 1; i < 3; i++) {
        g.beginPath();
        g.moveTo(x + (w * i) / 3, y + 6);
        g.lineTo(x + (w * i) / 3, y + h - 6);
        g.stroke();
      }
      g.lineWidth = 3;
      g.strokeStyle = th.series[0]!;
      g.beginPath();
      g.moveTo(x - 6, y + h * 0.1);
      g.lineTo(x + 6, y + h * 0.1);
      g.stroke();
      break;
    }
    case 'stapel': {
      // gestapelte Teller (Ellipsen)
      const w = s * 0.42;
      for (let i = 0; i < 6; i++) {
        const y = cy + s * 0.28 - i * s * 0.09;
        g.beginPath();
        g.ellipse(cx, y, w, s * 0.07, 0, 0, Math.PI * 2);
        g.fillStyle = i === 5 ? fillA(4, 0.45) : withAlpha(th.bg, 0.95);
        g.fill();
        g.stroke();
      }
      break;
    }
    case 'tests': {
      // Klemmbrett mit Haken
      const w = s * 0.62;
      const h = s * 0.82;
      const x = cx - w / 2;
      const y = cy - h / 2 + 4;
      g.beginPath();
      roundRect(g, x, y, w, h, 5);
      g.fillStyle = withAlpha(th.bg, 0.92);
      g.fill();
      g.stroke();
      g.beginPath();
      roundRect(g, cx - w * 0.2, y - 6, w * 0.4, 12, 3);
      g.fillStyle = fillA(3, 0.6);
      g.fill();
      g.stroke();
      for (let i = 0; i < 3; i++) {
        const by = y + h * 0.22 + i * h * 0.24;
        g.lineWidth = 1.5;
        g.strokeRect(x + w * 0.14, by, 12, 12);
        g.beginPath();
        g.moveTo(x + w * 0.14 + 22, by + 6);
        g.lineTo(x + w * 0.86, by + 6);
        g.stroke();
        if (i < 2) {
          g.lineWidth = 3;
          g.strokeStyle = th.series[2]!;
          g.beginPath();
          g.moveTo(x + w * 0.14 + 2, by + 6);
          g.lineTo(x + w * 0.14 + 6, by + 10);
          g.lineTo(x + w * 0.14 + 13, by - 1);
          g.stroke();
          g.strokeStyle = line;
        }
      }
      break;
    }
    case 'funktion': {
      // zwei Zahnräder
      const gear = (x: number, y: number, rad: number, teeth: number, col: string) => {
        g.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const a = (Math.PI * i) / teeth;
          const rr = i % 2 === 0 ? rad : rad * 0.8;
          const a2 = a + Math.PI / teeth;
          g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
          g.lineTo(x + Math.cos(a2) * rr, y + Math.sin(a2) * rr);
        }
        g.closePath();
        g.fillStyle = col;
        g.fill();
        g.stroke();
        g.beginPath();
        g.arc(x, y, rad * 0.25, 0, Math.PI * 2);
        g.stroke();
      };
      gear(cx - s * 0.16, cy, s * 0.26, 10, fillA(4, 0.35));
      gear(cx + s * 0.24, cy - s * 0.12, s * 0.17, 7, fillA(0, 0.35));
      break;
    }
    default:
      break;
  }
  g.restore();
}
