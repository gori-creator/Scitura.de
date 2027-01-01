/**
 * Ansicht „Mikroskop“: rundes Sehfeld mit Maßstrich, daneben das Mikroskop
 * und eine Karte mit Vergrößerung, Sehfeld und Hinweisen zur Einstellung.
 */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, label, loc, T, type BioView } from '../../../sim-core/bio';
import { blocks, chips } from './common';
import { drawMicroscope } from './microscope';
import { APERTURE, BAR_UM, DEPTH, EYEPIECE, OBJECTIVES, fieldDiameterMm, illumination, resolutionUm, specimen, totalMagnification, type Objective, type SpecimenId } from './model';
import { FieldRenderer, stains, type FieldOptions } from './specimen';

export interface MikroState extends FieldOptions {
  line: boolean;
  deep: boolean;
  /** Lösungen verdeckt (Aufgabenmodus) */
  hidden: boolean;
  /** Gerätepixel je logischem Pixel */
  dpr: number;
}

export interface Field {
  cx: number;
  cy: number;
  rad: number;
}

const um = (v: BioView, x: number): string => (x >= 1000 ? `${v.fmt.num(x / 1000, x % 1000 ? 1 : 0)} mm` : `${v.fmt.num(x, 0)} µm`);
export const fieldText = (v: BioView, o: Objective): string => `${v.fmt.num(fieldDiameterMm(o), o === 4 ? 1 : o === 10 ? 1 : 2)} mm`;

/** Blick ins Okular: schwarzer Rand, Sehfeld, Messlinie, darunter Maßstrich */
function eyepieceView(v: BioView, r: FieldRenderer, f: Field, s: MikroState): void {
  const g = v.g;
  const { cx, cy, rad } = f;
  g.save();
  const ring = g.createRadialGradient(cx, cy, rad, cx, cy, rad + 11);
  ring.addColorStop(0, '#07080a');
  ring.addColorStop(0.7, '#191d24');
  ring.addColorStop(1, v.th.dark ? '#3a424f' : '#515a69');
  g.fillStyle = ring;
  g.shadowColor = 'rgba(0,0,0,0.3)';
  g.shadowBlur = 16;
  g.shadowOffsetY = 5;
  g.beginPath();
  g.arc(cx, cy, rad + 11, 0, Math.PI * 2);
  g.fill();
  g.restore();
  r.draw(g, v.th, cx, cy, rad, s.dpr, s);
  if (s.line) {
    g.save();
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.lineWidth = 4;
    const path = () => {
      g.beginPath();
      g.moveTo(cx - rad, cy);
      g.lineTo(cx + rad, cy);
      for (const x of [cx - rad + 1.5, cx + rad - 1.5]) {
        g.moveTo(x, cy - 9);
        g.lineTo(x, cy + 9);
      }
    };
    path();
    g.stroke();
    g.strokeStyle = '#14181f';
    g.lineWidth = 1.6;
    path();
    g.stroke();
    g.restore();
  }
  // Maßstrich und Sehfelddurchmesser
  const y = cy + rad + 30;
  const bar = BAR_UM[s.objective];
  const px = (bar / (fieldDiameterMm(s.objective) * 1000)) * 2 * rad;
  const x0 = cx - rad + 6;
  const short = rad < 170;
  g.strokeStyle = v.th.text;
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(x0, y);
  g.lineTo(x0 + px, y);
  g.moveTo(x0, y - 5);
  g.lineTo(x0, y + 5);
  g.moveTo(x0 + px, y - 5);
  g.lineTo(x0 + px, y + 5);
  g.stroke();
  label(v, um(v, bar), x0 + px + 8, y, { size: 13, weight: 650 });
  label(v, `${short ? 'Ø' : T(v, s.line ? 'Messlinie = Sehfeld' : 'Sehfeld Ø', s.line ? 'line = field of view' : 'field Ø')} ${s.hidden ? '?' : fieldText(v, s.objective)}`, cx + rad - 4, y, { size: 13, align: 'right', color: v.th.muted });
}

function specimenIcon(v: BioView, id: SpecimenId, box: Rect): void {
  const g = v.g;
  const col = stains(v.th);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const R = Math.min(box.w, box.h) / 2;
  g.save();
  const onion = id === 'zwiebel' ? v.image('onion') : null;
  const dish = id === 'bakterien' ? v.image('dish') : null;
  if (onion) {
    drawImageFit(g, onion, box);
  } else if (dish) {
    // Ausschnitt mit der Schale aus dem Foto 512 × 384
    const u = dish.width / 512;
    const h = (box.w * 353) / 377;
    g.drawImage(dish, 68 * u, 16 * u, 377 * u, 353 * u, box.x, box.y + (box.h - h) / 2, box.w, h);
  } else if (id === 'wasserpest') {
    const img = v.image('wasserpest');
    if (img) drawImageFit(g, img, box);
    else {
      g.strokeStyle = col.green;
      g.fillStyle = col.green;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cx, box.y + box.h);
      g.lineTo(cx, box.y + 4);
      g.stroke();
      for (let y = box.y + 8; y < box.y + box.h - 4; y += 9) {
        for (const side of [-1, 1]) {
          g.beginPath();
          g.ellipse(cx + side * 8, y, 9, 3, side * -0.5, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
  } else if (id === 'zwiebel') {
    const skin = bioColors(v.th).golgi;
    for (let k = 0; k < 4; k++) {
      g.fillStyle = k % 2 ? '#f6ead2' : withAlpha(skin, 0.75);
      g.beginPath();
      const s = R * (1 - k * 0.2);
      g.moveTo(cx, cy - s * 1.05);
      g.bezierCurveTo(cx + s * 1.3, cy - s * 0.4, cx + s, cy + s * 0.95, cx, cy + s * 0.9);
      g.bezierCurveTo(cx - s, cy + s * 0.95, cx - s * 1.3, cy - s * 0.4, cx, cy - s * 1.05);
      g.fill();
    }
  } else if (id === 'mund') {
    // Wattestäbchen
    const swab = v.image('swab');
    if (swab) {
      // weißes Stäbchen: getönte Scheibe dahinter, sonst verschwindet es auf der Karte
      g.fillStyle = withAlpha(v.th.series[0]!, 0.22);
      g.beginPath();
      g.arc(cx, cy, R * 1.08, 0, Math.PI * 2);
      g.fill();
      drawImageFit(g, swab, box);
      g.restore();
      return;
    }
    g.strokeStyle = '#c9a97a';
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx - R * 0.8, cy + R * 0.8);
    g.lineTo(cx + R * 0.35, cy - R * 0.35);
    g.stroke();
    g.fillStyle = '#f4f6f8';
    g.strokeStyle = '#aab3bf';
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(cx + R * 0.52, cy - R * 0.52, R * 0.38, R * 0.22, -Math.PI / 4, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  } else {
    // Petrischale mit Kolonien
    g.fillStyle = withAlpha('#e9d9a0', 0.9);
    g.strokeStyle = '#97a3b3';
    g.lineWidth = 2.5;
    g.beginPath();
    g.ellipse(cx, cy, R, R * 0.72, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = col.violet;
    for (const [x, y, s] of [[-0.45, -0.15, 0.13], [0.1, 0.2, 0.17], [0.45, -0.2, 0.1], [-0.1, -0.3, 0.07], [0.5, 0.28, 0.08], [-0.45, 0.28, 0.09]] as const) {
      g.beginPath();
      g.arc(cx + x * R, cy + y * R, s * R, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}

function infoCard(v: BioView, c: Rect, s: MikroState): void {
  const sp = specimen(s.id);
  const accent = v.th.series[0]!;
  card(v, c, accent);
  const icon = c.w < 300 ? 36 : Math.min(58, c.w * 0.18);
  specimenIcon(v, s.id, { x: c.x + c.w - icon - 12, y: c.y + 10, w: icon, h: icon });
  const x = c.x + 14;
  const w = c.w - 28;
  let y = cardTitle(v, { ...c, w: c.w - icon - 12 }, loc(v, sp.name), accent);
  y = blocks(v, [{ text: loc(v, sp.stain), size: 12.5, color: v.th.muted }], x, y - 4, w - icon - 8, c.y + c.h);
  const total = totalMagnification(s.objective);
  const sum = `${EYEPIECE} × ${s.objective} = ${s.hidden ? '?' : total}`;
  const lines = c.w < 300 ? `${EYEPIECE} × ${s.objective} = ${s.hidden ? '?' : total}-${T(v, 'fach', 'fold')}` : T(v, `Gesamtvergrößerung: ${sum}`, `Total magnification: ${sum}`);
  y = blocks(v, [{ text: lines, size: 15, weight: 700, gap: 6 }], x, Math.max(y, c.y + icon + 14), w, c.y + c.h - 8);

  // Rückmeldung zur Einstellung
  const light = illumination(s.aperture, s.objective);
  const blur = Math.abs(s.focus) > DEPTH[s.objective] * 0.9;
  const tip = blur
    ? T(v, 'Unscharf: Drehe am Feintrieb.', 'Out of focus: turn the fine focus.')
    : light.bright < 0.6
      ? T(v, 'Zu dunkel: Öffne die Blende etwas.', 'Too dark: open the diaphragm a little.')
      : light.veil > 0.2
        ? T(v, 'Sehr hell und flau: Schließe die Blende etwas.', 'Very bright and flat: close the diaphragm a little.')
        : '';
  if (tip) y = blocks(v, [{ text: tip, size: 13.5, weight: 650, color: v.th.series[1] }], x, y, w, c.y + c.h - 8);
  const list = [{ text: loc(v, sp.see[s.objective]), size: 13.5 }];
  if (s.line) list.push({ text: T(v, 'Zellen zählen: Zellgröße = Sehfeld : Anzahl der Zellen entlang der Linie.', 'Count cells: cell size = field of view : number of cells along the line.'), size: 13.5 });
  if (s.deep && !s.hidden) {
    const d = resolutionUm(APERTURE[s.objective]);
    list.push({ text: T(v, `Auflösungsgrenze bei diesem Objektiv: etwa ${v.fmt.num(d, 1)} µm (bestes Lichtmikroskop ≈ 0,2 µm).`, `Resolution limit of this objective: about ${v.fmt.num(d, 1)} µm (best light microscope ≈ 0.2 µm).`), size: 13.5 });
  }
  y = blocks(v, list, x, y, w, c.y + c.h - 8);
  // die typische Zellgröße wäre in Aufgaben schon die Lösung
  if (!s.hidden) blocks(v, [{ text: loc(v, sp.size), size: 12.5, color: v.th.muted }], x, y, w, c.y + c.h - 8);
}

function scope(v: BioView, box: Rect, s: MikroState): void {
  const objChips = OBJECTIVES.map((o) => ({ id: `ob:${o}`, text: `${o}×`, active: o === s.objective, aria: T(v, `Objektiv ${o}×`, `${o}× objective`) }));
  const chipH = 30;
  const compact = box.w < 180;
  const listH = compact ? chips(v, objChips, box.x, 0, box.w, { size: 13, draw: false }) : chipH;
  const inner = { x: box.x, y: box.y, w: box.w, h: box.h - listH - (compact ? 6 : 26) };
  const a = drawMicroscope(v.g, v.th, inner, s);
  v.hit('rev', a.revolver, T(v, 'Objektivrevolver weiterdrehen', 'turn the nosepiece'));
  if (box.w >= 250 && inner.h >= 170) {
    const note = (p: [number, number], text: string, side: -1 | 1) => {
      const x = side < 0 ? box.x + 2 : box.x + box.w - 2;
      const tw = Math.min(box.w * 0.3, v.g.measureText(text).width);
      v.g.strokeStyle = withAlpha(v.th.muted, 0.6);
      v.g.lineWidth = 1;
      v.g.beginPath();
      v.g.moveTo(p[0], p[1]);
      v.g.lineTo(side < 0 ? Math.min(p[0], x + tw + 8) : Math.max(p[0], x - tw - 8), p[1]);
      v.g.stroke();
      label(v, text, x, p[1], { size: 12, align: side < 0 ? 'left' : 'right', color: v.th.muted, halo: true });
    };
    v.g.font = `12px ${v.th.font}`;
    note(a.eyepiece, T(v, 'Okular 10×', 'eyepiece 10×'), -1);
    note(a.objective, T(v, 'Objektiv', 'objective'), -1);
    note(a.stage, T(v, 'Objekttisch', 'stage'), -1);
    note(a.diaphragm, T(v, 'Blende', 'diaphragm'), -1);
    note(a.lamp, T(v, 'Lampe', 'lamp'), -1);
    note(a.knob, T(v, 'Trieb', 'focus'), 1);
  }
  if (!compact) label(v, T(v, 'Objektiv wählen', 'choose objective'), box.x + box.w / 2, box.y + box.h - chipH - 13, { size: 12, align: 'center', color: v.th.muted });
  chips(v, objChips, box.x, box.y + box.h - listH, box.w, { center: true, size: compact ? 13 : 14 });
}

/** Zeichnet die Ansicht und liefert das Sehfeld (zum Ziehen). */
export function drawMikro(v: BioView, r: Rect, renderer: FieldRenderer, s: MikroState): Field {
  const pad = 12;
  if (r.w >= 620 || r.w > r.h) {
    const rad = Math.max(60, Math.min((r.h - 2 * pad - 66) / 2, (r.w - 3 * pad - 232) / 2 - 11));
    const f: Field = { cx: pad + 11 + rad, cy: pad + 11 + rad, rad };
    f.cy += Math.max(0, (r.h - 2 * pad - (2 * rad + 66)) / 2);
    eyepieceView(v, renderer, f, s);
    const x = f.cx + rad + 11 + pad;
    const w = r.w - x - pad;
    const h = r.h - 2 * pad;
    if (w >= 520) {
      // sehr breit: Mikroskop und Karte nebeneinander
      const sw = w * 0.52;
      scope(v, { x, y: pad, w: sw - 6, h }, s);
      infoCard(v, { x: x + sw + 6, y: pad, w: w - sw - 6, h }, s);
    } else {
      const sh = Math.min(h * (h < 420 ? 0.4 : 0.56), w * 1.1);
      scope(v, { x, y: pad, w, h: sh }, s);
      infoCard(v, { x, y: pad + sh + 10, w, h: h - sh - 10 }, s);
    }
    return f;
  }
  const rad = Math.max(60, Math.min((r.w - 2 * pad) / 2 - 11, r.h * 0.25));
  const f: Field = { cx: r.w / 2, cy: pad + 11 + rad, rad };
  eyepieceView(v, renderer, f, s);
  // unten: kleines Mikroskop links, Karte rechts
  const top = f.cy + rad + 46;
  const rest = r.h - top - pad / 2;
  const sw = Math.max(104, r.w * 0.29);
  scope(v, { x: 6, y: top, w: sw, h: rest }, s);
  infoCard(v, { x: sw + 10, y: top, w: r.w - sw - 16, h: rest }, s);
  return f;
}

/** Kurzer Rahmen um das Sehfeld, wenn es per Tastatur gewählt ist */
export function focusFrame(v: BioView, f: Field): void {
  v.g.strokeStyle = v.th.series[0]!;
  v.g.lineWidth = 2;
  roundRect(v.g, f.cx - f.rad - 12, f.cy - f.rad - 12, 2 * f.rad + 24, 2 * f.rad + 24, 16);
  v.g.stroke();
}
