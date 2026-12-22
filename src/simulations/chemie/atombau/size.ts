/**
 * Ansicht „Größen“: stufenloser Zoom vom ganzen Atom bis zum Kern, Vergleich
 * „Kern = Stecknadelkopf, Atom = Stadion“ und die Massenverteilung (Kern und
 * Elektronen, Dichte der Kernmaterie).
 */

import { formatNumber, roundRect, subText, withAlpha } from '../../../sim-core';
import { drawSphere, ELECTRON_MASS_U, elementByZ, NEUTRON_MASS_U, PROTON_MASS_U } from '../../../sim-core/chem';
import { electronMassShare, lengthText, nuclearDensity, sci, scaledAtom, sizeRatio, visibleWidth, type SizeCase } from './model';
import { card, drawLines, fitFont, pill, roleColors, wrapLines, type Box, type CardLine, type Lang, type Theme } from './util';

export interface SizeSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  sc: SizeCase;
  zoom: number;
  time: number;
  hide: boolean;
  adv: boolean;
  stadium: HTMLImageElement | null;
  pin: HTMLImageElement | null;
}

/** Durchmesser eines Stecknadelkopfs (m, Richtwert). */
export const PIN_HEAD = 0.002;
/** Breite, die das Stadionfoto zeigt (m, Richtwert für Spielfeld mit Rängen). */
export const STADIUM_WIDTH = 250;
/** Länge eines Fußballfelds (m). */
export const PITCH_LENGTH = 105;

/** Passende runde Länge für den Maßstab (1, 2 oder 5 mal Zehnerpotenz). */
export function niceLength(max: number): number {
  const e = Math.floor(Math.log10(max));
  for (const f of [5, 2, 1]) if (f * 10 ** e <= max) return f * 10 ** e;
  return 10 ** e;
}

export function drawSizeScene(g: CanvasRenderingContext2D, o: SizeSceneOptions): void {
  const zoomBox: Box = o.narrow ? { x: o.box.x, y: o.box.y, w: o.box.w, h: o.box.h * 0.46 } : { x: o.box.x, y: o.box.y, w: o.box.w * 0.55, h: o.box.h };
  const side: Box = o.narrow
    ? { x: o.box.x, y: zoomBox.y + zoomBox.h + 10, w: o.box.w, h: o.box.h - zoomBox.h - 10 }
    : { x: zoomBox.x + zoomBox.w + 12, y: o.box.y, w: o.box.w - zoomBox.w - 12, h: o.box.h };
  drawZoom(g, zoomBox, o);
  const ch = side.h * (o.narrow ? 0.5 : 0.55);
  drawCompare(g, { x: side.x, y: side.y, w: side.w, h: ch }, o);
  drawMass(g, { x: side.x, y: side.y + ch + 10, w: side.w, h: side.h - ch - 10 }, o);
}

function drawZoom(g: CanvasRenderingContext2D, b: Box, o: SizeSceneOptions): void {
  const t = o.theme;
  const rc = roleColors(t);
  const de = o.lang === 'de';
  const el = elementByZ(o.sc.z)!;
  card(g, t, b);
  const W = visibleWidth(o.zoom);
  subText(g, de ? `${el.name.de}-Atom, Bildbreite ${lengthText(W, 'de')}` : `${el.name.en} atom, image width ${lengthText(W, 'en')}`, b.x + 14, b.y + 22, {
    size: o.narrow ? 12.5 : 14,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
  });
  const areaW = b.w - 20;
  const pxPerM = areaW / W;
  const atomR = o.sc.atomPm * 1e-12 * pxPerM;
  const nucR = o.sc.nucleusFm * 1e-15 * pxPerM;
  const captionH = nucR < 3 ? 18 : 0;
  const area: Box = { x: b.x + 10, y: b.y + 32, w: areaW, h: b.h - 32 - 40 - captionH };
  if (area.w <= 0 || area.h <= 0) return;
  const cx = area.x + area.w / 2;
  const cy = area.y + area.h / 2;

  g.save();
  g.beginPath();
  g.rect(area.x, area.y, area.w, area.h);
  g.clip();
  // Elektronenwolke
  const grad = g.createRadialGradient(cx, cy, 0, cx, cy, atomR);
  grad.addColorStop(0, withAlpha(rc.electron, t.dark ? 0.24 : 0.16));
  grad.addColorStop(0.75, withAlpha(rc.electron, t.dark ? 0.12 : 0.08));
  grad.addColorStop(1, withAlpha(rc.electron, 0));
  g.fillStyle = grad;
  g.fillRect(area.x, area.y, area.w, area.h);
  // Elektronen nur, solange die Hülle ins Bild passt
  if (atomR < area.w * 1.2) {
    const n = Math.min(o.sc.z, 24);
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + o.time * (0.3 + (i % 3) * 0.1);
      const r = atomR * (0.18 + 0.72 * ((i * 0.618034 + 0.3) % 1));
      g.fillStyle = rc.electron;
      g.beginPath();
      g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.6, 0, Math.PI * 2);
      g.fill();
    }
  }
  // Kern
  if (nucR >= 3) {
    drawSphere(g, cx, cy, nucR, rc.proton, { dark: t.dark });
    if (nucR > 18 && o.sc.a > 1) {
      // Andeutung der Nukleonen
      const k = Math.min(40, o.sc.a);
      for (let i = 0; i < k; i++) {
        const r = nucR * 0.78 * Math.sqrt((i + 0.5) / k);
        const a = i * 2.39996;
        drawSphere(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.max(2, (nucR / Math.sqrt(k)) * 0.9), i % 2 ? rc.neutron : rc.proton, { dark: t.dark });
      }
    }
  } else {
    g.fillStyle = rc.proton;
    g.beginPath();
    g.arc(cx, cy, Math.max(0.8, nucR), 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = withAlpha(rc.proton, 0.8);
    g.lineWidth = 1.5;
    g.setLineDash([3, 3]);
    g.beginPath();
    g.arc(cx, cy, 12, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
  }
  g.restore();

  // Beschriftungen
  if (nucR < 3) pill(g, t, de ? 'Kern: hier, aber zu klein zum Sehen' : 'nucleus: here, but too small to see', cx, area.y + area.h + 12, rc.proton, 11);
  else
    pill(
      g,
      t,
      de ? `Kern: Radius ${lengthText(o.sc.nucleusFm * 1e-15, 'de')}` : `nucleus: radius ${lengthText(o.sc.nucleusFm * 1e-15, 'en')}`,
      cx,
      Math.min(area.y + area.h - 14, cy + nucR + 16),
      rc.proton,
      11,
    );
  // Umriss, solange das Atom in der Breite passt; ist es höher als das Bild,
  // wird der Umriss abgeschnitten und die Beschriftung steht oben links
  if (atomR < area.w * 0.48) {
    const tall = atomR + 18 >= area.h / 2;
    g.save();
    g.beginPath();
    g.rect(area.x, area.y, area.w, area.h);
    g.clip();
    g.strokeStyle = withAlpha(rc.electron, 0.55);
    g.setLineDash([5, 5]);
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(cx, cy, atomR, 0, Math.PI * 2);
    g.stroke();
    g.restore();
    subText(g, de ? `Atom: Radius ${lengthText(o.sc.atomPm * 1e-12, 'de')}` : `atom: radius ${lengthText(o.sc.atomPm * 1e-12, 'en')}`, tall ? area.x + 6 : cx, tall ? area.y + 10 : cy - atomR - 12, {
      size: 11.5,
      family: t.font,
      weight: 700,
      color: t.text,
      ...(tall ? { align: 'left' as const } : {}),
    });
  } else subText(g, de ? 'überall Hülle (Elektronenwolke)' : 'shell everywhere (electron cloud)', area.x + 8, area.y + 16, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'left' });

  // Maßstab
  const len = niceLength(W / 4);
  const lpx = len * pxPerM;
  const y = b.y + b.h - 18;
  g.save();
  g.strokeStyle = t.text;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(b.x + 16, y - 4);
  g.lineTo(b.x + 16, y);
  g.lineTo(b.x + 16 + lpx, y);
  g.lineTo(b.x + 16 + lpx, y - 4);
  g.stroke();
  g.restore();
  subText(g, lengthText(len, o.lang), b.x + 22 + lpx, y + 1, { size: 11, family: t.font, weight: 700, color: t.text, align: 'left' });
  subText(g, de ? `Zoom ${formatNumber(o.zoom * 100, o.lang, { decimals: 0 })} %` : `zoom ${formatNumber(o.zoom * 100, o.lang, { decimals: 0 })} %`, b.x + b.w - 14, y + 1, {
    size: 11,
    family: t.font,
    weight: 600,
    color: t.muted,
    align: 'right',
  });
}

function drawCompare(g: CanvasRenderingContext2D, b: Box, o: SizeSceneOptions): void {
  const t = o.theme;
  const rc = roleColors(t);
  const de = o.lang === 'de';
  const fmt = (x: number, d: number) => formatNumber(x, o.lang, { decimals: d });
  card(g, t, b);
  const longTitle = de ? 'Vergleich: Kern so groß wie ein Stecknadelkopf' : 'Comparison: nucleus the size of a pinhead';
  const title = fitFont(g, longTitle, b.w - 28, 13, t.font) >= 13 ? longTitle : de ? 'Kern so groß wie ein Stecknadelkopf' : 'Nucleus the size of a pinhead';
  subText(g, title, b.x + 14, b.y + 22, {
    size: 13,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
  });
  const ratio = sizeRatio(o.sc);
  const atomD = scaledAtom(o.sc, PIN_HEAD);
  // Höhe des Textes unten nach seinem Umbruch (zwei oder mehr Zeilen)
  const textRows = (s: string, f: string) => wrapLines(g, s, b.w - 28, f).length;
  const head = de ? `Kern 2 mm → Atom ${o.hide ? '?' : lengthText(atomD, 'de')}` : `Nucleus 2 mm → atom ${o.hide ? '?' : lengthText(atomD, 'en')}`;
  const note = de
    ? `Das Atom ist etwa ${fmt(Math.round(ratio / 100) * 100, 0)}-mal so groß wie sein Kern (Kreis gestrichelt, Spielfeld ${PITCH_LENGTH} m).`
    : `The atom is about ${fmt(Math.round(ratio / 100) * 100, 0)} times as large as its nucleus (dashed circle, pitch ${PITCH_LENGTH} m).`;
  const textH = Math.ceil(textRows(head, `700 12.5px ${t.font}`) * 12.5 * 1.38 + (o.hide ? 0 : textRows(note, `600 11px ${t.font}`) * 11 * 1.38)) + 4;
  const pic: Box = { x: b.x + 12, y: b.y + 32, w: b.w - 24, h: b.h - 32 - textH - 8 };
  let mPerPx: number;
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.clip();
  if (o.stadium) {
    const s = Math.max(pic.w / o.stadium.width, pic.h / o.stadium.height);
    const w = o.stadium.width * s;
    g.drawImage(o.stadium, pic.x + (pic.w - w) / 2, pic.y + (pic.h - o.stadium.height * s) / 2, w, o.stadium.height * s);
    mPerPx = STADIUM_WIDTH / w;
  } else {
    // Ersatz: Spielfeld 105 m × 68 m im Maßstab
    g.fillStyle = withAlpha(rc.ok, t.dark ? 0.25 : 0.18);
    g.fillRect(pic.x, pic.y, pic.w, pic.h);
    mPerPx = Math.max(STADIUM_WIDTH / pic.w, 90 / pic.h);
    const pw = PITCH_LENGTH / mPerPx;
    const ph = 68 / mPerPx;
    g.strokeStyle = withAlpha(t.text, 0.6);
    g.lineWidth = 1.5;
    g.strokeRect(pic.x + (pic.w - pw) / 2, pic.y + (pic.h - ph) / 2, pw, ph);
    g.beginPath();
    g.moveTo(pic.x + pic.w / 2, pic.y + (pic.h - ph) / 2);
    g.lineTo(pic.x + pic.w / 2, pic.y + (pic.h + ph) / 2);
    g.stroke();
    g.beginPath();
    g.arc(pic.x + pic.w / 2, pic.y + pic.h / 2, 9.15 / mPerPx, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
  // Atom als Kreis im gleichen Maßstab
  const rpx = atomD / 2 / mPerPx;
  const cx = pic.x + pic.w / 2;
  const cy = pic.y + pic.h / 2;
  g.save();
  g.strokeStyle = rc.electron;
  g.lineWidth = 2.5;
  g.setLineDash([7, 5]);
  g.beginPath();
  g.arc(cx, cy, Math.min(rpx, pic.w), 0, Math.PI * 2);
  g.stroke();
  g.restore();
  // Stecknadel in der Mitte
  if (o.pin) {
    const s = 34;
    g.drawImage(o.pin, cx - s / 2, cy - s + 4, s, s);
  }
  g.save();
  g.fillStyle = rc.proton;
  g.beginPath();
  g.arc(cx, cy, 2.5, 0, Math.PI * 2);
  g.fill();
  g.restore();
  const lines: CardLine[] = [{ text: head, bold: true }];
  if (!o.hide) lines.push({ text: note, head: true });
  drawLines(g, t, { x: b.x + 14, y: b.y + b.h - textH - 4, w: b.w - 28, h: textH }, lines, 12.5);
}

function drawMass(g: CanvasRenderingContext2D, b: Box, o: SizeSceneOptions): void {
  const t = o.theme;
  const rc = roleColors(t);
  const de = o.lang === 'de';
  const fmt = (x: number, d: number) => formatNumber(x, o.lang, { decimals: d });
  const el = elementByZ(o.sc.z)!;
  card(g, t, b);
  subText(g, de ? 'Wo steckt die Masse?' : 'Where is the mass?', b.x + 14, b.y + 22, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left' });
  // Balken Proton und Elektron
  const bx = b.x + 92;
  const bw = b.w - 92 - 16;
  const rows: { label: string; m: number; color: string }[] = [
    { label: de ? 'Proton' : 'proton', m: PROTON_MASS_U, color: rc.proton },
    { label: de ? 'Neutron' : 'neutron', m: NEUTRON_MASS_U, color: rc.neutron },
    { label: de ? 'Elektron' : 'electron', m: ELECTRON_MASS_U, color: rc.electron },
  ];
  rows.forEach((r, i) => {
    const y = b.y + 34 + i * 20;
    subText(g, r.label, b.x + 14, y + 11, { size: 11.5, family: t.font, weight: 600, color: t.text, align: 'left' });
    g.save();
    g.fillStyle = r.color;
    roundRect(g, bx, y, Math.max(1.5, (r.m / PROTON_MASS_U) * bw * 0.8), 14, 3);
    g.fill();
    g.restore();
  });
  const share = electronMassShare(o.sc.z, o.sc.a - o.sc.z);
  const lines: CardLine[] = [];
  if (!o.hide) {
    lines.push({
      text: de
        ? `Ein Proton ist etwa ${fmt(PROTON_MASS_U / ELECTRON_MASS_U, 0)}-mal so schwer wie ein Elektron.`
        : `A proton is about ${fmt(PROTON_MASS_U / ELECTRON_MASS_U, 0)} times as heavy as an electron.`,
    });
    lines.push({
      text: de
        ? `Elektronen tragen beim ${el.name.de}-Atom nur ${fmt(share * 100, 3)} % zur Masse bei; über 99,9 % stecken im Kern.`
        : `In the ${el.name.en} atom electrons make up only ${fmt(share * 100, 3)} % of the mass; over 99.9 % is in the nucleus.`,
      head: true,
    });
  } else lines.push({ text: de ? 'Wie viel Masse tragen die Elektronen bei?' : 'How much mass do the electrons contribute?', head: true });
  if (o.adv && !o.hide) {
    const rho = nuclearDensity();
    const spoon = rho * 5e-6;
    lines.push({
      text: de
        ? `Kernmaterie: ρ ≈ ${sci(rho, 'de')} kg/m³. Ein Teelöffel (5 mL) wöge etwa ${sci(spoon / 1000, 'de')} t.`
        : `Nuclear matter: ρ ≈ ${sci(rho, 'en')} kg/m³. A teaspoon (5 mL) would weigh about ${sci(spoon / 1000, 'en')} t.`,
      bold: true,
    });
  }
  drawLines(g, t, { x: b.x + 14, y: b.y + 96, w: b.w - 28, h: b.h - 102 }, lines, 12.5);
}
