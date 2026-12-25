/**
 * Alltag: Änderung je Zeitschritt mal Zeit. Vier Situationen (Temperatur,
 * Tauchen, Aufzug, Konto) mit demselben Diagramm; rechts daneben ein passendes
 * Anzeigebild. Verdeckt (Aufgabenlink) erscheinen nur Stand und Frage.
 */
import { ease, offscreenCanvas, roundRect, text, withAlpha, type Rect } from '../../../sim-core';
import { baseSize, clamp, kit, type View } from './common';
import { sceneOf, tempAfter } from './model';
import { drawCover, drawFit } from './tiles';

let thermoDark: { img: HTMLImageElement; shade: string; canvas: HTMLCanvasElement } | undefined;

export function drawAlltagScene(v: View, W: number, H: number, u: number): void {
  const { g, th, p, tr, fmt } = v;
  const { n, par, font, colOf, fitText, dot } = kit(v);
  const sz = sceneOf(p.sz);
  const veil = v.veiled;
  const val = (t: number) => tr(`val_${sz}`, { v: n(t, fmt.isExact(t, 0) ? 0 : 1) });
  /**
   * Außenthermometer als Foto (256 × 768, unbeschnitten). Hauptstriche bei
   * Bildzeile 147,5 … 610 im Abstand 38,54; ein Hauptstrich ist ein Gitterschritt
   * der Grafik (5 bzw. 10 °C), der unterste die untere Grenze. Die Säule entsteht
   * aus dem Foto selbst: über Zeile 296 (Säulenende im Foto) wird eine Zeile Flüssigkeit
   * (Zeile 450) gestreckt, darunter eine Zeile leeres Glas (Zeile 250); Röhre x = 118 … 138.
   */
  function drawThermoPhoto(photo: HTMLImageElement, cx: number, maxW: number, top: number, bottom: number, T: number, lo: number, tStep: number, lab: string, S: number): void {
    let src: CanvasImageSource = photo;
    if (th.dark) {
      const shade = withAlpha(th.bg, 0.45);
      if (thermoDark?.img !== photo || thermoDark.shade !== shade) {
        const { canvas, g: tg } = offscreenCanvas(256, 768, 1);
        tg.drawImage(photo, 0, 0, 256, 768);
        tg.globalCompositeOperation = 'source-atop';
        tg.fillStyle = shade;
        tg.fillRect(0, 0, 256, 768);
        thermoDark = { img: photo, shade, canvas };
      }
      src = thermoDark.canvas;
    }
    const k = Math.min(maxW / 256, (bottom - top) / 768);
    const x = cx - 128 * k;
    const y = bottom - 768 * k;
    g.drawImage(src, x, y, 256 * k, 768 * k);
    const row = (t: number) => 610 - ((t - lo) / tStep) * 38.54;
    const level = clamp(row(T), 100, 626);
    if (level > 296) g.drawImage(src, 118, 250, 20, 1, x + 118 * k, y + 296 * k, 20 * k, (level - 296) * k);
    else g.drawImage(src, 118, 450, 20, 1, x + 118 * k, y + level * k, 20 * k, (296 - level) * k);
    // 0 °C am passenden Strich, links neben dem Schild
    const r0 = row(0);
    if (r0 >= 140 && r0 <= 616) text(g, `${n(0)} °C`, x + 34 * k, y + r0 * k, { font: font(700, S * 0.7), color: th.series[0]!, align: 'right' });
    text(g, lab, cx, y - S * 0.6, { font: font(800, S), color: th.text });
  }


  const S = baseSize(W, H);
  const narrow = W < 560;
  const m = S;
  const sideW = narrow ? 0 : S * (sz === 'temp' ? 5 : 8);
  const x0 = m + S * (sz === 'konto' ? 3.4 : 3);
  const x1 = W - m - sideW - (narrow ? S * 1.2 : S * 1.5);
  const yTop = m + S * 2.6;
  const yAx = H - m - S * 3;
  const tAt = (h: number) => tempAfter(p.ts, p.rt, h);
  // verdeckt: Achse nur aus dem Stand jetzt, damit die Skala nichts verrät
  const vals = veil ? [p.ts - 30, p.ts + 30, 0] : [-6, 6].map(tAt).concat([p.ts, 0]);
  const lo = Math.floor((Math.min(...vals) - 2) / 5) * 5;
  const hi = Math.ceil((Math.max(...vals) + 2) / 5) * 5;
  const px = (h: number) => x0 + ((h + 6) / 12) * (x1 - x0);
  const py = (t: number) => yAx - ((t - lo) / (hi - lo)) * (yAx - yTop);
  const change = veil ? '?' : val(p.rt * p.hh);
  fitText(tr(`aText_${sz}`, { r: par(p.rt), h: par(p.hh), d: change }), W / 2, m + S * 0.5, W - 2 * m, 800, S * 1.05, th.text, 'center');
  // Raster und Werteachse
  const tStep = hi - lo > 30 ? 10 : 5;
  for (let t = lo; t <= hi; t += tStep) {
    g.strokeStyle = t === 0 ? withAlpha(th.series[0]!, 0.6) : th.gridMinor;
    g.lineWidth = t === 0 ? 1.6 : 1;
    if (t === 0) g.setLineDash([6, 4]);
    g.beginPath();
    g.moveTo(x0, py(t));
    g.lineTo(x1, py(t));
    g.stroke();
    g.setLineDash([]);
    text(g, val(t), x0 - S * 0.5, py(t), { font: font(t === 0 ? 700 : 500, S * 0.75), color: t === 0 ? th.series[0]! : th.muted, align: 'right' });
  }
  // Zeitachse
  g.strokeStyle = th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x0, yAx);
  g.lineTo(x1, yAx);
  g.stroke();
  const every = narrow ? (sz === 'konto' || sz === 'lift' ? 3 : 2) : 1;
  for (let h = -6; h <= 6; h++) {
    g.beginPath();
    g.moveTo(px(h), yAx - 4);
    g.lineTo(px(h), yAx + 4);
    g.stroke();
    if (h % every === 0) text(g, h === 0 ? tr('aNow') : tr(`time_${sz}`, { h: n(sz === 'lift' ? 10 * h : h) }), px(h), yAx + S, { font: font(h === 0 ? 800 : 500, S * 0.72), color: h === 0 ? th.text : th.muted });
  }
  text(g, `← ${tr('aPast')}`, px(-3), yAx + S * 2.2, { font: font(600, S * 0.75), color: th.muted });
  text(g, `${tr('aFuture')} →`, px(3), yAx + S * 2.2, { font: font(600, S * 0.75), color: th.muted });
  const uu = ease.inOutCubic(u);
  const h = veil ? 0 : p.hh * uu;
  const T = tAt(h);
  const col = colOf(p.rt * p.hh);
  if (veil) {
    // nur der Stand jetzt und der gefragte Zeitpunkt
    g.strokeStyle = withAlpha(th.text, 0.35);
    g.lineWidth = 1.5;
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(px(p.hh), yTop);
    g.lineTo(px(p.hh), yAx);
    g.stroke();
    g.setLineDash([]);
    text(g, '?', px(p.hh), yTop + S * 1.6, { font: font(800, S * 1.6), color: th.text });
  } else {
    // Verlauf als zarte Gerade
    g.strokeStyle = withAlpha(th.text, 0.22);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(px(-6), py(tAt(-6)));
    g.lineTo(px(6), py(tAt(6)));
    g.stroke();
    // Weg vom Jetzt zum Ziel mit Hilfslinien
    g.strokeStyle = col;
    g.lineWidth = Math.max(3, S * 0.22);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(px(0), py(p.ts));
    g.lineTo(px(h), py(T));
    g.stroke();
    g.lineCap = 'butt';
    g.strokeStyle = withAlpha(col, 0.5);
    g.lineWidth = 1.2;
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(px(h), py(T));
    g.lineTo(px(h), yAx);
    g.stroke();
    g.setLineDash([]);
  }
  dot(px(0), py(p.ts), S * 0.35, th.text);
  const lab = val(T);
  if (!veil) {
    dot(px(h), py(T), S * 0.55, T >= 0 ? th.series[3]! : th.series[0]!);
    const above = py(T) - S * 1.5 > yTop - S;
    const lx = clamp(px(h), x0 + S * 2, x1 - S * 2);
    const ly = above ? py(T) - S * 1.5 : py(T) + S * 1.6;
    g.font = font(800, S * 1.1);
    const tw = g.measureText(lab).width + S * 0.7;
    g.fillStyle = th.bg;
    g.fillRect(lx - tw / 2, ly - S * 0.75, tw, S * 1.5);
    text(g, lab, lx, ly, { font: font(800, S * 1.1), color: th.text });
  }
  if (narrow) return;
  const tx = W - m - sideW / 2;
  if (sz === 'temp') thermo(T, lab);
  else side({ x: W - m - sideW, y: yTop, w: sideW, h: yAx - yTop }, T, veil ? val(p.ts) : lab);

  function side(r: Rect, T: number, label: string): void {
    const zero = clamp(py(0), r.y, r.y + r.h);
    g.save();
    roundRect(g, r.x, r.y, r.w, r.h, 10);
    g.clip();
    g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.12 : 0.07);
    g.fillRect(r.x, r.y, r.w, r.h);
    if (sz === 'tauch') {
      const water: Rect = { x: r.x, y: zero, w: r.w, h: r.y + r.h - zero };
      const img = v.image('unterwasser');
      if (img && water.h > 4) drawCover(v, water, img);
      else {
        g.fillStyle = withAlpha(th.series[0]!, 0.35);
        g.fillRect(water.x, water.y, water.w, water.h);
      }
    } else if (sz === 'lift') {
      g.strokeStyle = withAlpha(th.text, 0.25);
      g.lineWidth = 1;
      for (let t = lo; t <= hi; t += tStep) {
        g.beginPath();
        g.moveTo(r.x, py(t));
        g.lineTo(r.x + r.w, py(t));
        g.stroke();
      }
    }
    g.restore();
    const cy = clamp(py(T), r.y, r.y + r.h);
    if (sz === 'konto') {
      const pic: Rect = { x: r.x + S * 0.5, y: r.y + r.h * 0.28, w: r.w - S, h: r.h * 0.44 };
      drawFit(v, pic, 'sparschwein');
      text(g, label, tx, r.y + r.h * 0.86, { font: font(800, S * 1.5), color: T < 0 ? th.series[1]! : th.series[0]! });
      return;
    }
    const size = Math.min(r.w * 0.7, S * 6);
    drawFit(v, { x: tx - size / 2, y: cy - size / 2, w: size, h: size }, sz === 'tauch' ? (T > 0 ? 'berg' : 'tauchroboter') : 'glasaufzug');
    text(g, label, tx, r.y - S * 0.6, { font: font(800, S), color: th.text });
  }

  function thermo(T: number, lab: string): void {
    const photo = v.image('thermo');
    if (veil) {
      // ohne Säulenstand am Ziel: Foto zeigt den Stand jetzt
      lab = val(p.ts);
      T = p.ts;
    }
    if (photo) {
      drawThermoPhoto(photo, tx, sideW + S * 1.2, yTop - S * 0.2, yAx + S * 1.6, T, lo, tStep, lab, S);
      return;
    }
    const tubeW = S * 1.1;
    const tTop = yTop;
    const tBot = yAx - S * 0.6;
    roundRect(g, tx - tubeW / 2, tTop, tubeW, tBot - tTop, tubeW / 2);
    g.fillStyle = withAlpha(th.text, 0.06);
    g.fill();
    g.strokeStyle = withAlpha(th.text, 0.35);
    g.lineWidth = 1.5;
    g.stroke();
    const fillCol = T >= 0 ? th.series[3]! : th.series[0]!;
    const ty = clamp(py(T), tTop + tubeW / 2, tBot);
    roundRect(g, tx - tubeW / 2 + 3, ty, tubeW - 6, tBot - ty + S * 0.4, (tubeW - 6) / 2);
    g.fillStyle = fillCol;
    g.fill();
    g.beginPath();
    g.arc(tx, tBot + S * 0.6, S * 1.05, 0, Math.PI * 2);
    g.fillStyle = fillCol;
    g.fill();
    g.strokeStyle = withAlpha(th.text, 0.35);
    g.stroke();
    text(g, lab, tx, tTop - S * 0.9, { font: font(800, S), color: th.text });
  }
}
