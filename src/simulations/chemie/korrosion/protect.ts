/**
 * Schutzverfahren im Schnitt: Stahlblech mit Lack, Zink- oder Zinnschicht
 * (mit Kratzer), Opferanode, Fremdstrom oder Edelstahl über die Jahre.
 * Schichtdicken sind überhöht gezeichnet, damit man sie sieht.
 */

import { drawImageFit, roundRect, subText, withAlpha } from '../../../sim-core';
import { drawCable, drawPowerSupply, liquidColor, mixColor } from '../../../sim-core/chem';
import { PLATE, protection, SUBSTANCE_COLORS, type ProtectionId, type ProtectionState, type SiteId } from './model';
import { arrow, card, pill, pillWidth, roleColors, wrapLines, type Box, type Lang, type Theme, plate as plateText } from './util';

type Img = HTMLImageElement | null | undefined;

export interface ProtectionSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  id: ProtectionId;
  site: SiteId;
  years: number;
  state: ProtectionState;
  time: number;
  roles: boolean;
  hide: boolean;
  sheet: Img;
  supply: Img;
  anode: Img;
  fmt: (v: number, d: number) => string;
}

/** Beispielbild zum Verfahren (Schlüssel in `images`). */
export const EXAMPLE_IMAGE: Record<ProtectionId, string | null> = {
  none: null,
  paint: 'bridge',
  paintx: 'bridge',
  zinc: 'fence',
  tin: 'can',
  anode: 'ship',
  current: 'pipe',
  steel: null,
};

export const EXAMPLE_TEXT: Record<ProtectionId, { de: string; en: string }> = {
  none: { de: 'Ungeschützter Stahl rostet an Luft und im Wasser.', en: 'Unprotected steel rusts in air and in water.' },
  paint: { de: 'Brücken werden lackiert und alle paar Jahre neu gestrichen.', en: 'Bridges are painted and repainted every few years.' },
  paintx: { de: 'Ein Steinschlag im Lack reicht: Dort beginnt der Rost.', en: 'One chip in the paint is enough: rust starts there.' },
  zinc: { de: 'Zäune, Leitplanken und Masten sind feuerverzinkt.', en: 'Fences, crash barriers and masts are hot-dip galvanised.' },
  tin: { de: 'Konservendosen sind innen verzinnt (Weißblech).', en: 'Food cans are tin-plated inside (tinplate).' },
  anode: { de: 'Schiffe tragen Zinkblöcke am Rumpf.', en: 'Ships carry zinc blocks on the hull.' },
  current: { de: 'Rohrleitungen im Boden schützt man mit Fremdstrom.', en: 'Pipelines in the ground are protected with impressed current.' },
  steel: { de: 'Edelstahl (mit Chrom) für Spülen, Besteck und Geländer.', en: 'Stainless steel (with chromium) for sinks, cutlery and railings.' },
};

/** Farbe der Schutzschicht. */
function layerColor(id: ProtectionId, t: Theme): string {
  if (id === 'paint' || id === 'paintx') return mixColor(SUBSTANCE_COLORS.paint, t.bg, t.dark ? 0.1 : 0);
  if (id === 'zinc') return SUBSTANCE_COLORS.zinc;
  if (id === 'tin') return SUBSTANCE_COLORS.tin;
  return 'transparent';
}

export function drawProtectionScene(g: CanvasRenderingContext2D, o: ProtectionSceneOptions): { plate: Box } {
  const t = o.theme;
  const r = o.box;
  const rc = roleColors(t);
  const de = o.lang === 'de';
  const st = o.state;
  const immersed = o.site === 'seawater';
  const prot = protection(o.id);
  // Umgebung: Meerwasser oder feuchte Küstenluft
  const envH = r.h * 0.5;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  if (immersed) {
    const lg = g.createLinearGradient(0, r.y, 0, r.y + envH);
    lg.addColorStop(0, withAlpha(SUBSTANCE_COLORS.sea, t.dark ? 0.45 : 0.25));
    lg.addColorStop(1, withAlpha(liquidColor(t, 0), t.dark ? 0.55 : 0.4));
    g.fillStyle = lg;
  } else g.fillStyle = mixColor(t.bg, t.text, 0.04);
  g.fillRect(r.x, r.y, r.w, envH + 20);
  g.restore();
  plateText(g, t, [immersed ? (de ? 'Meerwasser' : 'seawater') : de ? 'Küstenluft: feucht und salzig' : 'coastal air: damp and salty'], r.x + 12, r.y + 16, { weight: 600, align: 'left' });
  // Blech: Stahl 2 mm entspricht 30 % der Höhe; Schichten überhöht
  const plateTop = r.y + envH;
  const steelH = r.h * 0.3;
  const plate: Box = { x: r.x + 8, y: plateTop, w: r.w - 16, h: steelH };
  const scale = steelH / PLATE.steel;
  const scratch = o.id === 'paintx' || o.id === 'zinc' || o.id === 'tin';
  const cx = plate.x + plate.w * (o.id === 'anode' || o.id === 'current' ? 0.4 : 0.5);
  const scratchW = Math.max(14, plate.w * 0.05);
  // Stahl
  g.save();
  roundRect(g, plate.x, plate.y, plate.w, plate.h, 4);
  g.clip();
  if (o.sheet) drawImageFit(g, o.sheet, plate, 'cover');
  else {
    const lg = g.createLinearGradient(0, plate.y, 0, plate.y + plate.h);
    lg.addColorStop(0, mixColor(o.id === 'steel' ? SUBSTANCE_COLORS.stainless : SUBSTANCE_COLORS.iron, SUBSTANCE_COLORS.shine, 0.2));
    lg.addColorStop(1, SUBSTANCE_COLORS.ironDark);
    g.fillStyle = lg;
    g.fillRect(plate.x, plate.y, plate.w, plate.h);
  }
  g.restore();
  const plateLabel = o.id === 'steel' ? (de ? 'Edelstahl' : 'stainless steel') : de ? 'Stahl, 2 mm' : 'steel, 2 mm';
  plateText(g, t, [plateLabel], plate.x + 10, plate.y + plate.h - 14, { align: 'left' });
  // Abtrag des Stahls: gleichmäßig oder als Grube am Kratzer
  const loss = PLATE.steel - st.steel;
  const lossPx = loss * scale;
  const envFill = immersed ? withAlpha(liquidColor(t, 0), t.dark ? 0.55 : 0.4) : mixColor(t.bg, t.text, 0.04);
  if (lossPx > 0.3) {
    const pitW = scratch ? scratchW * (1 + Math.min(2.5, lossPx / 20)) : plate.w;
    const x0 = scratch ? cx - pitW / 2 : plate.x;
    g.save();
    g.fillStyle = t.bg;
    g.fillRect(x0, plate.y - 1, pitW, Math.min(plate.h + 2, lossPx + 1));
    g.fillStyle = envFill;
    g.fillRect(x0, plate.y - 1, pitW, Math.min(plate.h + 2, lossPx + 1));
    // Rost auf der Abtragsfläche
    if (!st.through) {
      g.fillStyle = withAlpha(SUBSTANCE_COLORS.rust, 0.9);
      g.fillRect(x0, plate.y + lossPx - 2, pitW, 4);
      for (let k = 0; k < 8; k++) {
        const px = x0 + ((k * 0.13 + 0.05) % 1) * pitW;
        g.beginPath();
        g.arc(px, plate.y + lossPx - 4, 2 + (k % 3), 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
    if (st.through)
      subText(g, de ? 'durchgerostet!' : 'rusted through!', x0 + pitW / 2, plate.y + plate.h / 2, { size: 13, family: t.font, weight: 800, color: SUBSTANCE_COLORS.rust, halo: t.bg, haloWidth: 4 });
  }
  // Schicht oben (Lack, Zink, Zinn) – sichtbar dick
  if (o.id === 'paint' || o.id === 'paintx' || o.id === 'zinc' || o.id === 'tin') {
    const full = o.id === 'tin' ? 6 : 16;
    const left = st.layerStart > 0 ? st.layer / st.layerStart : 0;
    const h = full * (o.id === 'paint' ? Math.max(0, left) : 1);
    const color = layerColor(o.id, t);
    g.save();
    g.fillStyle = color;
    if (o.id === 'zinc') {
      // Zink wird vom Kratzer aus abgetragen: Lücke wächst
      const gapW = scratchW + (1 - left) * plate.w * 0.9;
      g.fillRect(plate.x, plate.y - full, Math.max(0, cx - gapW / 2 - plate.x), full);
      g.fillRect(cx + gapW / 2, plate.y - full, Math.max(0, plate.x + plate.w - cx - gapW / 2), full);
    } else if (scratch) {
      g.fillRect(plate.x, plate.y - full, cx - scratchW / 2 - plate.x, full);
      g.fillRect(cx + scratchW / 2, plate.y - full, plate.x + plate.w - cx - scratchW / 2, full);
    } else if (h > 0.4) {
      // Lack wird mit der Zeit dünner und rissig
      g.fillRect(plate.x, plate.y - h, plate.w, h);
      if (left < 0.5) {
        g.fillStyle = envFill;
        for (let k = 0; k < 9; k++) g.fillRect(plate.x + plate.w * ((k + 0.4) / 9), plate.y - h, 3 + (1 - left) * 6, h);
      }
    }
    g.restore();
    const name = o.id === 'zinc' ? (de ? 'Zinkschicht' : 'zinc layer') : o.id === 'tin' ? (de ? 'Zinnschicht' : 'tin layer') : de ? 'Lack' : 'paint';
    plateText(g, t, [name], plate.x + plate.w - 10, plate.y - full - 11, { size: 11, align: 'right' });
    if (scratch) plateText(g, t, [de ? 'Kratzer' : 'scratch'], cx, plate.y - full - 11, { size: 11 });
  }
  // Passivschicht beim Edelstahl
  if (o.id === 'steel') {
    g.save();
    g.strokeStyle = withAlpha(rc.protect, 0.9);
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(plate.x, plate.y - 1);
    g.lineTo(plate.x + plate.w, plate.y - 1);
    g.stroke();
    g.restore();
    subText(g, de ? 'Chromoxid-Schicht (wenige Nanometer)' : 'chromium oxide layer (a few nanometres)', plate.x + plate.w / 2, plate.y - 12, {
      size: 11,
      family: t.font,
      weight: 700,
      color: rc.protect,
      halo: t.bg,
      haloWidth: 3,
    });
  }
  // Elektronen am Kratzer: Wer gibt sie ab?
  if (o.roles && scratch && !st.through && o.years > 0) {
    const y = plate.y + plate.h * 0.35;
    if (o.id === 'zinc' && st.layer > 0) {
      arrow(g, cx - scratchW * 2.6, y, cx - scratchW * 0.6, y, rc.electron, 2, 8);
      arrow(g, cx + scratchW * 2.6, y, cx + scratchW * 0.6, y, rc.electron, 2, 8);
      pill(g, t, de ? 'Zink: Anode' : 'zinc: anode', cx - scratchW * 4.5, plate.y - 34, rc.ox, 11);
      pill(g, t, de ? 'Stahl: Kathode' : 'steel: cathode', cx + scratchW * 4.2, plate.y - 34, rc.red, 11);
    } else if (o.id === 'tin') {
      arrow(g, cx - scratchW * 0.6, y, cx - scratchW * 2.6, y, rc.electron, 2, 8);
      arrow(g, cx + scratchW * 0.6, y, cx + scratchW * 2.6, y, rc.electron, 2, 8);
      pill(g, t, de ? 'Stahl: Anode' : 'steel: anode', cx, plate.y - 34, rc.ox, 11);
      const wc = pillWidth(g, t, de ? 'Zinn: Kathode' : 'tin: cathode', 11);
      pill(g, t, de ? 'Zinn: Kathode' : 'tin: cathode', Math.min(plate.x + plate.w - wc / 2, cx + scratchW * 5), plate.y - 58, rc.red, 11);
    } else if (o.id === 'paintx') pill(g, t, de ? 'Stahl: Anode' : 'steel: anode', cx, plate.y - 34, rc.ox, 11);
  }
  // Opferanode: Zinkblock an Kabel, schrumpft
  if (o.id === 'anode' && immersed) {
    const left = st.layerStart > 0 ? st.layer / st.layerStart : 0;
    const bw = Math.min(r.w * 0.22, 140) * (0.25 + 0.75 * Math.sqrt(left));
    const bh = Math.min(envH * 0.32, 60) * (0.35 + 0.65 * Math.sqrt(left));
    const ax = plate.x + plate.w * 0.78;
    const ay = plate.y - 18 - bh;
    drawCable(g, ax, ay + bh, ax, plate.y, withAlpha(t.text, 0.7), 0);
    if (left > 0.01) {
      if (o.anode) drawImageFit(g, o.anode, { x: ax - bw / 2, y: ay, w: bw, h: bh }, 'contain');
      else {
        g.fillStyle = SUBSTANCE_COLORS.zinc;
        roundRect(g, ax - bw / 2, ay, bw, bh, 4);
        g.fill();
        g.strokeStyle = withAlpha(t.text, 0.4);
        g.stroke();
      }
    }
    subText(g, left > 0.01 ? (de ? 'Zink-Opferanode' : 'zinc sacrificial anode') : de ? 'Anode verbraucht' : 'anode used up', ax, ay - 12, {
      size: 11,
      family: t.font,
      weight: 700,
      color: t.text,
      halo: t.bg,
      haloWidth: 3,
    });
    if (o.roles && left > 0.01) {
      const yy = plate.y + plate.h * 0.35;
      arrow(g, ax - 8, yy, plate.x + plate.w * 0.3, yy, rc.electron, 2, 8);
      pill(g, t, de ? 'Zink: Anode' : 'zinc: anode', ax, ay - 32, rc.ox, 11);
      pill(g, t, de ? 'Stahl: Kathode' : 'steel: cathode', plate.x + plate.w * 0.25, plate.y - 16, rc.red, 11);
      // Zink-Ionen verlassen den Block
      for (let k = 0; k < 3; k++) {
        const f = (o.time * 0.3 + k / 3) % 1;
        g.save();
        g.globalAlpha = 1 - f;
        subText(g, 'Zn²⁺', ax - bw / 2 - 8 - f * 30, ay + bh * (0.3 + 0.2 * k) - f * 16, { size: 11, family: t.font, weight: 700, color: rc.cation, halo: t.bg, haloWidth: 2 });
        g.restore();
      }
    }
  }
  // Fremdstrom: Netzgerät, Minus am Stahl, Plus an einer Hilfsanode
  if (o.id === 'current' && immersed) {
    const sw = Math.min(r.w * 0.2, 130);
    const sb: Box = { x: plate.x + plate.w - sw - 6, y: r.y + 26, w: sw, h: sw * 0.72 };
    const poles = drawPowerSupply(g, { ...sb, theme: t, image: o.supply, value: `${o.fmt(PLATE.supplyVoltage, 1)} V`, fraction: 0.4, on: true });
    const ax = sb.x - Math.max(50, sw * 0.5);
    const aTop = r.y + envH * 0.45;
    g.fillStyle = mixColor(SUBSTANCE_COLORS.stainless, t.text, 0.2);
    g.fillRect(ax - 5, aTop, 10, envH * 0.35);
    subText(g, de ? 'Hilfsanode' : 'auxiliary anode', ax, aTop - 10, { size: 11, family: t.font, weight: 700, color: t.text, halo: t.bg, haloWidth: 3 });
    drawCable(g, poles.plus.x, poles.plus.y, ax, aTop, withAlpha(t.series[1]!, 0.9), 20);
    drawCable(g, poles.minus.x, poles.minus.y, plate.x + plate.w * 0.62, plate.y, withAlpha(t.text, 0.75), 30);
    if (o.roles) {
      const yy = plate.y + plate.h * 0.35;
      arrow(g, plate.x + plate.w * 0.6, yy, plate.x + plate.w * 0.3, yy, rc.electron, 2, 8);
      pill(g, t, de ? 'Stahl: Kathode (−)' : 'steel: cathode (−)', plate.x + plate.w * 0.25, plate.y - 16, rc.red, 11);
    }
  }
  if (prot.needsWater && !immersed) {
    const lines = wrapLines(
      g,
      de ? 'Opferanode und Fremdstrom brauchen einen Elektrolyten: an der Luft wirken sie nicht.' : 'Sacrificial anodes and impressed current need an electrolyte: in air they do not work.',
      r.w * 0.7,
      `700 12px ${t.font}`,
    );
    lines.forEach((line, k) => subText(g, line, r.x + r.w / 2, r.y + envH * 0.45 + k * 16, { size: 12, family: t.font, weight: 700, color: rc.ox, halo: t.bg, haloWidth: 3 }));
  }
  // Zeitstrahl unten: Jahre
  const ty = plate.y + plate.h + 18;
  subText(g, de ? `nach ${o.fmt(o.years, 1)} Jahren` : `after ${o.fmt(o.years, 1)} years`, r.x + 12, ty, { size: 12, family: t.font, weight: 700, color: rc.time, align: 'left' });
  if (!o.hide)
    subText(g, de ? `Stahl übrig: ${o.fmt(st.steel / 1000, 2)} mm` : `steel left: ${o.fmt(st.steel / 1000, 2)} mm`, r.x + r.w - 12, ty, {
      size: 12,
      family: t.font,
      weight: 700,
      color: t.text,
      align: 'right',
    });
  return { plate };
}

/** Karte mit Erklärung und Beispielbild. */
export function drawExampleCard(g: CanvasRenderingContext2D, o: { box: Box; theme: Theme; lang: Lang; id: ProtectionId; img: Img; extra: string[]; /** Aufgabenmodus: Erklärung weglassen. */ hideHow?: boolean }): void {
  const t = o.theme;
  const r = o.box;
  const prot = protection(o.id);
  const textW = r.w - 30;
  const paras = [o.hideHow ? '?' : prot.how[o.lang], EXAMPLE_TEXT[o.id][o.lang], ...o.extra];
  const imgH = o.img ? Math.min(r.h * 0.42, 150) : 0;
  const wrapped = paras.map((para, k) => wrapLines(g, para, textW, `${k === 0 ? 600 : 500} 12px ${t.font}`));
  // Die Karte endet unter Text und Bild (höchstens so hoch wie der Platz)
  const textH = 42 + wrapped.reduce((a, lines) => a + lines.length * 16 + 4, 0);
  const h = Math.min(r.h, textH + (imgH ? imgH + 8 : 0));
  card(g, t, { ...r, h }, roleColors(t).protect);
  subText(g, prot.name[o.lang], r.x + 18, r.y + 20, { size: 13.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  let y = r.y + 42;
  for (const [k, lines] of wrapped.entries()) {
    for (const line of lines) {
      if (y > r.y + h - imgH - 10) break;
      subText(g, line, r.x + 18, y, { size: 12, family: t.font, weight: k === 0 ? 600 : 500, color: k >= 2 ? roleColors(t).time : t.text, align: 'left' });
      y += 16;
    }
    y += 4;
  }
  if (o.img) drawImageFit(g, o.img, { x: r.x + 14, y: r.y + h - imgH - 6, w: r.w - 28, h: imgH }, 'contain');
}
