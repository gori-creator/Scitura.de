/**
 * Ansicht „Eigenschaften“: Leitfähigkeitsprüfer mit Salz als Feststoff,
 * Schmelze und Lösung (Ionen fest oder beweglich, Lampe aus oder an) und
 * Schmelztemperaturen im Vergleich mit Ladung und Ionenabstand.
 */

import { drawLabBench, drawSphere, drawSphereShadow, drawVessel, labelColorOn, mixColor, roundProfile } from '../../../sim-core/chem';
import { drawBulbPhoto, formatNumber, roundRect, seededRandom, subText, withAlpha } from '../../../sim-core';
import { chargeSup, conducts, SALT_POINTS, saltPoint, SUBSTANCE_COLORS, subscript, type Phase, type SaltPoint } from './model';
import { card, drawLines, ionColors, linesCard, pillWidth, roleColors, solidPill, type Box, type CardLine, type Lang, type Theme } from './util';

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
  /** Fotos Labortisch und Glühlampe (optional) */
  bench: (CanvasImageSource & { width: number; height: number }) | null | undefined;
  bulb: (CanvasImageSource & { width: number; height: number }) | null | undefined;
  dpr: number;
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
    // vertieft stehen 16 Salze im Diagramm: dafür etwas mehr Höhe
    const th = b.h * (o.adv ? 0.35 : 0.42);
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
  const infoH = o.narrow ? 0 : Math.min(120, b.h * 0.24);
  const area: Box = { x: b.x + 16, y: b.y + 76, w: b.w - 32, h: b.h - 86 - infoH };
  // Labortisch hinter dem Aufbau
  const below = Math.max(18, area.h * 0.1);
  const tableTop = area.y + area.h - below;
  g.save();
  roundRect(g, area.x - 8, area.y - 4, area.w + 16, area.h + 6, 8);
  g.clip();
  drawLabBench(g, { x: area.x - 8, y: area.y - 4, w: area.w + 16, h: area.h + 6, top: tableTop, theme: t, image: o.bench });
  g.restore();
  const table = tableTop + below * 0.6;
  // Lampe oben in der Mitte, darunter die Leitung, dann der Becher
  const lampH = Math.min(118, area.h * 0.3);
  const lampW = (lampH * 250) / 445;
  const lampX = area.x + area.w / 2;
  const wy = area.y + lampH + 2;
  const vessel: Box = { x: area.x + area.w * 0.12, y: wy + area.h * 0.09, w: area.w * 0.76, h: 0 };
  vessel.h = table - vessel.y;
  const fill = o.phase === 'fest' ? SUBSTANCE_COLORS.salt : o.phase === 'schmelze' ? SUBSTANCE_COLORS.melt : SUBSTANCE_COLORS.water;
  // Becherglas
  const profile = roundProfile(
    [
      [0, 0],
      [vessel.w / 2, 0],
      [vessel.w / 2, vessel.h],
    ],
    10,
  );
  drawVessel(g, profile, { x: vessel.x + vessel.w / 2, y: table, theme: t });
  // Inhalt
  const level = o.phase === 'fest' ? 0.55 : 0.75;
  const top = vessel.y + vessel.h * (1 - level);
  g.save();
  g.fillStyle = withAlpha(fill, o.phase === 'fest' ? (t.dark ? 0.35 : 0.85) : o.phase === 'schmelze' ? 0.55 + 0.08 * Math.sin(o.time * 3) : 0.45);
  roundRect(g, vessel.x + 3, top, vessel.w - 6, vessel.y + vessel.h - top - 3, 8);
  g.fill();
  g.restore();

  // Ionen
  const ionBox: Box = { x: vessel.x + vessel.w * 0.16, y: top + 4, w: vessel.w * 0.68, h: vessel.y + vessel.h - top - 10 };
  const pts = ionPositions(o.phase, ionBox, o.time, o.narrow ? 18 : 24);
  const ir = Math.max(4, Math.min(13, ionBox.w / 20, ionBox.h / (o.narrow ? 6 : 8)));
  for (const p of pts) {
    // Kugeln im Stil „Glossy 3D“ (Kation kleiner als Anion), Vorzeichen mittig
    const pr = (p.q > 0 ? ir * 0.75 : ir) * 0.85;
    drawSphereShadow(g, p.x, p.y, pr, t.dark);
    drawSphere(g, p.x, p.y, pr, p.q > 0 ? ic.cation : ic.anion, { dark: t.dark });
    if (ir >= 6) subText(g, p.q > 0 ? '+' : '−', p.x, p.y + 1, { size: ir * 1.25, family: t.font, weight: 800, color: labelColorOn(p.q > 0 ? ic.cation : ic.anion, t) });
  }

  // Elektroden (Graphitstäbe)
  const ex = [vessel.x + vessel.w * 0.1, vessel.x + vessel.w * 0.9];
  const rodTop = wy + area.h * 0.03;
  g.save();
  for (const x of ex) {
    const grad = g.createLinearGradient(x - 4, 0, x + 4, 0);
    grad.addColorStop(0, '#30353d');
    grad.addColorStop(0.4, '#8a919c');
    grad.addColorStop(1, '#353a42');
    g.fillStyle = grad;
    roundRect(g, x - 4, rodTop, 8, vessel.y + vessel.h * 0.92 - rodTop, 3);
    g.fill();
  }
  g.restore();
  // Pole auf kleinen Plaketten neben den Stäben
  for (const [x, sign] of [
    [ex[0]! - 18, '−'],
    [ex[1]! + 18, '+'],
  ] as const) {
    g.save();
    g.fillStyle = withAlpha(t.bg, 0.94);
    g.beginPath();
    g.arc(x, vessel.y - 8, 10, 0, Math.PI * 2);
    g.fill();
    g.restore();
    subText(g, sign, x, vessel.y - 7, { size: 16, family: t.font, weight: 800, color: t.text });
  }

  // Leitung und Lampe
  const half = o.bulb ? lampW * 0.22 : 14;
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.75);
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(ex[0]!, rodTop);
  g.lineTo(ex[0]!, wy);
  g.lineTo(lampX - half, wy);
  g.moveTo(lampX + half, wy);
  g.lineTo(ex[1]!, wy);
  g.lineTo(ex[1]!, rodTop);
  g.stroke();
  g.restore();
  const glassY = o.bulb ? wy - lampH * (1 - 118 / 445) : wy;
  // Ohne Lösungen verrät die Lampe nichts: dunkel mit Fragezeichen
  const lit = on && !o.hide;
  if (lit) {
    const R = o.bulb ? lampW * 1.2 : 46;
    const glow = g.createRadialGradient(lampX, glassY, 2, lampX, glassY, R);
    glow.addColorStop(0, withAlpha(SUBSTANCE_COLORS.lamp, 0.85));
    glow.addColorStop(1, withAlpha(SUBSTANCE_COLORS.lamp, 0));
    g.save();
    g.fillStyle = glow;
    g.beginPath();
    g.arc(lampX, glassY, R, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  if (o.bulb) {
    drawBulbPhoto(g, o.bulb, { x: lampX - lampW / 2, y: wy - lampH + 3, w: lampW, h: lampH, dpr: o.dpr, glow: lit ? 1 : 0, shadow: withAlpha(t.text, 0.25) });
  } else {
    g.save();
    g.fillStyle = lit ? SUBSTANCE_COLORS.lamp : withAlpha(t.bg, 0.9);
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
  }
  if (o.hide) subText(g, '?', lampX, glassY, { size: 18, family: t.font, weight: 800, color: t.text });
  // Foto der Schmelze, falls vorhanden: links neben der Lampe
  if (o.phase === 'schmelze' && o.photo) {
    const img = o.photo as unknown as { width: number; height: number };
    let w = Math.min(area.w * 0.28, 120);
    let h = (w * img.height) / img.width;
    const maxH = wy - area.y - 8;
    if (h > maxH) {
      w *= maxH / h;
      h = maxH;
    }
    g.save();
    roundRect(g, area.x, area.y, w, h, 6);
    g.clip();
    g.drawImage(o.photo, area.x, area.y, w, h);
    g.restore();
  }
  const status = o.hide ? (de ? 'Lampe: ?' : 'Lamp: ?') : on ? (de ? 'Lampe leuchtet' : 'Lamp lights up') : de ? 'Lampe bleibt aus' : 'Lamp stays off';
  // Plakette rechts neben der Lampe (schmal nötigenfalls in zwei Zeilen)
  const px = lampX + Math.max(lampW / 2, 16) + 8;
  const room = area.x + area.w - px;
  const stateColor = o.hide ? t.muted : on ? rc.ok : rc.warn;
  const py = wy - lampH * 0.62;
  const fits = pillWidth(g, t, status, 12) <= room;
  const parts = fits ? [status] : status.replace(/^(\S+) /, '$1\n').split('\n');
  parts.forEach((p, i) => {
    solidPill(g, t, p, px + pillWidth(g, t, p, 12) / 2, py + (i - (parts.length - 1) / 2) * 23, stateColor, 12);
  });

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
