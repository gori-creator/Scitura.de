/**
 * Rostversuch: sechs Reagenzgläser mit Eisennägeln im Ständer (Zeitraffer
 * über zwei Wochen), Bedingungstabelle und vertieft die Eisenwolle im
 * umgedrehten Reagenzglas, in dem das Wasser um ein Fünftel steigt.
 */

import { drawImageFit, roundRect, subText, withAlpha } from '../../../sim-core';
import { drawGasTestTube, liquidColor, mixColor } from '../../../sim-core/chem';
import { magnesiumLossAt, rustAt, SUBSTANCE_COLORS, tube, TUBES, woolWaterRise, type TubeId } from './model';
import { card, fitFont, roleColors, wrapLines, type Box, type Lang, type Theme, plate } from './util';

type Img = HTMLImageElement | null | undefined;

/** Lage des Schafts im Nagelfoto `eisennagel.webp` (Bildpixel, 120 × 600). */
export const NAIL_IMAGE = { w: 120, h: 600, head: 46, shaftW: 34, tip: 560 } as const;

export interface TubeSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  days: number;
  selected: TubeId | null;
  time: number;
  /** Ergebnis (Rostgrad) über den Gläsern verbergen. */
  hide: boolean;
  rack: Img;
  nail: Img;
  bench: Img;
}

export interface TubeSceneLayout {
  tubes: { id: TubeId; box: Box }[];
}

/** Rostgrad als Zeichen: 0, +, ++, +++. */
export function rustGrade(r: number): string {
  if (r < 0.04) return '0';
  if (r < 0.3) return '+';
  if (r < 0.65) return '++';
  return '+++';
}

/** Rost entlang des Nagels: 0 … 1 je Höhe (0 = Spitze unten, 1 = Kopf oben). */
function rustProfile(id: TubeId, h: number, water: number): number {
  const t = tube(id);
  if (t.water === 'none') return 0;
  if (t.contact) return t.contact === 'mg' ? 0 : h < water ? 1 : 0.25;
  if (t.water === 'boiled') return h < water ? 0.6 : 0;
  // halb eingetaucht: am stärksten knapp unter der Wasseroberfläche (dort kommt Sauerstoff hin)
  if (h > water) return 0.12;
  const d = water - h;
  return Math.max(0.25, 1 - d * 1.4);
}

function drawBench(g: CanvasRenderingContext2D, t: Theme, r: Box, img: Img): void {
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  if (img) {
    drawImageFit(g, img, r, 'cover');
    g.fillStyle = withAlpha(t.bg, t.dark ? 0.35 : 0.2);
    g.fillRect(r.x, r.y, r.w, r.h);
  } else {
    const wall = g.createLinearGradient(0, r.y, 0, r.y + r.h);
    wall.addColorStop(0, mixColor(t.bg, t.text, 0.03));
    wall.addColorStop(1, mixColor(t.bg, t.text, 0.08));
    g.fillStyle = wall;
    g.fillRect(r.x, r.y, r.w, r.h);
    g.fillStyle = mixColor(t.bg, t.text, t.dark ? 0.14 : 0.16);
    g.fillRect(r.x, r.y + r.h * 0.88, r.w, r.h * 0.12);
  }
  g.restore();
}

function drawRack(g: CanvasRenderingContext2D, t: Theme, x: number, y: number, w: number, h: number, img: Img): void {
  if (img) {
    drawImageFit(g, img, { x, y: y - h * 0.2, w, h: h * 1.25 }, 'contain');
    return;
  }
  const wood = mixColor(SUBSTANCE_COLORS.rustLight, t.bg, t.dark ? 0.35 : 0.25);
  g.save();
  g.fillStyle = wood;
  roundRect(g, x, y, w, h * 0.16, 4);
  g.fill();
  roundRect(g, x, y + h * 0.82, w, h * 0.18, 4);
  g.fill();
  g.fillStyle = mixColor(wood, t.text, 0.2);
  g.fillRect(x + 4, y + h * 0.16, 8, h * 0.66);
  g.fillRect(x + w - 12, y + h * 0.16, 8, h * 0.66);
  g.restore();
}

/** Nagel mit Kopf und Spitze; Rost als Flecken je Höhe. */
export function drawNail(g: CanvasRenderingContext2D, o: { x: number; top: number; bottom: number; w: number; theme: Theme; img: Img; rust: (h: number) => number; amount: number }): void {
  const { x, top, bottom, w } = o;
  const len = bottom - top;
  g.save();
  if (o.img) {
    const s = len / NAIL_IMAGE.h;
    g.drawImage(o.img, x - (NAIL_IMAGE.w * s) / 2, top, NAIL_IMAGE.w * s, len);
  } else {
    const steel = SUBSTANCE_COLORS.iron;
    const lg = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    lg.addColorStop(0, mixColor(steel, SUBSTANCE_COLORS.shade, 0.25));
    lg.addColorStop(0.45, mixColor(steel, SUBSTANCE_COLORS.shine, 0.35));
    lg.addColorStop(1, mixColor(steel, SUBSTANCE_COLORS.shade, 0.3));
    g.fillStyle = lg;
    // Kopf
    roundRect(g, x - w * 1.25, top, w * 2.5, Math.max(3, w * 0.55), 2);
    g.fill();
    // Schaft und Spitze
    g.beginPath();
    g.moveTo(x - w / 2, top + w * 0.5);
    g.lineTo(x + w / 2, top + w * 0.5);
    g.lineTo(x + w / 2, bottom - w * 1.6);
    g.lineTo(x, bottom);
    g.lineTo(x - w / 2, bottom - w * 1.6);
    g.closePath();
    g.fill();
    g.strokeStyle = withAlpha(o.theme.text, 0.35);
    g.lineWidth = 0.8;
    g.stroke();
  }
  // Rostflecken: Höhe in Schritten, Stärke aus dem Profil
  if (o.amount > 0.002) {
    const shaftW = o.img ? (NAIL_IMAGE.shaftW * len) / NAIL_IMAGE.h : w;
    const y0 = top + len * 0.09;
    const y1 = bottom - shaftW * 1.2;
    const steps = Math.max(6, Math.round((y1 - y0) / 3));
    for (let i = 0; i < steps; i++) {
      const y = y0 + ((y1 - y0) * i) / steps;
      const h = 1 - (y - top) / len;
      const a = Math.min(1, o.amount * o.rust(h));
      if (a < 0.01) continue;
      // unregelmäßige Kanten: kleine, feste Abweichung je Schritt
      const jitter = Math.sin(i * 12.9898) * 0.5 + 0.5;
      g.fillStyle = withAlpha(jitter > 0.5 ? SUBSTANCE_COLORS.rust : SUBSTANCE_COLORS.rustLight, Math.min(0.95, a * (0.75 + 0.25 * jitter)));
      const extra = a > 0.6 ? shaftW * 0.35 * jitter * a : 0;
      g.fillRect(x - shaftW / 2 - extra / 2, y, shaftW + extra, (y1 - y0) / steps + 0.6);
    }
  }
  g.restore();
}

/** Kupferdraht oder Magnesiumband um den unteren Teil des Nagels. */
function drawWrap(g: CanvasRenderingContext2D, x: number, y0: number, y1: number, w: number, color: string, alpha: number, ribbon: boolean): void {
  if (alpha <= 0.02) return;
  g.save();
  g.globalAlpha = alpha;
  g.strokeStyle = color;
  g.lineWidth = ribbon ? Math.max(2.5, w * 0.7) : Math.max(1.4, w * 0.35);
  g.lineCap = 'round';
  const turns = 5;
  const step = (y1 - y0) / turns;
  for (let i = 0; i < turns; i++) {
    const y = y0 + i * step;
    g.beginPath();
    g.moveTo(x - w * 0.9, y);
    g.lineTo(x + w * 0.9, y + step * 0.55);
    g.stroke();
  }
  g.restore();
}

/**
 * Ständer mit sechs Gläsern. Gibt die Tippflächen der Gläser zurück.
 */
export function drawTubeScene(g: CanvasRenderingContext2D, o: TubeSceneOptions): TubeSceneLayout {
  const t = o.theme;
  const r = o.box;
  const rc = roleColors(t);
  drawBench(g, t, r, o.bench);
  const n = TUBES.length;
  const slot = (r.w - 32) / n;
  // Unter den Gläsern Platz für die Namen in zwei versetzten Reihen, darüber für Tag, Nummer und Rostgrad
  const bottomY = r.y + r.h - Math.max(r.h * 0.2, 100);
  const tubeH = Math.min(r.h * 0.62, slot * 3.4, bottomY - r.y - 80);
  const tubeW = Math.min(slot * 0.52, tubeH * 0.24);
  const rackY = bottomY - tubeH * 0.42;
  drawRack(g, t, r.x + 10, rackY, r.w - 20, tubeH * 0.42 + 12, o.rack);
  const layout: TubeSceneLayout = { tubes: [] };
  const water = liquidColor(t, 0);
  TUBES.forEach((tb, i) => {
    const cx = r.x + 16 + slot * (i + 0.5);
    const rust = rustAt(tb.id, o.days);
    const selected = o.selected === tb.id;
    // Inhalt
    const level = tb.water === 'none' ? 0 : tb.water === 'tap' || tb.water === 'salt' ? (tb.contact ? 0.72 : 0.45) : 0.66;
    let liquid = water;
    if (tb.water === 'salt') liquid = mixColor(water, t.bg, 0.15);
    if (tb.water === 'boiled') liquid = mixColor(water, t.bg, 0.25);
    if (rust > 0.01) liquid = mixColor(liquid, SUBSTANCE_COLORS.rustLight, Math.min(0.45, rust * 0.5));
    if (tb.contact === 'mg') liquid = mixColor(liquid, SUBSTANCE_COLORS.magnesium, Math.min(0.4, magnesiumLossAt(o.days) * 0.45));
    const geo = drawGasTestTube(g, {
      x: cx,
      y: bottomY,
      h: tubeH,
      w: tubeW,
      theme: t,
      level,
      liquid,
      upper: tb.oil ? { level: 0.07, color: SUBSTANCE_COLORS.oil } : undefined,
      stopper: tb.dryer,
    });
    const hw = geo.halfWidth;
    // Trockenmittel: Körner am Boden, darüber Glaswolle
    if (tb.dryer) {
      g.save();
      g.fillStyle = mixColor(SUBSTANCE_COLORS.cacl2, t.bg, t.dark ? 0.35 : 0);
      g.strokeStyle = withAlpha(t.text, 0.3);
      g.lineWidth = 0.7;
      for (let k = 0; k < 14; k++) {
        const gx = cx + (((k * 37) % 13) / 13 - 0.5) * hw * 1.5;
        const gy = bottomY - 4 - ((k * 7) % 5) * (tubeH * 0.022);
        g.beginPath();
        g.arc(gx, gy, Math.max(1.6, hw * 0.22), 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
      g.fillStyle = withAlpha(t.muted, 0.35);
      g.fillRect(cx - hw, bottomY - tubeH * 0.2, hw * 2, tubeH * 0.05);
      g.restore();
    }
    // Nagel
    const nailTop = geo.top + tubeH * (tb.dryer ? 0.2 : 0.08);
    const nailBottom = tb.dryer ? bottomY - tubeH * 0.21 : bottomY - tubeH * 0.04;
    const nailW = Math.max(2.4, hw * 0.42);
    const waterH = tb.water === 'none' ? -1 : (bottomY - geo.boundary - (bottomY - nailBottom)) / (nailBottom - nailTop);
    drawNail(g, { x: cx, top: nailTop, bottom: nailBottom, w: nailW, theme: t, img: o.nail, rust: (h) => rustProfile(tb.id, h, waterH), amount: rust * 1.15 });
    if (tb.contact === 'cu') drawWrap(g, cx, nailBottom - tubeH * 0.28, nailBottom - tubeH * 0.06, nailW, SUBSTANCE_COLORS.copper, 1, false);
    if (tb.contact === 'mg') {
      const loss = magnesiumLossAt(o.days);
      drawWrap(g, cx, nailBottom - tubeH * 0.28, nailBottom - tubeH * 0.06, nailW, SUBSTANCE_COLORS.magnesium, 1 - loss * 0.85, true);
      // Wasserstoffbläschen am Magnesium (nur solange es noch da ist)
      if (o.days > 0.05 && loss < 0.97) {
        g.save();
        g.strokeStyle = withAlpha(t.text, 0.45);
        g.lineWidth = 0.8;
        for (let k = 0; k < 4; k++) {
          const f = (o.time * 0.4 + k * 0.25) % 1;
          const by = nailBottom - tubeH * 0.1 - f * (nailBottom - tubeH * 0.1 - geo.boundary);
          g.beginPath();
          g.arc(cx + (k % 2 ? 1 : -1) * hw * 0.55, by, Math.max(1.2, hw * 0.14), 0, Math.PI * 2);
          g.stroke();
        }
        g.restore();
      }
    }
    // Rostschlamm am Boden
    if (rust > 0.05 && tb.water !== 'none') {
      g.save();
      g.fillStyle = withAlpha(SUBSTANCE_COLORS.rust, Math.min(0.9, rust));
      g.beginPath();
      g.ellipse(cx, bottomY - 3, hw * 0.85, Math.max(1.5, tubeH * 0.03 * rust), 0, Math.PI, 0);
      g.fill();
      g.restore();
    }
    // Nummer und Rostgrad über dem Glas
    const numY = geo.top - (tb.dryer ? 26 : 14);
    subText(g, String(i + 1), cx, numY, { size: 13, family: t.font, weight: 700, color: selected ? rc.ox : t.text, halo: t.bg, haloWidth: 3 });
    if (!o.hide && o.days > 0) {
      const grade = rustGrade(rust);
      subText(g, grade, cx, numY - 17, { size: 12, family: t.font, weight: 800, color: grade === '0' ? t.muted : SUBSTANCE_COLORS.rust, halo: t.bg, haloWidth: 3 });
    }
    // Name unter dem Ständer: abwechselnd in zwei Reihen, so hat jedes Schild zwei Spaltenbreiten
    const nameSize = 11;
    const nameFont = `600 ${nameSize}px ${t.font}`;
    const maxW = slot * 2 - 14;
    const lines = wrapLines(g, tb.name[o.lang], maxW, nameFont);
    g.save();
    g.font = nameFont;
    const half = Math.max(...lines.map((l) => g.measureText(l).width)) / 2 + 6;
    g.restore();
    const row = i % 2;
    const nameY = bottomY + 20 + row * 34;
    if (row) {
      g.save();
      g.strokeStyle = withAlpha(t.muted, 0.7);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(cx, bottomY + 4);
      g.lineTo(cx, nameY - 9);
      g.stroke();
      g.restore();
    }
    plate(g, t, lines, Math.max(r.x + half, Math.min(r.x + r.w - half, cx)), nameY, { size: nameSize, weight: 600, color: selected ? rc.ox : t.text });
    const hit: Box = { x: cx - slot / 2 + 2, y: geo.top - 26, w: slot - 4, h: bottomY - geo.top + 26 + 10 };
    if (selected) {
      g.save();
      g.strokeStyle = rc.ox;
      g.lineWidth = 2;
      g.setLineDash([5, 4]);
      roundRect(g, hit.x, hit.y, hit.w, hit.h, 8);
      g.stroke();
      g.restore();
    }
    layout.tubes.push({ id: tb.id, box: hit });
  });
  return layout;
}

/** Tabelle: Was ist in welchem Glas, wie viel Rost? */
export function drawConditionTable(g: CanvasRenderingContext2D, o: { box: Box; theme: Theme; lang: Lang; days: number; selected: TubeId | null; hide: boolean }): void {
  const t = o.theme;
  const r = o.box;
  const de = o.lang === 'de';
  card(g, t, r);
  const cols = [de ? 'Wasser' : 'Water', 'O₂', de ? 'Salz' : 'Salt', de ? 'Metall' : 'Metal', de ? 'Rost' : 'Rust'];
  const x0 = r.x + 12;
  const first = Math.min(46, r.w * 0.14);
  const colW = (r.w - 24 - first) / cols.length;
  const top = r.y + 12;
  const rowH = Math.min(22, (r.h - 34) / (TUBES.length + 1));
  const size = Math.min(12, rowH * 0.58);
  cols.forEach((c, i) => {
    const s = fitFont(g, c, colW - 4, size, t.font, 700, 7.5) || 7.5;
    subText(g, c, x0 + first + colW * (i + 0.5), top + rowH / 2, { size: s, family: t.font, weight: 700, color: t.muted });
  });
  const yes = '✓';
  const no = '–';
  TUBES.forEach((tb, k) => {
    const y = top + rowH * (k + 1);
    if (o.selected === tb.id) {
      g.fillStyle = withAlpha(roleColors(t).ox, t.dark ? 0.22 : 0.12);
      g.fillRect(r.x + 4, y, r.w - 8, rowH);
    }
    subText(g, String(k + 1), x0 + first / 2, y + rowH / 2, { size, family: t.font, weight: 700, color: t.text });
    const oxygen = tb.water === 'boiled' ? (de ? 'kaum' : 'little') : yes;
    const cells = [
      tb.water === 'none' ? no : yes,
      oxygen,
      tb.water === 'salt' ? yes : no,
      tb.contact === 'cu' ? 'Fe + Cu' : tb.contact === 'mg' ? 'Fe + Mg' : 'Fe',
      o.hide || o.days <= 0 ? '?' : rustGrade(rustAt(tb.id, o.days)),
    ];
    cells.forEach((c, i) => {
      const isRust = i === 4 && c !== '?' && c !== '0';
      const s = fitFont(g, c, colW - 4, size, t.font, 600, 7.5) || 7.5;
      subText(g, c, x0 + first + colW * (i + 0.5), y + rowH / 2, { size: s, family: t.font, weight: isRust ? 800 : 600, color: isRust ? SUBSTANCE_COLORS.rust : c === no ? t.muted : t.text });
    });
    g.strokeStyle = withAlpha(t.grid, 0.7);
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(r.x + 8, y);
    g.lineTo(r.x + r.w - 8, y);
    g.stroke();
  });
}

/**
 * Eisenwolle im umgedrehten Reagenzglas über Wasser: Der Sauerstoff wird
 * verbraucht, das Wasser steigt um gut ein Fünftel der Luftsäule.
 */
export function drawWoolTube(g: CanvasRenderingContext2D, o: { box: Box; theme: Theme; lang: Lang; days: number; hide: boolean; fmt: (v: number, d: number) => string }): void {
  const t = o.theme;
  const r = o.box;
  const de = o.lang === 'de';
  card(g, t, r);
  subText(g, de ? 'Eisenwolle im umgedrehten Glas' : 'Iron wool in an inverted tube', r.x + 12, r.y + 18, { size: 12.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  const domeY = r.y + 40;
  const tubeH = Math.max(80, (r.h - 70) * 0.9);
  const tubeW = Math.max(26, Math.min(56, tubeH * 0.17));
  const cx = r.x + Math.max(60, Math.min(r.w * 0.28, 130));
  const mouth = domeY + tubeH;
  // Becherglas mit Wasser unten
  const beakerTop = mouth - tubeH * 0.2;
  const beakerW = tubeW * 3;
  const startY = beakerTop + 8;
  g.save();
  g.fillStyle = withAlpha(liquidColor(t, 0), 0.55);
  g.fillRect(cx - beakerW / 2, startY, beakerW, mouth + 12 - startY);
  g.strokeStyle = withAlpha(t.text, 0.5);
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(cx - beakerW / 2, beakerTop);
  g.lineTo(cx - beakerW / 2, mouth + 12);
  g.lineTo(cx + beakerW / 2, mouth + 12);
  g.lineTo(cx + beakerW / 2, beakerTop);
  g.stroke();
  g.restore();
  // umgedrehtes Glas: Kuppe oben, Öffnung unter Wasser
  const air = startY - domeY;
  const rise = woolWaterRise(o.days);
  g.save();
  g.translate(cx, domeY);
  g.rotate(Math.PI);
  drawGasTestTube(g, { x: 0, y: 0, h: tubeH, w: tubeW, theme: t, level: 0 });
  g.restore();
  // Wasser im Glas: von der Öffnung bis zur Steighöhe
  const inner = tubeW / 2 - 1.6;
  const waterTop = startY - air * rise;
  g.fillStyle = withAlpha(liquidColor(t, 0), 0.6);
  g.fillRect(cx - inner, waterTop, inner * 2, mouth - waterTop);
  // Eisenwolle oben in der Kuppe
  const woolTop = domeY + 4;
  const woolH = tubeH * 0.14;
  const rusty = Math.min(1, rise / 0.2095);
  g.save();
  g.strokeStyle = mixColor(SUBSTANCE_COLORS.iron, SUBSTANCE_COLORS.rust, rusty);
  g.lineWidth = 0.9;
  for (let k = 0; k < 26; k++) {
    const a = k * 2.4;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * inner * 0.85, woolTop + (((k * 5) % 11) / 11) * woolH);
    g.quadraticCurveTo(cx, woolTop + woolH * 0.5, cx - Math.cos(a * 1.3) * inner * 0.85, woolTop + (((k * 3) % 7) / 7) * woolH);
    g.stroke();
  }
  g.restore();
  // Skala 0 … 25 % der Luftsäule
  const sx = cx + tubeW / 2 + 8;
  g.save();
  g.strokeStyle = t.muted;
  g.lineWidth = 1;
  for (let p = 0; p <= 25; p += 5) {
    const y = startY - (air * p) / 100;
    g.beginPath();
    g.moveTo(sx, y);
    g.lineTo(sx + (p % 10 === 0 ? 8 : 5), y);
    g.stroke();
    if (p % 10 === 0 || p === 25) subText(g, `${p} %`, sx + 12, y, { size: 10, family: t.font, weight: 600, color: t.muted, align: 'left' });
  }
  g.restore();
  // Ergebnis rechts
  const tx = sx + 48;
  const tw = r.x + r.w - tx - 10;
  if (tw > 60) {
    const lines = [
      de ? `Tag ${o.fmt(o.days, 1)}` : `day ${o.fmt(o.days, 1)}`,
      o.hide ? (de ? 'Wasser gestiegen: ?' : 'water risen: ?') : de ? `Wasser gestiegen: ${o.fmt(rise * 100, 0)} %` : `water risen: ${o.fmt(rise * 100, 0)} %`,
      de ? 'Luft enthält 21 % Sauerstoff.' : 'Air contains 21 % oxygen.',
      de ? 'Eisen verbraucht ihn beim Rosten.' : 'Iron uses it up as it rusts.',
    ];
    let y = r.y + 46;
    for (const [k, line] of lines.entries()) {
      for (const piece of wrapLines(g, line, tw, `600 11.5px ${t.font}`)) {
        subText(g, piece, tx, y, { size: 11.5, family: t.font, weight: k === 1 ? 800 : 600, color: k === 1 ? roleColors(t).red : t.text, align: 'left' });
        y += 15;
      }
      y += 3;
    }
  }
}
