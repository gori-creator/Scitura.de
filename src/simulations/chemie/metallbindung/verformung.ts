/**
 * Ansicht „Verformung“: Seitenansicht eines Metallgitters in Schichten. Ein
 * Hammerschlag schiebt die oberen Schichten um eine Teilung – das Metall
 * bleibt ganz, weil das Elektronengas die Rümpfe weiter zusammenhält.
 * Daneben (Vergleich) ein Ionengitter: gleichnamige Ionen kommen übereinander,
 * stoßen sich ab, der Kristall bricht. Vertieft: Legierung mit größeren
 * Fremdatomen an der Gleitebene (Gleiten behindert, härter).
 */

import { roundRect, subText, withAlpha } from '../../../sim-core';
import { drawSphere, mixColor } from '../../../sim-core/chem';
import { alloySites, blockersOnPlane, electronAt, ionText, likeChargesAfterShift, num, saltCharge, SLAB_COLS, SLAB_ROWS, SLIP_ROW, slipDistance, SUBSTANCE_COLORS } from './model';
import { arrow, card, ease, fitFont, ionColors, linesCard, roleColors, solidPill, type Box, type CardLine, type Lang, type Theme } from './util';

export interface DeformSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  /** Schlag-Fortschritt 0 … 1 (1 = Endzustand nach dem Schlag) */
  hit: number;
  /** Ionengitter zum Vergleich zeigen */
  compare: boolean;
  /** Anteil Fremdatome in % (0 = reines Metall) */
  alloy: number;
  time: number;
  hide: boolean;
  adv: boolean;
  photo: CanvasImageSource | null;
  /** Foto zeigt Messing (Legierung) statt des Schmiedens */
  alloyPhoto?: boolean;
}

export interface DeformHits {
  panels: Box[];
}

/** Phasen des Schlags: Hammer kommt (0 … 0,3), Schichten gleiten (0,3 … 0,75), Salz bricht (0,75 … 1). */
export function hitPhases(p: number): { swing: number; slide: number; split: number } {
  const c = (a: number, b: number) => ease((p - a) / (b - a));
  return { swing: c(0, 0.3), slide: c(0.3, 0.75), split: c(0.75, 1) };
}

export function drawDeformScene(g: CanvasRenderingContext2D, o: DeformSceneOptions): DeformHits {
  const b = o.box;
  const gap = 12;
  const hits: DeformHits = { panels: [] };
  let metal: Box;
  let salt: Box | null = null;
  let info: Box;
  let photo: Box;
  if (o.narrow) {
    const hm = b.h * (o.compare ? 0.28 : 0.42);
    const hs = o.compare ? b.h * 0.25 : 0;
    const hi = b.h * 0.3;
    metal = { x: b.x, y: b.y, w: b.w, h: hm };
    if (o.compare) salt = { x: b.x, y: b.y + hm + gap, w: b.w, h: hs - gap };
    info = { x: b.x, y: b.y + hm + hs + gap, w: b.w, h: hi - gap };
    photo = { x: b.x, y: b.y + hm + hs + hi + gap, w: b.w, h: b.h - hm - hs - hi - gap };
  } else {
    const ht = b.h * 0.62;
    if (o.compare) {
      const w = (b.w - gap) / 2;
      metal = { x: b.x, y: b.y, w, h: ht };
      salt = { x: b.x + w + gap, y: b.y, w, h: ht };
    } else metal = { x: b.x, y: b.y, w: b.w, h: ht };
    const wi = b.w * 0.68;
    info = { x: b.x, y: b.y + ht + gap, w: wi, h: b.h - ht - gap };
    photo = { x: b.x + wi + gap, y: b.y + ht + gap, w: b.w - wi - gap, h: b.h - ht - gap };
  }
  drawMetalSlab(g, metal, o);
  hits.panels.push(metal);
  if (salt) {
    drawSaltSlab(g, salt, o);
    hits.panels.push(salt);
  }
  drawInfo(g, info, o);
  drawPhoto(g, photo, o);
  return hits;
}

/** Teilung und Ursprung des Gitters in einem Feld. */
function slabGeometry(field: Box): { d: number; ox: number; oy: number } {
  const d = Math.min(field.w / (SLAB_COLS + 2.4), field.h / (SLAB_ROWS + 0.6));
  const ox = field.x + (field.w - d * SLAB_COLS) / 2 + d * 0.2;
  const oy = field.y + (field.h - d * SLAB_ROWS) / 2;
  return { d, ox, oy };
}

/** Hammerkopf, der von links gegen die oberen Schichten schlägt. */
function drawHammer(g: CanvasRenderingContext2D, t: Theme, x: number, y: number, h: number, swing: number): void {
  const off = (1 - swing) * h * 1.6;
  const hx = x - off;
  const head = { w: h * 0.75, h };
  g.save();
  // Stiel
  g.fillStyle = mixColor(t.muted, t.text, 0.2);
  roundRect(g, hx - head.w - h * 1.3, y + head.h / 2 - 4, h * 1.4, 8, 3);
  g.fill();
  // Kopf
  const grad = g.createLinearGradient(hx - head.w, y, hx, y + head.h);
  grad.addColorStop(0, mixColor(SUBSTANCE_COLORS.iron, SUBSTANCE_COLORS.shine, 0.35));
  grad.addColorStop(1, mixColor(SUBSTANCE_COLORS.iron, SUBSTANCE_COLORS.shade, 0.3));
  g.fillStyle = grad;
  roundRect(g, hx - head.w, y, head.w, head.h, 4);
  g.fill();
  g.restore();
}

function slipLine(g: CanvasRenderingContext2D, ox: number, oy: number, d: number, color: string): void {
  const y = oy + d * SLIP_ROW;
  g.save();
  g.strokeStyle = withAlpha(color, 0.8);
  g.setLineDash([6, 5]);
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(ox - d * 0.6, y);
  g.lineTo(ox + d * (SLAB_COLS + 1.4), y);
  g.stroke();
  g.restore();
}

function drawMetalSlab(g: CanvasRenderingContext2D, b: Box, o: DeformSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const ic = ionColors(t);
  const alloy = o.adv ? o.alloy : 0;
  card(g, t, b);
  const title = alloy > 0 ? (de ? `Legierung (${alloy} % Fremdatome)` : `Alloy (${alloy} % foreign atoms)`) : de ? 'Metall: Schichten gleiten' : 'Metal: layers slide';
  subText(g, title, b.x + 14, b.y + 20, { size: fitFont(g, title, b.w - 28, 14, t.font) || 11, family: t.font, weight: 700, color: t.text, align: 'left' });
  const field: Box = { x: b.x + 10, y: b.y + 36, w: b.w - 20, h: b.h - 62 };
  const { d, ox, oy } = slabGeometry(field);
  const ph = hitPhases(o.hit);
  const sites = new Set(alloySites(alloy));
  const reach = slipDistance(blockersOnPlane([...sites]));
  const shift = ph.slide * reach * d;
  const coreR = d * 0.3;

  // Elektronengas: Fläche unten und oben (oben mit verschoben)
  g.save();
  g.fillStyle = withAlpha(rc.electron, t.dark ? 0.18 : 0.1);
  roundRect(g, ox - d * 0.1, oy + d * SLIP_ROW - 1, d * SLAB_COLS + d * 0.2, d * (SLAB_ROWS - SLIP_ROW) + d * 0.1, 8);
  g.fill();
  roundRect(g, ox - d * 0.1 + shift, oy - d * 0.1, d * SLAB_COLS + d * 0.2, d * SLIP_ROW + 2, 8);
  g.fill();
  g.restore();

  // Rümpfe
  for (let r = 0; r < SLAB_ROWS; r++) {
    for (let c = 0; c < SLAB_COLS; c++) {
      const k = r * SLAB_COLS + c;
      const x = ox + d * (c + 0.5) + (r < SLIP_ROW ? shift : 0);
      const y = oy + d * (r + 0.5);
      const foreign = sites.has(k);
      drawSphere(g, x, y, foreign ? coreR * 1.35 : coreR, foreign ? t.series[4]! : ic.cation, { dark: t.dark });
      if (!foreign && coreR >= 12) subText(g, '+', x, y, { size: coreR * 0.9, family: t.font, weight: 700, color: '#fff' });
    }
  }
  // Elektronen über dem ganzen Stück
  const n = SLAB_COLS * SLAB_ROWS;
  g.save();
  g.fillStyle = rc.electron;
  for (let i = 0; i < n; i++) {
    const p = electronAt(i, o.time * 0.8);
    const y = oy + p.y * d * SLAB_ROWS;
    const x = ox + p.x * d * SLAB_COLS + (y < oy + d * SLIP_ROW ? shift : 0);
    g.beginPath();
    g.arc(x, y, Math.max(2, d * 0.07), 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
  slipLine(g, ox, oy, d, rc.accent);
  if (o.hit > 0) {
    // Hammer nur innerhalb der eigenen Karte
    g.save();
    roundRect(g, b.x, b.y, b.w, b.h, 12);
    g.clip();
    drawHammer(g, t, ox + shift - d * 0.25, oy + d * 0.05, d * (SLIP_ROW - 0.1), ph.swing);
    g.restore();
  } else arrow(g, ox - d * 1.1, oy + d * SLIP_ROW * 0.5, ox - d * 0.35, oy + d * SLIP_ROW * 0.5, t.muted, 2, 9);
  const done = o.hit >= 0.999;
  const status = done
    ? alloy > 0 && reach < 1
      ? de
        ? `verformt, aber nur ${num(Math.round(reach * 100), o.lang)} % einer Teilung`
        : `deformed, but only ${num(Math.round(reach * 100), o.lang)} % of a spacing`
      : de
        ? 'verformt – das Metall hält zusammen'
        : 'deformed – the metal holds together'
    : de
      ? 'Kraft von links auf die oberen Schichten'
      : 'force from the left on the upper layers';
  solidPill(g, t, status, b.x + b.w / 2, b.y + b.h - 14, done ? rc.ok : t.muted, 11);
}

function drawSaltSlab(g: CanvasRenderingContext2D, b: Box, o: DeformSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const ic = ionColors(t);
  card(g, t, b);
  const title = de ? 'Salz (Ionengitter): Kristall bricht' : 'Salt (ionic lattice): crystal breaks';
  subText(g, title, b.x + 14, b.y + 20, { size: fitFont(g, title, b.w - 28, 14, t.font) || 11, family: t.font, weight: 700, color: t.text, align: 'left' });
  const field: Box = { x: b.x + 10, y: b.y + 36, w: b.w - 20, h: b.h - 62 };
  const { d, ox, oy } = slabGeometry(field);
  const ph = hitPhases(o.hit);
  const shift = ph.slide * d;
  const lift = ph.split * d * 0.9;
  const tilt = ph.split * -0.12;
  const r = d * 0.32;
  const pivotX = ox + d * SLAB_COLS + shift;
  const pivotY = oy + d * SLIP_ROW;

  const drawIon = (c: number, row: number, x: number, y: number) => {
    const q = saltCharge(c, row);
    const cr = q > 0 ? r * 0.75 : r;
    drawSphere(g, x, y, cr, q > 0 ? ic.cation : ic.anion, { dark: t.dark });
    if (cr >= 12) subText(g, q > 0 ? '+' : '−', x, y, { size: cr * 0.95, family: t.font, weight: 700, color: '#fff' });
  };
  // untere Schichten
  for (let row = SLIP_ROW; row < SLAB_ROWS; row++) for (let c = 0; c < SLAB_COLS; c++) drawIon(c, row, ox + d * (c + 0.5), oy + d * (row + 0.5));
  // obere Schichten: verschoben, dann gehoben und gekippt
  g.save();
  g.translate(pivotX, pivotY - lift);
  g.rotate(tilt);
  g.translate(-pivotX, -pivotY);
  for (let row = 0; row < SLIP_ROW; row++) for (let c = 0; c < SLAB_COLS; c++) drawIon(c, row, ox + d * (c + 0.5) + shift, oy + d * (row + 0.5));
  g.restore();

  // Abstoßung: gleichnamige Ionen übereinander
  if (ph.slide > 0.85 && ph.split < 0.98) {
    const s = Math.round(ph.slide);
    for (let c = 0; c < SLAB_COLS; c++) {
      const upper = c - s;
      if (upper < 0 || saltCharge(upper, SLIP_ROW - 1) !== saltCharge(c, SLIP_ROW)) continue;
      const x = ox + d * (c + 0.5);
      const y = oy + d * SLIP_ROW;
      arrow(g, x, y - 3, x, y - d * 0.42 - lift, rc.warn, 2, 7);
      arrow(g, x, y + 3, x, y + d * 0.42, rc.warn, 2, 7);
    }
  }
  if (ph.split > 0.05) {
    // Bruchlinie
    g.save();
    g.strokeStyle = rc.warn;
    g.lineWidth = 2;
    g.beginPath();
    const y = oy + d * SLIP_ROW;
    for (let i = 0; i <= 12; i++) {
      const x = ox + (d * SLAB_COLS * i) / 12;
      const yy = y + (i % 2 === 0 ? -3 : 3) * ph.split;
      if (i === 0) g.moveTo(x, yy);
      else g.lineTo(x, yy);
    }
    g.stroke();
    g.restore();
  } else slipLine(g, ox, oy, d, rc.accent);
  if (o.hit > 0) {
    // Hammer nur innerhalb der eigenen Karte
    g.save();
    roundRect(g, b.x, b.y, b.w, b.h, 12);
    g.clip();
    drawHammer(g, t, ox + shift - d * 0.25, oy + d * 0.05 - lift, d * (SLIP_ROW - 0.1), ph.swing);
    g.restore();
  } else arrow(g, ox - d * 1.1, oy + d * SLIP_ROW * 0.5, ox - d * 0.35, oy + d * SLIP_ROW * 0.5, t.muted, 2, 9);
  const done = o.hit >= 0.999;
  const pairs = likeChargesAfterShift(1);
  const status = done
    ? de
      ? `${o.hide ? '?' : pairs} gleichnamige Paare übereinander → Bruch`
      : `${o.hide ? '?' : pairs} like-charged pairs on top of each other → fracture`
    : de
      ? `${ionText('Na', 1)} und ${ionText('Cl', -1)} im Wechsel`
      : `${ionText('Na', 1)} and ${ionText('Cl', -1)} alternating`;
  solidPill(g, t, status, b.x + b.w / 2, b.y + b.h - 14, done ? rc.warn : t.muted, 11);
}

function drawInfo(g: CanvasRenderingContext2D, b: Box, o: DeformSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const alloy = o.adv ? o.alloy : 0;
  const lines: CardLine[] = [];
  const done = o.hit >= 0.999;
  if (!done) {
    lines.push({
      text: de
        ? '„Hammerschlag“ schiebt die oberen Schichten nach rechts. Was passiert mit dem Metall, was mit dem Salz?'
        : '“Hammer blow” pushes the upper layers to the right. What happens to the metal, what to the salt?',
    });
  } else {
    lines.push({
      text: de
        ? 'Metall: Nach dem Gleiten hat jeder Rumpf wieder gleich geladene Nachbarn und das Elektronengas ringsum. Die Anziehung bleibt – das Metall ist nur verformt.'
        : 'Metal: after sliding each core again has the same kind of neighbours and the electron gas all around. The attraction remains – the metal is merely deformed.',
    });
    if (o.compare)
      lines.push({
        text: de
          ? 'Salz: Nach einer Verschiebung um einen Ionenabstand liegen gleich geladene Ionen übereinander. Sie stoßen sich ab, der Kristall bricht – Salze sind spröde.'
          : 'Salt: after a shift by one ion spacing, ions of the same charge lie on top of each other. They repel, the crystal breaks – salts are brittle.',
      });
  }
  if (alloy > 0) {
    const blockers = blockersOnPlane(alloySites(alloy));
    const reach = slipDistance(blockers);
    lines.push({
      text: de
        ? `Legierung: ${blockers} größere Fremdatome an der Gleitebene verhaken die Schichten; sie gleiten nur ${num(Math.round(reach * 100), 'de')} % so weit – das Metall ist härter (Modell, qualitativ).`
        : `Alloy: ${blockers} larger foreign atoms at the slip plane snag the layers; they slide only ${num(Math.round(reach * 100), 'en')} % as far – the metal is harder (model, qualitative).`,
      color: rc.accent,
    });
  }
  linesCard(g, t, b, de ? 'Verformbar oder spröde?' : 'Malleable or brittle?', lines, rc.accent, o.narrow ? 12 : 13);
}

function drawPhoto(g: CanvasRenderingContext2D, b: Box, o: DeformSceneOptions): void {
  const t = o.theme;
  card(g, t, b);
  const caption = o.alloyPhoto ? (o.lang === 'de' ? 'Messing: Legierung aus Kupfer und Zink' : 'Brass: alloy of copper and zinc') : o.lang === 'de' ? 'Schmieden: glühendes Eisen' : 'Forging: red-hot iron';
  if (o.photo) {
    const img = o.photo as unknown as { width: number; height: number };
    const s = Math.min((b.w - 16) / img.width, (b.h - 16) / img.height);
    const w = img.width * s;
    const h = img.height * s;
    const x = b.x + (b.w - w) / 2;
    const y = b.y + (b.h - h) / 2;
    g.drawImage(o.photo, x, y, w, h);
    solidPill(g, t, caption, x + w / 2, y + h - 14, t.text, 10.5);
    return;
  }
  drawAnvil(g, { x: b.x + 10, y: b.y + 10, w: b.w - 20, h: b.h - 38 }, t, o.time);
  subText(g, caption, b.x + b.w / 2, b.y + b.h - 15, { size: 11, family: t.font, weight: 600, color: t.muted });
}

/** Gezeichneter Ersatz: Amboss mit glühendem Eisenstab. */
export function drawAnvil(g: CanvasRenderingContext2D, b: Box, t: Theme, time: number): void {
  const s = Math.min(b.w / 2.2, b.h / 1.1);
  const cx = b.x + b.w / 2;
  const base = b.y + b.h;
  const fe = SUBSTANCE_COLORS.iron;
  g.save();
  g.fillStyle = withAlpha(t.text, t.dark ? 0.25 : 0.1);
  g.beginPath();
  g.ellipse(cx, base, s * 0.7, 5, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = mixColor(fe, SUBSTANCE_COLORS.shade, 0.35);
  // Fuß
  g.beginPath();
  g.moveTo(cx - s * 0.45, base);
  g.lineTo(cx + s * 0.45, base);
  g.lineTo(cx + s * 0.25, base - s * 0.3);
  g.lineTo(cx - s * 0.25, base - s * 0.3);
  g.closePath();
  g.fill();
  // Körper mit Horn
  g.fillStyle = fe;
  g.beginPath();
  g.moveTo(cx - s * 0.6, base - s * 0.3);
  g.lineTo(cx + s * 0.55, base - s * 0.3);
  g.lineTo(cx + s * 0.6, base - s * 0.55);
  g.lineTo(cx - s * 0.7, base - s * 0.55);
  g.quadraticCurveTo(cx - s * 1.0, base - s * 0.5, cx - s * 1.05, base - s * 0.62);
  g.quadraticCurveTo(cx - s * 0.85, base - s * 0.45, cx - s * 0.6, base - s * 0.3);
  g.fill();
  g.restore();
  // glühender Stab
  const pulse = 0.85 + 0.15 * Math.sin(time * 3);
  g.save();
  const grad = g.createLinearGradient(cx - s * 0.5, 0, cx + s * 0.5, 0);
  grad.addColorStop(0, mixColor(fe, SUBSTANCE_COLORS.glow, 0.3));
  grad.addColorStop(0.5, mixColor(SUBSTANCE_COLORS.glow, SUBSTANCE_COLORS.lamp, 0.4 * pulse));
  grad.addColorStop(1, mixColor(fe, SUBSTANCE_COLORS.glow, 0.5));
  g.fillStyle = grad;
  roundRect(g, cx - s * 0.5, base - s * 0.55 - s * 0.09, s * 1.0, s * 0.09, 3);
  g.fill();
  g.fillStyle = withAlpha(SUBSTANCE_COLORS.glow, 0.25 * pulse);
  g.beginPath();
  g.ellipse(cx, base - s * 0.6, s * 0.6, s * 0.14, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}
