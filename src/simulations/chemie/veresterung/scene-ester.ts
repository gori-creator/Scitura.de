/**
 * Ansicht „Ester“: Baukasten aus Säure (C1–C4) und Alkohol (C1–C5,
 * 3-Methylbutan-1-ol, Octan-1-ol). Halbstrukturformel mit Herkunft der
 * Molekülteile, Gleichung mit Bilanz, Name, Summenformel, molare Masse,
 * Siedetemperatur im Vergleich (Wasserstoffbrücken) und Geruch.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, equationText, formulaSub, label, loc, measure, paragraph, wrap, type View } from './common';
import { drawFormula } from './formula';
import { ACIDS, ALCOHOLS, boilingComparison, equationBalanced, ester, FRUIT_NAMES, type Ester, type Fruit, type Stage } from './model';

export interface EsterView {
  acid: string;
  alcohol: string;
  numbers: boolean;
  simple: boolean;
}

/** Reihenfolge der Früchte im Foto `fruechte.webp` (von links nach rechts). */
export const FRUIT_ORDER: readonly Fruit[] = ['banane', 'ananas', 'apfel', 'birne', 'orange'];

/** Beschriftung des Alkylrests (ohne Formatierungszeichen, zum Messen). */
function stageAtomText(e: Ester): string {
  return (e.alcohol.id === 'iso' ? 'CH2CH2CH(CH3)2' : e.alcohol.r);
}

/** Gerüst des Esters als Formel (R–C(=O)–O–R'). */
function esterStage(e: Ester, wide: number): Stage {
  const rAcid = e.acid.c === 1 ? 'H' : formulaSub(e.acid.rcoo.replace(/COO$/, '')).replace('CH_{3}', 'H_{3}C').replace('C_{2}H_{5}', 'H_{5}C_{2}').replace('C_{3}H_{7}', 'H_{7}C_{3}');
  const rAlc = e.alcohol.id === 'iso' ? 'CH_{2}CH_{2}CH(CH_{3})_{2}' : formulaSub(e.alcohol.r);
  return {
    id: 'ester',
    name: e.iupac,
    atoms: [
      { id: 'R', t: rAcid, f: 'C', x: -1.25, y: 0, mol: 'acid' },
      { id: 'C', t: 'C', f: 'C', x: 0, y: 0, mol: 'acid' },
      { id: 'O1', t: 'O', f: 'O', x: 0, y: -1, mol: 'acid', lp: [-150, -30] },
      { id: 'O3', t: 'O', f: 'O', x: 1.15, y: 0, mol: 'alc', lp: [-90, 90], iso: true },
      { id: 'Ra', t: rAlc, f: 'C', x: 1.15 + wide, y: 0, mol: 'alc' },
    ],
    bonds: [
      { a: 'R', b: 'C', order: 1 },
      { a: 'C', b: 'O1', order: 2 },
      { a: 'C', b: 'O3', order: 1 },
      { a: 'O3', b: 'Ra', order: 1 },
    ],
    arrows: [],
    species: [],
    step: e.iupac,
    note: e.iupac,
  };
}

/** Gezeichnete Frucht bzw. Gegenstand (Ersatz für das Foto). */
function drawFruitIcon(v: View, f: Fruit, cx: number, cy: number, s: number): void {
  const g = v.g;
  g.save();
  g.lineWidth = Math.max(1.2, s * 0.05);
  g.strokeStyle = withAlpha('#000000', 0.25);
  const fill = (c: string) => {
    g.fillStyle = c;
    g.fill();
    g.stroke();
  };
  switch (f) {
    case 'banane':
      g.beginPath();
      g.moveTo(cx - s * 0.5, cy - s * 0.25);
      g.quadraticCurveTo(cx, cy + s * 0.55, cx + s * 0.5, cy - s * 0.3);
      g.quadraticCurveTo(cx, cy + s * 0.25, cx - s * 0.5, cy - s * 0.25);
      fill('#f2cf3a');
      break;
    case 'ananas':
      g.beginPath();
      g.ellipse(cx, cy + s * 0.12, s * 0.27, s * 0.36, 0, 0, Math.PI * 2);
      fill('#d99a2b');
      g.beginPath();
      for (const d of [-0.18, 0, 0.18]) {
        g.moveTo(cx + d * s, cy - s * 0.22);
        g.lineTo(cx + d * s * 1.8, cy - s * 0.55);
        g.lineTo(cx + d * s * 0.4 + s * 0.05, cy - s * 0.22);
      }
      fill('#3f9a45');
      break;
    case 'apfel':
      g.beginPath();
      g.arc(cx, cy + s * 0.05, s * 0.32, 0, Math.PI * 2);
      fill('#d2402f');
      g.beginPath();
      g.ellipse(cx + s * 0.1, cy - s * 0.32, s * 0.1, s * 0.05, -0.5, 0, Math.PI * 2);
      fill('#3f9a45');
      break;
    case 'birne':
      g.beginPath();
      g.arc(cx, cy + s * 0.16, s * 0.27, 0, Math.PI * 2);
      g.moveTo(cx + s * 0.15, cy - s * 0.1);
      g.arc(cx, cy - s * 0.12, s * 0.16, 0, Math.PI * 2);
      fill('#b9c94a');
      break;
    case 'orange':
    case 'aprikose':
      g.beginPath();
      g.arc(cx, cy, s * (f === 'orange' ? 0.33 : 0.25), 0, Math.PI * 2);
      fill(f === 'orange' ? '#f08a1c' : '#f3a64a');
      break;
    case 'rum':
      roundRect(g, cx - s * 0.16, cy - s * 0.1, s * 0.32, s * 0.5, s * 0.06);
      fill('#7a4a22');
      roundRect(g, cx - s * 0.06, cy - s * 0.38, s * 0.12, s * 0.3, s * 0.03);
      fill('#7a4a22');
      break;
    case 'klebstoff':
      roundRect(g, cx - s * 0.4, cy - s * 0.1, s * 0.62, s * 0.22, s * 0.06);
      fill('#c9ccd2');
      g.beginPath();
      g.moveTo(cx + s * 0.22, cy - s * 0.06);
      g.lineTo(cx + s * 0.42, cy);
      g.lineTo(cx + s * 0.22, cy + s * 0.08);
      fill('#c9ccd2');
      break;
  }
  g.restore();
}

/** Frucht aus dem Foto (Fünftel) oder gezeichnet. */
function drawFruit(v: View, f: Fruit, cx: number, cy: number, s: number): void {
  const img = v.image('fruechte');
  const idx = FRUIT_ORDER.indexOf(f);
  if (img && idx >= 0) {
    // Fünftel des Fotos; oben und unten ohne den leeren Rand (Früchte liegen zwischen y = 120 und 520 von 640)
    const sw = img.width / FRUIT_ORDER.length;
    const sy = img.height * (110 / 640);
    const sh = img.height * (420 / 640);
    const k = Math.min((s * 1.15) / sw, (s * 1.15) / sh);
    v.g.drawImage(img, idx * sw, sy, sw, sh, cx - (sw * k) / 2, cy - (sh * k) / 2, sw * k, sh * k);
  } else drawFruitIcon(v, f, cx, cy, s);
}

function tile(v: View, id: string, r: Rect, text: string, sub: string, active: boolean, color: string): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = active ? withAlpha(color, v.th.dark ? 0.3 : 0.15) : withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
  g.fill();
  g.strokeStyle = active ? color : withAlpha(v.th.text, 0.15);
  g.lineWidth = active ? 2 : 1;
  g.stroke();
  g.restore();
  // zu langer Name: 11 px statt über den Kachelrand
  const size = measure(v, text, 12, active ? 650 : 500) > r.w - 12 ? 11 : r.h > 36 ? 12.5 : 12;
  label(v, text, r.x + 8, r.y + (sub ? r.h * 0.36 : r.h / 2), { size, weight: active ? 650 : 500 });
  if (sub) label(v, sub, r.x + 8, r.y + r.h * 0.72, { size: 11, color: v.th.muted });
  v.hit(id, r, text);
}

export function drawEsterBuilder(v: View, r: Rect, s: EsterView): void {
  const g = v.g;
  const e = ester(s.acid, s.alcohol);
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  // breit, aber niedrig (z. B. 700-px-Fenster): einspaltige Kacheln würden zu flach, daher zwei Spalten ohne Trivialnamen
  const compact = !narrow && (r.h - 2 * pad - 80 - ACIDS.length * 43) / ALCOHOLS.length - 5 < 24;
  const pickW = narrow ? r.w - 2 * pad : compact ? Math.min(300, r.w * 0.38) : Math.min(250, r.w * 0.27);
  const acidColor = v.th.series[1]!;
  const alcColor = v.th.series[0]!;

  // ---------------- Auswahl ----------------
  const tileH = narrow ? 28 : compact ? 30 : 38;
  const pick: Rect = narrow ? { x: pad, y: pad, w: pickW, h: 37 + 14 + 2 * (tileH + 5) + 6 + 14 + 4 * (tileH + 5) + 8 } : { x: pad, y: pad, w: pickW, h: r.h - 2 * pad };
  card(v, pick, v.th.series[3]);
  let y = cardTitle(v, pick, v.tr('buildTitle'), v.th.series[3]);
  label(v, v.tr('pickAcid'), pick.x + 14, y + 4, { size: 12, weight: 650, color: acidColor });
  y += 14;
  const cols = narrow || compact ? 2 : 1;
  const tw = (pick.w - 28 - (cols - 1) * 6) / cols;
  ACIDS.forEach((ac, i) => {
    const rr = { x: pick.x + 14 + (i % cols) * (tw + 6), y: y + Math.floor(i / cols) * (tileH + 5), w: tw, h: tileH };
    tile(v, `ac-${ac.id}`, rr, loc(v, ac.name), narrow || compact ? '' : loc(v, ac.trivial), ac.id === e.acid.id, acidColor);
  });
  y += Math.ceil(ACIDS.length / cols) * (tileH + 5) + 6;
  label(v, v.tr('pickAlc'), pick.x + 14, y + 4, { size: 12, weight: 650, color: alcColor });
  y += 14;
  const cols2 = narrow || compact ? 2 : 1;
  const tw2 = (pick.w - 28 - (cols2 - 1) * 6) / cols2;
  const th2 = narrow ? tileH : compact ? Math.min(tileH, (pick.y + pick.h - y - 10) / Math.ceil(ALCOHOLS.length / 2) - 5) : Math.min(tileH * 0.78, (pick.y + pick.h - y - 10) / ALCOHOLS.length - 5);
  ALCOHOLS.forEach((al, i) => {
    const rr = { x: pick.x + 14 + (i % cols2) * (tw2 + 6), y: y + Math.floor(i / cols2) * (th2 + 5), w: tw2, h: th2 };
    tile(v, `al-${al.id}`, rr, loc(v, al.name), '', al.id === e.alcohol.id, alcColor);
  });

  // ---------------- Ester ----------------
  const main: Rect = narrow ? { x: pad, y: pick.y + pick.h + pad, w: r.w - 2 * pad, h: r.h - pick.h - 3 * pad } : { x: pick.x + pick.w + pad, y: pad, w: r.w - pick.w - 3 * pad, h: r.h - 2 * pad };
  card(v, main, v.th.series[2]);
  let my = cardTitle(v, main, `${loc(v, e.iupac)}`, v.th.series[2]);
  const mx = main.x + 16;
  const mw = main.w - 32;

  // Gleichung
  const eqText = equationText(e.equation);
  const eqSize = measure(v, eqText, 14.5, 600) > mw ? 12.5 : 14.5;
  let eqFit = eqSize;
  while (eqFit > 9 && measure(v, eqText, eqFit, 600) > mw) eqFit -= 0.5;
  if (measure(v, eqText, 11.5, 600) > mw && eqText.includes(' ⇌ ')) {
    // zu lang für eine Zeile: am Gleichgewichtspfeil umbrechen
    const [lhs, rhs] = eqText.split(' ⇌ ');
    let sz = 13.5;
    while (sz > 9 && Math.max(measure(v, `${lhs} ⇌`, sz, 600), measure(v, `⇌ ${rhs}`, sz, 600)) > mw) sz -= 0.5;
    label(v, `${lhs} ⇌`, mx, my + 8, { size: sz, weight: 600 });
    label(v, `⇌ ${rhs}`, mx, my + 26, { size: sz, weight: 600 });
    my += 40;
  } else {
    label(v, eqText, mx, my + 8, { size: eqFit, weight: 600 });
    my += 22;
  }
  const names = `${loc(v, e.acid.name)} + ${loc(v, e.alcohol.name)} ⇌ ${loc(v, e.iupac)} + ${v.tr('spWater')}`;
  paragraph(v, names, mx, my, mw, { size: 12.5, color: v.th.muted, maxLines: 2 });
  my += measure(v, names, 12.5) > mw ? 34 : 18;
  label(v, equationBalanced(e.equation) ? v.tr('balanced') : v.tr('notBalanced'), mx, my + 6, { size: 12, weight: 650, color: v.th.series[2] });
  my += 16;

  // Formel mit Herkunft
  const formH = narrow ? 120 : Math.min(170, main.h * 0.32);
  const fr: Rect = { x: mx, y: my, w: narrow ? mw : mw * 0.6, h: formH };
  let unit = Math.min(fr.w / 5.2, fr.h / 2.6, 64);
  // Abstand des Alkylrests nach seiner Breite; so lange verkleinern, bis alles hineinpasst
  const raText = formulaSub(stageAtomText(e));
  let raW = 0;
  let wide = 1.25;
  for (let k = 0; k < 8; k++) {
    const size = Math.max(11, Math.min(22, unit * 0.42));
    raW = measure(v, raText, size, 600);
    wide = Math.max(1.25, (raW / 2 + size * 0.75) / unit);
    if ((1.25 + 0.6 + 1.15 + wide) * unit + raW / 2 <= fr.w - 8) break;
    unit *= 0.9;
  }
  const stage = esterStage(e, wide);
  // Breite von der Mitte des Säurerests bis zum Ende des Alkylrests
  const span = 1.25 + 1.15 + wide + raW / 2 / unit;
  const ox = fr.x + (fr.w - span * unit) / 2 + 1.25 * unit;
  const oy = fr.y + fr.h * 0.6;
  // farbige Unterlegung: Säure-Teil und Alkohol-Teil
  g.save();
  roundRect(g, ox - 1.95 * unit, oy - 1.55 * unit, 2.45 * unit, 2.0 * unit, 10);
  g.fillStyle = withAlpha(acidColor, v.th.dark ? 0.14 : 0.08);
  g.fill();
  roundRect(g, ox + 0.62 * unit, oy - 1.55 * unit, (span - 1.25 - 0.62) * unit + 8, 2.0 * unit, 10);
  g.fillStyle = withAlpha(alcColor, v.th.dark ? 0.14 : 0.08);
  g.fill();
  g.restore();
  drawFormula(v, stage, { unit, ox, oy, iso: false });
  label(v, v.tr('fromAcid'), ox - 1.85 * unit, oy + 0.75 * unit, { size: 11.5, weight: 650, color: acidColor });
  label(v, v.tr('fromAlc'), ox + 0.72 * unit, oy + 0.75 * unit, { size: 11.5, weight: 650, color: alcColor });

  // Steckbrief rechts von der Formel bzw. darunter
  const factsX = narrow ? mx : fr.x + fr.w + 14;
  const factsW = narrow ? mw : mw - fr.w - 14;
  let fy = narrow ? my + formH + 6 : my;
  const keys = [v.tr('fClassic'), v.tr('fTrivial'), v.tr('fCondensed'), v.tr('fMolecular'), v.tr('fMolar'), v.tr('fBp')];
  const keyW = Math.max(...keys.map((k) => measure(v, k, 11.5))) + 10;
  const fact = (k: string, val: string) => {
    // Steckbrief-Zeilen nur, solange sie ganz in die Karte passen
    if (fy + 16 > main.y + main.h - 4) return;
    label(v, k, factsX, fy + 7, { size: 11.5, color: v.th.muted });
    const vx = factsX + Math.min(keyW, factsW * 0.62);
    const room = factsX + factsW - vx;
    if (measure(v, val, 11, 600) > room) {
      // zu lang: Wert in eigener Zeile unter dem Begriff
      fy += 16;
      const full = factsW - 8;
      label(v, val, factsX + 8, fy + 7, { size: measure(v, val, 12, 600) > full ? (measure(v, val, 11, 600) > full ? 10 : 11) : 12, weight: 600 });
    } else label(v, val, vx, fy + 7, { size: measure(v, val, 12.5, 600) > room ? 11 : 12.5, weight: 600 });
    fy += 19;
  };
  fact(v.tr('fClassic'), loc(v, e.classic));
  if (e.acid.id === 'c2' || e.acid.id === 'c1') fact(v.tr('fTrivial'), `${loc(v, e.alcohol.alkyl)}${v.lang === 'de' ? (e.acid.id === 'c2' ? 'acetat' : 'formiat') : e.acid.id === 'c2' ? ' acetate' : ' formate'}`.replace(/^(\w)/, (c) => c.toUpperCase()));
  fact(v.tr('fCondensed'), formulaSub(e.condensed));
  fact(v.tr('fMolecular'), formulaSub(e.molecular));
  if (s.numbers || s.simple) fact(v.tr('fMolar'), `${v.fmt.num(e.M, 2)} g/mol`);
  fact(v.tr('fBp'), e.bp !== null ? `${v.fmt.num(e.bp, 0)} °C` : v.tr('unknown'));
  my = narrow ? fy + 6 : Math.max(my + formH, fy) + 6;

  // Geruch und Siedetemperatur-Vergleich
  const restH = main.y + main.h - my - 10;
  if (restH < 70) return;
  const half = narrow ? mw : (mw - 16) / 2;
  const smellR: Rect = { x: mx, y: my, w: narrow ? mw : half * 0.8, h: narrow ? Math.min(90, restH * 0.4) : restH };
  const bpR: Rect = narrow ? { x: mx, y: smellR.y + smellR.h + 8, w: mw, h: restH - smellR.h - 8 } : { x: mx + smellR.w + 16, y: my, w: mw - smellR.w - 16, h: restH };
  g.save();
  roundRect(g, smellR.x, smellR.y, smellR.w, smellR.h, 10);
  g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.1 : 0.05);
  g.fill();
  g.restore();
  label(v, v.tr('smellTitle'), smellR.x + 10, smellR.y + 14, { size: 12.5, weight: 650 });
  if (e.smell) {
    const s2 = Math.min(smellR.h - 44, smellR.w * 0.45, 90);
    drawFruit(v, e.smell, smellR.x + smellR.w / 2, smellR.y + 26 + s2 / 2 + 4, s2);
    label(v, loc(v, FRUIT_NAMES[e.smell]), smellR.x + smellR.w / 2, smellR.y + smellR.h - 14, { size: 13, weight: 650, align: 'center' });
  } else paragraph(v, v.tr('smellUnknown'), smellR.x + 10, smellR.y + 28, smellR.w - 20, { size: 12, color: v.th.muted, maxLines: 4 });

  // Siedetemperaturen
  label(v, v.tr('bpTitle'), bpR.x, bpR.y + 14, { size: 12.5, weight: 650 });
  const rows = boilingComparison(e);
  const bmax = 220;
  const noteLines = wrap(v, v.tr('bpNote'), bpR.w, 11).length;
  const noteNeed = noteLines * 15 + 6;
  const rowH = Math.max(s.simple ? 22 : 29, Math.min(36, (bpR.h - 40 - noteNeed) / rows.length));
  // mit dem Hinweis zu den Wasserstoffbrücken wird der Balken schmaler, damit die Zeile darunter frei bleibt
  const barH = s.simple ? rowH * 0.6 : Math.min(rowH * 0.6, rowH - 17);
  const nameW = Math.min(140, bpR.w * 0.42);
  let by = bpR.y + 28;
  const rowName: Record<string, string> = { acid: loc(v, e.acid.name), alcohol: loc(v, e.alcohol.name), ester: loc(v, e.iupac), water: v.tr('spWater') };
  const colorOf: Record<string, string> = { acid: acidColor, alcohol: alcColor, ester: v.th.series[2]!, water: v.th.series[5]! };
  for (const row of rows) {
    const nm = rowName[row.id]!;
    const wt = row.id === 'ester' ? 650 : 400;
    const nSize = measure(v, nm, 12, wt) > nameW - 6 ? 11 : 12;
    let fit = nm;
    while (fit.length > 6 && measure(v, fit === nm ? nm : `${fit}…`, nSize, wt) > nameW - 6) fit = fit.slice(0, -1);
    label(v, fit === nm ? nm : `${fit}…`, bpR.x, by + 2 + barH / 2, { size: nSize, weight: wt });
    const bx = bpR.x + nameW;
    const bw = bpR.w - nameW - 60;
    g.save();
    g.fillStyle = withAlpha(v.th.text, 0.06);
    roundRect(g, bx, by + 2, bw, barH, 3);
    g.fill();
    if (row.bp !== null) {
      g.fillStyle = colorOf[row.id]!;
      roundRect(g, bx, by + 2, Math.max(2, (row.bp / bmax) * bw), barH, 3);
      g.fill();
    }
    g.restore();
    label(v, row.bp !== null ? `${v.fmt.num(row.bp, 0)} °C` : '–', bx + bw + 6, by + 2 + barH / 2, { size: 12, weight: 600 });
    if (!s.simple) label(v, row.hbond ? v.tr('hbond') : v.tr('noHbond'), bx, by + 2 + barH + 8, { size: 11, weight: 600, color: row.hbond ? colorOf[row.id] : v.th.muted });
    by += rowH;
  }
  paragraph(v, v.tr('bpNote'), bpR.x, by + 2, bpR.w, { size: 11, lineHeight: 15, color: v.th.muted, maxLines: noteLines });
}
