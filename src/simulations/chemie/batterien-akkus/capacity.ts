/**
 * Ansicht „Kapazität“ (vertieft): theoretische Kapazität von
 * Elektrodenmaterialien aus den Faraday-Gesetzen. Balken je Material
 * (mAh je Gramm), Rechenweg für die gewählte Masse und der Vergleich der
 * ganzen Zelle (theoretisch aus der Gesamtreaktion gegen den Richtwert).
 */
import { drawPhotoRow, roundRect, subText, withAlpha } from '../../../sim-core';
import type { PhotoRowItem } from '../../../sim-core';
import { FARADAY } from '../../../sim-core/chem';
import { battery, capacityCalc, cellTheory, material, MATERIALS, SHORT_NAME, utilisation, type BatteryId, type MaterialId } from './model';
import { card, cardFill, linesCard, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

export interface CapacityOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  mat: MaterialId;
  /** Masse in g. */
  mass: number;
  /** Zelltyp für den Vergleich der ganzen Zelle. */
  cell: BatteryId;
  hide: boolean;
  fmt: (v: number, d: number) => string;
  sci: (v: number) => string;
  narrow: boolean;
  /** Foto des gewählten Stoffs (optional, nur als Zusatz über der Rechnung) */
  photo?: PhotoRowItem['img'];
}

export interface CapacityLayout {
  hits: { id: MaterialId; box: Box }[];
}

/** Balken der spezifischen Kapazität (mAh/g); Lithium-Metall sprengt die Skala und wird gebrochen gezeichnet. */
function drawBars(g: CanvasRenderingContext2D, t: Theme, r: Box, o: CapacityOptions): CapacityLayout['hits'] {
  card(g, t, r);
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const size = Math.max(10, Math.min(12.5, r.w / 34));
  subText(g, de ? 'Theoretische Kapazität je Gramm' : 'Theoretical capacity per gram', r.x + 14, r.y + 16, { size: size + 1, family: t.font, weight: 700, color: t.text, align: 'left' });
  const labelW = Math.min(110, r.w * 0.3);
  const left = r.x + 14 + labelW;
  const right = r.x + r.w - 70;
  const top = r.y + 34;
  const rowH = (r.h - 44) / MATERIALS.length;
  const cap = 1000;
  const hits: CapacityLayout['hits'] = [];
  MATERIALS.forEach((m, i) => {
    const c = capacityCalc(m, 1);
    const y = top + i * rowH;
    const sel = m.id === o.mat;
    const broken = c.specific > cap;
    const w = (Math.min(c.specific, cap) / cap) * (right - left);
    const bh = Math.min(22, rowH * 0.6);
    const color = m.cells.length === 0 ? t.muted : m.id === 'zn' || m.id === 'pb' || m.id === 'lic6' || m.id === 'li' ? rc.ox : rc.red;
    g.save();
    g.fillStyle = withAlpha(color, sel ? 0.9 : 0.45);
    roundRect(g, left, y + (rowH - bh) / 2, Math.max(2, w), bh, 4);
    g.fill();
    if (sel) {
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      roundRect(g, left, y + (rowH - bh) / 2, Math.max(2, w), bh, 4);
      g.stroke();
    }
    if (broken) {
      // Bruchzeichen: Balken ist viel länger als gezeichnet
      g.strokeStyle = cardFill(t);
      g.lineWidth = 4;
      const bx = left + w * 0.82;
      g.beginPath();
      g.moveTo(bx - 4, y + (rowH - bh) / 2 - 2);
      g.lineTo(bx + 4, y + (rowH + bh) / 2 + 2);
      g.moveTo(bx + 6, y + (rowH - bh) / 2 - 2);
      g.lineTo(bx + 14, y + (rowH + bh) / 2 + 2);
      g.stroke();
    }
    g.restore();
    subText(g, m.label, left - 8, y + rowH / 2, { size, family: t.font, weight: sel ? 800 : 600, color: t.text, align: 'right' });
    const val = o.hide && sel ? '?' : `${o.fmt(c.specific, 0)}`;
    subText(g, val, left + Math.max(2, w) + 6, y + rowH / 2, { size: size * 0.95, family: t.font, weight: 700, color: t.text, align: 'left', halo: cardFill(t), haloWidth: 3 });
    hits.push({ id: m.id, box: { x: r.x, y, w: r.w, h: rowH } });
  });
  subText(g, 'mAh/g', r.x + r.w - 14, r.y + 16, { size: size * 0.95, family: t.font, weight: 600, color: t.muted, align: 'right' });
  return hits;
}

/** Ganze Ansicht. */
export function drawCapacityView(g: CanvasRenderingContext2D, o: CapacityOptions): CapacityLayout {
  const t = o.theme;
  const de = o.lang === 'de';
  const { box } = o;
  const m = material(o.mat);
  const c = capacityCalc(m, o.mass);
  const rc = roleColors(t);
  const f = o.fmt;
  const barsBox: Box = o.narrow ? { x: box.x, y: box.y, w: box.w, h: box.h * 0.4 } : { x: box.x, y: box.y, w: box.w * 0.48, h: box.h };
  const right: Box = o.narrow ? { x: box.x, y: box.y + box.h * 0.4 + 8, w: box.w, h: box.h * 0.6 - 8 } : { x: box.x + box.w * 0.48 + 10, y: box.y, w: box.w * 0.52 - 10, h: box.h };
  const hits = drawBars(g, t, barsBox, o);
  const mTxt = f(o.mass, o.mass < 10 ? 1 : 0);
  const lines: CardLine[] = [
    { label: de ? 'Teilreaktion' : 'Half-reaction', text: m.half, bold: true },
    { label: de ? 'Stoffmenge' : 'Amount', text: `n = m / M = ${mTxt} g / ${f(c.M, 2)} g/mol = ${o.sci(c.n)} mol`, hidden: o.hide },
    { label: de ? `Elektronen (z = ${m.z})` : `Electrons (z = ${m.z})`, text: `n(e⁻) = ${m.z} · n = ${o.sci(c.ne)} mol`, hidden: o.hide },
    { label: de ? 'Ladung' : 'Charge', text: `Q = n(e⁻) · F = ${o.sci(c.Q)} C`, hidden: o.hide, color: rc.electron },
    { label: de ? 'in Amperestunden (1 Ah = 3600 C)' : 'in ampere-hours (1 Ah = 3600 C)', text: `Q = ${f(c.ah, c.ah < 1 ? 3 : 2)} Ah = ${f(c.ah * 1000, 0)} mAh`, hidden: o.hide, bold: true },
    { label: de ? 'Je Gramm' : 'Per gram', text: `${f(c.specific, 0)} mAh/g · ${de ? 'für 1 Ah braucht man' : 'for 1 Ah you need'} ${f(c.perAh, 2)} g`, hidden: o.hide, bold: true },
  ];
  const th = cellTheory(o.cell);
  const b = battery(o.cell);
  if (th) {
    const u = utilisation(o.cell);
    lines.push({
      label: de ? `Ganze Zelle ${SHORT_NAME[o.cell].de} (theoretisch, alle Edukte)` : `Whole ${SHORT_NAME[o.cell].en} cell (theoretical, all reactants)`,
      text: `${f(th.ahPerKg, 1)} Ah/kg · ${f(th.whPerKg, 0)} Wh/kg (${f(th.voltage, 2)} V)`,
      hidden: o.hide,
    });
    lines.push({
      label: de ? 'Reale Zelle (Richtwert)' : 'Real cell (typical)',
      text: de
        ? `${b.whPerKg[0]}–${b.whPerKg[1]} Wh/kg – nur etwa ${f((u ?? 0) * 100, 0)} %: Gehäuse, Ableiter, Elektrolyt und Wasser wiegen mit, nicht alles reagiert.`
        : `${b.whPerKg[0]}–${b.whPerKg[1]} Wh/kg – only about ${f((u ?? 0) * 100, 0)} %: case, collectors, electrolyte and water add mass, not everything reacts.`,
      color: t.muted,
      hidden: o.hide,
    });
  } else {
    lines.push({
      text: de
        ? 'Für den NiMH-Akku lässt sich keine Gesamtmasse angeben: Die Speicherlegierung „M“ ist kein fester Stoff.'
        : 'No total mass for NiMH: the storage alloy “M” is not a single substance.',
      color: t.muted,
    });
  }
  lines.push({ text: `F = ${f(FARADAY, 0)} C/mol`, color: t.muted });
  // kleines Stoffbild über der Teilreaktion, wenn die Karte hoch genug ist
  let card2 = right;
  if (o.photo && right.h >= 300) {
    const ph = Math.min(84, right.h * 0.2);
    if (drawPhotoRow(g, [{ img: o.photo, caption: m.name[o.lang] }], { x: right.x, y: right.y, w: right.w, h: ph }, { theme: t, maxTile: ph * 1.5 })) card2 = { x: right.x, y: right.y + ph + 6, w: right.w, h: right.h - ph - 6 };
  }
  linesCard(g, t, card2, `${m.name[o.lang]} (${m.label})`, lines, rc.electron);
  return { hits };
}
