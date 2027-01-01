/**
 * Ansicht „Versuch“: Bromwasser-Probe mit Hexan, Hex-1-en, Pflanzenöl und
 * Kokosfett (beide in Heptan gelöst). Antippen eines Reagenzglases gibt einen
 * Tropfen Bromwasser zu. Die Addition entfärbt sofort, solange Doppelbindungen
 * da sind; im Licht wird Brom zusätzlich langsam durch Substitution verbraucht
 * (feuchtes Indikatorpapier färbt sich durch HBr). Rechts der Blick auf die
 * Teilchen der gewählten Probe und die Bromzahl der Fettsäuren.
 */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawMolecule, drawReactionArrow, drawTestTube, fitMolecule, mixColor, type Molecule } from '../../../sim-core/chem';
import { card, cardTitle, dibromohexane, diatomic, hbar, hexane, hexene, label, loc, measure, paragraph, pill, plate, wrap, type View } from './common';
import { bromineNumber, FATTY_ACIDS, freeBromine, hbrFormed, SAMPLE_NAME, SAMPLES, type Sample, type TubeState } from './model';

export interface ExperimentView {
  tubes: readonly TubeState[];
  light: number;
  /** gewählte Probe (Zoom) */
  selected: Sample;
  /** Zeit seit dem letzten Tropfen je Glas (für den fallenden Tropfen) */
  dropAge: readonly number[];
  numbers: boolean;
}

/** Farbe des Broms (rotbraun) aus dem Theme. */
export function bromineColor(v: View): string {
  return mixColor(v.th.series[1]!, v.th.series[3]!, 0.45);
}

function drawBench(v: View, r: Rect): void {
  const g = v.g;
  const img = v.image('abzug');
  if (img) {
    g.save();
    roundRect(g, r.x, r.y, r.w, r.h, 10);
    g.clip();
    drawImageFit(g, img, r, 'cover');
    g.fillStyle = withAlpha(v.th.bg, v.th.dark ? 0.35 : 0.15);
    g.fillRect(r.x, r.y, r.w, r.h);
    g.restore();
    return;
  }
  // gezeichnete Ersatzgrafik: Rückwand und Tischplatte
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  const wall = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  wall.addColorStop(0, v.th.dark ? '#1b2330' : '#eef2f6');
  wall.addColorStop(1, v.th.dark ? '#141a24' : '#dfe5ec');
  g.fillStyle = wall;
  g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle = v.th.dark ? '#2a313c' : '#c9cfd6';
  g.fillRect(r.x, r.y + r.h * 0.86, r.w, r.h * 0.14);
  g.restore();
}

/** Reagenzglasständer: gezeichnete Holzleiste. */
function drawRack(v: View, x: number, y: number, w: number, h: number): void {
  const g = v.g;
  // Das Ständerfoto passt hier nicht (Gläser sehr groß und weit auseinander, Löcher im Foto dicht): gezeichnete Leiste
  const wood = v.th.dark ? '#7a5a3a' : '#b98a5a';
  g.save();
  g.fillStyle = wood;
  roundRect(g, x, y, w, h * 0.16, 4);
  g.fill();
  roundRect(g, x, y + h * 0.82, w, h * 0.18, 4);
  g.fill();
  g.fillStyle = mixColor(wood, '#000000', 0.2);
  g.fillRect(x + 4, y + h * 0.16, 8, h * 0.66);
  g.fillRect(x + w - 12, y + h * 0.16, 8, h * 0.66);
  g.restore();
}

/** Tropfflasche: Foto oder gezeichnete Braunglasflasche. */
function drawDropper(v: View, x: number, y: number, h: number): void {
  const g = v.g;
  const img = v.image('tropfflasche');
  if (img) {
    drawImageFit(g, img, { x: x - h * 0.25, y, w: h * 0.5, h }, 'contain');
    return;
  }
  const w = h * 0.42;
  g.save();
  g.fillStyle = v.th.dark ? '#5a3418' : '#6b3c18';
  roundRect(g, x - w / 2, y + h * 0.35, w, h * 0.65, 6);
  g.fill();
  g.fillStyle = v.th.dark ? '#2b2b2b' : '#3a3a3a';
  roundRect(g, x - w * 0.22, y + h * 0.12, w * 0.44, h * 0.25, 3);
  g.fill();
  g.beginPath();
  g.moveTo(x - w * 0.08, y + h * 0.12);
  g.lineTo(x, y);
  g.lineTo(x + w * 0.08, y + h * 0.12);
  g.fill();
  g.restore();
}

export function drawExperiment(v: View, r: Rect, s: ExperimentView): void {
  const g = v.g;
  // Schmal nach Seitenverhältnis: Bei 700 px Fenster ist die Fläche breit (≈ 610 × 370), gestapelt würde alles flachgedrückt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const sideW = narrow ? r.w : Math.max(270, r.w * 0.34);
  const mainR: Rect = narrow ? { x: r.x, y: r.y, w: r.w, h: r.h * 0.55 } : { x: r.x, y: r.y, w: r.w - sideW - 12, h: r.h };
  const sideR: Rect = narrow ? { x: r.x, y: r.y + mainR.h + 10, w: r.w, h: r.h - mainR.h - 10 } : { x: r.x + r.w - sideW, y: r.y, w: sideW, h: r.h };
  const br = bromineColor(v);

  drawBench(v, mainR);
  // Licht (Tageslicht von oben rechts)
  if (s.light > 0) {
    const glow = g.createRadialGradient(mainR.x + mainR.w, mainR.y, 10, mainR.x + mainR.w, mainR.y, mainR.w * 0.9);
    glow.addColorStop(0, withAlpha('#fff2b0', 0.55 * s.light));
    glow.addColorStop(1, withAlpha('#fff2b0', 0));
    g.save();
    roundRect(g, mainR.x, mainR.y, mainR.w, mainR.h, 10);
    g.clip();
    g.fillStyle = glow;
    g.fillRect(mainR.x, mainR.y, mainR.w, mainR.h);
    g.restore();
  } else {
    g.save();
    roundRect(g, mainR.x, mainR.y, mainR.w, mainR.h, 10);
    g.fillStyle = withAlpha('#000000', v.th.dark ? 0.3 : 0.22);
    g.fill();
    g.restore();
  }
  const lightText = s.light > 0 ? v.tr('lightOn') : v.tr('lightOff');
  plate(v, { x: mainR.x + 8, y: mainR.y + 8, w: measure(v, lightText, 12.5, 650) + 16, h: 26 });
  label(v, lightText, mainR.x + 16, mainR.y + 21, { size: 12.5, weight: 650 });
  plate(v, { x: mainR.x + mainR.w - 132, y: mainR.y + 6, w: 122, h: 30 });
  pill(v, 'licht', { x: mainR.x + mainR.w - 130, y: mainR.y + 8, w: 118, h: 26 }, s.light > 0 ? v.tr('switchOff') : v.tr('switchOn'), { size: 11.5 });

  // Reagenzgläser
  const n = SAMPLES.length;
  const slot = (mainR.w - 40) / n;
  // Hinweistext ganz zeigen (kein „…“): Höhe vorab messen, Gläser entsprechend niedriger
  const hintW = mainR.w - 28 - (narrow ? 50 : mainR.w * 0.4);
  const hintLines = wrap(v, v.tr('expHint'), hintW, 11.5).length;
  const hintBottom = mainR.y + 46 + hintLines * 11.5 * 1.38;
  const tubeH = Math.max(40, Math.min(mainR.h * 0.5, slot * 2.6, (mainR.y + mainR.h * 0.84 - hintBottom - 6) / 1.3));
  const tubeW = Math.min(slot * 0.42, tubeH * 0.2);
  const bottomY = mainR.y + mainR.h * 0.84;
  const rackY = bottomY - tubeH * 0.42;
  drawRack(v, mainR.x + 14, rackY, mainR.w - 28, tubeH * 0.42 + 10);
  SAMPLES.forEach((sample, i) => {
    const t = s.tubes[i]!;
    const x = mainR.x + 20 + slot * (i + 0.5);
    const free = freeBromine(t);
    const conc = Math.min(1, free / 2.2);
    const water = mixColor(v.th.dark ? '#2c3a4a' : '#e8f0f6', br, conc * 0.75);
    const organicBase = sample === 'oel' ? mixColor('#e9d27a', v.th.bg, 0.25) : sample === 'kokos' ? mixColor('#f4efe1', v.th.bg, 0.3) : v.th.dark ? '#3a4656' : '#f5f7fa';
    const organic = mixColor(organicBase, br, conc * 0.9);
    const geo = drawTestTube(g, { x, y: bottomY, h: tubeH, w: tubeW, theme: v.th, level: 0.28, liquid: water, upper: { level: 0.2, color: organic } });
    // Indikatorpapier über der Öffnung
    const red = hbrFormed(t);
    const paperW = tubeW * 1.5;
    g.save();
    g.fillStyle = red ? mixColor(v.th.series[1]!, '#ffffff', 0.15) : mixColor(v.th.series[2]!, '#ffffff', 0.35);
    roundRect(g, x - paperW / 2, geo.top - tubeH * 0.22, paperW, tubeH * 0.12, 2);
    g.fill();
    g.restore();
    // fallender Tropfen
    const age = s.dropAge[i] ?? 9;
    if (age < 0.6) {
      const dy = geo.top - tubeH * 0.3 + (geo.surface - geo.top + tubeH * 0.3) * (age / 0.6);
      g.save();
      g.fillStyle = br;
      g.beginPath();
      g.ellipse(x, dy, 3, 4.5, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    const nameY = bottomY + 14;
    const name = loc(v, SAMPLE_NAME[sample]);
    const nameSize = narrow ? 11 : 12.5;
    const drops = v.tr('drops', { n: t.added });
    const nameWeight = s.selected === sample ? 700 : 500;
    const plateW = Math.min(slot - 4, Math.max(measure(v, name, nameSize, nameWeight), s.numbers ? measure(v, drops, 11) : 0) + 12);
    plate(v, { x: x - plateW / 2, y: nameY - 9, w: plateW, h: s.numbers ? 34 : 18 });
    label(v, name, x, nameY, { size: nameSize, align: 'center', weight: nameWeight });
    if (s.numbers) label(v, drops, x, nameY + 16, { size: 11, align: 'center', color: v.th.muted });
    v.hit(`tube-${i}`, { x: x - slot / 2 + 2, y: geo.top - tubeH * 0.3, w: slot - 4, h: bottomY - geo.top + tubeH * 0.3 + 10 }, `${loc(v, SAMPLE_NAME[sample])}: ${v.tr('addDrop')}`);
    if (s.selected === sample) {
      g.save();
      g.strokeStyle = v.th.series[0]!;
      g.lineWidth = 2;
      g.setLineDash([4, 4]);
      roundRect(g, x - slot / 2 + 4, geo.top - tubeH * 0.3, slot - 8, bottomY - geo.top + tubeH * 0.3 + 4, 8);
      g.stroke();
      g.restore();
    }
  });
  drawDropper(v, mainR.x + mainR.w - 34, mainR.y + 42, Math.min(80, mainR.h * 0.16));
  plate(v, { x: mainR.x + 8, y: mainR.y + 40, w: hintW + 14, h: hintLines * 11.5 * 1.38 + 10 });
  paragraph(v, v.tr('expHint'), mainR.x + 15, mainR.y + 45, hintW, { size: 11.5, color: v.th.text });

  // Seitenkarte: Teilchen der gewählten Probe
  card(v, sideR);
  let sy = cardTitle(v, sideR, v.tr('zoomTitle', { s: loc(v, SAMPLE_NAME[s.selected]) }), v.th.series[0]);
  const idx = SAMPLES.indexOf(s.selected);
  const t = s.tubes[idx]!;
  const zoomH = Math.min(120, sideR.h * 0.28);
  const zr: Rect = { x: sideR.x + 10, y: sy, w: sideR.w - 20, h: zoomH };
  // Foto der Probe (Pflanzenöl, Kokosfett) rechts neben dem Teilchenbild, wenn genug Platz bleibt
  const sampleImg = s.selected === 'oel' || s.selected === 'kokos' ? v.image(s.selected) : null;
  if (sampleImg && sampleImg.width > 0 && zr.w >= 200) {
    const pw = Math.min(zoomH, 96, zr.w * 0.34);
    drawImageFit(v.g, sampleImg, { x: zr.x + zr.w - pw, y: zr.y + (zoomH - pw) / 2, w: pw, h: pw });
    zr.w -= pw + 8;
  }
  drawZoom(v, zr, s.selected, s.light > 0);
  sy += zoomH + 6;
  const obs = observation(v, s.selected, t, s.light > 0);
  sy += paragraph(v, obs, sideR.x + 14, sy, sideR.w - 28, { size: 12.5, maxLines: 5 }) + 8;
  if (s.numbers && sy + 30 < sideR.y + sideR.h) {
    label(v, v.tr('used'), sideR.x + 14, sy + 8, { size: 12, color: v.th.muted });
    sy += 18;
    const total = Math.max(1, t.added);
    hbar(v, sideR.x + 14, sy, sideR.w - 28, 12, t.addition / total, v.th.series[2]!, { name: v.tr('byAddition'), nameW: 96, value: v.fmt.num(t.addition, 1) });
    sy += 18;
    hbar(v, sideR.x + 14, sy, sideR.w - 28, 12, t.substitution / total, v.th.series[1]!, { name: v.tr('bySubstitution'), nameW: 96, value: v.fmt.num(t.substitution, 1) });
    sy += 24;
  }
  // Vergleich Addition / Substitution
  if (s.selected !== 'oel' && s.selected !== 'kokos' && sy + 96 < sideR.y + sideR.h) {
    const c0 = sideR.x + 14;
    const c1 = sideR.x + sideR.w * 0.42;
    const c2 = sideR.x + sideR.w * 0.71;
    label(v, v.tr('cmpTitle'), c0, sy + 8, { size: 12.5, weight: 650 });
    sy += 22;
    label(v, v.tr('cmpAdd'), c1, sy + 6, { size: 11.5, weight: 650, color: v.th.series[2] });
    label(v, v.tr('cmpSub'), c2, sy + 6, { size: 11.5, weight: 650, color: v.th.series[1] });
    sy += 18;
    const rows: [string, string, string][] = [
      [v.tr('cmpLight'), v.tr('no'), v.tr('yes')],
      [v.tr('cmpSpeed'), v.tr('cmpFast'), v.tr('cmpSlow')],
      [v.tr('cmpHbr'), v.tr('no'), v.tr('yes')],
      [v.tr('cmpNeeds'), 'C=C', 'C–H'],
    ];
    for (const [k, a, b] of rows) {
      if (sy + 16 > sideR.y + sideR.h - 4) break;
      label(v, k, c0, sy + 6, { size: 11.5, color: v.th.muted });
      label(v, a, c1, sy + 6, { size: 12 });
      label(v, b, c2, sy + 6, { size: 12 });
      sy += 18;
    }
  }
  // Bromzahl (Fette)
  if ((s.selected === 'oel' || s.selected === 'kokos') && sy + 60 < sideR.y + sideR.h) {
    label(v, v.tr('bromineNumberTitle'), sideR.x + 14, sy + 8, { size: 12.5, weight: 650 });
    sy += 22;
    const maxBz = 180;
    for (const fa of FATTY_ACIDS) {
      if (sy + 16 > sideR.y + sideR.h - 4) break;
      const bz = bromineNumber(fa.M, fa.db);
      hbar(v, sideR.x + 14, sy, sideR.w - 28, 11, bz / maxBz, fa.db === 0 ? v.th.muted : v.th.series[0]!, { name: `${loc(v, fa.name)} (${fa.db} C=C)`, nameW: Math.min(150, sideR.w * 0.5), value: v.fmt.num(bz, 1) });
      sy += 17;
    }
  }
}

/** Beobachtung und Deutung für die gewählte Probe. */
function observation(v: View, sample: Sample, t: TubeState, light: boolean): string {
  if (t.added === 0) return v.tr('obsNone');
  const free = freeBromine(t) > 0.15;
  if (sample === 'hexan') return light ? (hbrFormed(t) ? v.tr('obsHexanLightDone') : v.tr('obsHexanLight')) : v.tr('obsHexanDark');
  if (!free) return sample === 'kokos' ? v.tr('obsKokosDecol') : v.tr('obsDecol');
  return sample === 'hexen' ? v.tr('obsHexenFull') : sample === 'oel' ? v.tr('obsOilFull') : v.tr('obsKokosFull');
}

/** Teilchenbild: Reaktion der gewählten Probe mit Brom. */
function drawZoom(v: View, r: Rect, sample: Sample, light: boolean): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.1 : 0.05);
  g.fill();
  g.restore();
  const left: Molecule = sample === 'hexan' ? hexane() : hexene();
  const right: Molecule | null = sample === 'hexan' ? null : dibromohexane();
  if (r.w < 250) {
    // schmal: Ausgangsstoffe oben, Ergebnis darunter, sonst überlappen die Atomsymbole
    const y1 = r.y + r.h * 0.24;
    const y2 = r.y + r.h * 0.6;
    const mw = r.w * 0.46;
    drawMolecule(g, left, { style: 'skeletal', cx: r.x + 8 + mw / 2, cy: y1, bond: fitMolecule(left, 'skeletal', mw, r.h * 0.34, 20), colors: v.colors, theme: v.th, colorLabels: true });
    label(v, '+ Br_{2}', r.x + 16 + mw, y1, { size: 13.5, weight: 600 });
    const end = r.x + r.w - 10;
    drawReactionArrow(g, end - 24, y1, end, y1, { color: v.th.text, lineWidth: 1.5, head: 7 });
    const cx = r.x + r.w / 2;
    if (right) drawMolecule(g, right, { style: 'skeletal', cx, cy: y2, bond: fitMolecule(right, 'skeletal', r.w - 30, r.h * 0.42, 24), colors: v.colors, theme: v.th, colorLabels: true });
    else label(v, light ? 'C_{6}H_{13}Br + HBr' : v.tr('noReaction'), cx, y2, { size: 12.5, align: 'center', weight: light ? 600 : 400, color: light ? v.th.text : v.th.muted });
    if (right || light) label(v, v.tr(right ? 'additionLabel' : 'substitutionLabel'), r.x + r.w - 8, r.y + r.h - 9, { size: 11, align: 'right', color: v.th.series[right ? 2 : 1] });
    return;
  }
  const w3 = (r.w - 60) / 3;
  const bondL = fitMolecule(left, 'skeletal', w3 * 1.1, r.h - 26, 22);
  drawMolecule(g, left, { style: 'skeletal', cx: r.x + w3 * 0.6, cy: r.y + r.h / 2 - 4, bond: bondL, colors: v.colors, theme: v.th, colorLabels: true });
  label(v, '+', r.x + w3 * 1.25, r.y + r.h / 2, { size: 15, align: 'center' });
  const br2 = diatomic('Br2');
  drawMolecule(g, br2, { style: 'skeletal', cx: r.x + w3 * 1.65, cy: r.y + r.h / 2, bond: Math.min(18, bondL), colors: v.colors, theme: v.th, colorLabels: true });
  const ax = r.x + w3 * 2 + 6;
  drawReactionArrow(g, ax, r.y + r.h / 2, ax + 34, r.y + r.h / 2, { color: v.th.text, lineWidth: 1.5, head: 8 });
  if (right) {
    const bondR = fitMolecule(right, 'skeletal', w3 * 1.1, r.h - 26, 22);
    drawMolecule(g, right, { style: 'skeletal', cx: r.x + r.w - w3 * 0.6, cy: r.y + r.h / 2, bond: bondR, colors: v.colors, theme: v.th, colorLabels: true });
    label(v, v.tr('additionLabel'), r.x + r.w - 8, r.y + r.h - 9, { size: 11, align: 'right', color: v.th.series[2] });
  } else if (light) {
    label(v, 'C_{6}H_{13}Br + HBr', r.x + r.w - w3 * 0.6, r.y + r.h / 2, { size: 12.5, align: 'center', weight: 600 });
    label(v, v.tr('substitutionLabel'), r.x + r.w - 8, r.y + r.h - 9, { size: 11, align: 'right', color: v.th.series[1] });
  } else {
    label(v, v.tr('noReaction'), r.x + r.w - w3 * 0.6, r.y + r.h / 2, { size: 12.5, align: 'center', color: v.th.muted });
  }
}
