/**
 * Ansicht „Eigenschaften“: Leitfähigkeitsprüfer mit Salz als Feststoff,
 * Schmelze und Lösung (Ionen fest oder beweglich, Lampe aus oder an) und
 * Schmelztemperaturen im Vergleich mit Ladung und Ionenabstand.
 */

import { drawSphere, drawSphereShadow, labelColorOn, mixColor } from '../../../sim-core/chem';
import { formatNumber, roundRect, seededRandom, subText, withAlpha } from '../../../sim-core';
import { chargeSup, conducts, SALT_POINTS, saltPoint, SUBSTANCE_COLORS, subscript, type Phase, type SaltPoint } from './model';
import { card, drawLines, ionColors, linesCard, roleColors, solidPill, type Box, type CardLine, type Lang, type Theme } from './util';

export interface PropertySceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  phase: Phase;
  /** hervorgehobenes Salz (Formel) */
  salt: string;
  time: number;
  hide: boolean;
  adv: boolean;
  /** Foto einer Salzschmelze (optional) */
  photo: CanvasImageSource | null;
}

export interface PropertyHits {
  bars: { formula: string; box: Box }[];
  phases: { phase: Phase; box: Box; label: string }[];
}

/** Salze im Balkendiagramm: Einstieg fünf, vertieft alle Tabellenwerte (nach Schmelztemperatur). */
export function chartSalts(adv: boolean): SaltPoint[] {
  const basic = ['NaCl', 'KCl', 'NaF', 'MgO', 'CaO'];
  const list = adv ? [...SALT_POINTS] : SALT_POINTS.filter((s) => basic.includes(s.formula));
  return list.sort((a, b) => a.meltingPoint - b.meltingPoint);
}

/** Positionen der Ionen im Gefäß: im Feststoff als Gitter, sonst mit Wärmebewegung und Drift zu den Elektroden. */
export function ionPositions(phase: Phase, b: Box, time: number, count = 24): { x: number; y: number; q: 1 | -1 }[] {
  const out: { x: number; y: number; q: 1 | -1 }[] = [];
  if (phase === 'fest') {
    const cols = 6;
    const rows = Math.ceil(count / cols);
    const dx = b.w / (cols + 1);
    const dy = Math.min(dx, b.h / (rows + 1));
    const y0 = b.y + b.h - rows * dy;
    for (let i = 0; i < count; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const wobble = Math.sin(time * 9 + i) * 0.8;
      out.push({ x: b.x + dx * (c + 1) + wobble, y: y0 + dy * (r + 0.5), q: (c + r) % 2 === 0 ? 1 : -1 });
    }
    return out;
  }
  const rnd = seededRandom(48);
  for (let i = 0; i < count; i++) {
    const q: 1 | -1 = i % 2 === 0 ? 1 : -1;
    const bx = rnd();
    const by = rnd();
    const sp = 0.6 + rnd();
    const ph = rnd() * 10;
    // Drift: Kationen zur Kathode (links, Minuspol), Anionen zur Anode (rechts)
    const drift = (((time * 0.05 * sp + bx) % 1) + 1) % 1;
    const fx = q > 0 ? 1 - drift : drift;
    const x = b.x + 14 + (b.w - 28) * fx + Math.sin(time * 2.3 * sp + ph) * 6;
    const y = b.y + 12 + (b.h - 24) * by + Math.cos(time * 1.9 * sp + ph) * 6;
    out.push({ x, y, q });
  }
  return out;
}

export function drawPropertyScene(g: CanvasRenderingContext2D, o: PropertySceneOptions): PropertyHits {
  const b = o.box;
  const hits: PropertyHits = { bars: [], phases: [] };
  if (o.narrow) {
    const th = b.h * 0.42;
    drawTester(g, { x: b.x, y: b.y, w: b.w, h: th }, o, hits);
    drawChart(g, { x: b.x, y: b.y + th + 10, w: b.w, h: b.h - th - 10 }, o, hits);
  } else {
    const tw = b.w * 0.44;
    drawTester(g, { x: b.x, y: b.y, w: tw, h: b.h }, o, hits);
    drawChart(g, { x: b.x + tw + 12, y: b.y, w: b.w - tw - 12, h: b.h }, o, hits);
  }
  return hits;
}

function drawTester(g: CanvasRenderingContext2D, b: Box, o: PropertySceneOptions, hits: PropertyHits): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const ic = ionColors(t);
  card(g, t, b);
  subText(g, de ? 'Leitet das Salz?' : 'Does the salt conduct?', b.x + 16, b.y + 24, { size: 15, family: t.font, weight: 800, color: t.text, align: 'left' });

  // Umschalter fest / Schmelze / Lösung
  const labels: { phase: Phase; label: string }[] = [
    { phase: 'fest', label: de ? 'fest' : 'solid' },
    { phase: 'schmelze', label: de ? 'Schmelze' : 'melt' },
    { phase: 'loesung', label: de ? 'Lösung' : 'solution' },
  ];
  const tabW = (b.w - 32 - 12) / 3;
  labels.forEach((l, i) => {
    const r: Box = { x: b.x + 16 + i * (tabW + 6), y: b.y + 36, w: tabW, h: 30 };
    const on = o.phase === l.phase;
    g.save();
    g.fillStyle = on ? withAlpha(rc.accent, t.dark ? 0.35 : 0.2) : withAlpha(t.text, t.dark ? 0.07 : 0.04);
    roundRect(g, r.x, r.y, r.w, r.h, 8);
    g.fill();
    g.strokeStyle = withAlpha(on ? rc.accent : t.muted, on ? 0.9 : 0.35);
    g.lineWidth = on ? 2 : 1;
    g.stroke();
    g.restore();
    subText(g, l.label, r.x + r.w / 2, r.y + r.h / 2 + 1, { size: 13, family: t.font, weight: on ? 800 : 600, color: t.text });
    hits.phases.push({ phase: l.phase, box: r, label: l.label });
  });

  // Gefäß, Elektroden, Stromkreis
  const on = conducts(o.phase);
  const infoH = o.narrow ? 0 : Math.min(150, b.h * 0.27);
  const area: Box = { x: b.x + 16, y: b.y + 78, w: b.w - 32, h: b.h - 90 - infoH };
  const vessel: Box = { x: area.x + area.w * 0.14, y: area.y + area.h * 0.38, w: area.w * 0.72, h: area.h * 0.58 };
  const fill = o.phase === 'fest' ? SUBSTANCE_COLORS.salt : o.phase === 'schmelze' ? SUBSTANCE_COLORS.melt : SUBSTANCE_COLORS.water;
  g.save();
  // Inhalt
  const level = o.phase === 'fest' ? 0.55 : 0.75;
  const top = vessel.y + vessel.h * (1 - level);
  g.fillStyle = withAlpha(fill, o.phase === 'fest' ? (t.dark ? 0.35 : 0.7) : o.phase === 'schmelze' ? 0.55 + 0.08 * Math.sin(o.time * 3) : 0.45);
  roundRect(g, vessel.x + 3, top, vessel.w - 6, vessel.y + vessel.h - top - 3, 6);
  g.fill();
  // Gefäßwand
  g.strokeStyle = withAlpha(t.text, 0.7);
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(vessel.x, vessel.y);
  g.lineTo(vessel.x, vessel.y + vessel.h - 8);
  g.quadraticCurveTo(vessel.x, vessel.y + vessel.h, vessel.x + 8, vessel.y + vessel.h);
  g.lineTo(vessel.x + vessel.w - 8, vessel.y + vessel.h);
  g.quadraticCurveTo(vessel.x + vessel.w, vessel.y + vessel.h, vessel.x + vessel.w, vessel.y + vessel.h - 8);
  g.lineTo(vessel.x + vessel.w, vessel.y);
  g.stroke();
  g.restore();

  // Ionen
  const ionBox: Box = { x: vessel.x + vessel.w * 0.16, y: top + 4, w: vessel.w * 0.68, h: vessel.y + vessel.h - top - 10 };
  const pts = ionPositions(o.phase, ionBox, o.time, o.narrow ? 18 : 24);
  const ir = Math.max(4, Math.min(9, ionBox.w / 22));
  for (const p of pts) {
    // Kugeln im Stil „Glossy 3D“ (Kation kleiner als Anion), Vorzeichen mittig
    const pr = (p.q > 0 ? ir * 0.75 : ir) * 0.85;
    drawSphereShadow(g, p.x, p.y, pr, t.dark);
    drawSphere(g, p.x, p.y, pr, p.q > 0 ? ic.cation : ic.anion, { dark: t.dark });
    if (ir >= 6) subText(g, p.q > 0 ? '+' : '−', p.x, p.y + 1, { size: ir * 1.25, family: t.font, weight: 800, color: labelColorOn(p.q > 0 ? ic.cation : ic.anion, t) });
  }

  // Elektroden
  const ex = [vessel.x + vessel.w * 0.1, vessel.x + vessel.w * 0.9];
  g.save();
  g.fillStyle = withAlpha(t.text, 0.65);
  for (const x of ex) g.fillRect(x - 4, area.y + area.h * 0.18, 8, vessel.y + vessel.h * 0.92 - (area.y + area.h * 0.18));
  g.restore();
  subText(g, '−', ex[0]! - 14, vessel.y - 6, { size: 16, family: t.font, weight: 800, color: t.text });
  subText(g, '+', ex[1]! + 14, vessel.y - 6, { size: 16, family: t.font, weight: 800, color: t.text });

  // Leitung mit Batterie und Lampe
  const wy = area.y + area.h * 0.12;
  const lampX = area.x + area.w / 2;
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.7);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(ex[0]!, area.y + area.h * 0.18);
  g.lineTo(ex[0]!, wy);
  g.lineTo(lampX - 14, wy);
  g.moveTo(lampX + 14, wy);
  g.lineTo(ex[1]!, wy);
  g.lineTo(ex[1]!, area.y + area.h * 0.18);
  g.stroke();
  g.restore();
  // Lampe
  if (on) {
    const glow = g.createRadialGradient(lampX, wy, 2, lampX, wy, 46);
    glow.addColorStop(0, withAlpha(SUBSTANCE_COLORS.lamp, 0.85));
    glow.addColorStop(1, withAlpha(SUBSTANCE_COLORS.lamp, 0));
    g.save();
    g.fillStyle = glow;
    g.beginPath();
    g.arc(lampX, wy, 46, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.save();
  g.fillStyle = on ? SUBSTANCE_COLORS.lamp : withAlpha(t.bg, 0.9);
  g.strokeStyle = t.text;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(lampX, wy, 14, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(lampX - 10, wy - 10);
  g.lineTo(lampX + 10, wy + 10);
  g.moveTo(lampX + 10, wy - 10);
  g.lineTo(lampX - 10, wy + 10);
  g.stroke();
  g.restore();
  // Photo der Schmelze, falls vorhanden
  if (o.phase === 'schmelze' && o.photo) {
    const img = o.photo as unknown as { width: number; height: number };
    const w = Math.min(area.w * 0.32, 120);
    const h = (w * img.height) / img.width;
    const x = area.x + area.w - w;
    const y = area.y + area.h * 0.2;
    g.save();
    roundRect(g, x, y, w, h, 6);
    g.clip();
    g.drawImage(o.photo, x, y, w, h);
    g.restore();
  }
  const status = o.hide ? (de ? 'Lampe: ?' : 'Lamp: ?') : on ? (de ? 'Lampe leuchtet' : 'Lamp lights up') : de ? 'Lampe bleibt aus' : 'Lamp stays off';
  // über der Lampe nur, wenn dort Platz bis zu den Zustands-Knöpfen ist
  solidPill(g, t, status, lampX, o.narrow || wy - 42 < area.y ? wy + 30 : wy - 30, o.hide ? t.muted : on ? rc.ok : rc.warn, 12);

  if (infoH > 0) {
    const lines: CardLine[] = [];
    const reason =
      o.phase === 'fest'
        ? de
          ? 'Die Ionen sitzen fest auf ihren Gitterplätzen und schwingen nur. Keine beweglichen Ladungsträger – kein Strom.'
          : 'The ions are fixed at their lattice sites and only vibrate. No mobile charge carriers – no current.'
        : o.phase === 'schmelze'
          ? de
            ? 'Beim Schmelzen (NaCl: 801 °C) bricht das Gitter auf. Na⁺ wandert zum Minuspol, Cl⁻ zum Pluspol.'
            : 'On melting (NaCl: 801 °C) the lattice breaks up. Na⁺ moves to the negative pole, Cl⁻ to the positive pole.'
          : de
            ? 'Wasser löst die Ionen aus dem Gitter. Die gelösten Ionen sind beweglich und tragen den Strom.'
            : 'Water dissolves the ions out of the lattice. The dissolved ions can move and carry the current.';
    lines.push({ text: o.hide ? (de ? 'Erst vermuten, dann „Lösungen zeigen“.' : 'Guess first, then “show solutions”.') : reason });
    drawLines(g, t, { x: b.x + 18, y: b.y + b.h - infoH, w: b.w - 36, h: infoH - 10 }, lines, 13);
  }
}

function drawChart(g: CanvasRenderingContext2D, b: Box, o: PropertySceneOptions, hits: PropertyHits): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const ic = ionColors(t);
  card(g, t, b);
  subText(g, de ? 'Schmelztemperatur (°C)' : 'Melting point (°C)', b.x + 16, b.y + 24, { size: 15, family: t.font, weight: 800, color: t.text, align: 'left' });
  subText(g, de ? 'Richtwerte' : 'reference values', b.x + b.w - 16, b.y + 24, { size: 11, family: t.font, weight: 600, color: t.muted, align: 'right' });
  const salts = chartSalts(o.adv);
  const sel = saltPoint(o.salt);
  const explainH = o.narrow ? Math.min(118, b.h * 0.36) : Math.min(170, b.h * 0.34);
  const plot: Box = { x: b.x + (o.narrow ? 58 : 70), y: b.y + 40, w: b.w - (o.narrow ? 74 : 92) - (o.adv ? 48 : 0), h: b.h - 74 - explainH };
  const max = 3000;
  const rowH = plot.h / salts.length;
  const barH = Math.min(26, rowH * 0.7);
  // Gitterlinien
  for (let v = 0; v <= max; v += 1000) {
    const x = plot.x + (v / max) * plot.w;
    g.save();
    g.strokeStyle = withAlpha(t.muted, 0.18);
    g.beginPath();
    g.moveTo(x, plot.y);
    g.lineTo(x, plot.y + plot.h);
    g.stroke();
    g.restore();
    // letzte Zahl rechtsbündig, damit sie nicht über den Kartenrand ragt
    subText(g, String(v), v === max ? x + 4 : x, plot.y + plot.h + 13, { size: 10, family: t.font, weight: 600, color: t.muted, ...(v === max ? { align: 'right' as const } : {}) });
  }
  if (o.adv) subText(g, de ? 'q⁺·q⁻/d' : 'q⁺·q⁻/d', b.x + b.w - 30, plot.y - 4, { size: 10, family: t.font, weight: 700, color: t.muted });
  salts.forEach((s, i) => {
    const y = plot.y + i * rowH + (rowH - barH) / 2;
    const w = (s.meltingPoint / max) * plot.w;
    const isSel = s.formula === sel.formula;
    const col = s.chargeProduct >= 4 ? ic.cation : s.chargeProduct === 2 ? rc.accent : ic.anion;
    g.save();
    g.fillStyle = withAlpha(col, isSel ? 0.85 : 0.45);
    roundRect(g, plot.x, y, Math.max(2, w), barH, 4);
    g.fill();
    if (isSel) {
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.stroke();
    }
    g.restore();
    subText(g, subscript(s.formula), plot.x - 8, y + barH / 2 + 1, { size: barH > 16 ? 13 : 11, family: t.font, weight: isSel ? 800 : 600, color: t.text, align: 'right' });
    const hidden = o.hide && isSel;
    const label = hidden ? '?' : `${s.meltingPoint} °C`;
    if (w > 70) subText(g, label, plot.x + w - 6, y + barH / 2 + 1, { size: barH > 16 ? 11.5 : 10, family: t.font, weight: 700, color: labelColorOn(mixColor(t.bg, col, isSel ? 0.85 : 0.45), t), align: 'right' });
    else subText(g, label, plot.x + w + 6, y + barH / 2 + 1, { size: 10.5, family: t.font, weight: 700, color: t.text, align: 'left' });
    if (o.adv) subText(g, formatNumber(s.coulomb, o.lang, { decimals: 2, fixed: true }), b.x + b.w - 30, y + barH / 2 + 1, { size: 10.5, family: t.font, weight: 600, color: t.muted });
    hits.bars.push({ formula: s.formula, box: { x: b.x + 8, y: plot.y + i * rowH, w: b.w - 16, h: rowH } });
  });

  // Erklärung zum ausgewählten Salz
  const ex: Box = { x: b.x + 10, y: b.y + b.h - explainH - 4, w: b.w - 20, h: explainH };
  const lines: CardLine[] = [];
  const qTxt = `${sel.cation}${chargeSup(sel.cationCharge)} / ${sel.anion}${chargeSup(-sel.anionCharge)}`;
  lines.push({
    text: de ? `${subscript(sel.formula)}: Ladungen ${qTxt}, Ionenabstand ${sel.distance} pm` : `${subscript(sel.formula)}: charges ${qTxt}, ion distance ${sel.distance} pm`,
    bold: true,
  });
  lines.push({
    text: de
      ? 'Je höher die Ladungen und je kleiner der Abstand der Ionen, desto stärker ziehen sie sich an – desto mehr Energie braucht das Schmelzen.'
      : 'The higher the charges and the smaller the distance between the ions, the more strongly they attract – the more energy melting needs.',
  });
  if (o.adv)
    lines.push({
      text: de
        ? 'Das Maß q⁺·q⁻/d (Abstand d in 100 pm) ordnet die Salze grob; Ausnahmen zeigen, dass auch Gitterbau und Bindungsart mitspielen.'
        : 'The measure q⁺·q⁻/d (distance d in 100 pm) orders the salts roughly; exceptions show that lattice type and bonding also play a part.',
      head: true,
    });
  linesCard(g, t, ex, '', lines, rc.accent, o.narrow ? 12 : 13);
}

/** Phase-Umschalter oder Balken an (x, y). */
export function propertyAt(h: PropertyHits, x: number, y: number): string | null {
  for (const p of h.phases) if (x >= p.box.x && x <= p.box.x + p.box.w && y >= p.box.y && y <= p.box.y + p.box.h) return `phase:${p.phase}`;
  for (const b of h.bars) if (x >= b.box.x && x <= b.box.x + b.box.w && y >= b.box.y && y <= b.box.y + b.box.h) return `salt:${b.formula}`;
  return null;
}
